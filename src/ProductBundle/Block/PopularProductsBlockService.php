<?php

namespace ProductBundle\Block;

use AppBundle\Block\AbstractEditableBlockService;
use Doctrine\Bundle\DoctrineBundle\Registry;
use ProductBundle\Entity\ProductInfoView;
use Sonata\BlockBundle\Block\BlockContextInterface;
use Symfony\Component\Cache\Adapter\FilesystemAdapter;
use Symfony\Contracts\Cache\ItemInterface;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Twig\Environment;

class PopularProductsBlockService extends AbstractEditableBlockService
{
    public const POPULAR_LIST = '@Product/Block/popular_list.html.twig';

    private const CACHE_TTL_SECONDS = 3600;

    private ?FilesystemAdapter $cache = null;

    public function __construct(
        Environment $twig,
        protected readonly Registry $doctrine,
    ) {
        parent::__construct($twig);
    }

    public function configureSettings(OptionsResolver $resolver): void
    {
        $resolver->setDefaults([
            'list_type' => null,
            'items_count' => 20,
            'popular_days_ago' => 0,
            'top_book' => false,
            'by_month' => false,
            'title' => null,
            'template' => self::POPULAR_LIST,
        ]);
    }

    /**
     * @throws \Exception
     */
    public function execute(BlockContextInterface $blockContext, ?Response $response = null): Response
    {
        $block = $blockContext->getBlock();
        if (!$block->getEnabled()) {
            return new Response();
        }

        $limit = (int) $blockContext->getSetting('items_count');
        $daysAgo = (int) $blockContext->getSetting('popular_days_ago');
        $byMonth = (bool) $blockContext->getSetting('by_month');
        $repository = $this->doctrine->getRepository(ProductInfoView::class);

        // Рейтинг популярного считается по сотням тысяч строк просмотров (около 4 с) и меняется медленно —
        // поэтому кэшируем только порядок записей на час, а сами записи читаем по первичному ключу.
        $ids = $this->cache()->get(
            sprintf('popular_ids_%d_%d_%d_%s', $limit, $daysAgo, (int) $byMonth, date('Ymd')),
            function (ItemInterface $item) use ($repository, $limit, $daysAgo, $byMonth): array {
                $item->expiresAfter(self::CACHE_TTL_SECONDS);

                $qb = $repository->baseProductInfoViewQueryBuilder();
                if ($daysAgo) {
                    $repository->filterPopularByDaysAgo($qb, $daysAgo);
                }
                if ($byMonth) {
                    $repository->filterPopularByMonth($qb, 0);
                }

                return array_map(
                    static fn (ProductInfoView $view): int => (int) $view->getId(),
                    $qb->setFirstResult(0)->setMaxResults($limit)->getQuery()->getResult(),
                );
            },
        );

        $result = [];
        if ($ids !== []) {
            $byId = [];
            foreach ($repository->findBy(['id' => $ids]) as $view) {
                $byId[(int) $view->getId()] = $view;
            }
            foreach ($ids as $id) {
                if (isset($byId[$id])) {
                    $result[] = $byId[$id];
                }
            }
        }

        $template = $blockContext->getSetting('list_type') ?? $blockContext->getTemplate();

        return $this->renderResponse($template, [
            'products' => $result,
            'block' => $block,
            'settings' => array_merge($blockContext->getSettings(), $block->getSettings()),
        ], $response);
    }

    private function cache(): FilesystemAdapter
    {
        return $this->cache ??= new FilesystemAdapter('popular_products', self::CACHE_TTL_SECONDS, sys_get_temp_dir().'/natural_stones_cache');
    }
}
