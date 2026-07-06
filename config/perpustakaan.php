<?php

return [
    // Modul Sirkulasi
    'loan' => [
        'duration_days' => env('LOAN_DURATION_DAYS', 7),
        'max_active_loans' => env('LOAN_MAX_ACTIVE', 3),
    ],

    // Modul Manajemen Denda
    'fine' => [
        'rate_per_day' => env('FINE_RATE_PER_DAY', 1000), // Rupiah
    ],

    // Modul Notifikasi
    'notification' => [
        'reminder_days_before_due' => env('REMINDER_DAYS_BEFORE_DUE', 2),
    ],
];