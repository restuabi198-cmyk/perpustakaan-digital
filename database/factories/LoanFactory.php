<?php

namespace Database\Factories;

use App\Models\Book;
use App\Models\Loan;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Carbon;

/**
 * @extends Factory<Loan>
 */
class LoanFactory extends Factory
{
    protected $model = Loan::class;

    public function definition(): array
    {
        $loanDate = fake()->dateTimeBetween('-2 months', 'now');
        $dueDate = Carbon::instance($loanDate)->addDays(7);
        $status = fake()->randomElement(['pending', 'approved', 'returned', 'overdue']);

        $returnedAt = null;
        if ($status === 'returned') {
            $returnedAt = fake()->dateTimeBetween($loanDate, 'now');
        }

        return [
            'user_id' => User::factory()->state(['role' => 'member']),
            'book_id' => Book::factory(),
            'approved_by' => in_array($status, ['approved', 'returned', 'overdue']) ? User::factory()->state(['role' => 'petugas']) : null,
            'loan_date' => $loanDate,
            'due_date' => $dueDate,
            'returned_at' => $returnedAt,
            'status' => $status,
            'fine' => $status === 'overdue' ? fake()->randomFloat(2, 1000, 50000) : 0,
            'notes' => fake()->optional(0.3)->sentence(),
        ];
    }
}
