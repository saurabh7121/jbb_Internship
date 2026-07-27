<?php

namespace App\Controllers\Admin;

use CodeIgniter\RESTful\ResourceController;
use App\Models\BannerModel;
use App\Models\BlogModel;
use App\Services\AuthService;
use Exception;

class CmsAdminController extends ResourceController
{
    protected $format = 'json';

    // --- Banners Administrative CRUD ---

    /**
     * Create a new homepage banner.
     * POST /api/v1/admin/banners
     */
    public function createBanner()
    {
        $rules = [
            'title'      => 'required|min_length[3]|max_length[150]',
            'subtitle'   => 'permit_empty|max_length[255]',
            'image_url'  => 'required',
            'link_url'   => 'permit_empty',
            'sort_order' => 'permit_empty|integer',
            'active'     => 'permit_empty|in_list[0,1]'
        ];

        if (!$this->validate($rules)) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Validation failed',
                'errors'  => $this->validator->getErrors()
            ], 422);
        }

        $bannerModel = new BannerModel();
        $bannerModel->insert([
            'title'      => $this->request->getVar('title'),
            'subtitle'   => $this->request->getVar('subtitle'),
            'image_url'  => $this->request->getVar('image_url'),
            'link_url'   => $this->request->getVar('link_url'),
            'sort_order' => $this->request->getVar('sort_order') ?? 0,
            'active'     => $this->request->getVar('active') ?? 1
        ]);

        return $this->respondCreated([
            'status'  => 'success',
            'message' => 'Banner slide created successfully'
        ]);
    }

    /**
     * Update an existing homepage banner.
     * PUT /api/v1/admin/banners/{id}
     */
    public function updateBanner($id = null)
    {
        if (empty($id)) {
            return $this->respond(['status' => 'error', 'message' => 'Banner ID is required'], 400);
        }

        $bannerModel = new BannerModel();
        $banner = $bannerModel->find($id);
        if (!$banner) {
            return $this->respond(['status' => 'error', 'message' => 'Banner slide not found'], 404);
        }

        $rules = [
            'title'      => 'permit_empty|min_length[3]|max_length[150]',
            'subtitle'   => 'permit_empty|max_length[255]',
            'image_url'  => 'permit_empty',
            'link_url'   => 'permit_empty',
            'sort_order' => 'permit_empty|integer',
            'active'     => 'permit_empty|in_list[0,1]'
        ];

        if (!$this->validate($rules)) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Validation failed',
                'errors'  => $this->validator->getErrors()
            ], 422);
        }

        $data = $this->request->getJSON(true) ?? $this->request->getRawInput();
        $fields = ['title', 'subtitle', 'image_url', 'link_url', 'sort_order', 'active'];
        
        $updateData = [];
        foreach ($fields as $field) {
            if (isset($data[$field])) {
                $updateData[$field] = $data[$field];
            }
        }

        if (!empty($updateData)) {
            $bannerModel->update($id, $updateData);
        }

        return $this->respond([
            'status'  => 'success',
            'message' => 'Banner slide updated successfully'
        ]);
    }

    /**
     * Delete an existing homepage banner.
     * DELETE /api/v1/admin/banners/{id}
     */
    public function deleteBanner($id = null)
    {
        if (empty($id)) {
            return $this->respond(['status' => 'error', 'message' => 'Banner ID is required'], 400);
        }

        $bannerModel = new BannerModel();
        if (!$bannerModel->find($id)) {
            return $this->respond(['status' => 'error', 'message' => 'Banner slide not found'], 404);
        }

        $bannerModel->delete($id);

        return $this->respond([
            'status'  => 'success',
            'message' => 'Banner slide deleted successfully'
        ]);
    }

    // --- Blogs Administrative CRUD ---

    /**
     * Create a new blog post.
     * POST /api/v1/admin/blogs
     */
    public function createBlog()
    {
        $currentUser = AuthService::getUser();
        if (!$currentUser) {
            return $this->respond(['status' => 'error', 'message' => 'Unauthorized'], 401);
        }

        $rules = [
            'title'          => 'required|min_length[5]|max_length[255]',
            'slug'           => 'required|alpha_dash|is_unique[blogs.slug]',
            'content'        => 'required',
            'featured_image' => 'permit_empty',
            'status'         => 'required|in_list[draft,published,archived]'
        ];

        if (!$this->validate($rules)) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Validation failed',
                'errors'  => $this->validator->getErrors()
            ], 422);
        }

        $blogModel = new BlogModel();
        $blogModel->insert([
            'title'          => $this->request->getVar('title'),
            'slug'           => $this->request->getVar('slug'),
            'content'        => $this->request->getVar('content'),
            'author_id'      => $currentUser->sub,
            'featured_image' => $this->request->getVar('featured_image'),
            'status'         => $this->request->getVar('status')
        ]);

        return $this->respondCreated([
            'status'  => 'success',
            'message' => 'Blog post created successfully'
        ]);
    }

    /**
     * Update an existing blog post.
     * PUT /api/v1/admin/blogs/{id}
     */
    public function updateBlog($id = null)
    {
        if (empty($id)) {
            return $this->respond(['status' => 'error', 'message' => 'Blog ID is required'], 400);
        }

        $blogModel = new BlogModel();
        $blog = $blogModel->find($id);
        if (!$blog) {
            return $this->respond(['status' => 'error', 'message' => 'Blog post not found'], 404);
        }

        $rules = [
            'title'          => 'permit_empty|min_length[5]|max_length[255]',
            'slug'           => "permit_empty|alpha_dash|is_unique[blogs.slug,id,{$id}]",
            'content'        => 'permit_empty',
            'featured_image' => 'permit_empty',
            'status'         => 'permit_empty|in_list[draft,published,archived]'
        ];

        if (!$this->validate($rules)) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Validation failed',
                'errors'  => $this->validator->getErrors()
            ], 422);
        }

        $data = $this->request->getJSON(true) ?? $this->request->getRawInput();
        $fields = ['title', 'slug', 'content', 'featured_image', 'status'];

        $updateData = [];
        foreach ($fields as $field) {
            if (isset($data[$field])) {
                $updateData[$field] = $data[$field];
            }
        }

        if (!empty($updateData)) {
            $blogModel->update($id, $updateData);
        }

        return $this->respond([
            'status'  => 'success',
            'message' => 'Blog post updated successfully'
        ]);
    }

    /**
     * Delete an existing blog post.
     * DELETE /api/v1/admin/blogs/{id}
     */
    public function deleteBlog($id = null)
    {
        if (empty($id)) {
            return $this->respond(['status' => 'error', 'message' => 'Blog ID is required'], 400);
        }

        $blogModel = new BlogModel();
        if (!$blogModel->find($id)) {
            return $this->respond(['status' => 'error', 'message' => 'Blog post not found'], 404);
        }

        $blogModel->delete($id);

        return $this->respond([
            'status'  => 'success',
            'message' => 'Blog post deleted successfully'
        ]);
    }
}
