<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;

class CatalogSeeder extends Seeder
{
    public function run()
    {
        // 1. Seed Categories
        $categories = [
            [
                'id'          => 1,
                'parent_id'   => null,
                'name'        => 'Components',
                'slug'        => 'components',
                'description' => 'Core PC components and accessories'
            ],
            [
                'id'          => 2,
                'parent_id'   => 1,
                'name'        => 'Graphics Cards',
                'slug'        => 'graphics-cards',
                'description' => 'NVIDIA and AMD graphics cards'
            ],
            [
                'id'          => 3,
                'parent_id'   => 1,
                'name'        => 'Processors',
                'slug'        => 'processors',
                'description' => 'Intel Core and AMD Ryzen CPUs'
            ],
            [
                'id'          => 4,
                'parent_id'   => 1,
                'name'        => 'Motherboards',
                'slug'        => 'motherboards',
                'description' => 'Intel and AMD compatible motherboards'
            ],
            [
                'id'          => 5,
                'parent_id'   => 1,
                'name'        => 'Memory (RAM)',
                'slug'        => 'memory-ram',
                'description' => 'DDR4 and DDR5 memory modules'
            ]
        ];
        $this->db->table('categories')->insertBatch($categories);

        // 2. Seed Brands
        $brands = [
            [
                'id'          => 1,
                'name'        => 'NVIDIA',
                'slug'        => 'nvidia',
                'description' => 'NVIDIA Corporation graphics architectures'
            ],
            [
                'id'          => 2,
                'name'        => 'ASUS',
                'slug'        => 'asus',
                'description' => 'ASUS ROG and TUF gaming series'
            ],
            [
                'id'          => 3,
                'name'        => 'Intel',
                'slug'        => 'intel',
                'description' => 'Intel microprocessors and technologies'
            ],
            [
                'id'          => 4,
                'name'        => 'AMD',
                'slug'        => 'amd',
                'description' => 'AMD Ryzen processors and Radeon graphics cards'
            ],
            [
                'id'          => 5,
                'name'        => 'Corsair',
                'slug'        => 'corsair',
                'description' => 'Corsair PC components and gaming RAM'
            ]
        ];
        $this->db->table('brands')->insertBatch($brands);

        // 3. Seed Products
        $products = [
            [
                'id'                => 1,
                'category_id'       => 2,
                'brand_id'          => 2,
                'name'              => 'ASUS ROG Strix RTX 4070 Ti',
                'slug'              => 'asus-rog-strix-rtx-4070-ti',
                'sku'               => 'GPU-AS-4070TI',
                'short_description' => 'Premium ASUS ROG Strix NVIDIA GeForce RTX 4070 Ti 12GB GDDR6X',
                'description'       => 'The ROG Strix GeForce RTX 4070 Ti brings a whole new meaning to going with the flow. Inside and out, every element of the card gives the monstrous GPU headroom to breathe freely and achieve ultimate performance.',
                'retail_price'      => 82000.00,
                'wholesale_price'   => 74000.00,
                'min_wholesale_qty' => 5,
                'weight_grams'      => 1800,
                'is_active'         => 1
            ],
            [
                'id'                => 2,
                'category_id'       => 3,
                'brand_id'          => 3,
                'name'              => 'Intel Core i7-14700K Processor',
                'slug'              => 'intel-core-i7-14700k-processor',
                'sku'               => 'CPU-IN-14700K',
                'short_description' => 'Intel Core i7-14700K 20-Core Desktop CPU',
                'description'       => 'Intel Core i7-14700K desktop processor. Featuring Intel Turbo Boost Max Technology 3.0, and PCIe 5.0 & 4.0 support, DDR5 and DDR4 support, unlocked 14th Gen Intel Core desktop processors are optimized for gamers and productivity.',
                'retail_price'      => 39500.00,
                'wholesale_price'   => 35500.00,
                'min_wholesale_qty' => 10,
                'weight_grams'      => 80,
                'is_active'         => 1
            ],
            [
                'id'                => 3,
                'category_id'       => 5,
                'brand_id'          => 5,
                'name'              => 'Corsair Vengeance RGB DDR5 32GB 6000MHz',
                'slug'              => 'corsair-vengeance-rgb-ddr5-32gb-6000mhz',
                'sku'               => 'RAM-CS-DDR5-32G',
                'short_description' => 'Corsair Vengeance RGB DDR5 32GB (2x16GB) 6000MHz C36 RAM kit',
                'description'       => 'Corsair Vengeance RGB DDR5 memory delivers DDR5 performance, higher frequencies, and greater capacities optimized for Intel motherboards while illuminating your PC with dynamic, individually addressable ten-zone RGB lighting.',
                'retail_price'      => 11500.00,
                'wholesale_price'   => 9800.00,
                'min_wholesale_qty' => 15,
                'weight_grams'      => 150,
                'is_active'         => 1
            ],
            [
                'id'                => 4,
                'category_id'       => 4,
                'brand_id'          => 2,
                'name'              => 'ASUS ROG Maximus Z790 Hero',
                'slug'              => 'asus-rog-maximus-z790-hero',
                'sku'               => 'MBD-AS-Z790H',
                'short_description' => 'ASUS ROG Maximus Z790 Hero LGA 1700 ATX Motherboard',
                'description'       => 'Intel Z790 LGA 1700 ATX motherboard with 20+1 power stages, DDR5 support, five M.2 slots, PCIe 5.0 NVMe SSD slot, Thunderbolt 4 ports, and WiFi 6E capabilities.',
                'retail_price'      => 58000.00,
                'wholesale_price'   => 52000.00,
                'min_wholesale_qty' => 5,
                'weight_grams'      => 2200,
                'is_active'         => 1
            ]
        ];
        $this->db->table('products')->insertBatch($products);

        // 4. Seed Product Images
        $images = [
            [
                'product_id' => 1,
                'image_path' => '/uploads/products/rog_rtx_4070ti_primary.png',
                'is_primary' => 1,
                'sort_order' => 0
            ],
            [
                'product_id' => 2,
                'image_path' => '/uploads/products/intel_i7_14700k_primary.png',
                'is_primary' => 1,
                'sort_order' => 0
            ],
            [
                'product_id' => 3,
                'image_path' => '/uploads/products/corsair_ram_32g_primary.png',
                'is_primary' => 1,
                'sort_order' => 0
            ],
            [
                'product_id' => 4,
                'image_path' => '/uploads/products/z790_hero_primary.png',
                'is_primary' => 1,
                'sort_order' => 0
            ]
        ];
        $this->db->table('product_images')->insertBatch($images);

        // 5. Seed Inventory Levels
        $inventories = [
            [
                'product_id'          => 1,
                'stock_qty'           => 12,
                'low_stock_threshold' => 3,
                'location_bin'        => 'BIN-A3'
            ],
            [
                'product_id'          => 2,
                'stock_qty'           => 45,
                'low_stock_threshold' => 10,
                'location_bin'        => 'BIN-B1'
            ],
            [
                'product_id'          => 3,
                'stock_qty'           => 100,
                'low_stock_threshold' => 15,
                'location_bin'        => 'BIN-C5'
            ],
            [
                'product_id'          => 4,
                'stock_qty'           => 8,
                'low_stock_threshold' => 2,
                'location_bin'        => 'BIN-D2'
            ]
        ];
        $this->db->table('inventory')->insertBatch($inventories);
    }
}
