<?php

namespace App\Policies;

use App\Models\Ebook;
use App\Models\User;

class EbookPolicy
{
    /**
     * Determine whether the user can view any models (admin listing).
     */
    public function viewAny(User $user): bool
    {
        return $user->isAdmin() || $user->isPetugas();
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Ebook $ebook): bool
    {
        return $user->isAdmin() || $user->isPetugas();
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->isAdmin() || $user->isPetugas();
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Ebook $ebook): bool
    {
        return $user->isAdmin() || $user->isPetugas();
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Ebook $ebook): bool
    {
        return $user->isAdmin();
    }
}
