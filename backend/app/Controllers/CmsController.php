<?php

namespace App\Controllers;

use CodeIgniter\RESTful\ResourceController;
use App\Models\BannerModel;
use App\Models\BlogModel;

class CmsController extends ResourceController
{
    protected $format = 'json';

    /**
     * Retrieve all active homepage banners sorted by sort order.
     * GET /api/v1/banners
     */
    public function listBanners()
    {
        $bannerModel = new BannerModel();
        $banners = $bannerModel->where('active', 1)
                               ->orderBy('sort_order', 'ASC')
                               ->findAll();

        return $this->respond([
            'status' => 'success',
            'data'   => [
                'banners' => $banners
            ]
        ]);
    }

    /**
     * Retrieve all published blogs with author metadata.
     * GET /api/v1/blogs
     */
    public function listBlogs()
    {
        $db = \Config\Database::connect();
        
        $blogs = $db->table('blogs')
            ->select('blogs.id, blogs.title, blogs.slug, blogs.featured_image, blogs.created_at, admins.first_name, admins.last_name')
            ->join('users', 'users.id = blogs.author_id')
            ->join('admins', 'admins.user_id = users.id')
            ->where('blogs.status', 'published')
            ->orderBy('blogs.created_at', 'DESC')
            ->get()
            ->getResult();

        return $this->respond([
            'status' => 'success',
            'data'   => [
                'blogs' => $blogs
            ]
        ]);
    }

    /**
     * Retrieve details of a published blog post matching the slug identifier.
     * GET /api/v1/blogs/(:segment)
     */
    public function showBlog($slug = null)
    {
        if (empty($slug)) {
            return $this->respond(['status' => 'error', 'message' => 'Slug is required'], 400);
        }

        $db = \Config\Database::connect();
        $blog = $db->table('blogs')
            ->select('blogs.*, admins.first_name, admins.last_name')
            ->join('users', 'users.id = blogs.author_id')
            ->join('admins', 'admins.user_id = users.id')
            ->where('blogs.slug', $slug)
            ->where('blogs.status', 'published')
            ->get()
            ->getRow();

        if (!$blog) {
            return $this->respond(['status' => 'error', 'message' => 'Article not found'], 404);
        }

        return $this->respond([
            'status' => 'success',
            'data'   => [
                'blog' => $blog
            ]
        ]);
    }
}
