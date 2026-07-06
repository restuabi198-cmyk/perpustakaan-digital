<?php

use App\Models\Book;
use App\Models\Loan;
use App\Models\User;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function reportAdmin(): User
{
    return User::factory()->create(['role' => 'admin']);
}

function reportPetugas(): User
{
    return User::factory()->create(['role' => 'petugas']);
}

function reportMember(): User
{
    return User::factory()->create(['role' => 'member']);
}

$periodFilters = ['from' => now()->startOfMonth()->toDateString(), 'to' => now()->endOfMonth()->toDateString()];

// ---------------------------------------------------------------------------
// Authorization
// ---------------------------------------------------------------------------

test('guests cannot access the laporan index', function () {
    $this->get(route('admin.laporan.index'))->assertRedirect(route('login'));
});

test('guests cannot access the excel export', function () {
    $this->get(route('admin.laporan.export.excel'))->assertRedirect(route('login'));
});

test('guests cannot access the print view', function () {
    $this->get(route('admin.laporan.export.print'))->assertRedirect(route('login'));
});

test('member cannot access the laporan index', function () {
    $this->actingAs(reportMember())
        ->get(route('admin.laporan.index'))
        ->assertForbidden();
});

test('member cannot access the excel export', function () {
    $this->actingAs(reportMember())
        ->get(route('admin.laporan.export.excel'))
        ->assertForbidden();
});

test('member cannot access the print view', function () {
    $this->actingAs(reportMember())
        ->get(route('admin.laporan.export.print'))
        ->assertForbidden();
});

// ---------------------------------------------------------------------------
// Laporan index
// ---------------------------------------------------------------------------

test('admin can view the laporan index with summary data', function () use ($periodFilters) {
    Book::factory()->count(3)->create(['is_active' => true, 'stock' => 5]);
    Loan::factory()->count(4)->create(['status' => 'returned']);

    $this->actingAs(reportAdmin())
        ->get(route('admin.laporan.index', $periodFilters))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin/laporan/index')
            ->has('summary')
            ->has('bukuPalingDipinjam')
            ->has('filters')
        );
});

test('petugas can view the laporan index', function () use ($periodFilters) {
    $this->actingAs(reportPetugas())
        ->get(route('admin.laporan.index', $periodFilters))
        ->assertOk();
});

test('laporan summary contains correct keys', function () use ($periodFilters) {
    $this->actingAs(reportAdmin())
        ->get(route('admin.laporan.index', $periodFilters))
        ->assertInertia(fn ($page) => $page
            ->has('summary.total_peminjaman')
            ->has('summary.total_dikembalikan')
            ->has('summary.total_aktif')
            ->has('summary.total_terlambat')
            ->has('summary.total_denda')
            ->has('summary.denda_belum_lunas')
            ->has('summary.total_koleksi')
            ->has('summary.koleksi_tersedia')
        );
});

// ---------------------------------------------------------------------------
// Excel Export
// ---------------------------------------------------------------------------

test('admin can download the excel export', function () use ($periodFilters) {
    $response = $this->actingAs(reportAdmin())
        ->get(route('admin.laporan.export.excel', $periodFilters));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'text/csv; charset=UTF-8');
    expect($response->headers->get('Content-Disposition'))->toContain('.csv');
});

test('petugas can download the excel export', function () use ($periodFilters) {
    $this->actingAs(reportPetugas())
        ->get(route('admin.laporan.export.excel', $periodFilters))
        ->assertOk();
});

test('excel export contains loan summary data', function () {
    $from = now()->startOfMonth()->toDateString();
    $to = now()->endOfMonth()->toDateString();

    Loan::factory()->count(3)->create([
        'status' => 'returned',
        'loan_date' => now(),
        'fine' => 5000,
        'fine_paid' => false,
    ]);

    $response = $this->actingAs(reportAdmin())
        ->get(route('admin.laporan.export.excel', compact('from', 'to')));

    $response->assertOk();
    $response->assertSee('LAPORAN PERPUSTAKAAN DIGITAL');
    $response->assertSee('Total Peminjaman');
    $response->assertSee('Total Denda');
    $response->assertSee('BUKU PALING BANYAK DIPINJAM');
});

test('excel filename includes the date range', function () use ($periodFilters) {
    $response = $this->actingAs(reportAdmin())
        ->get(route('admin.laporan.export.excel', $periodFilters));

    $disposition = $response->headers->get('Content-Disposition') ?? '';
    expect($disposition)->toContain($periodFilters['from']);
    expect($disposition)->toContain($periodFilters['to']);
});

// ---------------------------------------------------------------------------
// Print View
// ---------------------------------------------------------------------------

test('admin can access the print view', function () use ($periodFilters) {
    $response = $this->actingAs(reportAdmin())
        ->get(route('admin.laporan.export.print', $periodFilters));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'text/html; charset=UTF-8');
});

test('petugas can access the print view', function () use ($periodFilters) {
    $this->actingAs(reportPetugas())
        ->get(route('admin.laporan.export.print', $periodFilters))
        ->assertOk();
});

test('print view contains report content', function () {
    $from = now()->startOfMonth()->toDateString();
    $to = now()->endOfMonth()->toDateString();

    Loan::factory()->count(2)->create(['status' => 'returned', 'loan_date' => now()]);

    $response = $this->actingAs(reportAdmin())
        ->get(route('admin.laporan.export.print', compact('from', 'to')));

    $content = $response->getContent();

    expect($content)->toContain('Laporan Perpustakaan Digital');
    expect($content)->toContain('Ringkasan Statistik');
    expect($content)->toContain('Buku Paling Banyak Dipinjam');
    expect($content)->toContain('window.print()');
});

test('print view reflects the correct period in the page', function () {
    $from = '2026-01-01';
    $to = '2026-01-31';

    $response = $this->actingAs(reportAdmin())
        ->get(route('admin.laporan.export.print', compact('from', 'to')));

    $content = $response->getContent();
    // Check the formatted date appears somewhere in the document
    expect($content)->toContain('01 Jan 2026');
    expect($content)->toContain('31 Jan 2026');
});
