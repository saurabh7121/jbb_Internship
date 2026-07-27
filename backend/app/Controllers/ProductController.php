<?php

namespace App\Controllers;

use CodeIgniter\RESTful\ResourceController;
use App\Models\ProductModel;
use Exception;

class ProductController extends ResourceController
{
    protected $format = 'json';

    /**
     * Retrieve a filtered, paginated list of catalog products.
     * GET /api/v1/products
     */
    public function index()
    {
        $productModel = new ProductModel();

        // 1. Read query parameters
        $search   = $this->request->getVar('search');
        $category = $this->request->getVar('category');
        $brand    = $this->request->getVar('brand');
        $sort     = $this->request->getVar('sort');
        $limit    = $this->request->getVar('limit') ?? 10;
        $page     = $this->request->getVar('page') ?? 1;

        // 2. Base query building with relational table joins
        $query = $productModel->select('products.*, categories.name as category_name, brands.name as brand_name, inventory.stock_qty, product_images.image_path')
            ->join('categories', 'categories.id = products.category_id')
            ->join('brands', 'brands.id = products.brand_id')
            ->join('inventory', 'inventory.product_id = products.id')
            ->join('product_images', 'product_images.product_id = products.id AND product_images.is_primary = 1', 'left')
            ->where('products.deleted_at', null)
            ->where('products.is_active', 1);

        // 3. Search text matches
        if (!empty($search)) {
            $query->like('products.name', $search);
        }

        // 4. Category filter
        if (!empty($category)) {
            $query->where('categories.slug', $category);
        }

        // 5. Brand filter
        if (!empty($brand)) {
            $query->where('brands.slug', $brand);
        }

        // 6. Safe sorting options (preventing SQL Injection)
        if ($sort === 'price_asc') {
            $query->orderBy('products.retail_price', 'ASC');
        } elseif ($sort === 'price_desc') {
            $query->orderBy('products.retail_price', 'DESC');
        } else {
            $query->orderBy('products.created_at', 'DESC');
        }

        // 7. Paginated results execution
        $products = $query->paginate((int)$limit, 'default', (int)$page);
        $pager = $query->pager;

        // Formulate output formatting
        $formattedProducts = [];
        foreach ($products as $prod) {
            $imageUrl = null;
            if (!empty($prod['image_path'])) {
                $imageUrl = base_url($prod['image_path']);
            }
            
            $formattedProducts[] = [
                'id'           => (int)$prod['id'],
                'name'         => $prod['name'],
                'slug'         => $prod['slug'],
                'sku'          => $prod['sku'],
                'retail_price' => (float)$prod['retail_price'],
                'category'     => $prod['category_name'],
                'brand'        => $prod['brand_name'],
                'image_url'    => $imageUrl,
                'stock_status' => (int)$prod['stock_qty'] > 0 ? 'in_stock' : 'out_of_stock'
            ];
        }

        return $this->respond([
            'status' => 'success',
            'data' => [
                'products' => $formattedProducts,
                'pagination' => [
                    'current_page'  => (int)$page,
                    'total_pages'   => $pager->getPageCount(),
                    'total_records' => $pager->getTotal(),
                    'limit'         => (int)$limit
                ]
            ]
        ]);
    }

    /**
     * Retrieve single product details matching unique slug.
     * GET /api/v1/products/{slug}
     */
    public function show($slug = null)
    {
        if (empty($slug)) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Product slug is required'
            ], 400);
        }

        $db = \Config\Database::connect();
        
        // Fetch core product details
        $product = $db->table('products')
            ->select('products.*, categories.name as category_name, brands.name as brand_name, inventory.stock_qty, inventory.low_stock_threshold')
            ->join('categories', 'categories.id = products.category_id')
            ->join('brands', 'brands.id = products.brand_id')
            ->join('inventory', 'inventory.product_id = products.id')
            ->where('products.slug', $slug)
            ->where('products.deleted_at', null)
            ->get()
            ->getRow();

        if (!$product) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Product not found'
            ], 404);
        }

        // Fetch secondary images mapping paths
        $images = $db->table('product_images')
            ->where('product_id', $product->id)
            ->orderBy('sort_order', 'ASC')
            ->get()
            ->getResult();

        $imagePaths = [];
        foreach ($images as $img) {
            $imagePaths[] = base_url($img->image_path);
        }

        return $this->respond([
            'status' => 'success',
            'data' => [
                'id'                => (int)$product->id,
                'name'              => $product->name,
                'slug'              => $product->slug,
                'sku'               => $product->sku,
                'retail_price'      => (float)$product->retail_price,
                'wholesale_price'   => (float)$product->wholesale_price,
                'min_wholesale_qty' => (int)$product->min_wholesale_qty,
                'weight_grams'      => (int)$product->weight_grams,
                'short_description' => $product->short_description,
                'description'       => $product->description,
                'stock'             => (int)$product->stock_qty,
                'images'            => $imagePaths,
                'category'          => [
                    'id'   => (int)$product->category_id,
                    'name' => $product->category_name
                ],
                'brand'             => [
                    'id'   => (int)$product->brand_id,
                    'name' => $product->brand_name
                ]
            ]
        ]);
    }
}
