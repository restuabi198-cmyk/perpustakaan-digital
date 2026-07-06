<?php

namespace App\Policies;

use App\Models\Loan;
use App\Models\User;

class LoanPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdmin() || $user->isPetugas();
    }

    public function view(User $user, Loan $loan): bool
    {
        return $user->isAdmin() || $user->isPetugas() || $user->id === $loan->user_id;
    }

    public function create(User $user): bool
    {
        return $user->isMember();
    }

    public function update(User $user, Loan $loan): bool
    {
        return $user->isAdmin() || $user->isPetugas();
    }

    public function approve(User $user, Loan $loan): bool
    {
        return $user->isAdmin() || $user->isPetugas();
    }

    public function returnBook(User $user, Loan $loan): bool
    {
        return $user->isAdmin() || $user->isPetugas();
    }
}
