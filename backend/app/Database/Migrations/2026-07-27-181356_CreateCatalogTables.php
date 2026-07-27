<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateCatalogTables extends Migration
{
    public function up()
    {
        // 1. Categories Table (Handles nesting)
        $this->forge->addField([
            'id'          => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'parent_id'   => ['type' => 'INT', 'unsigned' => true, 'null' => true, 'default' => null],
            'name'        => ['type' => 'VARCHAR', 'constraint' => '100'],
            'slug'        => ['type' => 'VARCHAR', 'constraint' => '100'],
            'description' => ['type' => 'TEXT', 'null' => true],
            'is_active'   => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 1],
            'created_at'  => ['type' => 'TIMESTAMP', 'null' => true, 'default' => null], // Will set default in DB
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addUniqueKey('slug');
        // Self referencing FK
        $this->forge->addForeignKey('parent_id', 'categories', 'id', 'CASCADE', 'SET NULL');
        $this->forge->createTable('categories');

        // 2. Brands Table
        $this->forge->addField([
            'id'          => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'name'        => ['type' => 'VARCHAR', 'constraint' => '100'],
            'slug'        => ['type' => 'VARCHAR', 'constraint' => '100'],
            'logo_path'   => ['type' => 'VARCHAR', 'constraint' => '255', 'null' => true],
            'description' => ['type' => 'TEXT', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addUniqueKey('slug');
        $this->forge->createTable('brands');

        // 3. Products Table
        $this->forge->addField([
            'id'                => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'category_id'       => ['type' => 'INT', 'unsigned' => true],
            'brand_id'          => ['type' => 'INT', 'unsigned' => true],
            'name'              => ['type' => 'VARCHAR', 'constraint' => '255'],
            'slug'              => ['type' => 'VARCHAR', 'constraint' => '255'],
            'sku'               => ['type' => 'VARCHAR', 'constraint' => '100'],
            'short_description' => ['type' => 'TEXT', 'null' => true],
            'description'       => ['type' => 'LONGTEXT', 'null' => true],
            'retail_price'      => ['type' => 'DECIMAL', 'constraint' => '12,2'],
            'wholesale_price'   => ['type' => 'DECIMAL', 'constraint' => '12,2'],
            'min_wholesale_qty' => ['type' => 'INT', 'unsigned' => true, 'default' => 10],
            'weight_grams'      => ['type' => 'INT', 'unsigned' => true, 'default' => 0],
            'is_active'         => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 1],
            'created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
            'updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
            'deleted_at'        => ['type' => 'TIMESTAMP', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addUniqueKey('slug');
        $this->forge->addUniqueKey('sku');
        $this->forge->addForeignKey('category_id', 'categories', 'id', 'CASCADE', 'RESTRICT');
        $this->forge->addForeignKey('brand_id', 'brands', 'id', 'CASCADE', 'RESTRICT');
        $this->forge->createTable('products');

        // 4. Product Images Table
        $this->forge->addField([
            'id'         => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'product_id' => ['type' => 'INT', 'unsigned' => true],
            'image_path' => ['type' => 'VARCHAR', 'constraint' => '255'],
            'is_primary' => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 0],
            'sort_order' => ['type' => 'INT', 'default' => 0],
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addForeignKey('product_id', 'products', 'id', 'CASCADE', 'CASCADE');
        $this->forge->createTable('product_images');

        // 5. Inventory Table (1-to-1 extension of products)
        $this->forge->addField([
            'product_id'          => ['type' => 'INT', 'unsigned' => true],
            'stock_qty'           => ['type' => 'INT', 'default' => 0],
            'low_stock_threshold' => ['type' => 'INT', 'default' => 5],
            'location_bin'        => ['type' => 'VARCHAR', 'constraint' => '50', 'null' => true],
        ]);
        $this->forge->addPrimaryKey('product_id');
        $this->forge->addForeignKey('product_id', 'products', 'id', 'CASCADE', 'CASCADE');
        $this->forge->createTable('inventory');
    }

    public function down()
    {
        $this->forge->dropTable('inventory');
        $this->forge->dropTable('product_images');
        $this->forge->dropTable('products');
        $this->forge->dropTable('brands');
        $this->forge->dropTable('categories');
    }
}
