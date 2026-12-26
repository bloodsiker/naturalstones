<?php

namespace AppBundle\Services;

use Doctrine\ORM\EntityManagerInterface;
use Intervention\Image\Image;
use Intervention\Image\ImageManager;
use MediaBundle\Entity\MediaImage;
use Psr\Log\LoggerInterface;
use Psr\Log\NullLogger;
use Symfony\Component\HttpFoundation\RequestStack;

/**
 * Оптимизирует загруженное изображение:
 *  - поворачивает по EXIF (фото с телефона не ложатся набок);
 *  - уменьшает: 800px по ширине для полей товара, иначе большая сторона ≤ 1920px;
 *  - пересохраняет в WebP (q80), а если сервер его не поддерживает — в JPEG (q82, progressive),
 *    PNG с прозрачностью в этом случае остаётся PNG;
 *  - HEIC/HEIF (iPhone) конвертирует через Imagick, если он установлен с поддержкой HEIC;
 *  - не заменяет файл, если результат получился тяжелее оригинала без уменьшения размеров;
 *  - записывает в сущность итоговые путь, MIME, размеры и вес файла.
 */
class ImageOptimizer
{
    private const PRODUCT_WIDTH = 800;
    private const MAX_SIDE = 1920;
    private const WEBP_QUALITY = 80;
    private const JPEG_QUALITY = 82;

    /** Форматы, которые умеем обрабатывать (GIF — анимация, SVG — вектор: не трогаем). */
    private const RASTER_MIME = ['image/jpeg', 'image/jpg', 'image/pjpeg', 'image/png', 'image/webp', 'image/bmp', 'image/x-ms-bmp'];
    private const HEIC_MIME = ['image/heic', 'image/heif', 'image/heic-sequence', 'image/heif-sequence'];

    private readonly ImageManager $manager;
    private readonly LoggerInterface $logger;

    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly RequestStack $requestStack,
        private readonly string $imagineWebRoot,
        ?LoggerInterface $logger = null,
    ) {
        $this->manager = new ImageManager(['driver' => 'gd']);
        $this->logger = $logger ?? new NullLogger();
    }

    /**
     * Поддерживает ли сервер приём фото iPhone (HEIC/HEIF).
     */
    public static function supportsHeic(): bool
    {
        if (!extension_loaded('imagick') || !class_exists(\Imagick::class)) {
            return false;
        }

        try {
            return [] !== \Imagick::queryFormats('HEIC');
        } catch (\Throwable) {
            return false;
        }
    }

    /**
     * @param bool        $dryRun    только посчитать результат, ничего не менять (файлы и БД)
     * @param string|null $backupDir куда копировать оригинал перед заменой (с сохранением относительного пути)
     *
     * @return array{status: string, old: int, new: int, path: string, newPath: string, error?: string}
     *               status: optimized | would_optimize | kept | skipped | error
     */
    public function optimize(MediaImage $object, bool $dryRun = false, ?string $backupDir = null): array
    {
        $relativePath = (string) $object->getPath();
        $path = $this->imagineWebRoot . $relativePath;
        $result = ['status' => 'skipped', 'old' => 0, 'new' => 0, 'path' => $relativePath, 'newPath' => $relativePath];

        if ('' === $relativePath || !is_file($path)) {
            $result['error'] = 'file not found';

            return $result;
        }

        $result['old'] = $result['new'] = (int) filesize($path);
        $mime = (string) (@mime_content_type($path) ?: '');
        $isHeic = in_array($mime, self::HEIC_MIME, true) || preg_match('/\.hei[cf]$/i', $path);

        if (!$isHeic && !in_array($mime, self::RASTER_MIME, true)) {
            $result['error'] = 'unsupported type ' . $mime;

            return $result;
        }

        $tmpFiles = [];

        try {
            $source = $path;
            if ($isHeic) {
                $source = $this->convertHeic($path);
                if (null === $source) {
                    $this->logger->warning('ImageOptimizer: HEIC is not supported on this server', ['path' => $relativePath]);
                    $result['error'] = 'HEIC is not supported on this server';

                    return $result;
                }
                $tmpFiles[] = $source;
            }

            $image = $this->manager->make($source);
            $this->orientate($image, $mime);

            [$origWidth, $origHeight] = [$image->width(), $image->height()];
            $this->resize($image);
            $resized = $image->width() !== $origWidth || $image->height() !== $origHeight;

            [$format, $quality, $newMime] = $this->chooseFormat($image, $mime);
            if ('jpg' === $format) {
                $image->interlace(true);
            }

            $base = preg_replace('/\.[^.\/]+$/', '', $path);
            $targetPath = $base . '.' . $format;
            // Если файл с таким именем в новом формате уже есть (другая запись) — не перетираем его
            if ($targetPath !== $path && is_file($targetPath)) {
                $targetPath = $base . '-' . bin2hex(random_bytes(3)) . '.' . $format;
            }
            $tmpTarget = $targetPath . '.tmp-' . bin2hex(random_bytes(4));
            $tmpFiles[] = $tmpTarget;
            $image->save($tmpTarget, $quality, $format);
            $image->destroy();

            clearstatcache();
            $formatChanged = $targetPath !== $path;
            $newSize = (int) filesize($tmpTarget);
            $isSmaller = $newSize < $result['old'];

            // Уже оптимизированный файл не пережимаем повторно: оставляем оригинал,
            // если без уменьшения размеров результат не стал легче.
            if (!$isHeic && !$resized && !$isSmaller) {
                $result['status'] = 'kept';
                if (!$dryRun) {
                    $this->updateEntity($object, $relativePath, $path, $mime);
                }

                return $result;
            }

            $newRelative = $formatChanged
                ? substr($targetPath, strlen($this->imagineWebRoot))
                : $relativePath;
            $result['new'] = $newSize;
            $result['newPath'] = $newRelative;

            if ($dryRun) {
                $result['status'] = 'would_optimize';

                return $result;
            }

            if (null !== $backupDir) {
                $this->backup($path, $relativePath, $backupDir);
            }

            if (!rename($tmpTarget, $targetPath)) {
                throw new \RuntimeException('Cannot move optimized image to ' . $targetPath);
            }

            if ($formatChanged && is_file($path)) {
                @unlink($path);
            }

            $this->updateEntity($object, $newRelative, $targetPath, $newMime);
            $result['status'] = 'optimized';
        } catch (\Throwable $e) {
            // Оптимизация не должна ломать сохранение в админке: оставляем исходный файл.
            $this->logger->error('ImageOptimizer: ' . $e->getMessage(), ['path' => $relativePath, 'exception' => $e]);
            $result['status'] = 'error';
            $result['new'] = $result['old'];
            $result['newPath'] = $relativePath;
            $result['error'] = $e->getMessage();
        } finally {
            foreach ($tmpFiles as $tmp) {
                if (is_file($tmp)) {
                    @unlink($tmp);
                }
            }
        }

        return $result;
    }

    /**
     * Копирует оригинал в папку бэкапа, сохраняя относительный путь (files/media_image/ГГГГ/ММ/...).
     */
    private function backup(string $path, string $relativePath, string $backupDir): void
    {
        $target = rtrim($backupDir, '/') . '/' . ltrim($relativePath, '/');
        $dir = dirname($target);

        if (!is_dir($dir) && !mkdir($dir, 0775, true) && !is_dir($dir)) {
            throw new \RuntimeException('Cannot create backup directory ' . $dir);
        }

        if (!is_file($target) && !copy($path, $target)) {
            throw new \RuntimeException('Cannot backup ' . $relativePath);
        }
    }

    private function resize(Image $image): void
    {
        $productWidth = $this->getProductWidth();

        if (null !== $productWidth) {
            $image->resize($productWidth, null, static function ($constraint) {
                $constraint->aspectRatio();
                $constraint->upsize();
            });

            return;
        }

        if ($image->width() > self::MAX_SIDE || $image->height() > self::MAX_SIDE) {
            $landscape = $image->width() >= $image->height();
            $image->resize($landscape ? self::MAX_SIDE : null, $landscape ? null : self::MAX_SIDE, static function ($constraint) {
                $constraint->aspectRatio();
                $constraint->upsize();
            });
        }
    }

    /**
     * Поворот по метке EXIF Orientation (есть только у JPEG с камеры).
     */
    private function orientate(Image $image, string $mime): void
    {
        if (!function_exists('exif_read_data') || !in_array($mime, ['image/jpeg', 'image/jpg', 'image/pjpeg'], true)) {
            return;
        }

        try {
            $image->orientate();
        } catch (\Throwable) {
            // Нет или повреждён EXIF — просто не поворачиваем.
        }
    }

    /**
     * @return array{0: string, 1: int|null, 2: string} [расширение, качество, MIME]
     */
    private function chooseFormat(Image $image, string $sourceMime): array
    {
        if ($this->supportsWebp()) {
            return ['webp', self::WEBP_QUALITY, 'image/webp'];
        }

        if ('image/png' === $sourceMime && $this->hasTransparency($image)) {
            return ['png', null, 'image/png'];
        }

        return ['jpg', self::JPEG_QUALITY, 'image/jpeg'];
    }

    private function supportsWebp(): bool
    {
        return function_exists('imagewebp') && !empty(gd_info()['WebP Support']);
    }

    /**
     * Есть ли в картинке реально прозрачные пиксели (проверяем с шагом, этого достаточно).
     */
    private function hasTransparency(Image $image): bool
    {
        $gd = $image->getCore();
        if (!imageistruecolor($gd)) {
            return imagecolortransparent($gd) >= 0;
        }

        $width = imagesx($gd);
        $height = imagesy($gd);
        $step = max(1, (int) floor(min($width, $height) / 200));

        for ($x = 0; $x < $width; $x += $step) {
            for ($y = 0; $y < $height; $y += $step) {
                if (((imagecolorat($gd, $x, $y) >> 24) & 0x7F) > 0) {
                    return true;
                }
            }
        }

        return false;
    }

    /**
     * HEIC → временный JPEG высокого качества (дальше обрабатывается как обычное фото).
     */
    private function convertHeic(string $path): ?string
    {
        if (!self::supportsHeic()) {
            return null;
        }

        $imagick = new \Imagick($path);
        try {
            if (method_exists($imagick, 'autoOrient')) {
                $imagick->autoOrient();
            }
            $imagick->setImageFormat('jpeg');
            $imagick->setImageCompressionQuality(95);
            $imagick->stripImage();

            $tmp = $path . '.heic-' . bin2hex(random_bytes(4)) . '.jpg';
            $imagick->writeImage($tmp);

            return $tmp;
        } finally {
            $imagick->clear();
        }
    }

    private function updateEntity(MediaImage $object, string $relativePath, string $absolutePath, string $mime): void
    {
        clearstatcache();
        $size = @getimagesize($absolutePath) ?: [null, null];

        $object->setPath($relativePath);
        $object->setMimeType($mime);
        $object->setWidth(null !== $size[0] ? (string) $size[0] : null);
        $object->setHeight(null !== $size[1] ? (string) $size[1] : null);
        $object->setSize(filesize($absolutePath) ?: null);

        $this->em->persist($object);
        $this->em->flush();
    }

    /**
     * Ширина для полей с фото товара (определяется по админке и полю, из которых загружают).
     */
    private function getProductWidth(): ?int
    {
        $request = $this->requestStack->getCurrentRequest();
        if (null === $request) {
            return null;
        }

        $adminCode = (string) $request->get('pcode');
        $fieldName = (string) $request->get('field_name');

        return $this->getProductSizes()[$adminCode][$fieldName] ?? null;
    }

    /**
     * @return array<string, array<string, int>>
     */
    private function getProductSizes(): array
    {
        return [
            'sonata.admin.product' => ['image' => self::PRODUCT_WIDTH],
            'sonata.admin.product_has_image' => ['image' => self::PRODUCT_WIDTH],
            'sonata.admin.product_has_option_colour' => ['image' => self::PRODUCT_WIDTH],
        ];
    }
}
