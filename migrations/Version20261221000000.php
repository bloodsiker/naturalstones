<?php

declare(strict_types=1);

namespace Application\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Индекс «от товара» для запроса популярных товаров: оптимизатор идёт от product_product и для каждого товара
 * читает из индекса только строки периода (3,9 с → 0,3 с). Старый индекс (view_at, product_id, views) больше не нужен.
 * На проде индексы уже изменены вручную — поэтому проверяем наличие.
 */
final class Version20261221000000 extends AbstractMigration
{
    private const TABLE = 'product_product_info_view';

    public function getDescription(): string
    {
        return 'Index product_product_info_view(product_id, view_at, views) instead of (view_at, product_id, views)';
    }

    public function up(Schema $schema): void
    {
        if (!$this->hasIndex('idx_product_view_at')) {
            $this->addSql('ALTER TABLE '.self::TABLE.' ADD INDEX idx_product_view_at (product_id, view_at, views), ALGORITHM=INPLACE, LOCK=NONE');
        }
        if ($this->hasIndex('idx_view_at_product')) {
            $this->addSql('ALTER TABLE '.self::TABLE.' DROP INDEX idx_view_at_product');
        }
    }

    public function down(Schema $schema): void
    {
        if (!$this->hasIndex('idx_view_at_product')) {
            $this->addSql('ALTER TABLE '.self::TABLE.' ADD INDEX idx_view_at_product (view_at, product_id, views), ALGORITHM=INPLACE, LOCK=NONE');
        }
        if ($this->hasIndex('idx_product_view_at')) {
            $this->addSql('ALTER TABLE '.self::TABLE.' DROP INDEX idx_product_view_at');
        }
    }

    private function hasIndex(string $name): bool
    {
        return (int) $this->connection->fetchOne(
            'SELECT COUNT(*) FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = ? AND index_name = ?',
            [self::TABLE, $name],
        ) > 0;
    }
}
