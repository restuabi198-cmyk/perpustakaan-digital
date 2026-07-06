<?php

namespace App\Notifications;

use App\Models\Loan;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class LoanDueReminder extends Notification
{
    use Queueable;

    public function __construct(public Loan $loan) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $book = $this->loan->book;
        $dueDate = $this->loan->due_date->translatedFormat('d F Y');

        return (new MailMessage)
            ->subject('Pengingat Pengembalian Buku — '.$book->title)
            ->greeting('Halo, '.$notifiable->name)
            ->line("Buku \"{$book->title}\" yang Anda pinjam akan jatuh tempo pada {$dueDate}.")
            ->line('Mohon segera dikembalikan untuk menghindari denda keterlambatan.')
            ->action('Lihat Riwayat Peminjaman', route('member.loans.history'))
            ->line('Terima kasih telah menggunakan layanan Perpustakaan Digital.');
    }
}