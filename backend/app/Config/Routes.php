<?php

use CodeIgniter\Router\RouteCollection;

/** @var RouteCollection $routes */
$routes->get('/', 'Home::index');

$routes->group('api/v1', function($routes) {
    // Authentication endpoints
    $routes->post('auth/register', 'AuthController::register');
    $routes->post('auth/login', 'AuthController::login');

    // Protected auth test endpoint
    $routes->get('test-auth', 'Home::index', ['filter' => 'auth']);

    // Catalog endpoints
    $routes->get('products', 'ProductController::index');
    $routes->get('products/(:segment)', 'ProductController::show/$1');

    // CMS Public endpoints
    $routes->get('banners', 'CmsController::listBanners');
    $routes->get('blogs', 'CmsController::listBlogs');
    $routes->get('blogs/(:segment)', 'CmsController::showBlog/$1');

    // Secure Customer Checkout & B2B endpoints
    $routes->group('customer', ['filter' => 'auth:customer'], function($routes) {
        $routes->post('checkout', 'OrderController::checkout');
        $routes->post('payment/verify', 'OrderController::verifyPayment');
        
        // Wholesaler / RFQ endpoints
        $routes->post('apply-dealer', 'RfqController::applyDealer');
        $routes->post('rfqs', 'RfqController::createRfq');
        $routes->get('rfqs', 'RfqController::listDealerRfqs');
    });

    // Secure Admin endpoints
    $routes->group('admin', ['filter' => 'auth:admin,manager'], function($routes) {
        $routes->get('dealers/applications', 'Admin\RfqAdminController::listDealerApplications');
        $routes->post('dealers/applications/(:num)/resolve', 'Admin\RfqAdminController::resolveApplication/$1');
        $routes->get('rfqs', 'Admin\RfqAdminController::listAllRfqs');
        $routes->post('rfqs/(:num)/quote', 'Admin\RfqAdminController::submitRfqQuote/$1');

        // CMS Admin CRUD endpoints
        $routes->post('banners', 'Admin\CmsAdminController::createBanner');
        $routes->put('banners/(:num)', 'Admin\CmsAdminController::updateBanner/$1');
        $routes->delete('banners/(:num)', 'Admin\CmsAdminController::deleteBanner/$1');
        
        $routes->post('blogs', 'Admin\CmsAdminController::createBlog');
        $routes->put('blogs/(:num)', 'Admin\CmsAdminController::updateBlog/$1');
        $routes->delete('blogs/(:num)', 'Admin\CmsAdminController::deleteBlog/$1');
    });
});
