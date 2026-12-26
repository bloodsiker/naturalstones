<?php

namespace AppBundle\Command;

use AppBundle\Services\ImageOptimizer;
use Doctrine\ORM\EntityManagerInterface;
use MediaBundle\Entity\MediaImage;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Helper\ProgressBar;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

/**
 * Пережимает уже загруженные изображения (media_image) тем же оптимизатором,
 * что и при загрузке в админке: WebP q80, большая сторона ≤ 1920px, поворот по EXIF.
 *
 * Примеры:
 *   bin/console app:media:optimize-images --dry-run                 # только оценка экономии
 *   bin/console app:media:optimize-images --dry-run --limit=200     # быстрая оценка на выборке
 *   bin/console app:media:optimize-images --backup-dir=/var/backups/media_image_originals
 *   bin/console app:media:optimize-images --only=png --from-id=1500 --backup-dir=...
 */
#[AsCommand(
    name: 'app:media:optimize-images',
    description: 'Optimize already uploaded images (convert to WebP, resize, keep quality)',
)]
class OptimizeImagesCommand extends Command
{
    private const EXTENSIONS = [
        'png' => ['png'],
        'jpg' => ['jpg', 'jpeg'],
        'all' => ['png', 'jpg', 'jpeg', 'bmp'],
    ];

    public function __construct(
        private readonly EntityManagerInterface $em,
        #[Autowire(service: 'app.image.optimizer')]
        private readonly ImageOptimizer $optimizer,
        #[Autowire(param: 'imagine_web_root')]
        private readonly string $webRoot,
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this
            ->addOption('dry-run', null, InputOption::VALUE_NONE, 'Only estimate savings, do not change files or the database')
            ->addOption('backup-dir', null, InputOption::VALUE_REQUIRED, 'Copy every original here before replacing it (recommended)')
            ->addOption('only', null, InputOption::VALUE_REQUIRED, 'Which files to process: png, jpg or all', 'all')
            ->addOption('min-size', null, InputOption::VALUE_REQUIRED, 'Skip files smaller than this many KB', '40')
            ->addOption('limit', null, InputOption::VALUE_REQUIRED, 'Process at most N images')
            ->addOption('from-id', null, InputOption::VALUE_REQUIRED, 'Start from this media_image id (to resume)', '0')
            ->addOption('id', null, InputOption::VALUE_REQUIRED | InputOption::VALUE_IS_ARRAY, 'Process only these ids')
            ->addOption('batch', null, InputOption::VALUE_REQUIRED, 'Batch size (memory is freed after each batch)', '50')
            ->addOption('sleep', null, InputOption::VALUE_REQUIRED, 'Pause between batches, ms (to spare the shared server)', '200');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        $dryRun = (bool) $input->getOption('dry-run');
        $backupDir = $input->getOption('backup-dir');
        $only = (string) $input->getOption('only');
        $minSize = max(0, (int) $input->getOption('min-size')) * 1024;
        $limit = null !== $input->getOption('limit') ? max(1, (int) $input->getOption('limit')) : null;
        $lastId = max(0, (int) $input->getOption('from-id') - 1);
        $ids = array_values(array_filter(array_map('intval', (array) $input->getOption('id'))));
        $batch = max(1, (int) $input->getOption('batch'));
        $sleepMs = max(0, (int) $input->getOption('sleep'));

        if (!isset(self::EXTENSIONS[$only])) {
            $io->error('--only must be one of: ' . implode(', ', array_keys(self::EXTENSIONS)));

            return Command::INVALID;
        }

        if (null !== $backupDir && !$dryRun) {
            if (!is_dir($backupDir) && !@mkdir($backupDir, 0775, true) && !is_dir($backupDir)) {
                $io->error('Cannot create backup dir: ' . $backupDir);

                return Command::FAILURE;
            }
            if (!is_writable($backupDir)) {
                $io->error('Backup dir is not writable: ' . $backupDir);

                return Command::FAILURE;
            }
        }

        $io->title($dryRun ? 'Image optimization — DRY RUN (nothing will be changed)' : 'Image optimization');
        if (!$dryRun && null === $backupDir) {
            $io->warning('No --backup-dir: originals will be deleted after conversion. Make sure you have a backup of public/files/media_image and the media_image table.');
            if ($input->isInteractive() && !$io->confirm('Continue without a backup dir?', false)) {
                return Command::SUCCESS;
            }
        }

        $total = $this->countCandidates($only, $lastId, $ids);
        if (null !== $limit) {
            $total = min($total, $limit);
        }
        $io->text(sprintf('Candidates: <info>%d</info> (only=%s, min-size=%d KB%s)', $total, $only, $minSize / 1024, $dryRun ? ', dry-run' : ''));

        if (0 === $total) {
            $io->success('Nothing to do.');

            return Command::SUCCESS;
        }

        $stats = ['optimized' => 0, 'would_optimize' => 0, 'kept' => 0, 'skipped' => 0, 'small' => 0, 'error' => 0, 'before' => 0, 'after' => 0];
        $errors = [];
        $processed = 0;

        $progress = new ProgressBar($output, $total);
        $progress->setFormat(' %current%/%max% [%bar%] %percent:3s%% %elapsed:6s%/%estimated:-6s% %message%');
        $progress->setMessage('');
        $progress->start();

        while (null === $limit || $processed < $limit) {
            $size = null !== $limit ? min($batch, $limit - $processed) : $batch;
            $images = $this->fetchBatch($only, $lastId, $ids, $size);
            if ([] === $images) {
                break;
            }

            foreach ($images as $image) {
                $lastId = $image->getId();
                ++$processed;

                $absolute = $this->optimizerWebRootPath($image);
                if (null !== $absolute && is_file($absolute) && filesize($absolute) < $minSize) {
                    ++$stats['small'];
                    $progress->advance();
                    continue;
                }

                $result = $this->optimizer->optimize($image, $dryRun, $backupDir);
                $status = $result['status'];
                $stats[$status] = ($stats[$status] ?? 0) + 1;
                $stats['before'] += $result['old'];
                $stats['after'] += in_array($status, ['optimized', 'would_optimize'], true) ? $result['new'] : $result['old'];

                if ('error' === $status || ('skipped' === $status && isset($result['error']))) {
                    $errors[] = sprintf('#%d %s — %s', $image->getId(), $result['path'], $result['error'] ?? 'unknown');
                }

                $progress->setMessage(sprintf('#%d saved %s', $lastId, $this->formatBytes($stats['before'] - $stats['after'])));
                $progress->advance();
            }

            // Освобождаем память: сущности и картинки предыдущей пачки больше не нужны
            $this->em->clear();
            gc_collect_cycles();

            if ($sleepMs > 0) {
                usleep($sleepMs * 1000);
            }
        }

        $progress->finish();
        $io->newLine(2);

        $saved = $stats['before'] - $stats['after'];
        $io->table(['', 'Count'], [
            [$dryRun ? 'Would be optimized' : 'Optimized', $dryRun ? $stats['would_optimize'] : $stats['optimized']],
            ['Kept as is (already optimal)', $stats['kept']],
            ['Skipped: smaller than min-size', $stats['small']],
            ['Skipped: missing / unsupported', $stats['skipped']],
            ['Errors', $stats['error']],
        ]);
        $io->text(sprintf(
            'Size of processed files: <info>%s</info> → <info>%s</info>, %s <info>%s</info> (%d%%)',
            $this->formatBytes($stats['before']),
            $this->formatBytes($stats['after']),
            $dryRun ? 'would save' : 'saved',
            $this->formatBytes($saved),
            $stats['before'] > 0 ? (int) round($saved * 100 / $stats['before']) : 0,
        ));
        $io->text(sprintf('Last processed id: <info>%d</info> (resume with --from-id=%d)', $lastId, $lastId + 1));

        if ([] !== $errors) {
            $io->section(sprintf('Problems (%d)', count($errors)));
            $io->listing(array_slice($errors, 0, 30));
            if (count($errors) > 30) {
                $io->text(sprintf('… and %d more (see var/log)', count($errors) - 30));
            }
        }

        if ($dryRun) {
            $io->note('This was a dry run. Run without --dry-run (with --backup-dir) to apply.');
        } else {
            $io->success('Done. Run "bin/console cache:clear" if image thumbnails look stale.');
        }

        return $stats['error'] > 0 ? Command::FAILURE : Command::SUCCESS;
    }

    /**
     * @param int[] $ids
     *
     * @return MediaImage[]
     */
    private function fetchBatch(string $only, int $afterId, array $ids, int $size): array
    {
        $qb = $this->em->getRepository(MediaImage::class)->createQueryBuilder('m')
            ->andWhere('m.id > :afterId')
            ->setParameter('afterId', $afterId)
            ->orderBy('m.id', 'ASC')
            ->setMaxResults($size);

        $this->applyFilters($qb, $only, $ids);

        return $qb->getQuery()->getResult();
    }

    /**
     * @param int[] $ids
     */
    private function countCandidates(string $only, int $afterId, array $ids): int
    {
        $qb = $this->em->getRepository(MediaImage::class)->createQueryBuilder('m')
            ->select('COUNT(m.id)')
            ->andWhere('m.id > :afterId')
            ->setParameter('afterId', $afterId);

        $this->applyFilters($qb, $only, $ids);

        return (int) $qb->getQuery()->getSingleScalarResult();
    }

    /**
     * @param int[] $ids
     */
    private function applyFilters(\Doctrine\ORM\QueryBuilder $qb, string $only, array $ids): void
    {
        if ([] !== $ids) {
            $qb->andWhere('m.id IN (:ids)')->setParameter('ids', $ids);
        }

        $or = $qb->expr()->orX();
        foreach (self::EXTENSIONS[$only] as $i => $ext) {
            $or->add($qb->expr()->like('LOWER(m.path)', ':ext' . $i));
            $qb->setParameter('ext' . $i, '%.' . $ext);
        }
        $qb->andWhere($or);
    }

    private function optimizerWebRootPath(MediaImage $image): ?string
    {
        $path = $image->getPath();

        return $path ? $this->webRoot . $path : null;
    }

    private function formatBytes(int $bytes): string
    {
        $units = ['B', 'KB', 'MB', 'GB'];
        $value = (float) max(0, $bytes);
        $i = 0;
        while ($value >= 1024 && $i < count($units) - 1) {
            $value /= 1024;
            ++$i;
        }

        return sprintf($i > 1 ? '%.2f %s' : '%.0f %s', $value, $units[$i]);
    }
}
