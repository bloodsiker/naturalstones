<?php

declare(strict_types=1);

namespace Application\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261220000000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Index product_product_info_view(view_at, product_id, views) for the popular-products query (was a full table scan, ~3.5 s)';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE product_product_info_view ADD INDEX idx_view_at_product (view_at, product_id, views), ALGORITHM=INPLACE, LOCK=NONE');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE product_product_info_view DROP INDEX idx_view_at_product');
    }
}
