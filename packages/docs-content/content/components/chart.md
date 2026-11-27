---
title: Chart
family: Tampilan Data
apg:
order: 9
---

# Chart (Visualisasi Grafik)

Komponen `Chart` menjadi wadah bagi 9 sub-komponen visualisasi yang mencakup 12 varian grafik (`ChartBar`, `ChartLine`, `ChartPie`, `ChartHorizontalBar`, `ChartScatter`, `ChartRadar`, `ChartGauge`, `ChartFunnel`, `ChartWaterfall`) lengkap dengan `ChartLegend`, `ChartLegendItem`, serta integrasi `Tooltip` (`createTooltipController`) dan seleksi zoom (*Brush Select Zoom*).

## 1. Grafik Batang & Tooltip Terhubung (`chart/basic`)

Gabungkan `Chart`, `ChartBar`, `ChartLegend`, dan `Tooltip` melalui `createTooltipController` (`tip.bindChart()` + `tip.bindTooltip()`) untuk menyajikan tren data harian dengan tooltip adaptif tanpa membungkus setiap batang.

::scenario{id="chart/basic" title="Grafik Batang (Bar Chart)"}

## 2. Stacked Bar & Horizontal Bar (`chart/stacked-horizontal`)

Gunakan `ChartBar` dengan `stacked={true}` untuk komposisi multi-seri bertumpuk, dan `ChartHorizontalBar` untuk perbandingan peringkat kategori maupun proporsi pita horizontal (`stacked`).

::scenario{id="chart/stacked-horizontal" title="Stacked Bar & Horizontal Bar"}

## 3. Grafik Garis, Smooth Area & Legenda Interaktif (`chart/line-area`)

Gunakan `ChartLine` dengan `area={true}`, `areaGradient={true}`, dan `smooth={true}` untuk tren multi-seri. Klik item pada `ChartLegendItem` (`interactive={true}`) untuk menyembunyikan atau menampilkan seri tertentu (`mutedSeries`).

::scenario{id="chart/line-area" title="Line & Smooth Area Chart"}

## 4. Seleksi Rentang Drag-to-Zoom (`chart/zoom-select`)

Aktifkan `zoomable={true}` pada `ChartLine`, `ChartBar`, atau `ChartWaterfall` agar pengguna dapat men-drag area plot (*brush select*) untuk memperbesar rentang data tertentu, lalu klik tombol **Reset Zoom** untuk kembali ke rentang penuh.

::scenario{id="chart/zoom-select" title="Drag-Select (Brush) Zoom & Reset"}

## 5. Pie & Donut Chart (`chart/pie-donut`)

Gunakan `ChartPie` dengan `innerRadius={0}` untuk Pie Chart penuh atau `innerRadius > 0` beserta `centerLabel` untuk Donut Chart.

::scenario{id="chart/pie-donut" title="Pie & Donut Chart"}

## 6. Scatter & Radar Chart (`chart/scatter-radar`)

Gunakan `ChartScatter` untuk memetakan distribusi korelasi titik 2D `(x, y)` dan `ChartRadar` untuk membandingkan profil performa multi-sumbu.

::scenario{id="chart/scatter-radar" title="Scatter & Radar Chart"}

## 7. Gauge, Funnel & Waterfall Chart (`chart/gauge-funnel-waterfall`)

Gunakan `ChartGauge` untuk indikator pencapaian target SLA/KPI, `ChartFunnel` untuk tahapan konversi bertingkat, dan `ChartWaterfall` untuk jembatan perubahan kumulatif laba/rugi.

::scenario{id="chart/gauge-funnel-waterfall" title="Gauge, Funnel & Waterfall Chart"}

## Referensi API

::api{component="Chart"}

::api{component="ChartBar"}

::api{component="ChartLine"}

::api{component="ChartPie"}

::api{component="ChartHorizontalBar"}

::api{component="ChartScatter"}

::api{component="ChartRadar"}

::api{component="ChartGauge"}

::api{component="ChartFunnel"}

::api{component="ChartWaterfall"}

::api{component="ChartLegend"}

::api{component="ChartLegendItem"}

## Interaksi Keyboard & Aksesibilitas

::keyboard{component="chart"}

## Status Verifikasi E2E

::status{component="chart"}
