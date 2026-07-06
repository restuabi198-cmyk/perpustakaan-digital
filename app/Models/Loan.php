<?php

namespace App\Models;

use Database\Factories\LoanFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property int $book_id
 * @property int|null $approved_by
 * @property Carbon $loan_date
 * @property Carbon $due_date
 * @property Carbon|null $returned_at
 * @property string $status
 * @property float $fine
 * @property string|null $notes
 * @property string|null $rejection_reason
 * @property int $extension_count
 * @property Carbon|null $extended_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'user_id', 'book_id', 'approved_by', 'loan_date', 'due_date',
    'returned_at', 'status', 'fine', 'fine_paid', 'fine_paid_at',
    'reminder_sent', 'notes', 'rejection_reason', 'extension_count', 'extended_at'
])]
class Loan extends Model
{
    /** @use HasFactory<LoanFactory> */
    use HasFactory;

    /**
     * Accessor tambahan yang wajib ikut terkirim ke frontend (Inertia/JSON).
     * Tanpa ini, $loan->is_overdue dan $loan->calculated_fine hanya bisa
     * diakses di sisi PHP, tapi tidak pernah sampai ke React.
     */
    protected $appends = ['is_overdue', 'calculated_fine'];

    protected function casts(): array
    {
        return [
            'loan_date' => 'date',
            'due_date' => 'date',
            'returned_at' => 'date',
            'fine' => 'decimal:2',
            'fine_paid' => 'boolean',
            'fine_paid_at' => 'datetime',
            'reminder_sent' => 'boolean',
            'extension_count' => 'integer',
            'extended_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function book(): BelongsTo
    {
        return $this->belongsTo(Book::class);
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function getIsOverdueAttribute(): bool
    {
        if ($this->status !== 'approved') {
            return false;
        }

        return now()->startOfDay()->gt($this->due_date);
    }

    public function getCalculatedFineAttribute(): float
    {
        if (! $this->is_overdue) {
            return 0;
        }

        $daysOverdue = (int) abs(now()->startOfDay()->diffInDays($this->due_date));
        $ratePerDay = config('perpustakaan.fine.rate_per_day', 1000);

        return $daysOverdue * $ratePerDay;

    }

    /** @param Builder<Loan> $query */
    public function scopePending(Builder $query): Builder
    {
        return $query->where('status', 'pending');
    }

    /** @param Builder<Loan> $query */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', 'approved');
    }

    /** @param Builder<Loan> $query */
    public function scopeUnpaidFine(Builder $query): Builder
    {
        return $query->where('fine', '>', 0)->where('fine_paid', false);
    }
}