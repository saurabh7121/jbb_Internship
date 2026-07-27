<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;

class CmsSeeder extends Seeder
{
    public function run()
    {
        // 1. Seed homepage banners
        $banners = [
            [
                'title'      => 'NEXT-GEN INTEL PROCESSORS',
                'subtitle'   => 'Power your gaming rig with unlocked 14th generation Core i7 multi-core processors.',
                'image_url'  => 'http://localhost:8080/uploads/banners/hero_circuits.png',
                'link_url'   => '/catalog',
                'sort_order' => 1,
                'active'     => 1
            ]
        ];
        $this->db->table('banners')->insertBatch($banners);

        // 2. Seed published news articles
        $blogs = [
            [
                'title'          => 'Intel 14th Gen CPUs Launch',
                'slug'           => 'intel-14th-gen-cpus-launch',
                'content'        => "Intel has officially debuted its 14th Generation desktop CPU line-up, led by the Core i7-14700K processor.\n\nBuilt on the updated Intel 7 process node, these unlocked chips bring higher turbo frequencies and expanded E-core counts to support intense multitasking, high-end rendering workloads, and smooth frame-rates during modern AAA gaming sessions. Benchmark evaluations indicate a noticeable 12% improvement in multi-threaded application tests compared to the 13th Gen models.\n\nWe recommend pairing this CPU with a Z790 chipset motherboard and high-speed DDR5 memory modules to utilize the full processing throughput.",
                'author_id'      => 1,
                'featured_image' => 'http://localhost:8080/uploads/blogs/intel_launch.png',
                'status'         => 'published'
            ],
            [
                'title'          => 'ASUS ROG RTX 4070 Ti Benchmarks',
                'slug'           => 'asus-rog-rtx-4070ti-benchmarks',
                'content'        => "NVIDIA's GeForce RTX 4070 Ti continues to dominate high-end gaming setups, and the ASUS ROG Strix edition represents the pinnacle of cooling design.\n\nIn our benchmark tests, the triple-fan shroud kept GPU core temperatures under 62°C even under 100% processing load. Utilizing DLSS 3.0 frame generation and third-generation Ray Tracing cores, the 4070 Ti achieves over 140 FPS at 1440p resolution in Cyberpunk 2077 with ray tracing set to ultra.\n\nThis card represents the ideal price-to-performance sweet spot for enthusiast custom rigs.",
                'author_id'      => 1,
                'featured_image' => 'http://localhost:8080/uploads/blogs/gpu_benchmark.png',
                'status'         => 'published'
            ]
        ];
        $this->db->table('blogs')->insertBatch($blogs);
    }
}
