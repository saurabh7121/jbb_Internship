<?php

namespace App\Services;

class AuthService
{
    private static $currentUser = null;

    /**
     * Store the authenticated JWT payload user context.
     */
    public static function setUser($user)
    {
        self::$currentUser = $user;
    }

    /**
     * Retrieve the active authenticated user context.
     */
    public static function getUser()
    {
        return self::$currentUser;
    }
}
