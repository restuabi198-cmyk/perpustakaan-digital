<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Category>
 */
class CategoryFactory extends Factory
{
    protected $model = Category::class;

    public function definition(): array
    {
        $categories = [
            'Sastra', 'Fiksi', 'Non-Fiksi', 'Sejarah', 'Teknologi',
            'Sains', 'Agama', 'Biografi', 'Pendidikan', 'Anak-Anak',
            'Komik', 'Kesehatan', 'Bisnis', 'Filsafat', 'Psikologi'
        ];
        
        $name = fake()->unique()->randomElement($categories);

        return [
            'name' => $name,
            'slug' => Str::slug($name),
            'description' => fake()->sentence(),
            'icon' => fake()->randomElement(['📚', '🔬', '💻', '🏛️', '🎭', '🌍', '🧮', '⚕️', '⚖️', '🎨', '📖', '🎓']),
            'color' => fake()->hexColor(),
            'is_active' => true,
        ];
    }
}
