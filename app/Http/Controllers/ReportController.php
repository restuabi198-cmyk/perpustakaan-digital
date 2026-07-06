<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Loan;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class ReportController extends Controller
{
    public function index(Request $request): InertiaResponse
    {
        $this->authorize('viewAny', Loan::class);

        [$from, $to] = $this->parseDateRange($request);
        [$summary, $bukuPalingDipinjam] = $this->buildReportData($from, $to);

        return Inertia::render('admin/laporan/index', [
            'summary' => $summary,
            'bukuPalingDipinjam' => $bukuPalingDipinjam,
            'filters' => ['from' => $from, 'to' => $to],
        ]);
    }

    /**
     * Export laporan sebagai file CSV yang bisa dibuka di Excel.
     */
    public function exportExcel(Request $request): Response
    {
        $this->authorize('viewAny', Loan::class);

        [$from, $to] = $this->parseDateRange($request);
        [$summary, $bukuPalingDipinjam] = $this->buildReportData($from, $to);

        $filename = "laporan-perpustakaan-{$from}-sd-{$to}.csv";

        // Build CSV in-memory (report size is small enough, no streaming needed)
        $rows = [];

        // BOM agar Excel mendeteksi encoding UTF-8 dengan benar
        $rows[] = "\xEF\xBB\xBF";

        $csv = function (array $cols) {
            $handle = fopen('php://memory', 'r+');
            fputcsv($handle, $cols);
            rewind($handle);
            $line = stream_get_contents($handle);
            fclose($handle);

            return $line;
        };

        $content = "\xEF\xBB\xBF";
        $content .= $csv(['LAPORAN PERPUSTAKAAN DIGITAL']);
        $content .= $csv(['Periode', "{$from} s.d. {$to}"]);
        $content .= $csv(['Dicetak', now()->format('d/m/Y H:i')]);
        $content .= $csv([]);
        $content .= $csv(['=== RINGKASAN ===']);
        $content .= $csv(['Indikator', 'Nilai']);
        $content .= $csv(['Total Peminjaman', $summary['total_peminjaman']]);
        $content .= $csv(['Total Dikembalikan', $summary['total_dikembalikan']]);
        $content .= $csv(['Sedang Dipinjam', $summary['total_aktif']]);
        $content .= $csv(['Terlambat', $summary['total_terlambat']]);
        $content .= $csv(['Total Denda (Rp)', $summary['total_denda']]);
        $content .= $csv(['Denda Belum Lunas (Rp)', $summary['denda_belum_lunas']]);
        $content .= $csv(['Total Koleksi', $summary['total_koleksi']]);
        $content .= $csv(['Koleksi Tersedia', $summary['koleksi_tersedia']]);
        $content .= $csv([]);
        $content .= $csv(['=== BUKU PALING BANYAK DIPINJAM ===']);
        $content .= $csv(['Peringkat', 'Judul Buku', 'Penulis', 'Total Dipinjam']);

        foreach ($bukuPalingDipinjam as $index => $item) {
            $content .= $csv([
                $index + 1,
                $item->book?->title ?? "Buku #{$item->book_id}",
                $item->book?->author ?? '-',
                $item->total,
            ]);
        }

        return response($content, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"$filename\"",
        ]);
    }

    /**
     * Render halaman cetak laporan (untuk Print / Save as PDF via browser).
     */
    public function printView(Request $request): Response
    {
        $this->authorize('viewAny', Loan::class);

        [$from, $to] = $this->parseDateRange($request);
        [$summary, $bukuPalingDipinjam] = $this->buildReportData($from, $to);

        $html = view('reports.laporan-print', compact('summary', 'bukuPalingDipinjam', 'from', 'to'))->render();

        return response($html, 200, ['Content-Type' => 'text/html; charset=UTF-8']);
    }

    // -------------------------------------------------------------------------
    // Helpers
    // -------------------------------------------------------------------------

    /**
     * @return array{0: string, 1: string}
     */
    private function parseDateRange(Request $request): array
    {
        $from = $request->input('from', now()->startOfMonth()->toDateString());
        $to = $request->input('to', now()->endOfMonth()->toDateString());

        return [$from, $to];
    }

    /**
     * Bangun data laporan yang dipakai bersama oleh semua action.
     *
     * @return array{0: array<string, mixed>, 1: Collection}
     */
    private function buildReportData(string $from, string $to): array
    {
        $loanQuery = Loan::whereBetween('loan_date', [$from, $to]);

        $summary = [
            'total_peminjaman' => (clone $loanQuery)->count(),
            'total_dikembalikan' => (clone $loanQuery)->where('status', 'returned')->count(),
            'total_aktif' => (clone $loanQuery)->where('status', 'approved')->count(),
            'total_terlambat' => (clone $loanQuery)->where('status', 'approved')
                ->whereDate('due_date', '<', now())->count(),
            'total_denda' => (clone $loanQuery)->sum('fine'),
            'denda_belum_lunas' => (clone $loanQuery)->where('fine', '>', 0)
                ->where('fine_paid', false)->sum('fine'),
            'total_koleksi' => Book::count(),
            'koleksi_tersedia' => Book::available()->count(),
        ];

        $bukuPalingDipinjam = Loan::with('book')
            ->whereBetween('loan_date', [$from, $to])
            ->selectRaw('book_id, count(*) as total')
            ->groupBy('book_id')
            ->orderByDesc('total')
            ->take(5)
            ->get();

        return [$summary, $bukuPalingDipinjam];
    }
}
