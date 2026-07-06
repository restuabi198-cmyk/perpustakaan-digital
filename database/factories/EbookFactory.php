<?php

namespace Database\Factories;

use App\Models\Ebook;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Ebook>
 */
class EbookFactory extends Factory
{
    protected $model = Ebook::class;

    public function definition(): array
    {
        return [
            'book_id' => null,
            'title' => fake()->sentence(3),
            'author' => fake()->name(),
            'file_path' => 'ebooks/files/'.fake()->uuid().'.pdf',
            'file_size' => fake()->numberBetween(100_000, 20_000_000),
            'cover_image' => null,
            'is_active' => true,
        ];
    }
}
