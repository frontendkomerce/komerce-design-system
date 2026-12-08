# Date, Overlay & Accessibility Primitives (`core-date`, `core-overlay`, `core-tooltip`, `core-toaster`, `core-a11y`)

Seluruh paket `@km-design-system/{react,vue3,svelte,vue2,angular}` dibangun di atas **3-Tier Pure Headless Architecture**:

1. **Tier 1 (`core-*.ts`)**: Fungsi TypeScript murni untuk state, kalkulasi geometri/tanggal, manajemen overlay/tooltip, dan atribut WAI-ARIA 1.2 — **100% SSR-safe**, **0% CSS/Tailwind**, dan **0 hardcoded dummy data**.
2. **Tier 2 (`adapter-*.ts`, `runtime-*.ts` & `bindControllerProps`)**: Adapter reaktivitas native masing-masing framework (React `useSyncExternalStore`, Vue 3 `shallowRef` + `onScopeDispose`, Svelte reactive stores, Vue 2 `Vue.observable`, Angular `@Input`/`@Output`) serta jembatan sinkronisasi controlled/uncontrolled props (`bindControllerProps`).
3. **Tier 3 (`src/components/*.lite.tsx`)**: Komponen UI deklaratif berukuran ringkas ($\le 80$ baris) yang memetakan Design Tokens ke struktur DOM.

Halaman ini mendokumentasikan primitif Tier 1 & Tier 2 untuk **Date & Calendar (`core-date`)**, **Overlay, Dialog, Tooltip & Toaster Controller (`core-overlay`, `core-tooltip`, `core-toaster`, `useOverlay`, `createTooltipController`)**, **Tabs & Roving Keyboard Focus (`core-a11y`)**, serta **Controllable State & Class Utilities** yang dapat Anda impor langsung dari `@km-design-system/*`.

---

## 1. Headless Date & Natural-Language Parser (`core-date`)

Komponen `<DatePicker />` dan `<TimePicker />` ditenagai oleh mesin tanggal UTC bebas-timezone-drift serta parser bahasa alami dwibahasa (**Bahasa Indonesia & Bahasa Inggris**).

### A. Natural-Language Date Parser (`parseDateInput`)

`parseDateInput(raw, fallbackYear?, fallbackMonth?, todayProp?)` menerjemahkan ekspresi teks bebas maupun tanggal terformat menjadi `{ year, month, day } | null`:

| Kategori Ekspresi | Contoh Input Valid (ID & EN) | Hasil Resolusi |
| :--- | :--- | :--- |
| **Relatif Harian** | `"hari ini"`, `"today"`, `"now"`, `"besok"`, `"tomorrow"`, `"kemarin"`, `"yesterday"` | Tanggal hari ini / $+1$ hari / $-1$ hari |
| **Offset $N$ Hari / Minggu / Bulan** | `"3 hari lagi"`, `"in 3 days"`, `"5 hari yang lalu"`, `"2 minggu lagi"`, `"in 2 weeks"`, `"minggu depan"`, `"bulan depan"`, `"3 bulan lagi"` | Menghitung offset kalender UTC secara presisi |
| **Hari Kerja Berikutnya** | `"hari senin"`, `"hari jumat"`, `"next monday"`, `"next friday"` | Tanggal hari tersebut pada siklus 1–7 hari ke depan |
| **Format ISO & Numerik** | `"2026-08-17"`, `"17/08/2026"`, `"17-08-2026"` | Mendeteksi `YYYY-MM-DD`, `DD/MM/YYYY`, dan `MM/DD/YYYY` dengan clamping jumlah hari bulan terkait (termasuk tahun kabisat) |
| **Nama Bulan (ID & EN)** | `"17 Agustus 2026"`, `"17 Agu 2026"`, `"August 17, 2026"`, `"10 Mei 2026"` | Mendukung singkatan & nama bulan Indonesia (`Mei`, `Agu`, `Okt`, `Des`) maupun Inggris |

```ts
import {
  parseDateInput,
  parseTimeInput,
  buildCalendarPanel,
  createDatePickerFormatArg,
} from '@km-design-system/react';

// 1. Parse ekspresi bahasa alami Indonesia / Inggris dengan referensi today opsional
const parsed = parseDateInput('3 hari lagi', 2026, 8, '2026-08-01');
// -> { year: 2026, month: 8, day: 4 }

// 2. Parse input waktu 24 jam atau 12 jam (AM/PM)
const time = parseTimeInput('02:30:15 PM');
// -> { hour: 14, minute: 30, second: 15, period: 'PM' }

// 3. Bangun matriks sel kalender 35/42 hari lengkap dengan status range & roving tabIndex
const panel = buildCalendarPanel(2026, 8, {
  rangeStartKey: 20260810,
  rangeEndKey: 20260817,
  todayKey: 20260810,
});
// panel.cells -> Array<{ key, day, month, year, isOutside, isToday, isSelected, isFocused, tabIndex, isRangeStart, isRangeEnd, isInRange }>
```

### B. Konteks Callback `DatePickerFormatArg` (`hint` & `displayValue`)

Pada `<DatePicker />`, prop `hint` dan `displayValue` menerima string statis maupun fungsi callback `(date: DatePickerFormatArg) => string`. Objek `date` merupakan instance `Date` standar JavaScript (sehingga Anda bisa langsung memanggil `date.toLocaleDateString('id-ID', ...)` atau `Intl.DateTimeFormat`) yang diperkaya dengan properti `DatePickerValueContext`:

```ts
export interface DatePickerValueContext {
  year: number;            // Tahun terpilih (misal 2026)
  month: number;           // Bulan terpilih 1..12
  day: number;             // Tanggal terpilih 1..31
  iso: string;             // String ISO ('2026-08-17', '2026-08', atau '2026')
  formatted: string;       // Label human-readable ('August 17, 2026')
  time: string;            // Waktu pendamping ('00:00:00')
  startDate: Date | null;  // Instance Date awal (mode="range" / "single")
  endDate: Date | null;    // Instance Date akhir (mode="range")
  range: string;           // Rentang terformat ('August 10, 2026 – August 17, 2026')
  mode: 'single' | 'range' | 'month' | 'year';
  hasValue: boolean;       // true jika user sudah memilih tanggal
}
```

### C. Contoh `DatePicker` Multi-Mode, Natural-Language & Custom `displayValue`/`hint` di 5 Framework

::: code-group

```tsx [React]
import React, { useState } from 'react';
import { DatePicker, TimePicker, type DatePickerFormatArg } from '@km-design-system/react';

export function ShippingSchedulePicker() {
  const [pickupDate, setPickupDate] = useState('2026-08-17');
  const [pickupTime, setPickupTime] = useState('14:30');
  const [reportRange, setReportRange] = useState('2026-08-10 – 2026-08-17');

  const formatIdDate = (d: DatePickerFormatArg) =>
    d.hasValue
      ? d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
      : '';

  return (
    <div className="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
      <DatePicker
        label="Tanggal Pickup (Editable ID/EN)"
        placeholder="Ketik 'besok', '3 hari lagi', atau '17 Agu 2026'"
        today="2026-08-14"
        editable
        showHint
        value={pickupDate}
        onValueChange={setPickupDate}
        displayValue={formatIdDate}
        hint={(d) => (d.hasValue ? `ISO: ${d.iso} • Jam: ${pickupTime} WIB` : 'Mendukung bahasa alami ID & EN.')}
      />
      <TimePicker
        label="Jam Pickup"
        format="HH:mm"
        editable
        value={pickupTime}
        onValueChange={setPickupTime}
      />
      <DatePicker
        mode="range"
        label="Periode Laporan"
        value={reportRange}
        onValueChange={setReportRange}
        showHint
        hint={(d) => (d.endDate ? `Rentang aktif: ${d.range}` : 'Pilih tanggal akhir rentang.')}
      />
    </div>
  );
}
```

```vue [Vue 3]
<script setup lang="ts">
import { ref } from 'vue';
import { DatePicker, TimePicker, type DatePickerFormatArg } from '@km-design-system/vue3';

const pickupDate = ref('2026-08-17');
const pickupTime = ref('14:30');
const reportRange = ref('2026-08-10 – 2026-08-17');

const formatIdDate = (d: DatePickerFormatArg) =>
  d.hasValue
    ? d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
    : '';

const formatHint = (d: DatePickerFormatArg) =>
  d.hasValue ? `ISO: ${d.iso} • Jam: ${pickupTime.value} WIB` : 'Mendukung bahasa alami ID & EN.';
</script>

<template>
  <div class="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
    <DatePicker
      label="Tanggal Pickup (Editable ID/EN)"
      placeholder="Ketik 'besok', '3 hari lagi', atau '17 Agu 2026'"
      today="2026-08-14"
      :editable="true"
      :show-hint="true"
      :value="pickupDate"
      :display-value="formatIdDate"
      :hint="formatHint"
      @value-change="pickupDate = $event"
    />
    <TimePicker
      label="Jam Pickup"
      format="HH:mm"
      :editable="true"
      :value="pickupTime"
      @value-change="pickupTime = $event"
    />
    <DatePicker
      mode="range"
      label="Periode Laporan"
      :value="reportRange"
      :show-hint="true"
      @value-change="reportRange = $event"
    />
  </div>
</template>
```

```svelte [Svelte]
<script lang="ts">
  import { DatePicker, TimePicker, type DatePickerFormatArg } from '@km-design-system/svelte';

  let pickupDate = $state('2026-08-17');
  let pickupTime = $state('14:30');
  let reportRange = $state('2026-08-10 – 2026-08-17');

  const formatIdDate = (d: DatePickerFormatArg) =>
    d.hasValue
      ? d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
      : '';
</script>

<div class="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
  <DatePicker
    label="Tanggal Pickup (Editable ID/EN)"
    placeholder="Ketik 'besok', '3 hari lagi', atau '17 Agu 2026'"
    today="2026-08-14"
    editable={true}
    showHint={true}
    value={pickupDate}
    displayValue={formatIdDate}
    hint={(d) => (d.hasValue ? `ISO: ${d.iso} • Jam: ${pickupTime} WIB` : 'Mendukung bahasa alami ID & EN.')}
    onValueChange={(v) => (pickupDate = v)}
  />
  <TimePicker
    label="Jam Pickup"
    format="HH:mm"
    editable={true}
    value={pickupTime}
    onValueChange={(v) => (pickupTime = v)}
  />
  <DatePicker
    mode="range"
    label="Periode Laporan"
    value={reportRange}
    showHint={true}
    onValueChange={(v) => (reportRange = v)}
  />
</div>
```

```vue [Vue 2]
<script>
import { DatePicker, TimePicker } from '@km-design-system/vue2';

export default {
  components: { DatePicker, TimePicker },
  data() {
    return {
      pickupDate: '2026-08-17',
      pickupTime: '14:30',
      reportRange: '2026-08-10 – 2026-08-17',
    };
  },
  methods: {
    formatIdDate(d) {
      return d.hasValue
        ? d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
        : '';
    },
    formatHint(d) {
      return d.hasValue ? `ISO: ${d.iso} • Jam: ${this.pickupTime} WIB` : 'Mendukung bahasa alami ID & EN.';
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
    <DatePicker
      label="Tanggal Pickup (Editable ID/EN)"
      placeholder="Ketik 'besok', '3 hari lagi', atau '17 Agu 2026'"
      today="2026-08-14"
      :editable="true"
      :show-hint="true"
      :value="pickupDate"
      :display-value="formatIdDate"
      :hint="formatHint"
      @value-change="pickupDate = $event"
    />
    <TimePicker
      label="Jam Pickup"
      format="HH:mm"
      :editable="true"
      :value="pickupTime"
      @value-change="pickupTime = $event"
    />
    <DatePicker
      mode="range"
      label="Periode Laporan"
      :value="reportRange"
      :show-hint="true"
      @value-change="reportRange = $event"
    />
  </div>
</template>
```

```ts [Angular]
import { Component } from '@angular/core';
import { DatePickerModule, TimePickerModule, type DatePickerFormatArg } from '@km-design-system/angular';

@Component({
  selector: 'app-shipping-schedule-picker',
  standalone: true,
  imports: [DatePickerModule, TimePickerModule],
  template: `
    <div class="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
      <kd-date-picker
        label="Tanggal Pickup (Editable ID/EN)"
        placeholder="Ketik 'besok', '3 hari lagi', atau '17 Agu 2026'"
        today="2026-08-14"
        [editable]="true"
        [showHint]="true"
        [value]="pickupDate"
        [displayValue]="formatIdDate"
        [hint]="formatHint"
        (onValueChange)="pickupDate = $event"
      ></kd-date-picker>
      <kd-time-picker
        label="Jam Pickup"
        format="HH:mm"
        [editable]="true"
        [value]="pickupTime"
        (onValueChange)="pickupTime = $event"
      ></kd-time-picker>
      <kd-date-picker
        mode="range"
        label="Periode Laporan"
        [value]="reportRange"
        [showHint]="true"
        (onValueChange)="reportRange = $event"
      ></kd-date-picker>
    </div>
  `,
})
export class ShippingSchedulePickerComponent {
  pickupDate = '2026-08-17';
  pickupTime = '14:30';
  reportRange = '2026-08-10 – 2026-08-17';

  formatIdDate = (d: DatePickerFormatArg) =>
    d.hasValue
      ? d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
      : '';

  formatHint = (d: DatePickerFormatArg) =>
    d.hasValue ? `ISO: ${d.iso} • Jam: ${this.pickupTime} WIB` : 'Mendukung bahasa alami ID & EN.';
}
```

:::

### D. Tabel Referensi Fungsi `core-date`

| Fungsi | Signature | Deskripsi |
| :--- | :--- | :--- |
| `parseDateInput` | `(raw: string, fallbackYear?: number \| string, fallbackMonth?: number, todayProp?: string) => { year, month, day } \| null` | Mem-parsing input tanggal natural-language dwibahasa (ID/EN), format ISO (`YYYY-MM-DD`), slash (`DD/MM/YYYY`), dan nama bulan menjadi objek tanggal kalender. |
| `buildCalendarPanel` | `(year: number, month: number, opts?: { selectedKey?, rangeStartKey?, rangeEndKey?, todayKey?, focusedDay?, tabbable?, idPrefix?, showPrev?, showNext? }) => CalendarPanel` | Menghasilkan struktur 1 panel bulan kalender beserta 35/42 `CalendarCell` (termasuk leading/trailing days, highlight rentang tanggal, dan roving `tabIndex`). |
| `getCalendarDays` | `(year?: number, month?: number) => { year, month, daysInMonth, leadingBlanks, leadingDays, days, trailingDays, monthLabel, monthShortLabel }` | Menghitung jumlah hari dalam bulan, hari pertama (`0..6`), dan daftar angka hari bulan sebelum/sesudahnya secara UTC-safe. |
| `getMonthGridEntries` | `(selectedMonth?: number) => MonthGridEntry[]` | Menghasilkan 12 item grid bulan (`Jan`..`Dec`) untuk `mode="month"`. |
| `getYearGridEntries` | `(selectedYear?: number, baseYear?: number) => YearGridEntry[]` | Menghasilkan 9 item grid tahun ($3\times 3$) untuk `mode="year"`. |
| `shiftYearMonth` | `(year: number, month: number, delta: number) => { year: number; month: number }` | Menggeser bulan maju/mundur sebanyak `delta` bulan dengan penanganan pergantian tahun otomatis. |
| `resolveToday` | `(today?: string, now?: Date) => { year: number; month: number; day: number }` | Memvalidasi string ISO `YYYY-MM-DD` sebagai tanggal referensi hari ini atau fallback ke tanggal sistem saat ini. |
| `toDateKey` | `(year: number, month: number, day: number) => number` | Mengonversi tanggal menjadi integer `YYYYMMDD` (misal `20260817`) untuk perbandingan `<` / `>` / `===` yang cepat. |
| `formatHumanDate` | `(year?: number, month?: number, day?: number) => string` | Memformat tanggal menjadi `'Month DD, YYYY'` (misal `'August 17, 2026'`). |
| `formatDateDisplay` | `(year?: number, month?: number, day?: number, displayValue?: string) => string` | Mengembalikan `displayValue` jika tersedia, atau fallback ke `'YYYY-MM-DD'`. |
| `createDatePickerFormatArg` | `(ctx: DatePickerValueContext) => DatePickerFormatArg` | Membuat instance `Date` yang diperkaya dengan properti `DatePickerValueContext` untuk callback `hint` dan `displayValue`. |
| `parseTimeInput` | `(text?: string \| null) => { hour: number; minute: number; second: number; period?: 'AM' \| 'PM' } \| null` | Mem-parsing string waktu `'HH:mm'`, `'HH:mm:ss'`, maupun format 12 jam `'hh:mm AM/PM'`. |
| `formatTimeDisplay` | `(hour: number, minute: number, second?: number, format?: 'HH:mm' \| 'HH:mm:ss', use12Hours?: boolean) => string` | Memformat angka jam, menit, dan detik menjadi string waktu terstandarisasi. |
| `isDateDisabled` | `(date: { year, month, day }, opts?: { minDate?, maxDate?, today?, minDateKey?, maxDateKey?, disabledDate? }) => boolean` | Mengecek apakah suatu tanggal berada di luar batas `minDate` / `maxDate` (mendukung ISO maupun ekspresi `"today"` / `"hari ini"`) atau dinonaktifkan oleh predikat `disabledDate({ year, month, day, iso, weekday })`. |
| `isTimeDisabled` / `toTimeSeconds` | `(time: { hour, minute, second? }, opts?: { minTime?, maxTime?, disabledTime? }) => boolean` | Mengecek apakah kombinasi jam, menit, dan detik berada di luar batas `minTime` / `maxTime` (mis. `'09:00'`..`'17:00'`) atau dinonaktifkan oleh `disabledTime({ hour, minute, second, iso })`. |
| `getPaginationEntries` | `(current?: number, total?: number) => PaginationEntry[]` | Menghasilkan deret tombol nomor halaman dan ellipsis (`...`) otomatis untuk `<Pagination />`. |
| `getBreadcrumbItems` | `<T>(items: T[], collapsed?: boolean) => Array<T & { originalIndex: number; isEllipsis?: boolean }>` | Menciutkan daftar breadcrumb $>4$ item menjadi `[first, '...', secondLast, last]` saat `collapsed={true}`. |

---

## 2. Headless Overlay, Tooltip Controller, Tabs & Keyboard Navigation (`core-overlay`, `core-tooltip` & `core-a11y`)

Seluruh komponen overlay (`Dialog`, `Tooltip`, `Toast`, `Toaster`) dan grup navigasi (`Tabs`, `ToggleGroup`, `DatePicker` grid, `InputDropdown`, `InputOTP`) mematuhi spesifikasi **WAI-ARIA 1.2** menggunakan primitif bebas-framework berikut:

| Fungsi | Signature | Deskripsi |
| :--- | :--- | :--- |
| `createTooltipController` | `<T = unknown>(options?: { position?: 'top' \| 'bottom' \| 'left' \| 'right'; align?: 'start' \| 'center' \| 'end' }) => TooltipController<T>` | Controller reaktif untuk berbagi satu `<Tooltip />` floating di banyak elemen pemicu (`bindTrigger(data)`) atau titik grafik (`bindChart()` / `handlePointHover`), lengkap dengan `store`, `subscribeChanges`, `getSnapshot()`, `show(anchor, data, overrides?)`, `hide()`, dan `bindTooltip(overrides?)`. |
| `createDialogState` | `(options?: DialogStateOptions)` | Menghasilkan `{ isOpen, titleId, descriptionId, getBackdropProps, getContentProps, getTitleProps, getDescriptionProps }` lengkap dengan atribut `role="dialog" \| "alertdialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`, serta kontrol `closeOnBackdropClick`, `closeOnEscape`, `preventClose`, `onInteractOutside`, dan `onEscapeKeyDown`. |
| `createTabsState` | `<T extends { id: string }>(options: { tabs: T[]; activeId?: string; onSelect?: (id: string) => void })` | Menghasilkan `{ activeId, getTabListProps, getTabTriggerProps, getTabPanelProps }` dengan `role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `aria-controls`, `hidden`, dan *roving `tabIndex`* (`0` untuk aktif, `-1` untuk non-aktif). |
| `createTooltipState` | `(options?: { id?: string }) => { id, getTriggerProps, getContentProps }` | Menghubungkan elemen pemicu (`aria-describedby`) dengan bubble `role="tooltip"`. |
| `handleGroupKeyDown` | `(event: { key?: string; preventDefault?: () => void; currentTarget?: unknown; target?: unknown }) => void` | Menangani *roving focus* keyboard (`ArrowRight`, `ArrowDown`, `ArrowLeft`, `ArrowUp`, `Home`, `End`) pada container `[role="tablist"]` atau `[role="group"]` dengan **melewati elemen yang `disabled` / `aria-disabled="true"`**. |
| `handleRovingFocus` | `(event, currentIndex: number, totalItems: number, onSelect: (index: number) => void) => void` | Menghitung indeks item berikutnya saat tombol panah/Home/End ditekan dan memindahkan fokus DOM secara aman. |
| `getNextRovingIndex` | `(key: string, currentIndex: number, totalItems: number) => number` | Fungsi murni yang menghitung indeks fokus berikutnya (wrapping melingkar `0 .. totalItems - 1`) atau `-1` jika tombol bukan navigasi. |
| `getGridKeyTarget` / `handleGridKeyDown` | `(key: string, shiftKey: boolean \| undefined, current: { year, month, day }) => GridDateTarget \| null` | Navigasi keyboard grid kalender WAI-ARIA: `ArrowLeft/Right` ($\pm 1$ hari), `ArrowUp/Down` ($\pm 7$ hari), `Home/End` (awal/akhir minggu), `PageUp/PageDown` ($\pm 1$ bulan), dan `Shift+PageUp/PageDown` ($\pm 1$ tahun). |
| `createFocusTrap` | `(container: A11yElement \| null \| undefined, options?: { returnFocus?: unknown }) => () => void` | Menjebak siklus `Tab` / `Shift+Tab` di dalam modal dan mengembalikan fokus ke pemicu saat fungsi cleanup dipanggil. Isi `returnFocus` dengan pemicu bila halaman dibuat `inert` sebelum trap dipasang, karena `inert` melepas fokus dari pemicu. |
| `registerClickOutside` | `(element: A11yElement \| null \| undefined, onOutsideClick: () => void) => () => void` | Mendaftarkan listener `mousedown` level dokumen untuk menutup pop-over/tooltip saat user klik di luar area elemen. |
| `findTypeaheadMatch` | `(labels: readonly string[], query: string, fromIndex?: number) => number` | Pencocokan prefix typeahead 500ms WAI-ARIA combobox/listbox (termasuk cycling huruf berulang seperti `"cc"`). |
| `focusElementSafely` | `(el: unknown) => void` | Memanggil `.focus()` hanya jika target merupakan elemen DOM yang memiliki metode `focus` (aman dijalankan di SSR). |
| `focusSiblingInput` | `(event: unknown, offset: number) => void` | Memindahkan fokus ke elemen `<input>` tetangga pada offset $+1$ atau $-1$ (digunakan oleh `InputOTP`). |

### A. Decoupled & Shared Tooltip dengan `createTooltipController` di 5 Framework

`createTooltipController<T>(options?)` memisahkan state dan posisi anchor `<Tooltip />` dari elemen pemicunya. Pola ini sangat berguna untuk:
1. **Chart Decoupled Composition (`bindChart()` + `bindTooltip()`)**: Seluruh 9 komponen `Chart*` memancarkan `onPointHover({ anchor, label, items, data })`. Dengan mengoper `{...tip.bindChart()}` ke chart dan `{...tip.bindTooltip()}` ke `<Tooltip />`, satu instance tooltip mengambang secara mulus mengikuti titik/bar yang di-hover atau difokuskan keyboard.
2. **Shared Dynamic Triggers (`bindTrigger(data)` + `bindTooltip()`)**: Puluhan baris, badge, atau tombol aksi dapat berbagi satu `<Tooltip />` dengan payload data terketik `T` tanpa menduplikasi DOM tooltip di setiap item.

| Method / Properti `createTooltipController` | Signature | Deskripsi |
| :--- | :--- | :--- |
| `store` | `OverlaySubscribableStore<TooltipSnapshot<T>>` | Store reaktif (`subscribe`, `subscribeChanges`, `getSnapshot`, `getServerSnapshot`) yang kompatibel langsung dengan React `useSyncExternalStore`, Svelte `$store`, dan RxJS/Angular. |
| `show` | `(anchor: unknown, data: T, overrides?: Partial<TooltipControllerOptions>) => void` | Membuka tooltip pada elemen DOM `anchor` dengan payload `data` serta override `position` / `align` opsional. |
| `hide` | `() => void` | Menutup tooltip aktif (`open: false`). |
| `handlePointHover` | `(event: ChartPointHoverEvent<T> \| null \| undefined) => void` | Handler `onPointHover` untuk komponen `Chart*` (otomatis mencari `[data-floating-anchor]` atau menutup tooltip saat pointer keluar). |
| `bindChart` | `() => { onPointHover: (event) => void }` | Helper spread props untuk komponen `ChartLine`, `ChartBar`, `ChartPie`, dll. |
| `bindTrigger` | `(data: T, overrides?: Partial<TooltipControllerOptions>) => { onMouseEnter, onFocus, onMouseLeave, onBlur }` | Helper spread event untuk elemen pemicu kustom agar menampilkan tooltip dengan data `data` saat hover atau fokus keyboard. |
| `bindTooltip` | `(overrides?: Record<string, unknown>) => TooltipProps` | Helper spread props untuk komponen `<Tooltip />` (termasuk sinkronisasi store internal `__store` dan `onOpenChange`). |

::: code-group

```tsx [React]
import React, { useMemo, useSyncExternalStore } from 'react';
import { ChartLine, Tooltip, Button, createTooltipController } from '@km-design-system/react';

interface MetricTip {
  label: string;
  items?: Array<{ key: string; name: string; displayValue: string; colorStyle?: string }>;
  note?: string;
}

const CHART_DATA = [
  { label: 'Jan', values: [2400000, 1800000] },
  { label: 'Feb', values: [3100000, 2200000] },
  { label: 'Mar', values: [3900000, 3000000] },
];

export function SharedTooltipDemo() {
  const tip = useMemo(() => createTooltipController<MetricTip>({ position: 'top' }), []);
  const snap = useSyncExternalStore(tip.subscribeChanges, tip.getSnapshot, tip.getServerSnapshot);

  return (
    <div className="kd:flex kd:flex-col kd:gap-4">
      <div className="kd:flex kd:gap-2">
        <Button
          variant="outline"
          size="small"
          {...tip.bindTrigger({ label: 'SLA Pengiriman', note: '98.4% paket tiba tepat waktu.' })}
        >
          Info SLA
        </Button>
        <Button
          variant="outline"
          size="small"
          {...tip.bindTrigger({ label: 'Rasio Retur', note: '1.2% (turun 0.4% dari bulan lalu).' }, { position: 'bottom' })}
        >
          Info Retur
        </Button>
      </div>

      <ChartLine
        data={CHART_DATA}
        seriesNames={['Invoice Lunas', 'Pending']}
        seriesColors={['#08A0F7', '#F59E0B']}
        area
        smooth
        chartClassName="kd:h-44"
        {...tip.bindChart()}
      />

      <Tooltip
        {...tip.bindTooltip()}
        showDot={false}
        content={
          snap.data ? (
            <div className="kd:flex kd:min-w-40 kd:flex-col kd:gap-1 kd:text-xs">
              <span className="kd:font-semibold">{snap.data.label}</span>
              {snap.data.note && <span>{snap.data.note}</span>}
              {snap.data.items?.map((item) => (
                <div key={item.key} className="kd:flex kd:justify-between kd:gap-3">
                  <span>{item.name}</span>
                  <span className="kd:font-medium">{item.displayValue}</span>
                </div>
              ))}
            </div>
          ) : null
        }
      />
    </div>
  );
}
```

```vue [Vue 3]
<script setup lang="ts">
import { onBeforeUnmount, shallowRef } from 'vue';
import { ChartLine, Tooltip, createTooltipController } from '@km-design-system/vue3';

const CHART_DATA = [
  { label: 'Jan', values: [2400000, 1800000] },
  { label: 'Feb', values: [3100000, 2200000] },
  { label: 'Mar', values: [3900000, 3000000] },
];

const tip = createTooltipController<any>({ position: 'top' });
const snap = shallowRef(tip.getSnapshot());
const unsub = tip.subscribeChanges((next) => {
  snap.value = next;
});
onBeforeUnmount(unsub);
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-4">
    <div class="kd:flex kd:gap-2">
      <button
        type="button"
        class="kd:rounded-kd-lg kd:border kd:border-border-default kd:px-3 kd:py-1.5 kd:text-xs"
        v-bind="tip.bindTrigger({ label: 'SLA Pengiriman', note: '98.4% paket tiba tepat waktu.' })"
      >
        Info SLA
      </button>
    </div>

    <ChartLine
      :data="CHART_DATA"
      :series-names="['Invoice Lunas', 'Pending']"
      :series-colors="['#08A0F7', '#F59E0B']"
      :area="true"
      :smooth="true"
      chart-class-name="kd:h-44"
      v-bind="tip.bindChart()"
    />

    <Tooltip v-bind="tip.bindTooltip()" :show-dot="false">
      <template #content>
        <div v-if="snap.data" class="kd:flex kd:min-w-40 kd:flex-col kd:gap-1 kd:text-xs">
          <span class="kd:font-semibold">{{ snap.data.label }}</span>
          <span v-if="snap.data.note">{{ snap.data.note }}</span>
          <div v-for="item in snap.data.items || []" :key="item.key" class="kd:flex kd:justify-between kd:gap-3">
            <span>{{ item.name }}</span>
            <span class="kd:font-medium">{{ item.displayValue }}</span>
          </div>
        </div>
      </template>
    </Tooltip>
  </div>
</template>
```

```svelte [Svelte]
<script lang="ts">
  import { ChartLine, Tooltip, createTooltipController } from '@km-design-system/svelte';

  const CHART_DATA = [
    { label: 'Jan', values: [2400000, 1800000] },
    { label: 'Feb', values: [3100000, 2200000] },
    { label: 'Mar', values: [3900000, 3000000] },
  ];

  const tip = createTooltipController<any>({ position: 'top' });
  const tipStore = tip.store;
</script>

<div class="kd:flex kd:flex-col kd:gap-4">
  <ChartLine
    data={CHART_DATA}
    seriesNames={['Invoice Lunas', 'Pending']}
    seriesColors={['#08A0F7', '#F59E0B']}
    area={true}
    smooth={true}
    chartClassName="kd:h-44"
    {...tip.bindChart()}
  />

  <Tooltip {...tip.bindTooltip()} showDot={false}>
    <div slot="content" class="kd:flex kd:min-w-40 kd:flex-col kd:gap-1 kd:text-xs">
      {#if $tipStore.data}
        <span class="kd:font-semibold">{$tipStore.data.label}</span>
        {#each $tipStore.data.items || [] as item (item.key)}
          <div class="kd:flex kd:justify-between kd:gap-3">
            <span>{item.name}</span>
            <span class="kd:font-medium">{item.displayValue}</span>
          </div>
        {/each}
      {/if}
    </div>
  </Tooltip>
</div>
```

```vue [Vue 2]
<script>
import { ChartLine, Tooltip, createTooltipController } from '@km-design-system/vue2';

export default {
  components: { ChartLine, Tooltip },
  data() {
    const tip = createTooltipController({ position: 'top' });
    return {
      chartData: [
        { label: 'Jan', values: [2400000, 1800000] },
        { label: 'Feb', values: [3100000, 2200000] },
        { label: 'Mar', values: [3900000, 3000000] },
      ],
      tip,
      snap: tip.getSnapshot(),
      unsub: null,
    };
  },
  created() {
    this.unsub = this.tip.subscribeChanges((next) => {
      this.snap = next;
    });
  },
  beforeDestroy() {
    if (this.unsub) this.unsub();
  },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-4">
    <ChartLine
      :data="chartData"
      :series-names="['Invoice Lunas', 'Pending']"
      :series-colors="['#08A0F7', '#F59E0B']"
      :area="true"
      :smooth="true"
      chart-class-name="kd:h-44"
      v-bind="tip.bindChart()"
    />
    <Tooltip v-bind="tip.bindTooltip()" :show-dot="false">
      <template #content>
        <div v-if="snap.data" class="kd:flex kd:min-w-40 kd:flex-col kd:gap-1 kd:text-xs">
          <span class="kd:font-semibold">{{ snap.data.label }}</span>
          <div v-for="item in snap.data.items || []" :key="item.key" class="kd:flex kd:justify-between kd:gap-3">
            <span>{{ item.name }}</span>
            <span class="kd:font-medium">{{ item.displayValue }}</span>
          </div>
        </div>
      </template>
    </Tooltip>
  </div>
</template>
```

```ts [Angular]
import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { ChartLineModule, TooltipModule, createTooltipController } from '@km-design-system/angular';

@Component({
  selector: 'app-shared-tooltip-demo',
  standalone: true,
  imports: [CommonModule, ChartLineModule, TooltipModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-4">
      <kd-chart-line
        [data]="chartData"
        [seriesNames]="['Invoice Lunas', 'Pending']"
        [seriesColors]="['#08A0F7', '#F59E0B']"
        [area]="true"
        [smooth]="true"
        chartClassName="kd:h-44"
        (onPointHover)="tip.handlePointHover($event)"
      ></kd-chart-line>

      <kd-tooltip
        [open]="snap.open"
        [anchor]="snap.anchor"
        [position]="snap.position"
        [showDot]="false"
        (onOpenChange)="!$event && tip.hide()"
      >
        <div slot="content" *ngIf="snap.data" class="kd:flex kd:min-w-40 kd:flex-col kd:gap-1 kd:text-xs">
          <span class="kd:font-semibold">{{ snap.data.label }}</span>
          <div *ngFor="let item of snap.data.items || []" class="kd:flex kd:justify-between kd:gap-3">
            <span>{{ item.name }}</span>
            <span class="kd:font-medium">{{ item.displayValue }}</span>
          </div>
        </div>
      </kd-tooltip>
    </div>
  `,
})
export class SharedTooltipDemoComponent implements OnDestroy {
  chartData = [
    { label: 'Jan', values: [2400000, 1800000] },
    { label: 'Feb', values: [3100000, 2200000] },
    { label: 'Mar', values: [3900000, 3000000] },
  ];
  tip = createTooltipController<any>({ position: 'top' });
  snap = this.tip.getSnapshot();
  private unsub = this.tip.subscribeChanges((next) => {
    this.snap = next;
  });

  ngOnDestroy(): void {
    this.unsub();
  }
}
```

:::

### B. Headless Tabs (`createTabsState`) & Roving Focus (`handleGroupKeyDown`) di 5 Framework

Anda dapat menggunakan komponen `<Tabs>`, `<TabItem>`, dan `<TabPanel>` (yang secara otomatis memanggil `handleGroupKeyDown` dengan dukungan skip tab `disabled`), atau merakit markup tab kustom sepenuhnya menggunakan `createTabsState`:

::: code-group

```tsx [React]
import React, { useState } from 'react';
import { createTabsState } from '@km-design-system/react';

const TABS = [
  { id: 'ringkasan', label: 'Ringkasan', content: 'Total 240 paket siap dikirim hari ini.' },
  { id: 'manifest', label: 'Manifest Kurir', content: '3 armada penjemputan terjadwal pukul 15:00.' },
  { id: 'retur', label: 'Klaim & Retur', content: '2 klaim asuransi menunggu verifikasi.' },
];

export function HeadlessTabsDemo() {
  const [activeId, setActiveId] = useState('ringkasan');
  const tabsState = createTabsState({
    tabs: TABS,
    activeId,
    onSelect: setActiveId,
  });

  return (
    <div className="kd:flex kd:flex-col kd:gap-3">
      <div {...tabsState.getTabListProps()} aria-label="Menu logistik" className="kd:inline-flex kd:gap-1 kd:rounded-kd-xl kd:bg-background-muted kd:p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            {...tabsState.getTabTriggerProps(t.id)}
            className="kd:rounded-kd-lg kd:px-3 kd:py-1 kd:text-sm"
          >
            {t.label}
          </button>
        ))}
      </div>
      {TABS.map((t) => (
        <div key={t.id} {...tabsState.getTabPanelProps(t.id)} className="kd:text-sm kd:text-foreground-muted">
          {t.content}
        </div>
      ))}
    </div>
  );
}
```

```vue [Vue 3]
<script setup lang="ts">
import { computed, ref } from 'vue';
import { createTabsState } from '@km-design-system/vue3';

const TABS = [
  { id: 'ringkasan', label: 'Ringkasan', content: 'Total 240 paket siap dikirim hari ini.' },
  { id: 'manifest', label: 'Manifest Kurir', content: '3 armada penjemputan terjadwal pukul 15:00.' },
  { id: 'retur', label: 'Klaim & Retur', content: '2 klaim asuransi menunggu verifikasi.' },
];

const activeId = ref('ringkasan');
const tabsState = computed(() =>
  createTabsState({
    tabs: TABS,
    activeId: activeId.value,
    onSelect: (id) => {
      activeId.value = id;
    },
  })
);
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <div
      v-bind="tabsState.getTabListProps()"
      aria-label="Menu logistik"
      class="kd:inline-flex kd:gap-1 kd:rounded-kd-xl kd:bg-background-muted kd:p-1"
      @keydown="tabsState.getTabListProps().onKeyDown($event)"
    >
      <button
        v-for="t in TABS"
        :key="t.id"
        type="button"
        v-bind="tabsState.getTabTriggerProps(t.id)"
        class="kd:rounded-kd-lg kd:px-3 kd:py-1 kd:text-sm"
        @click="tabsState.getTabTriggerProps(t.id).onClick()"
      >
        {{ t.label }}
      </button>
    </div>
    <div
      v-for="t in TABS"
      :key="t.id"
      v-bind="tabsState.getTabPanelProps(t.id)"
      class="kd:text-sm kd:text-foreground-muted"
    >
      {{ t.content }}
    </div>
  </div>
</template>
```

```svelte [Svelte]
<script lang="ts">
  import { createTabsState } from '@km-design-system/svelte';

  const TABS = [
    { id: 'ringkasan', label: 'Ringkasan', content: 'Total 240 paket siap dikirim hari ini.' },
    { id: 'manifest', label: 'Manifest Kurir', content: '3 armada penjemputan terjadwal pukul 15:00.' },
    { id: 'retur', label: 'Klaim & Retur', content: '2 klaim asuransi menunggu verifikasi.' },
  ];

  let activeId = $state('ringkasan');
  let tabsState = $derived(
    createTabsState({
      tabs: TABS,
      activeId,
      onSelect: (id) => {
        activeId = id;
      },
    })
  );
</script>

<div class="kd:flex kd:flex-col kd:gap-3">
  <div
    {...tabsState.getTabListProps()}
    aria-label="Menu logistik"
    class="kd:inline-flex kd:gap-1 kd:rounded-kd-xl kd:bg-background-muted kd:p-1"
    onkeydown={(e) => tabsState.getTabListProps().onKeyDown(e)}
  >
    {#each TABS as t (t.id)}
      <button
        type="button"
        {...tabsState.getTabTriggerProps(t.id)}
        class="kd:rounded-kd-lg kd:px-3 kd:py-1 kd:text-sm"
        onclick={() => tabsState.getTabTriggerProps(t.id).onClick()}
      >
        {t.label}
      </button>
    {/each}
  </div>
  {#each TABS as t (t.id)}
    <div {...tabsState.getTabPanelProps(t.id)} class="kd:text-sm kd:text-foreground-muted">
      {t.content}
    </div>
  {/each}
</div>
```

```vue [Vue 2]
<script>
import { createTabsState } from '@km-design-system/vue2';

const TABS = [
  { id: 'ringkasan', label: 'Ringkasan', content: 'Total 240 paket siap dikirim hari ini.' },
  { id: 'manifest', label: 'Manifest Kurir', content: '3 armada penjemputan terjadwal pukul 15:00.' },
  { id: 'retur', label: 'Klaim & Retur', content: '2 klaim asuransi menunggu verifikasi.' },
];

export default {
  data() {
    return {
      tabs: TABS,
      activeId: 'ringkasan',
    };
  },
  computed: {
    tabsState() {
      return createTabsState({
        tabs: this.tabs,
        activeId: this.activeId,
        onSelect: (id) => {
          this.activeId = id;
        },
      });
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <div
      role="tablist"
      aria-label="Menu logistik"
      class="kd:inline-flex kd:gap-1 kd:rounded-kd-xl kd:bg-background-muted kd:p-1"
      @keydown="tabsState.getTabListProps().onKeyDown"
    >
      <button
        v-for="t in tabs"
        :key="t.id"
        type="button"
        v-bind="tabsState.getTabTriggerProps(t.id)"
        class="kd:rounded-kd-lg kd:px-3 kd:py-1 kd:text-sm"
        @click="activeId = t.id"
      >
        {{ t.label }}
      </button>
    </div>
    <div
      v-for="t in tabs"
      :key="t.id"
      v-bind="tabsState.getTabPanelProps(t.id)"
      class="kd:text-sm kd:text-foreground-muted"
    >
      {{ t.content }}
    </div>
  </div>
</template>
```

```ts [Angular]
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { createTabsState } from '@km-design-system/angular';

@Component({
  selector: 'app-headless-tabs-demo',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-3">
      <div
        role="tablist"
        aria-label="Menu logistik"
        class="kd:inline-flex kd:gap-1 kd:rounded-kd-xl kd:bg-background-muted kd:p-1"
        (keydown)="onTabListKeyDown($event)"
      >
        <button
          *ngFor="let t of tabs"
          type="button"
          role="tab"
          [id]="'tab-' + t.id"
          [attr.aria-selected]="tabsState.activeId === t.id"
          [attr.aria-controls]="'panel-' + t.id"
          [tabIndex]="tabsState.activeId === t.id ? 0 : -1"
          class="kd:rounded-kd-lg kd:px-3 kd:py-1 kd:text-sm"
          (click)="selectTab(t.id)"
        >
          {{ t.label }}
        </button>
      </div>
      <div
        *ngFor="let t of tabs"
        role="tabpanel"
        [id]="'panel-' + t.id"
        [attr.aria-labelledby]="'tab-' + t.id"
        tabIndex="0"
        [hidden]="tabsState.activeId !== t.id"
        class="kd:text-sm kd:text-foreground-muted"
      >
        {{ t.content }}
      </div>
    </div>
  `,
})
export class HeadlessTabsDemoComponent {
  tabs = [
    { id: 'ringkasan', label: 'Ringkasan', content: 'Total 240 paket siap dikirim hari ini.' },
    { id: 'manifest', label: 'Manifest Kurir', content: '3 armada penjemputan terjadwal pukul 15:00.' },
    { id: 'retur', label: 'Klaim & Retur', content: '2 klaim asuransi menunggu verifikasi.' },
  ];
  activeId = 'ringkasan';
  tabsState = this.buildState();

  buildState() {
    return createTabsState({
      tabs: this.tabs,
      activeId: this.activeId,
      onSelect: (id) => this.selectTab(id),
    });
  }

  selectTab(id: string) {
    this.activeId = id;
    this.tabsState = this.buildState();
  }

  onTabListKeyDown(event: KeyboardEvent) {
    this.tabsState.getTabListProps().onKeyDown(event);
  }
}
```

:::

---

## 3. Toast Imperatif (`toast` + `<Toaster />`), `createOverlayController` & Hook Reaktif `useOverlay`

Komerce Design System menyediakan 3 tingkat ergonomi untuk mengelola **Toast** (*stacked 3D deck*, expand saat hover/fokus/`Alt+T`/`F8`, *swipe-to-dismiss* dua arah dengan *flick velocity*) dan **Dialog Konfirmasi Promise**:

1. **Global Singleton (`toast` + `<Toaster />`)**: Pasang `<Toaster />` sekali di root aplikasi dan panggil `toast.success(...)`, `toast.error(...)`, `toast.promise(...)`, atau `toast.dismissAll()` dari mana saja.
2. **Isolated Controller (`createOverlayController`)**: Instansiasi antrean toast dan state dialog terisolasi (SSR-safe, multi-instance) dengan opsi `maxToasts`, `defaultDuration`, `defaultPlacement`, `defaultShowClose`, dan `defaultTimestamp?: string | (() => string)` (default `''` — tidak memaksakan timestamp teks baku kecuali Anda memasoknya). Mendukung `overlay.confirm({ heading, description, destructive })` berbasis `Promise<boolean>` yang otomatis mengunci `preventClose: true` selama `onConfirm` async berjalan.
3. **Reactive Runtime Hook (`useOverlay`)**: Tersedia di `@km-design-system/{react,vue3,vue2}` untuk mengikat state reaktif `toast`, `queue`, dan `dialog` langsung ke siklus hidup komponen (otomatis `dispose()` saat unmount bila controller dibuat di dalam `useOverlay(options)`):
   - **React (`useOverlay`)**: Berbasis `useSyncExternalStore`, mengembalikan `{ controller, toast, queue, dialog, notify, info, success, warning, error, promise, dismissToast, dismissAllToasts, pauseToast, resumeToast, triggerToastAction, openDialog, closeDialog, confirmDialog, confirm, bindToast, bindDialog, setToastPlacement, getToastPlacement }`.
   - **Vue 3 (`useOverlay`)**: Berbasis `shallowRef` + `onScopeDispose`, mengembalikan `toast` (`ShallowRef<OverlayToastEntry>`), `queue` (`ShallowRef<readonly OverlayToastEntry[]>`), `dialog` (`ShallowRef<OverlayDialogState>`), beserta seluruh method controller.
   - **Vue 2 (`useOverlay`)**: Berbasis `Vue.observable` tanpa mixin, mengembalikan `{ controller, state, toast, queue, dialog, dispose, ...methods }` yang langsung memicu re-render template Vue 2.7.
   - **Svelte 5 & Angular 14**: Menggunakan `createOverlayController` secara langsung (`overlay.toastQueueStore` / `overlay.dialogStore` dapat dipakai dengan sintaks `$store` di Svelte atau `subscribeDialog`/`subscribeToastQueue` di Angular).

### A. Tabel Referensi API `useOverlay` & `createOverlayController`

| Properti / Method | Signature | Deskripsi |
| :--- | :--- | :--- |
| `toast` / `queue` / `dialog` | `OverlayToastEntry` / `readonly OverlayToastEntry[]` / `OverlayDialogState` | Snapshot reaktif toast teratas, seluruh antrean toast aktif (maksimal `maxToasts`), dan state dialog saat ini. |
| `notify` / `info` / `success` / `warning` / `error` / `loading` | `(title: string, opts?: Partial<OverlayToastEntry>) => OverlayToastEntry` | Menambahkan atau memperbarui toast berdasarkan `id` ke antrean dengan penjadwalan timer auto-close. |
| `promise` | `<R>(p: Promise<R> \| (() => Promise<R>), msgs: { id?: string; loading: string; success: string \| ((d: R) => string); error?: string \| ((e: unknown) => string) }) => Promise<R>` | Menampilkan toast loading (`duration: 0`) dan otomatis mentransisikannya menjadi `success` atau `error` saat Promise selesai. |
| `confirm` | `(patch?: Partial<OverlayDialogState>) => Promise<boolean>` | Membuka dialog konfirmasi (`role="alertdialog"`) dan mengembalikan `Promise<boolean>` (`true` saat dikonfirmasi, `false` saat dibatalkan/ditutup). |
| `openDialog` / `closeDialog` / `confirmDialog` | `(patch?) => OverlayDialogState` / `() => void` / `() => Promise<boolean>` | Kontrol imperatif dialog lengkap dengan state `loading: true` dan `preventClose: true` otomatis selama callback `onConfirm` async berjalan. |
| `bindDialog` / `bindToast` | `(overrides?) => DialogProps` / `(overrides?) => ToastProps` | Menghasilkan props terikat (termasuk store internal `__store`) untuk `<Dialog {...overlay.bindDialog()} />` atau `<Toast {...overlay.bindToast()} />`. |
| `pauseToast` / `resumeToast` | `(id?: string) => void` | Menjeda dan melanjutkan sisa waktu timer auto-close (per-id atau seluruh antrean saat hover/fokus). |
| `dismissToast` / `dismissAllToasts` | `(id?: string) => void` / `() => void` | Menutup satu toast atau membersihkan seluruh antrean beserta timer aktif. |
| `getSnapshot` | `() => Readonly<{ toast: OverlayToastEntry; dialog: OverlayDialogState; queue: readonly OverlayToastEntry[] }>` | Mengembalikan snapshot global ter-cache (*referentially stable*) yang kompatibel langsung dengan React `useSyncExternalStore`. |
| `setToastPlacement` / `getToastPlacement` | `(placement: FloatingPlacement, moveActive?: boolean) => FloatingPlacement` | Mengubah posisi default (`top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right`) dan memindahkan toast aktif. |
| `dispose` | `() => void` | Membersihkan seluruh timer auto-close, me-resolve `confirm()` yang tertunda sebagai `false`, dan melepas seluruh subscriber. |

### B. Contoh `useOverlay` & `createOverlayController` di 5 Framework

::: code-group

```tsx [React]
import React from 'react';
import { useOverlay, Toaster, Dialog, Button } from '@km-design-system/react';

export function OrderBatchActions() {
  const overlay = useOverlay({
    defaultPlacement: 'top-right',
    defaultDuration: 4000,
    maxToasts: 10,
  });

  const handleCancelBatch = async () => {
    const confirmed = await overlay.confirm({
      heading: 'Batalkan 12 Resi Terpilih?',
      description: 'Kurir penjemputan akan diberitahu dan resi tidak dapat dipakai kembali.',
      confirmLabel: 'Ya, Batalkan Resi',
      cancelLabel: 'Kembali',
      destructive: true,
    });
    if (!confirmed) return;

    await overlay.promise(
      new Promise((resolve) => setTimeout(resolve, 600)),
      {
        loading: 'Membatalkan resi di sistem ekspedisi...',
        success: '12 resi berhasil dibatalkan.',
        error: 'Gagal membatalkan resi.',
      }
    );
  };

  return (
    <div className="kd:flex kd:items-center kd:gap-3">
      <Button variant="destructive" onClick={handleCancelBatch}>
        Batalkan Batch ({overlay.queue.length} notifikasi aktif)
      </Button>
      <Toaster controller={overlay.controller} placement="top-right" closeButton />
      <Dialog {...overlay.bindDialog()} />
    </div>
  );
}
```

```vue [Vue 3]
<script setup lang="ts">
import { useOverlay, Toaster, Dialog, Button } from '@km-design-system/vue3';

const overlay = useOverlay({
  defaultPlacement: 'top-right',
  defaultDuration: 4000,
});

async function handleCancelBatch() {
  const confirmed = await overlay.confirm({
    heading: 'Batalkan 12 Resi Terpilih?',
    description: 'Kurir penjemputan akan diberitahu dan resi tidak dapat dipakai kembali.',
    confirmLabel: 'Ya, Batalkan Resi',
    cancelLabel: 'Kembali',
    destructive: true,
  });
  if (!confirmed) return;

  await overlay.promise(
    new Promise((resolve) => setTimeout(resolve, 600)),
    {
      loading: 'Membatalkan resi di sistem ekspedisi...',
      success: '12 resi berhasil dibatalkan.',
      error: 'Gagal membatalkan resi.',
    }
  );
}
</script>

<template>
  <div class="kd:flex kd:items-center kd:gap-3">
    <Button variant="destructive" @click="handleCancelBatch">
      Batalkan Batch ({{ overlay.queue.value.length }} notifikasi aktif)
    </Button>
    <Toaster :controller="overlay.controller" placement="top-right" :close-button="true" />
    <Dialog v-bind="overlay.bindDialog()" />
  </div>
</template>
```

```svelte [Svelte]
<script lang="ts">
  import { onDestroy } from 'svelte';
  import { createOverlayController, Toaster, Dialog, Button } from '@km-design-system/svelte';

  const overlay = createOverlayController({
    defaultPlacement: 'top-right',
    defaultDuration: 4000,
  });
  const queueStore = overlay.toastQueueStore;

  onDestroy(() => overlay.dispose());

  async function handleCancelBatch() {
    const confirmed = await overlay.confirm({
      heading: 'Batalkan 12 Resi Terpilih?',
      description: 'Kurir penjemputan akan diberitahu dan resi tidak dapat dipakai kembali.',
      confirmLabel: 'Ya, Batalkan Resi',
      cancelLabel: 'Kembali',
      destructive: true,
    });
    if (!confirmed) return;

    await overlay.promise(
      new Promise((resolve) => setTimeout(resolve, 600)),
      {
        loading: 'Membatalkan resi di sistem ekspedisi...',
        success: '12 resi berhasil dibatalkan.',
        error: 'Gagal membatalkan resi.',
      }
    );
  }
</script>

<div class="kd:flex kd:items-center kd:gap-3">
  <Button variant="destructive" onClick={handleCancelBatch}>
    Batalkan Batch ({$queueStore.length} notifikasi aktif)
  </Button>
  <Toaster controller={overlay} placement="top-right" closeButton={true} />
  <Dialog {...overlay.bindDialog()} />
</div>
```

```vue [Vue 2]
<script>
import { useOverlay, Toaster, Dialog, Button } from '@km-design-system/vue2';

export default {
  components: { Toaster, Dialog, Button },
  data() {
    return {
      overlay: useOverlay({
        defaultPlacement: 'top-right',
        defaultDuration: 4000,
      }),
    };
  },
  beforeDestroy() {
    this.overlay.dispose();
  },
  methods: {
    async handleCancelBatch() {
      const confirmed = await this.overlay.confirm({
        heading: 'Batalkan 12 Resi Terpilih?',
        description: 'Kurir penjemputan akan diberitahu dan resi tidak dapat dipakai kembali.',
        confirmLabel: 'Ya, Batalkan Resi',
        cancelLabel: 'Kembali',
        destructive: true,
      });
      if (!confirmed) return;

      await this.overlay.promise(
        new Promise((resolve) => setTimeout(resolve, 600)),
        {
          loading: 'Membatalkan resi di sistem ekspedisi...',
          success: '12 resi berhasil dibatalkan.',
          error: 'Gagal membatalkan resi.',
        }
      );
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:items-center kd:gap-3">
    <Button variant="destructive" @click="handleCancelBatch">
      Batalkan Batch ({{ overlay.queue.length }} notifikasi aktif)
    </Button>
    <Toaster :controller="overlay.controller" placement="top-right" :close-button="true" />
    <Dialog v-bind="overlay.bindDialog()" />
  </div>
</template>
```

```ts [Angular]
import { Component, OnDestroy } from '@angular/core';
import {
  ButtonModule,
  DialogModule,
  ToasterModule,
  createOverlayController,
} from '@km-design-system/angular';

@Component({
  selector: 'app-order-batch-actions',
  standalone: true,
  imports: [ButtonModule, DialogModule, ToasterModule],
  template: `
    <div class="kd:flex kd:items-center kd:gap-3">
      <kd-button variant="destructive" (onClick)="handleCancelBatch()">
        Batalkan Batch ({{ queueCount }} notifikasi aktif)
      </kd-button>
      <kd-toaster [controller]="overlay" placement="top-right" [closeButton]="true"></kd-toaster>
      <kd-dialog
        [id]="dialog.id"
        [open]="dialog.open"
        [role]="dialog.role"
        [heading]="dialog.heading"
        [description]="dialog.description"
        [confirmLabel]="dialog.confirmLabel"
        [cancelLabel]="dialog.cancelLabel"
        [destructive]="dialog.destructive"
        [showFooter]="dialog.showFooter"
        [closeOnBackdropClick]="dialog.closeOnBackdropClick"
        [preventClose]="dialog.preventClose || dialog.loading"
        (onCancel)="overlay.closeDialog()"
        (onClose)="overlay.closeDialog()"
        (onConfirm)="overlay.confirmDialog()"
      ></kd-dialog>
    </div>
  `,
})
export class OrderBatchActionsComponent implements OnDestroy {
  overlay = createOverlayController({ defaultPlacement: 'top-right', defaultDuration: 4000 });
  dialog = this.overlay.getDialogSnapshot();
  queueCount = this.overlay.getToastQueueSnapshot().length;

  private unsubDialog = this.overlay.subscribeDialog((next) => {
    this.dialog = next;
  });
  private unsubQueue = this.overlay.subscribeToastQueue((next) => {
    this.queueCount = next.length;
  });

  async handleCancelBatch() {
    const confirmed = await this.overlay.confirm({
      heading: 'Batalkan 12 Resi Terpilih?',
      description: 'Kurir penjemputan akan diberitahu dan resi tidak dapat dipakai kembali.',
      confirmLabel: 'Ya, Batalkan Resi',
      cancelLabel: 'Kembali',
      destructive: true,
    });
    if (!confirmed) return;

    await this.overlay.promise(
      new Promise((resolve) => setTimeout(resolve, 600)),
      {
        loading: 'Membatalkan resi di sistem ekspedisi...',
        success: '12 resi berhasil dibatalkan.',
        error: 'Gagal membatalkan resi.',
      }
    );
  }

  ngOnDestroy(): void {
    this.unsubDialog();
    this.unsubQueue();
    this.overlay.dispose();
  }
}
```

:::

---

## 4. Collection, Virtualization & Floating Utilities (`core-collection`, `core-virtual`, `core-floating`)

Primitif murni untuk pengolahan data list, virtualisasi scroll, dan tata letak tumpukan (*stack/deck*):

| Fungsi | Signature | Deskripsi |
| :--- | :--- | :--- |
| `groupByKey` | `<T, K extends string>(items: ReadonlyArray<T>, getKey: (item: T) => K) => Record<K, T[]>` | Mengelompokkan array objek berdasarkan kunci string secara imutabel. |
| `toggleListItem` | `<T>(items: ReadonlyArray<T>, value: T) => T[]` | Menambah item jika belum ada, atau menghapusnya jika sudah ada (ideal untuk multi-select & mute legend). |
| `filterByCriteria` | `<T extends Record<string, any>>(items: ReadonlyArray<T>, criteria: Record<string, unknown>) => T[]` | Menyaring array objek berdasarkan pasangan key-value aktif. |
| `retainValidIds` | `(selectedIds: ReadonlyArray<string>, validIds: ReadonlyArray<string>) => string[]` | Membuang ID seleksi yang sudah tidak ada di daftar data terbaru. |
| `getVirtualWindow` | `({ totalCount, itemHeight, containerHeight, scrollTop, overscan? }) => { startIndex, endIndex, offsetTop, totalHeight, visibleCount }` | Menghitung rentang indeks yang terlihat di viewport untuk tabel/list ribuan baris. |
| `parseFloatingPlacement` | `(placement?: string, fallback?: FloatingPlacement) => ParsedFloatingPlacement` | Mem-parsing 6 posisi floating (`top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right`). |
| `computeDeckOffset` / `computeStackOffset` | `(index, total, opts)` | Menghitung translasi dan skala kartu tumpukan 3D (*deck*) maupun *expanded list*. |

---

## 5. Controllable State & Styling Utilities (`core-controller` & `core-a11y`)

| Fungsi | Signature | Deskripsi |
| :--- | :--- | :--- |
| `bindControllerProps` | `<P>(props: P, state: ControllerState, setState: (updater) => void, spec: ControllerSpec) => ResolvedControllerProps<P>` | Jembatan state hibrida *controlled & uncontrolled*: prop yang **tidak `undefined`** dikontrol consumer, selainnya disimpan di `state`; `default{Value,Open,Checked,Pressed}` mengisi state awal. `spec` adalah controller komponen (`<camelName>Controller`, mis. `datePickerController`) yang menambahkan handler (`onValueChange`, `onOpenChange`, …) dan selalu memanggil callback consumer, sehingga komponen bekerja mandiri sekaligus patuh pada `createFormController` / `createTableController`. |
| `composeControllers` | `(...specs: ControllerSpec[]) => ControllerSpec` | Menggabungkan spec kecil (`valueField`, `openField`, `checkedField`, …) menjadi controller satu komponen. |
| `disposeController` | `(state: ControllerState, spec: ControllerSpec) => void` | Melepas timer, langganan store, dan listener milik controller saat komponen di-unmount (dipanggil otomatis oleh host tiap framework). |
| `resolveControllable` | `<T>(controlled: T \| undefined, internal: T \| undefined, fallback: T) => T` | Memilih nilai `controlled` jika didefinisikan, fallback ke state `internal`, lalu `fallback` default. |
| `resolveId` | `(id: string \| undefined, fallback: string) => string` | Menjamin atribut `id` HTML/ARIA selalu non-kosong dan bebas spasi liar. |
| `clampPercent` | `(val: number \| undefined, min?: number, max?: number) => number` | Menormalisasi angka pada rentang `[min, max]` menjadi persentase bulat `0..100` (digunakan oleh `Progressbar` dan `Slider`). |
| `cn` | `(...inputs: ClassValue[]) => string` | Menggabungkan class kondisional (`clsx`) dan menyelesaikan konflik utility Tailwind (`tailwind-merge` berprefiks `kd:`) sehingga `props.className` dari consumer selalu menang tanpa spesifisitas ganda. |
| `cva` | `<T>(key: string \| undefined, map: Record<string, T>, fallback: string) => T` | Pemilih varian deterministik dengan fallback aman ketika `key` kosong atau tidak dikenali. |
