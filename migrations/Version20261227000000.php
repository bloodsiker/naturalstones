<?php

declare(strict_types=1);

namespace Application\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Текстура поверхности камня для 3D-просмотра браслета в конструкторе (необязательная).
 */
final class Version20261227000000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'share_stone_has_constructor.texture_id (3D texture for the bracelet constructor)';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE share_stone_has_constructor ADD texture_id INT UNSIGNED DEFAULT NULL');
        $this->addSql('ALTER TABLE share_stone_has_constructor ADD CONSTRAINT FK_21C1D22204BC3AC FOREIGN KEY (texture_id) REFERENCES media_image (id) ON DELETE SET NULL');
        $this->addSql('CREATE INDEX IDX_21C1D22204BC3AC ON share_stone_has_constructor (texture_id)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE share_stone_has_constructor DROP FOREIGN KEY FK_21C1D22204BC3AC');
        $this->addSql('DROP INDEX IDX_21C1D22204BC3AC ON share_stone_has_constructor');
        $this->addSql('ALTER TABLE share_stone_has_constructor DROP texture_id');
    }
}
