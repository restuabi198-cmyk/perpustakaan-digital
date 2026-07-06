<?php

namespace Database\Factories;

use App\Models\Book;
use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Book>
 */
class BookFactory extends Factory
{
    protected $model = Book::class;

    public function definition(): array
    {
        $indonesianTitles = [
            'Laskar Pelangi', 'Bumi Manusia', 'Cantik Itu Luka', 'Pulang', 'Ronggeng Dukuh Paruk',
            'Ayat-Ayat Cinta', 'Perahu Kertas', 'Negeri 5 Menara', 'Tetralogi Buru', 'Hujan',
            'Bintang', 'Matahari', 'Bulan', 'Bumi', 'Dilan: Dia adalah Dilanku Tahun 1990',
            'Gadis Kretek', 'Garis Waktu', 'Orang-Orang Biasa', 'Senja di Jakarta', 'Max Havelaar',
            'Sitti Nurbaya', 'Salah Asuhan', 'Tenggelamnya Kapal Van der Wijck', 'Robohnya Surau Kami',
            'Arok Dedes', 'Sang Pemimpi', 'Edensor', 'Madre', 'Supernova: Ksatria, Puteri, dan Bintang Jatuh',
            'Filosofi Kopi', 'Aroma Karsa', 'Sepotong Hati yang Baru', 'Rindu', 'Hujan Bulan Juni',
            'Cerita Calon Arang', 'O', 'Seperti Dendam, Rindu Harus Dibayar Tuntas', 'Lelaki Harimau',
            'Amba', 'Laut Bercerita', 'Rahvayana', 'Tuhan Maha Asyik', 'Gus Dur',
            'Biografi Soekarno', 'Sejarah Indonesia Modern', 'Pengantar Ilmu Hukum', 'Ekonomi Pembangunan'
        ];

        $indonesianAuthors = [
            'Andrea Hirata', 'Pramoedya Ananta Toer', 'Eka Kurniawan', 'Tere Liye', 'Ahmad Fuadi',
            'Habiburrahman El Shirazy', 'Dee Lestari', 'Pidi Baiq', 'Ratih Kumala', 'Seno Gumira Ajidarma',
            'Mochtar Lubis', 'Marah Rusli', 'Abdul Muis', 'Hamka', 'A.A. Navis',
            'Sapardi Djoko Damono', 'Goenawan Mohamad', 'Leila S. Chudori', 'Sujiwo Tejo', 'Emha Ainun Nadjib'
        ];

        $indonesianPublishers = [
            'Gramedia Pustaka Utama', 'Mizan', 'Bentang Pustaka', 'Republika Penerbit', 'Erlangga',
            'Penerbit Buku Kompas', 'GagasMedia', 'Penerbit Andi', 'Elex Media Komputindo', 'Pustaka Al-Kautsar'
        ];

        $stock = fake()->numberBetween(1, 15);

        return [
            'category_id' => Category::factory(),
            'title' => fake()->randomElement($indonesianTitles),
            'author' => fake()->randomElement($indonesianAuthors),
            'publisher' => fake()->randomElement($indonesianPublishers),
            'isbn' => fake()->isbn13(),
            'year' => fake()->numberBetween(1980, 2023),
            'description' => fake()->paragraphs(3, true),
            'stock' => $stock,
            'total_stock' => $stock + fake()->numberBetween(0, 5),
            'pages' => fake()->numberBetween(100, 800),
            'language' => 'Indonesia',
            'location' => 'Rak '.fake()->randomLetter().'-'.fake()->numberBetween(1, 10),
            'is_active' => true,
        ];
    }
}
