<?php

namespace App\Http\Requests;

use App\Models\Ebook;
use Illuminate\Foundation\Http\FormRequest;

class StoreEbookRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->can('create', Ebook::class);
    }

    /**
     * Prepare the data for validation.
     *
     * Form mengirim book_id sebagai string kosong ("") saat "Tidak dikaitkan"
     * dipilih. Normalisasi ke null agar rule `exists` tidak gagal secara keliru.
     */
    protected function prepareForValidation(): void
    {
        if ($this->book_id === '') {
            $this->merge(['book_id' => null]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return [
            'book_id' => ['nullable', 'exists:books,id'],
            'title' => ['required', 'string', 'max:255'],
            'author' => ['required', 'string', 'max:255'],
            // File e-book disimpan di disk "local" (private), hanya PDF/EPUB, maks. 50MB.
            'ebook_file' => ['required', 'file', 'mimes:pdf,epub', 'max:51200'],
            'cover_image' => ['nullable', 'image', 'max:2048'],
            'is_active' => ['boolean'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'ebook_file.required' => 'File e-book wajib diunggah.',
            'ebook_file.mimes' => 'File e-book harus berformat PDF atau EPUB.',
            'ebook_file.max' => 'Ukuran file e-book maksimal 50MB.',
            'cover_image.image' => 'Sampul harus berupa file gambar.',
            'cover_image.max' => 'Ukuran sampul maksimal 2MB.',
            'book_id.exists' => 'Buku terkait tidak ditemukan.',
        ];
    }
}
