<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Laporan Perpustakaan — {{ $from }} s.d. {{ $to }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }

        body {
            font-family: 'Segoe UI', Arial, sans-serif;
            font-size: 12px;
            color: #1a1a1a;
            background: #fff;
            padding: 24px 32px;
        }

        /* ── Header ── */
        .report-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 2px solid #1d4ed8;
            padding-bottom: 14px;
            margin-bottom: 20px;
        }
        .report-header h1 {
            font-size: 20px;
            font-weight: 700;
            color: #1d4ed8;
            letter-spacing: -0.3px;
        }
        .report-header .meta {
            text-align: right;
            font-size: 11px;
            color: #6b7280;
            line-height: 1.6;
        }
        .period-badge {
            display: inline-block;
            background: #eff6ff;
            color: #1d4ed8;
            border: 1px solid #bfdbfe;
            border-radius: 6px;
            padding: 3px 10px;
            font-size: 11px;
            font-weight: 600;
            margin-top: 4px;
        }

        /* ── Section title ── */
        .section-title {
            font-size: 13px;
            font-weight: 700;
            color: #374151;
            margin-bottom: 10px;
            padding-left: 8px;
            border-left: 3px solid #1d4ed8;
        }

        /* ── Stat grid ── */
        .stat-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 10px;
            margin-bottom: 24px;
        }
        .stat-card {
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 12px;
            background: #f9fafb;
        }
        .stat-card .label {
            font-size: 10px;
            color: #6b7280;
            text-transform: uppercase;
            letter-spacing: 0.4px;
            margin-bottom: 4px;
        }
        .stat-card .value {
            font-size: 18px;
            font-weight: 700;
            color: #111827;
        }
        .stat-card.highlight .value { color: #dc2626; }
        .stat-card.success .value  { color: #16a34a; }
        .stat-card.info .value     { color: #1d4ed8; }

        /* ── Table ── */
        .table-wrap { border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; }
        table { width: 100%; border-collapse: collapse; }
        thead tr { background: #f3f4f6; }
        thead th {
            padding: 10px 14px;
            text-align: left;
            font-size: 10px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #6b7280;
        }
        thead th.right { text-align: right; }
        tbody tr { border-top: 1px solid #f3f4f6; }
        tbody tr:hover { background: #f9fafb; }
        tbody td { padding: 10px 14px; color: #374151; }
        tbody td.right { text-align: right; }
        .rank-badge {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            font-size: 11px;
            font-weight: 700;
        }
        .rank-1 { background: #fef9c3; color: #854d0e; }
        .rank-2 { background: #f3f4f6; color: #374151; }
        .rank-3 { background: #ffedd5; color: #9a3412; }
        .rank-n { background: #f9fafb; color: #9ca3af; }
        .loan-count {
            display: inline-block;
            background: #dbeafe;
            color: #1d4ed8;
            border-radius: 999px;
            padding: 2px 10px;
            font-size: 11px;
            font-weight: 600;
        }
        .no-data {
            text-align: center;
            padding: 28px;
            color: #9ca3af;
            font-size: 12px;
        }

        /* ── Footer ── */
        .report-footer {
            margin-top: 28px;
            padding-top: 12px;
            border-top: 1px solid #e5e7eb;
            font-size: 10px;
            color: #9ca3af;
            display: flex;
            justify-content: space-between;
        }

        /* ── Print button ── */
        .print-bar {
            position: fixed;
            bottom: 20px;
            right: 20px;
            display: flex;
            gap: 8px;
            z-index: 100;
        }
        .btn-print, .btn-close {
            padding: 10px 20px;
            border: none;
            border-radius: 8px;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        .btn-print { background: #1d4ed8; color: #fff; }
        .btn-print:hover { background: #1e40af; }
        .btn-close { background: #f3f4f6; color: #374151; }

        @media print {
            .print-bar { display: none !important; }
            body { padding: 16px; }
            @page { margin: 16mm; size: A4 portrait; }
        }
    </style>
</head>
<body>

    {{-- Print / Close buttons (hidden when printing) --}}
    <div class="print-bar">
        <button class="btn-close" onclick="window.close()">Tutup</button>
        <button class="btn-print" onclick="window.print()">🖨️ Cetak / Simpan PDF</button>
    </div>

    {{-- ── Report Header ── --}}
    <div class="report-header">
        <div>
            <h1>Laporan Perpustakaan Digital</h1>
            <p style="color:#6b7280;margin-top:4px;font-size:11px;">
                Sistem Manajemen Perpustakaan
            </p>
        </div>
        <div class="meta">
            <div>Dicetak: {{ now()->format('d M Y, H:i') }} WIB</div>
            <div class="period-badge">Periode: {{ \Carbon\Carbon::parse($from)->format('d M Y') }} – {{ \Carbon\Carbon::parse($to)->format('d M Y') }}</div>
        </div>
    </div>

    {{-- ── Ringkasan ── --}}
    <div class="section-title">Ringkasan Statistik</div>
    <div class="stat-grid">
        <div class="stat-card info">
            <div class="label">Total Peminjaman</div>
            <div class="value">{{ number_format($summary['total_peminjaman']) }}</div>
        </div>
        <div class="stat-card success">
            <div class="label">Dikembalikan</div>
            <div class="value">{{ number_format($summary['total_dikembalikan']) }}</div>
        </div>
        <div class="stat-card">
            <div class="label">Sedang Dipinjam</div>
            <div class="value">{{ number_format($summary['total_aktif']) }}</div>
        </div>
        <div class="stat-card highlight">
            <div class="label">Terlambat</div>
            <div class="value">{{ number_format($summary['total_terlambat']) }}</div>
        </div>
        <div class="stat-card">
            <div class="label">Total Denda (Rp)</div>
            <div class="value" style="font-size:15px;">{{ number_format($summary['total_denda'], 0, ',', '.') }}</div>
        </div>
        <div class="stat-card highlight">
            <div class="label">Denda Belum Lunas (Rp)</div>
            <div class="value" style="font-size:15px;">{{ number_format($summary['denda_belum_lunas'], 0, ',', '.') }}</div>
        </div>
        <div class="stat-card">
            <div class="label">Total Koleksi</div>
            <div class="value">{{ number_format($summary['total_koleksi']) }}</div>
        </div>
        <div class="stat-card success">
            <div class="label">Koleksi Tersedia</div>
            <div class="value">{{ number_format($summary['koleksi_tersedia']) }}</div>
        </div>
    </div>

    {{-- ── Buku Paling Banyak Dipinjam ── --}}
    <div class="section-title" style="margin-top:8px;">Buku Paling Banyak Dipinjam</div>
    <div class="table-wrap">
        <table>
            <thead>
                <tr>
                    <th style="width:60px;">Peringkat</th>
                    <th>Judul Buku</th>
                    <th>Penulis</th>
                    <th class="right">Total Dipinjam</th>
                </tr>
            </thead>
            <tbody>
                @forelse($bukuPalingDipinjam as $index => $item)
                    @php
                        $rankClass = match($index) {
                            0 => 'rank-1',
                            1 => 'rank-2',
                            2 => 'rank-3',
                            default => 'rank-n',
                        };
                    @endphp
                    <tr>
                        <td>
                            <span class="rank-badge {{ $rankClass }}">#{{ $index + 1 }}</span>
                        </td>
                        <td style="font-weight:600;">
                            {{ $item->book?->title ?? "Buku #{$item->book_id}" }}
                        </td>
                        <td style="color:#6b7280;">
                            {{ $item->book?->author ?? '—' }}
                        </td>
                        <td class="right">
                            <span class="loan-count">{{ $item->total }}× dipinjam</span>
                        </td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="4" class="no-data">
                            Belum ada data peminjaman pada periode ini.
                        </td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>

    {{-- ── Footer ── --}}
    <div class="report-footer">
        <span>Sistem Manajemen Perpustakaan Digital</span>
        <span>Laporan ini dicetak otomatis oleh sistem pada {{ now()->format('d M Y H:i') }} WIB</span>
    </div>

</body>
</html>
