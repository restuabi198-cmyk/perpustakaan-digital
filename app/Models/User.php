<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;

/**
 * @property int $id
 * @property string $name
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property string $role
 * @property string|null $member_id
 * @property string|null $phone
 * @property string|null $address
 * @property string|null $avatar
 * @property bool $member_status
 * @property int|null $verified_by
 */
#[Fillable(['name', 'email', 'password', 'role', 'member_id', 'member_status', 'phone', 'address', 'avatar', 'verified_by'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, PasskeyAuthenticatable, TwoFactorAuthenticatable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'verified_at' => 'datetime',
        ];
    }

    public function loans(): HasMany
    {
        return $this->hasMany(Loan::class);
    }

    /**
     * Generate a unique, deterministic member ID from the user's auto-increment PK.
     *
     * Format: MBR-{YYYY}-{id:05d}  e.g. MBR-2026-00042
     * The user's primary key is already unique, so no retry loop is needed.
     */
    public static function generateMemberId(int $userId): string
    {
        return sprintf('MBR-%s-%05d', now()->format('Y'), $userId);
    }

    /**
     * Auto-assign member_id after a member is created so the auto-increment ID is available.
     */
    protected static function booted(): void
    {
        static::created(function (User $user) {
            if ($user->role === 'member' && ! $user->member_id) {
                $user->updateQuietly(['member_id' => static::generateMemberId($user->id)]);
            }
        });
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isPetugas(): bool
    {
        return $this->role === 'petugas';
    }

    public function isMember(): bool
    {
        return $this->role === 'member';
    }
}
