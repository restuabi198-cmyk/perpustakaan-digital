<?php

namespace Database\Seeders;

use App\Models\Book;
use App\Models\Category;
use App\Models\Loan;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Create Users
        User::factory()->create([
            'name' => 'Admin Perpustakaan',
            'email' => 'admin@perpus.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        $petugas = User::factory()->count(3)->create([
            'password' => Hash::make('password'),
            'role' => 'petugas',
        ]);

        $members = User::factory()->count(20)->create([
            'password' => Hash::make('password'),
            'role' => 'member',
            'member_id' => fn () => 'MBR-'.fake()->unique()->numerify('####'),
        ]);

        // 2. Create Categories & Books
        $categories = Category::factory()->count(10)->create();

        $books = Book::factory()->count(50)->recycle($categories)->create();

        // 3. Create Loans
        foreach ($members as $member) {
            // Each member has 0 to 5 loans
            $loanCount = fake()->numberBetween(0, 5);
            if ($loanCount > 0) {
                Loan::factory()
                    ->count($loanCount)
                    ->recycle($member)
                    ->recycle($books)
                    ->create();
            }
        }
    }
}
