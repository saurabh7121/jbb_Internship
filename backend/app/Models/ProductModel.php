<?php

namespace App\Models;

use CodeIgniter\Model;

class ProductModel extends Model
{
    protected $table = 'products';
    protected $primaryKey = 'id';
    protected $allowedFields = [
        'category_id', 'brand_id', 'name', 'slug', 'sku', 
        'short_description', 'description', 'retail_price', 
        'wholesale_price', 'min_wholesale_qty', 'weight_grams', 
        'is_active', 'deleted_at'
    ];
    protected $useTimestamps = true;
    protected $createdField  = 'created_at';
    protected $updatedField  = 'updated_at';
    protected $deletedField  = 'deleted_at';
}
