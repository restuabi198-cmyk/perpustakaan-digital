<?php

namespace App\Console\Commands;

use App\Models\Loan;
use App\Notifications\LoanDueReminder;
use Illuminate\Console\Command;

class SendLoanDueReminders extends Command
{
    protected $signature = 'loans:send-due-reminders';

    protected $description = 'Kirim email pengingat ke anggota yang peminjamannya mendekati jatuh tempo';

    public function handle(): int
    {
        $daysBefore = config('perpustakaan.notification.reminder_days_before_due');
        $targetDate = now()->addDays($daysBefore)->toDateString();

        $loans = Loan::with(['user', 'book'])
            ->where('status', 'approved')
            ->where('reminder_sent', false)
            ->whereDate('due_date', $targetDate)
            ->get();

        foreach ($loans as $loan) {
            $loan->user->notify(new LoanDueReminder($loan));
            $loan->update(['reminder_sent' => true]);
        }

        $this->info("Reminder terkirim ke {$loans->count()} peminjaman.");

        return self::SUCCESS;
    }
}