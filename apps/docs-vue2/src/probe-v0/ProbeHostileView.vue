<script>
import {
  AlertDialog,
  Avatar,
  Badge,
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BubbleChat,
  BubbleChatFile,
  BubbleChatFooter,
  BubbleChatMedia,
  Button,
  Card,
  CardFooter,
  CardHeader,
  Chart,
  ChartBar,
  ChartDataTable,
  ChartFunnel,
  ChartGauge,
  ChartHorizontalBar,
  ChartLegend,
  ChartLegendItem,
  ChartLine,
  ChartPie,
  ChartRadar,
  ChartScatter,
  ChartWaterfall,
  Checkbox,
  DatePicker,
  Divider,
  FAB,
  IconPlaceholder,
  IconTruckDelivery,
  InputDropdown,
  InputDropdownItem,
  InputFileDropZone,
  InputFileInput,
  InputImageUploader,
  InputMultipleFileUpload,
  InputMultipleFileUploadItem,
  InputOTP,
  InputText,
  InputTextArea,
  ListItem,
  MainMenu,
  MenuItem,
  Pagination,
  Progressbar,
  RadioButton,
  Sidebar,
  SidebarAccount,
  SidebarBrand,
  SidebarNav,
  SidebarSection,
  Slider,
  Spinner,
  Stat,
  Stepper,
  StepperConnector,
  StepperIndicator,
  StepperItem,
  SwitchButton,
  TabItem,
  TabPanel,
  Table,
  TableBodyCell,
  TableBodyRow,
  TableCellValue,
  TableCheckboxBodyCell,
  TableCheckboxHeaderCell,
  TableEmpty,
  TableHeaderCell,
  TableHeaderRow,
  TableNoBodyCell,
  TableNoHeaderCell,
  Tabs,
  TimePicker,
  Toast,
  ToastViewport,
  Toggle,
  ToggleGroup,
  Tooltip,
  Topbar,
  TopbarContent,
  TopbarTrigger,
} from '@komerce-design/vue2';

const SAMPLE_POINTS = [
  { label: 'Mon', value: 34, values: [34, 45] },
  { label: 'Tue', value: 52, values: [52, 60] },
  { label: 'Wed', value: 89, values: [89, 75] },
  { label: 'Thu', value: 64, values: [64, 70] },
];

const SAMPLE_SCATTER = [
  { x: 15, y: 30, series: 0 },
  { x: 45, y: 60, series: 0 },
  { x: 65, y: 50, series: 1 },
];

const SAMPLE_RADAR = [
  { label: 'Speed', values: [85, 65] },
  { label: 'Power', values: [75, 80] },
  { label: 'Range', values: [65, 85] },
];

const SAMPLE_PIE = [
  { label: 'Express', value: 45 },
  { label: 'Regular', value: 30 },
  { label: 'Cargo', value: 25 },
];

const SAMPLE_FUNNEL = [
  { label: 'Visitors', value: 1200 },
  { label: 'Leads', value: 800 },
  { label: 'Closed', value: 300 },
];

const SAMPLE_WATERFALL = [
  { label: 'Start', value: 120 },
  { label: '+Rev', value: 35 },
  { label: '-Cost', value: -30 },
  { label: 'Total', value: 125, isTotal: true },
];

export default {
  name: 'ProbeHostileView',
  components: {
    KdAlertDialog: AlertDialog,
    KdAvatar: Avatar,
    KdBadge: Badge,
    KdBreadcrumb: Breadcrumb,
    KdBreadcrumbEllipsis: BreadcrumbEllipsis,
    KdBreadcrumbItem: BreadcrumbItem,
    KdBubbleChat: BubbleChat,
    KdBubbleChatFile: BubbleChatFile,
    KdBubbleChatFooter: BubbleChatFooter,
    KdBubbleChatMedia: BubbleChatMedia,
    KdButton: Button,
    KdCard: Card,
    KdCardFooter: CardFooter,
    KdCardHeader: CardHeader,
    KdChart: Chart,
    KdChartBar: ChartBar,
    KdChartDataTable: ChartDataTable,
    KdChartFunnel: ChartFunnel,
    KdChartGauge: ChartGauge,
    KdChartHorizontalBar: ChartHorizontalBar,
    KdChartLegend: ChartLegend,
    KdChartLegendItem: ChartLegendItem,
    KdChartLine: ChartLine,
    KdChartPie: ChartPie,
    KdChartRadar: ChartRadar,
    KdChartScatter: ChartScatter,
    KdChartWaterfall: ChartWaterfall,
    KdCheckbox: Checkbox,
    KdDatePicker: DatePicker,
    KdDivider: Divider,
    KdFab: FAB,
    KdIconPlaceholder: IconPlaceholder,
    KdIconTruckDelivery: IconTruckDelivery,
    KdInputDropdown: InputDropdown,
    KdInputDropdownItem: InputDropdownItem,
    KdInputFileDropZone: InputFileDropZone,
    KdInputFileInput: InputFileInput,
    KdInputImageUploader: InputImageUploader,
    KdInputMultipleFileUpload: InputMultipleFileUpload,
    KdInputMultipleFileUploadItem: InputMultipleFileUploadItem,
    KdInputOtp: InputOTP,
    KdInputText: InputText,
    KdInputTextArea: InputTextArea,
    KdListItem: ListItem,
    KdMainMenu: MainMenu,
    KdMenuItem: MenuItem,
    KdPagination: Pagination,
    KdProgressbar: Progressbar,
    KdRadioButton: RadioButton,
    KdSidebar: Sidebar,
    KdSidebarAccount: SidebarAccount,
    KdSidebarBrand: SidebarBrand,
    KdSidebarNav: SidebarNav,
    KdSidebarSection: SidebarSection,
    KdSlider: Slider,
    KdSpinner: Spinner,
    KdStat: Stat,
    KdStepper: Stepper,
    KdStepperConnector: StepperConnector,
    KdStepperIndicator: StepperIndicator,
    KdStepperItem: StepperItem,
    KdSwitchButton: SwitchButton,
    KdTabItem: TabItem,
    KdTabPanel: TabPanel,
    KdTable: Table,
    KdTableBodyCell: TableBodyCell,
    KdTableBodyRow: TableBodyRow,
    KdTableCellValue: TableCellValue,
    KdTableCheckboxBodyCell: TableCheckboxBodyCell,
    KdTableCheckboxHeaderCell: TableCheckboxHeaderCell,
    KdTableEmpty: TableEmpty,
    KdTableHeaderCell: TableHeaderCell,
    KdTableHeaderRow: TableHeaderRow,
    KdTableNoBodyCell: TableNoBodyCell,
    KdTableNoHeaderCell: TableNoHeaderCell,
    KdTabs: Tabs,
    KdTimePicker: TimePicker,
    KdToast: Toast,
    KdToastViewport: ToastViewport,
    KdToggle: Toggle,
    KdToggleGroup: ToggleGroup,
    KdTooltip: Tooltip,
    KdTopbar: Topbar,
    KdTopbarContent: TopbarContent,
    KdTopbarTrigger: TopbarTrigger,
  },
  props: {
    mode: {
      type: String,
      default: 'clean',
    },
  },
  data() {
    return {
      samplePoints: SAMPLE_POINTS,
      sampleScatter: SAMPLE_SCATTER,
      sampleRadar: SAMPLE_RADAR,
      samplePie: SAMPLE_PIE,
      sampleFunnel: SAMPLE_FUNNEL,
      sampleWaterfall: SAMPLE_WATERFALL,
      dropdownOptions: [
        { label: 'Engineering', value: 'engineering' },
        { label: 'Design System', value: 'design' },
      ],
      sampleFiles: [
        { id: '1', name: 'shipping-manifest.pdf', status: '2.4 MB • Uploaded' },
      ],
      legendItems: [
        { label: 'Revenue', colorClass: 'kd:bg-chart-series-1' },
        { label: 'Orders', colorClass: 'kd:bg-chart-series-2' },
      ],
    };
  },
};
</script>

<template>
  <div
    data-testid="v0-probe-root"
    :data-probe-mode="mode"
    style="box-sizing: border-box; width: 1080px; padding: 24px; display: flex; flex-direction: column; gap: 20px;"
  >
    <!-- 1. Actions, Badges, Avatars, Icons, Spinners -->
    <section style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
      <div data-probe-component="Button" style="display: inline-flex; gap: 8px;">
        <KdButton data-probe-id="btn-primary" variant="primary" size="regular">Simpan</KdButton>
        <KdButton data-probe-id="btn-secondary" variant="secondary" size="regular">Sekunder</KdButton>
        <KdButton data-probe-id="btn-outline" variant="outline" size="regular">Outline</KdButton>
        <KdButton data-probe-id="btn-ghost" variant="ghost" size="regular">Ghost</KdButton>
        <KdButton data-probe-id="btn-destructive" variant="destructive" size="regular">Hapus</KdButton>
        <KdButton data-probe-id="btn-link" variant="link" size="regular">Tautan</KdButton>
        <KdButton data-probe-id="btn-disabled" variant="primary" size="regular" :disabled="true">Nonaktif</KdButton>
      </div>
      <div data-probe-component="FAB">
        <KdFab data-probe-id="fab-default" variant="primary" size="extended">Tambah</KdFab>
      </div>
      <div data-probe-component="Badge">
        <KdBadge data-probe-id="badge-primary" variant="primary">Aktif</KdBadge>
      </div>
      <div data-probe-component="Avatar">
        <KdAvatar data-probe-id="avatar-initials" initials-text="KM" type="initials" size="regular" :show-status="true" status="online" />
      </div>
      <div data-probe-component="Spinner">
        <KdSpinner data-probe-id="spinner-default" size="24" variant="primary" aria-label="Memuat..." />
      </div>
      <div data-probe-component="IconPlaceholder">
        <KdIconPlaceholder data-probe-id="icon-placeholder" :size="24" />
      </div>
      <div data-probe-component="IconTruckDelivery">
        <KdIconTruckDelivery data-probe-id="icon-truck" :size="24" />
      </div>
      <div data-probe-component="Toggle">
        <KdToggle data-probe-id="toggle-single" :pressed="true" :show-text="true" :show-icon="true" size="medium">Auto</KdToggle>
      </div>
      <div data-probe-component="ToggleGroup">
        <KdToggleGroup data-probe-id="toggle-group">
          <KdToggle :pressed="true" :show-text="true">Hari</KdToggle>
          <KdToggle :pressed="false" :show-text="true">Minggu</KdToggle>
        </KdToggleGroup>
      </div>
    </section>

    <!-- 2. Form Inputs & Selection Controls -->
    <section style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 16px;">
      <div data-probe-component="Checkbox" style="display: flex; gap: 12px;">
        <KdCheckbox data-probe-id="cb-unchecked" id="cb-1" :checked="false" size="medium">Belum dipilih</KdCheckbox>
        <KdCheckbox data-probe-id="cb-checked" id="cb-2" :checked="true" size="medium" name="agree" value="yes">Setuju</KdCheckbox>
        <KdCheckbox data-probe-id="cb-indeterminate" id="cb-3" :checked="true" :indeterminate="true" size="medium">Sebagian</KdCheckbox>
        <KdCheckbox data-probe-id="cb-disabled" id="cb-4" :checked="true" :disabled="true" size="medium">Nonaktif</KdCheckbox>
      </div>
      <div data-probe-component="RadioButton">
        <KdRadioButton data-probe-id="radio-checked" id="rad-1" :checked="true" size="medium">Reguler</KdRadioButton>
      </div>
      <div data-probe-component="SwitchButton">
        <KdSwitchButton data-probe-id="switch-checked" id="sw-1" :checked="true" size="medium">Notifikasi</KdSwitchButton>
      </div>
      <div data-probe-component="Slider" style="width: 220px;">
        <KdSlider data-probe-id="slider-default" id="sl-1" :value="65" :min="0" :max="100" label="Volume" :show-label="true" :show-value="true" />
      </div>
      <div data-probe-component="Progressbar" style="width: 220px;">
        <KdProgressbar data-probe-id="progress-default" :value="72" label="Sinkronisasi" :show-label="true" />
      </div>
    </section>

    <section style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;">
      <div data-probe-component="InputText">
        <KdInputText data-probe-id="input-text" id="it-1" label="Email" placeholder="nama@komerce.id" hint="Email bisnis aktif" :show-label="true" :show-hint="true" :show-left-icon="true" />
      </div>
      <div data-probe-component="InputTextArea">
        <KdInputTextArea data-probe-id="input-textarea" id="ita-1" label="Catatan" placeholder="Tulis catatan..." hint="Maksimal 200 karakter" :show-label="true" :show-hint="true" :show-character-count="true" :max-length="200" />
      </div>
      <div data-probe-component="InputOTP">
        <KdInputOtp data-probe-id="input-otp" id="otp-1" label="Kode OTP" hint="6 digit kode verifikasi" :length="6" value="482910" :show-label="true" :show-hint="true" />
      </div>
      <div data-probe-component="InputDropdown">
        <KdInputDropdown data-probe-id="input-dropdown" id="dd-1" label="Departemen" placeholder="Pilih..." hint="Pilih divisi" :show-label="true" :show-hint="true" :show-search="true" :open="true" :options="dropdownOptions" />
      </div>
      <div data-probe-component="InputDropdownItem">
        <ul style="list-style: none; margin: 0; padding: 0;">
          <KdInputDropdownItem data-probe-id="input-dropdown-item" id="dd-item-1" :selected="true">Engineering</KdInputDropdownItem>
        </ul>
      </div>
      <div data-probe-component="InputFileInput">
        <KdInputFileInput data-probe-id="input-file" id="fi-1" label="Lampiran" hint="PDF atau PNG" button-text="Pilih file" :show-label="true" :show-hint="true" />
      </div>
      <div data-probe-component="InputFileDropZone">
        <KdInputFileDropZone data-probe-id="input-dropzone" id="fdz-1" label="Dokumen" primary-text="Tarik file ke sini" browse-text="Cari" supporting-text="Maks 10 MB" hint="Satu file" :show-label="true" :show-hint="true" />
      </div>
      <div data-probe-component="InputImageUploader">
        <KdInputImageUploader data-probe-id="input-image" id="img-up-1" label="Foto Produk" primary-text="Unggah gambar" supporting-text="JPG/PNG 1:1" hint="Rasio persegi" :show-label="true" :show-hint="true" />
      </div>
      <div data-probe-component="InputMultipleFileUpload">
        <KdInputMultipleFileUpload data-probe-id="input-multi-file" id="mfu-1" label="Berkas Proyek" instruction="Pilih beberapa file" hint="Maks 5 file" state="filled" :files="sampleFiles" :show-label="true" :show-hint="true" />
      </div>
      <div data-probe-component="InputMultipleFileUploadItem">
        <ul style="list-style: none; margin: 0; padding: 0;">
          <KdInputMultipleFileUploadItem data-probe-id="input-multi-file-item" status="completed" status-text="2.4 MB">manifest.pdf</KdInputMultipleFileUploadItem>
        </ul>
      </div>
      <div data-probe-component="DatePicker">
        <KdDatePicker data-probe-id="date-picker" id="dp-1" mode="single" value="2026-06-15" label="Tanggal Kirim" placeholder="Pilih tanggal" :open="true" :show-label="true" :show-hint="true" />
      </div>
      <div data-probe-component="TimePicker">
        <KdTimePicker data-probe-id="time-picker" id="tp-1" value="14:30" format="HH:mm" label="Jam Kirim" placeholder="Pilih jam" :open="true" :show-label="true" :show-hint="true" />
      </div>
    </section>

    <!-- 3. Cards, Stats, Dividers, ListItems, BubbleChat -->
    <section style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px;">
      <div data-probe-component="Card">
        <KdCard data-probe-id="card-root">
          <div data-probe-component="CardHeader">
            <KdCardHeader data-probe-id="card-header" title="Ringkasan Pendapatan" subtitle="Bulan berjalan" />
          </div>
          <div data-probe-component="Stat">
            <KdStat data-probe-id="stat-default" label="Total Pendapatan" value="Rp 148.500.000" size="md" />
          </div>
          <div data-probe-component="Divider">
            <KdDivider data-probe-id="divider-horizontal" orientation="horizontal" />
          </div>
          <div data-probe-component="ListItem">
            <KdListItem data-probe-id="list-item" badge="#1" value="5,420" dot-tone="series-1">Pencarian Organik</KdListItem>
          </div>
          <div data-probe-component="CardFooter">
            <KdCardFooter data-probe-id="card-footer">Diperbarui hari ini</KdCardFooter>
          </div>
        </KdCard>
      </div>

      <div style="display: flex; flex-direction: column; gap: 12px;">
        <div data-probe-component="BubbleChat">
          <KdBubbleChat data-probe-id="bubble-chat" direction="incoming" state="default" sender="CS Komerce" timestamp="10:42">
            Halo! Ada yang bisa kami bantu?
            <div data-probe-component="BubbleChatFile">
              <KdBubbleChatFile data-probe-id="bubble-chat-file">invoice-2026.pdf</KdBubbleChatFile>
            </div>
            <div data-probe-component="BubbleChatMedia">
              <KdBubbleChatMedia data-probe-id="bubble-chat-media" kind="image" />
            </div>
            <div data-probe-component="BubbleChatFooter">
              <KdBubbleChatFooter data-probe-id="bubble-chat-footer">Terkirim</KdBubbleChatFooter>
            </div>
          </KdBubbleChat>
        </div>
      </div>
    </section>

    <!-- 4. Navigation: Topbar, Sidebar, MainMenu, MenuItem, Breadcrumb, Tabs, Stepper, Pagination -->
    <section style="display: flex; flex-direction: column; gap: 16px;">
      <div data-probe-component="Topbar">
        <KdTopbar data-probe-id="topbar-root" :show-search="true" search-placeholder="Cari menu..." :show-sidebar-toggle="true">
          <div data-probe-component="TopbarTrigger">
            <KdTopbarTrigger data-probe-id="topbar-trigger" aria-label="Buka sidebar" />
          </div>
          <div data-probe-component="Breadcrumb">
            <KdBreadcrumb data-probe-id="breadcrumb-root">
              <div data-probe-component="BreadcrumbItem" style="display: contents;">
                <KdBreadcrumbItem data-probe-id="breadcrumb-item-1" href="#home" :current="false">Beranda</KdBreadcrumbItem>
              </div>
              <div data-probe-component="BreadcrumbEllipsis" style="display: contents;">
                <KdBreadcrumbEllipsis data-probe-id="breadcrumb-ellipsis" />
              </div>
              <KdBreadcrumbItem data-probe-id="breadcrumb-item-2" :current="true" :is-last="true">Pengiriman</KdBreadcrumbItem>
            </KdBreadcrumb>
          </div>
          <div data-probe-component="TopbarContent">
            <KdTopbarContent data-probe-id="topbar-content">Profil</KdTopbarContent>
          </div>
        </KdTopbar>
      </div>

      <div style="display: flex; gap: 16px; align-items: flex-start;">
        <div data-probe-component="Sidebar">
          <KdSidebar data-probe-id="sidebar-root" :expanded="true" brand="Komerce" account-label="Ahmad" account-meta="ahmad@komerce.id" account-initials="AH" brand-initials="K">
            <div data-probe-component="SidebarBrand">
              <KdSidebarBrand data-probe-id="sidebar-brand" :expanded="true">Komerce</KdSidebarBrand>
            </div>
            <div data-probe-component="SidebarNav">
              <KdSidebarNav data-probe-id="sidebar-nav" :expanded="true" aria-label="Menu Utama">
                <div data-probe-component="SidebarSection">
                  <KdSidebarSection data-probe-id="sidebar-section" label="Utama" :expanded="true">
                    <div data-probe-component="MainMenu">
                      <KdMainMenu data-probe-id="main-menu" :active="true" :show-label="true" :show-leading-icon="true" :show-trailing-icon="true" :show-badge="true" badge-label="Baru">Dashboard</KdMainMenu>
                    </div>
                    <div data-probe-component="MenuItem">
                      <KdMenuItem data-probe-id="menu-item" label="Produk" :active="true" :expanded="true" :show-label="true" :show-leading-icon="true" :show-trailing-icon="true" :show-badge="true" badge-label="4">Stok & Varian</KdMenuItem>
                    </div>
                  </KdSidebarSection>
                </div>
              </KdSidebarNav>
            </div>
            <div data-probe-component="SidebarAccount">
              <KdSidebarAccount data-probe-id="sidebar-account" :expanded="true">Ahmad</KdSidebarAccount>
            </div>
          </KdSidebar>
        </div>

        <div style="flex: 1; display: flex; flex-direction: column; gap: 16px;">
          <div data-probe-component="Tabs">
            <KdTabs data-probe-id="tabs-root">
              <div data-probe-component="TabItem" style="display: contents;">
                <KdTabItem data-probe-id="tab-item-1" id="tab-1" controls="panel-1" :active="true" :show-icon="true" :show-num="true" num="4">Umum</KdTabItem>
                <KdTabItem data-probe-id="tab-item-2" id="tab-2" controls="panel-2" :active="false" :disabled="true">Arsip</KdTabItem>
              </div>
            </KdTabs>
            <div data-probe-component="TabPanel">
              <KdTabPanel data-probe-id="tab-panel-1" id="panel-1" labelled-by="tab-1" :active="true">Konten tab aktif</KdTabPanel>
            </div>
          </div>

          <div data-probe-component="Stepper">
            <KdStepper data-probe-id="stepper-root" orientation="horizontal">
              <div data-probe-component="StepperItem" style="display: contents;">
                <KdStepperItem data-probe-id="stepper-item-1" :index="1" status="completed" orientation="horizontal">Alamat</KdStepperItem>
              </div>
              <div data-probe-component="StepperIndicator" style="display: inline-flex;">
                <KdStepperIndicator data-probe-id="stepper-indicator" :index="2" status="active" />
              </div>
              <div data-probe-component="StepperConnector" style="position: relative; width: 48px; height: 32px;">
                <KdStepperConnector data-probe-id="stepper-connector" status="completed" orientation="horizontal" :is-last="false" />
              </div>
            </KdStepper>
          </div>

          <div data-probe-component="Pagination">
            <KdPagination data-probe-id="pagination-root" :current-page="2" :total-pages="10" previous-label="Sebelumnya" next-label="Berikutnya" />
          </div>
        </div>
      </div>
    </section>

    <!-- 5. Table Family (all 11 Table* components) -->
    <section data-probe-component="Table">
      <KdTable data-probe-id="table-root">
        <thead>
          <KdTableHeaderRow data-probe-id="table-header-row" data-probe-component="TableHeaderRow">
            <KdTableCheckboxHeaderCell data-probe-id="table-cb-header" data-probe-component="TableCheckboxHeaderCell" :checked="true" :indeterminate="false" />
            <KdTableNoHeaderCell data-probe-id="table-no-header" data-probe-component="TableNoHeaderCell" label="No." />
            <KdTableHeaderCell data-probe-id="table-header-cell" data-probe-component="TableHeaderCell" :sortable="true" sort-direction="asc">Pelanggan</KdTableHeaderCell>
          </KdTableHeaderRow>
        </thead>
        <tbody>
          <KdTableBodyRow data-probe-id="table-body-row" data-probe-component="TableBodyRow" :selected="true">
            <KdTableCheckboxBodyCell data-probe-id="table-cb-body" data-probe-component="TableCheckboxBodyCell" :checked="true" />
            <KdTableNoBodyCell data-probe-id="table-no-body" data-probe-component="TableNoBodyCell" :no="1" />
            <KdTableBodyCell data-probe-id="table-body-cell" data-probe-component="TableBodyCell">
              <div data-probe-component="TableCellValue">
                <KdTableCellValue data-probe-id="table-cell-value" secondary-text="Aktif" badge-text="VIP" status="success">ORD-9021</KdTableCellValue>
              </div>
            </KdTableBodyCell>
          </KdTableBodyRow>
          <KdTableEmpty data-probe-id="table-empty" data-probe-component="TableEmpty" title="Belum ada pesanan" description="Pesanan baru akan muncul di sini." :col-span="3" />
        </tbody>
      </KdTable>
    </section>

    <!-- 6. Charts Family (all 13 Chart* components) -->
    <section style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px;">
      <div data-probe-component="Chart">
        <KdChart data-probe-id="chart-container" title="Analitik Pengiriman" subtitle="7 hari terakhir">
          <div data-probe-component="ChartLegend">
            <KdChartLegend data-probe-id="chart-legend" :items="legendItems" />
          </div>
          <div data-probe-component="ChartLegendItem" style="display: flex; gap: 12px;">
            <KdChartLegendItem data-probe-id="chart-legend-item-active" :interactive="true" :active="true" :disabled="false">Aktif</KdChartLegendItem>
            <KdChartLegendItem data-probe-id="chart-legend-item-disabled" :interactive="true" :active="false" :disabled="true">Nonaktif</KdChartLegendItem>
          </div>
          <div data-probe-component="ChartDataTable">
            <KdChartDataTable data-probe-id="chart-data-table" caption="Data Mingguan" :data="samplePoints" />
          </div>
        </KdChart>
      </div>
      <div data-probe-component="ChartBar">
        <KdChartBar data-probe-id="chart-bar" :data="samplePoints" :y-ticks="[100, 50, 0]" :max-value="100" :show-grid-lines="true" :show-data-labels="true" aria-label="Grafik Batang" />
      </div>
      <div data-probe-component="ChartLine">
        <KdChartLine data-probe-id="chart-line" :data="samplePoints" :y-ticks="[100, 50, 0]" :max-value="100" :area="true" :show-grid-lines="true" aria-label="Grafik Garis" />
      </div>
      <div data-probe-component="ChartPie">
        <KdChartPie data-probe-id="chart-pie" :data="samplePie" :inner-radius="30" center-label="45.2K" aria-label="Distribusi" />
      </div>
      <div data-probe-component="ChartHorizontalBar">
        <KdChartHorizontalBar data-probe-id="chart-hbar" :data="samplePie" :max-value="100" :show-data-labels="true" aria-label="Performa Produk" />
      </div>
      <div data-probe-component="ChartScatter">
        <KdChartScatter data-probe-id="chart-scatter" :data="sampleScatter" :y-ticks="[100, 50, 0]" :x-ticks="[0, 50, 100]" :show-grid-lines="true" aria-label="Sebaran" />
      </div>
      <div data-probe-component="ChartRadar">
        <KdChartRadar data-probe-id="chart-radar" :data="sampleRadar" aria-label="Radar" />
      </div>
      <div data-probe-component="ChartGauge">
        <KdChartGauge data-probe-id="chart-gauge" :value="75" :min="0" :max="100" :show-data-labels="true" aria-label="Kapasitas" />
      </div>
      <div data-probe-component="ChartFunnel">
        <KdChartFunnel data-probe-id="chart-funnel" :data="sampleFunnel" :show-data-labels="true" aria-label="Konversi" />
      </div>
      <div data-probe-component="ChartWaterfall">
        <KdChartWaterfall data-probe-id="chart-waterfall" :data="sampleWaterfall" :y-ticks="[200, 100, 0]" :max-value="200" :show-grid-lines="true" :show-data-labels="true" aria-label="Arus Kas" />
      </div>
    </section>

    <!-- 7. Overlays: Tooltip, Toast, ToastViewport, AlertDialog (inline + portaled) -->
    <section style="display: flex; flex-direction: column; gap: 16px;">
      <div data-probe-component="Tooltip" style="padding: 24px;">
        <KdTooltip data-probe-id="tooltip-default" text="Informasi tambahan" position="top" trigger="hover" :open="true" :focusable="true">
          <span>Arahkan kursor</span>
        </KdTooltip>
      </div>
      <div data-probe-component="Toast">
        <KdToast data-probe-id="toast-inline" :open="true" placement="inline" type="success" title="Perubahan Disimpan" description="Konfigurasi berhasil diperbarui." :show-description="true" :show-action="true" action-text="Urungkan" :show-close="true" />
      </div>
      <div data-probe-component="ToastViewport">
        <KdToastViewport data-probe-id="toast-viewport" :inline="true" :expanded="true" placement="top-right">
          <KdToast data-probe-id="toast-in-viewport" :open="true" placement="inline" type="info" title="Sinkronisasi Selesai" description="85 komponen terverifikasi." :show-description="true" />
        </KdToastViewport>
      </div>
      <div data-probe-component="AlertDialog" style="display: flex; flex-direction: column; gap: 16px;">
        <KdAlertDialog
          data-probe-id="dlg-inline-default"
          id="dlg-default"
          :open="true"
          :inline="true"
          heading="Simpan Perubahan?"
          description="Perubahan akan diterapkan ke seluruh toko aktif."
          :show-description="true"
          :show-close-button="true"
          cancel-label="Batal"
          confirm-label="Simpan"
          :destructive="false"
        />
        <KdAlertDialog
          data-probe-id="dlg-portal"
          id="dlg-portal"
          :open="true"
          :inline="false"
          heading="Dialog Portal"
          description="Dirender langsung di document.body tanpa wrapper consumer."
          :show-description="true"
          :show-close-button="true"
          cancel-label="Tutup"
          confirm-label="Mengerti"
          :destructive="false"
        />
      </div>
    </section>
  </div>
</template>
