<?php

namespace ProductBundle\Entity;

use Doctrine\ORM\Mapping as ORM;

/**
 * Class BookInfoView
 */
#[ORM\Table(name: 'product_product_info_view')]
// Отбор «популярных товаров» за период (view_at …) с суммой просмотров: оптимизатор идёт от product_product и читает по product_id только строки периода из индекса (3,9 с → 0,33 с).
#[ORM\Index(name: 'idx_product_view_at', columns: ['product_id', 'view_at', 'views'])]
#[ORM\Entity(repositoryClass: \ProductBundle\Entity\ProductInfoViewRepository::class)]
#[ORM\HasLifecycleCallbacks]
class ProductInfoView
{
    /**
     * @var int
     */
    #[ORM\Id]
    #[ORM\Column(type: 'integer', options: ['unsigned' => true])]
    #[ORM\GeneratedValue(strategy: 'AUTO')]
    protected $id;

    /**
     * @var Product
     */
    #[ORM\JoinColumn(name: 'product_id', referencedColumnName: 'id', nullable: true, onDelete: 'cascade')]
    #[ORM\ManyToOne(targetEntity: \ProductBundle\Entity\Product::class)]
    protected $product;

    /**
     * @var int
     */
    #[ORM\Column(type: 'smallint', length: 6, nullable: false)]
    protected $views;

    /**
     * @var \DateTime
     */
    #[ORM\Column(type: 'date', nullable: false)]
    protected $viewAt;

    /**
     * Constructor
     */
    public function __construct()
    {
        $this->views = 0;
        $this->viewAt = new \DateTime('now');
    }

    /**
     * Get id
     *
     * @return int
     */
    public function getId()
    {
        return $this->id;
    }

    /**
     * Set product
     *
     * @return $this
     */
    public function setProduct(?Product $product = null)
    {
        $this->product = $product;

        return $this;
    }

    /**
     * Get product
     *
     * @return Product
     */
    public function getProduct()
    {
        return $this->product;
    }

    /**
     * Set viewAt.
     *
     * @param \DateTime $viewAt
     *
     * @return $this
     */
    public function setViewAt($viewAt)
    {
        $this->viewAt = $viewAt;

        return $this;
    }

    /**
     * Get downloadAt.
     *
     * @return \DateTime
     */
    public function getViewAt()
    {
        return $this->viewAt;
    }

    /**
     * Get views
     *
     * @return int
     */
    public function getViews()
    {
        return $this->views;
    }

    /**
     * Set views
     *
     * @return $this
     */
    public function setViews(int $views)
    {
        $this->views = $views;

        return $this;
    }

    /**
     * @return int
     */
    public function doView()
    {
        return $this->views++;
    }
}
