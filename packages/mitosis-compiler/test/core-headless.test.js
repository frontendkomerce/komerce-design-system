import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  resolveId,
  resolveControllable,
  clampPercent,
  shiftYearMonth,
  getCalendarDays,
  formatDateDisplay,
  parseDateInput,
  getMonthGridEntries,
  getYearGridEntries,
  getDatePickerState,
  getTimePickerState,
  getToday,
  MONTH_NAMES,
  bindControllerProps,
  datePickerController,
  timePickerController,
  inputFileInputController,
  inputFileDropZoneController,
  inputImageUploaderController,
  inputDropdownController,
  checkboxController,
  switchButtonController,
  dialogController,
  menuItemController,
  getMenuClass,
  getMenuButtonClass,
  getMenuBadgeClass,
  getMenuSubClass,
  getMenuSafeHref,
  toastController,
  disposeController,
  syncControllerEffects,
  getPaginationEntries,
  getBreadcrumbItems,
  computeOtpDigits,
  applyOtpChar,
  applyOtpPasteString,
  filterDropdownOptions,
  getDropdownOptions,
  getIconPath,
  getToastIconPath,
  getChartBarState,
  getChartLineState,
  resolveChartYScale,
  getChartPieState,
  getChartHorizontalBarState,
  getChartScatterState,
  getChartRadarState,
  getChartGaugeState,
  getChartFunnelState,
  getChartWaterfallState,
  getTableBodyRowCells,
  getTableState,
  getInputState,
  getOtpState,
  getDropdownState,
  getFileState,
  getProgressState,
  getSliderState,
  createFormController,
  fromRules,
  createTableController,
  sortTableRows,
  computeTableRowSpans,
  getTableCellValue,
  getVirtualWindow,
  isNearScrollBottom,
  ICON_PATHS,
  createOverlayController,
  createToastHostController,
  buildFloatingRegions,
  FLOATING_PLACEMENTS,
  parseFloatingPlacement,
  computeDeckOffset,
  computeStackOffset,
  computeStackTrackHeight,
  computeSwipeDisplacement,
  isInteractiveDragTarget,
  mergeDragStyle,
  groupByKey,
  toggleListItem,
  filterByCriteria,
  retainValidIds,
  muteSeriesValues,
  filterActiveSeries,
  computeNiceTicks,
} from '../dist/index.js';

describe('Tier 1 — Pure Headless Core (core-*.ts)', () => {
  it('resolveId and resolveControllable resolve values deterministically (SSR-safe)', () => {
    assert.strictEqual(resolveId('', 'input-text'), 'input-text');
    assert.strictEqual(resolveId('custom-id', 'input-text'), 'custom-id');
    assert.strictEqual(resolveControllable('controlled', 'internal', 'fallback'), 'controlled');
    assert.strictEqual(resolveControllable(undefined, 'internal', 'fallback'), 'internal');
    assert.strictEqual(resolveControllable(undefined, undefined, 'fallback'), 'fallback');
    assert.strictEqual(clampPercent(50, 0, 100), 50);
    assert.strictEqual(clampPercent(NaN, 0, 100), 0);
  });

  it('core-date computes calendar days, month shift, pagination, and breadcrumb original indices', () => {
    assert.deepStrictEqual(shiftYearMonth(2025, 1, -1), { year: 2024, month: 12 });
    assert.deepStrictEqual(shiftYearMonth(2025, 12, 1), { year: 2026, month: 1 });
    const cal = getCalendarDays(2025, 2);
    assert.strictEqual(cal.daysInMonth, 28);
    assert.strictEqual(cal.monthLabel, 'February 2025');
    assert.strictEqual(formatDateDisplay(2025, 2, 7, ''), '2025-02-07');
    const pages = getPaginationEntries(5, 10);
    assert.ok(pages.some((p) => p.isEllipsis));
    const crumbs = getBreadcrumbItems(
      [{ label: 'A' }, { label: 'B' }, { label: 'C' }, { label: 'D' }, { label: 'E' }],
      true
    );
    assert.strictEqual(crumbs.length, 4);
    assert.strictEqual(crumbs[3].originalIndex, 4);
  });

  it('DatePicker handles composable modes (single/range/month/year), editable, hover preview, and dirty inputs', () => {
    const rangeState = getDatePickerState({
      mode: 'range',
      open: true,
      year: 2025,
      month: 6,
      value: 25,
      endYear: 2025,
      endMonth: 7,
      endValue: 9,
    });
    assert.strictEqual(rangeState.isRangeMode, true);
    assert.strictEqual(rangeState.resolvedLabel, 'Date range');
    assert.strictEqual(rangeState.panels.length, 2);
    assert.strictEqual(rangeState.panels[0].monthLabel, 'June 2025');
    assert.strictEqual(rangeState.panels[1].monthLabel, 'July 2025');
    assert.ok(rangeState.panels[0].cells.some((c) => c.day === 25 && !c.isOutside && c.isRangeStart && c.isSelected));
    assert.ok(rangeState.panels[0].cells.some((c) => c.day === 28 && !c.isOutside && c.isInRange && !c.isSelected));
    assert.ok(rangeState.panels[1].cells.some((c) => c.day === 29 && c.isOutside && c.isInRange));
    assert.ok(rangeState.panels[1].cells.some((c) => c.day === 9 && !c.isOutside && c.isRangeEnd && c.isSelected));

    const yearState = getDatePickerState({ mode: 'year', open: true, year: 2026 });
    assert.strictEqual(yearState.viewMode, 'years');
    assert.strictEqual(yearState.isGridMode, true);
    assert.strictEqual(yearState.resolvedLabel, 'Year');
    assert.strictEqual(yearState.gridEntries.length, 9);
    assert.strictEqual(yearState.gridEntries[0].value, 2021);
    assert.strictEqual(yearState.gridEntries[8].value, 2029);
    assert.ok(yearState.gridEntries.some((y) => y.value === 2026 && y.isSelected));

    const monthState = getDatePickerState({ mode: 'month', open: true, month: 6, year: 2025 });
    assert.strictEqual(monthState.viewMode, 'months');
    assert.strictEqual(monthState.resolvedLabel, 'Month');
    assert.strictEqual(monthState.gridEntries.length, 12);
    assert.ok(monthState.gridEntries.some((m) => m.value === 6 && m.label === 'Jun' && m.isSelected));

    const realToday = getToday();
    const realBase = new Date(Date.UTC(realToday.year, realToday.month - 1, realToday.day));
    const addRealDays = (n) => {
      const d = new Date(realBase.getTime() + n * 86400000);
      return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
    };
    assert.deepStrictEqual(parseDateInput('today', 2025, 6), realToday);
    assert.deepStrictEqual(parseDateInput('tomorrow', 2025, 6), addRealDays(1));
    assert.deepStrictEqual(parseDateInput('yesterday', 2025, 6), addRealDays(-1));
    assert.deepStrictEqual(parseDateInput('In 2 days', 2025, 6), addRealDays(2));
    assert.deepStrictEqual(parseDateInput('In 2 days', 2025, 6, '2025-06-15'), { year: 2025, month: 6, day: 17 });
    assert.deepStrictEqual(parseDateInput('June 15, 2025', 2025, 6), { year: 2025, month: 6, day: 15 });
    assert.deepStrictEqual(parseDateInput('15 June 2025', 2025, 6), { year: 2025, month: 6, day: 15 });
    assert.deepStrictEqual(parseDateInput('15/06/2025', 2025, 6), { year: 2025, month: 6, day: 15 });
    assert.deepStrictEqual(parseDateInput('next week', 2025, 6), addRealDays(7));
    assert.deepStrictEqual(parseDateInput('next week', 2025, 6, '2025-06-15'), { year: 2025, month: 6, day: 22 });
    assert.deepStrictEqual(parseDateInput('3 hari lagi', 2025, 6), addRealDays(3));
    assert.deepStrictEqual(parseDateInput('3 hari lagi', 2025, 6, '2025-06-15'), { year: 2025, month: 6, day: 18 });
    assert.deepStrictEqual(parseDateInput('2025-12-31', 2025, 6), { year: 2025, month: 12, day: 31 });
    assert.strictEqual(parseDateInput('invalid partial text', 2025, 6), null);
    assert.strictEqual(parseDateInput('', 2025, 6), null);

    // Viewport navigation (< / >) does NOT shift selected date or range
    let navCtrl = {};
    const setNavCtrl = (fn) => { navCtrl = fn(navCtrl); };
    let navBound = bindControllerProps({ mode: 'single', open: true, value: 15, today: '2025-06-25' }, navCtrl, setNavCtrl, datePickerController);
    navBound.onMonthStep(1);
    navBound = bindControllerProps({ mode: 'single', open: true, value: 15, today: '2025-06-25' }, navCtrl, setNavCtrl, datePickerController);
    const navState = getDatePickerState(navBound);
    assert.strictEqual(navState.monthLabel, 'July 2025');
    assert.ok(!navState.panels[0].cells.some((c) => !c.isOutside && c.isSelected));
    assert.strictEqual(navState.displayText, '2025-06-15');

    // Empty state (value: 0) highlights todayKey with isToday, NOT isSelected, and hasValue is false
    const emptySingle = getDatePickerState({ mode: 'single', open: true, year: 2025, month: 6, value: 0, today: '2025-06-25' });
    assert.strictEqual(emptySingle.hasValue, false);
    assert.strictEqual(emptySingle.resolvedLabel, 'Date');
    assert.strictEqual(emptySingle.displayText, 'Select a date');
    assert.ok(!emptySingle.panels[0].cells.some((c) => c.isSelected));
    assert.ok(emptySingle.panels[0].cells.some((c) => c.day === 25 && !c.isOutside && c.isToday));

    const nov2026 = getDatePickerState({ mode: 'single', open: true, today: '2026-11-23', month: 11, year: 2026 });
    const novTodayCells = nov2026.panels[0].cells.filter((c) => c.isToday);
    assert.strictEqual(novTodayCells.length, 1);
    assert.strictEqual(novTodayCells[0].day, 23);
    assert.strictEqual(novTodayCells[0].isOutside, false);

    const oct2026 = getDatePickerState({ mode: 'single', open: true, today: '2026-11-23', month: 10, year: 2026 });
    assert.ok(!oct2026.panels[0].cells.some((c) => c.isToday));

    const defaultTodayPanel = getDatePickerState({ mode: 'single', open: true, today: '2026-11-23' });
    assert.ok(defaultTodayPanel.monthLabel.includes('2026') && defaultTodayPanel.monthLabel.includes(MONTH_NAMES[10]));

    assert.deepStrictEqual(getToday(new Date(2026, 10, 23, 15, 30, 0)), { year: 2026, month: 11, day: 23 });

    let ctrlState = {};
    const setCtrlState = (fn) => { ctrlState = fn(ctrlState); };
    let bound = bindControllerProps({ mode: 'range', open: true }, ctrlState, setCtrlState, datePickerController);
    bound.onSelect({ year: 2025, month: 7, day: 10 });
    bound = bindControllerProps({ mode: 'range', open: true }, ctrlState, setCtrlState, datePickerController);
    bound.onSelect({ year: 2025, month: 6, day: 20 });
    bound = bindControllerProps({ mode: 'range', open: true }, ctrlState, setCtrlState, datePickerController);
    assert.strictEqual(bound.month, 6);
    assert.strictEqual(bound.value, 20);
    assert.strictEqual(bound.endMonth, 7);
    assert.strictEqual(bound.endValue, 10);

    // Controlled mode="range" (value string + onValueChange): clicking start day then end day
    // updates the controlled range string without corrupting start day or falling back to day 25.
    let controlledRange = '2026-08-10 – 2026-08-17';
    let rangeCtrlState = {};
    const setRangeCtrl = (fn) => { rangeCtrlState = fn(rangeCtrlState); };
    let rBound = bindControllerProps(
      { mode: 'range', open: true, value: controlledRange, onValueChange: (v) => { controlledRange = v; } },
      rangeCtrlState,
      setRangeCtrl,
      datePickerController
    );
    rBound.onSelect({ year: 2026, month: 8, day: 5 });
    rBound = bindControllerProps(
      { mode: 'range', open: true, value: controlledRange, onValueChange: (v) => { controlledRange = v; } },
      rangeCtrlState,
      setRangeCtrl,
      datePickerController
    );
    assert.strictEqual(rBound.snapshot.displayText, 'Aug 05, 2026 – ...');
    rBound.onSelect({ year: 2026, month: 9, day: 18 });
    assert.strictEqual(controlledRange, '2026-08-05 – 2026-09-18');
    rBound = bindControllerProps(
      { mode: 'range', open: true, value: controlledRange, onValueChange: (v) => { controlledRange = v; } },
      rangeCtrlState,
      setRangeCtrl,
      datePickerController
    );
    assert.strictEqual(rBound.snapshot.displayText, 'Aug 05, 2026 – Sep 18, 2026');

    // minDate="today" (future-only), maxDate="today" (past-only), and disabledDate (skip weekends)
    let minVal = '2026-08-17';
    let minState = {};
    let minBound = bindControllerProps(
      { mode: 'single', open: true, today: '2026-08-17', minDate: 'today', value: minVal, onValueChange: (v) => { minVal = v; } },
      minState,
      (fn) => { minState = fn(minState); },
      datePickerController
    );
    assert.strictEqual(minBound.snapshot.panels[0].cells.find((c) => !c.isOutside && c.day === 16).disabled, true);
    assert.strictEqual(minBound.snapshot.panels[0].cells.find((c) => !c.isOutside && c.day === 17).disabled, false);
    assert.strictEqual(minBound.snapshot.panels[0].cells.find((c) => !c.isOutside && c.day === 18).disabled, false);
    minBound.onSelect({ year: 2026, month: 8, day: 10 });
    assert.strictEqual(minVal, '2026-08-17', 'clicking a date before minDate is ignored');
    minBound.onInputChange('2026-08-10');
    assert.strictEqual(minVal, '2026-08-17', 'typing a date before minDate is ignored');
    minBound.onSelect({ year: 2026, month: 8, day: 20 });
    assert.strictEqual(minVal, '2026-08-20', 'clicking a date >= minDate commits');

    let maxVal = '2026-08-17';
    let maxState = {};
    let maxBound = bindControllerProps(
      {
        mode: 'single',
        open: true,
        today: '2026-08-17',
        maxDate: 'hari ini',
        disabledDate: (d) => d.weekday === 0 || d.weekday === 6,
        value: maxVal,
        onValueChange: (v) => { maxVal = v; },
      },
      maxState,
      (fn) => { maxState = fn(maxState); },
      datePickerController
    );
    assert.strictEqual(maxBound.snapshot.panels[0].cells.find((c) => !c.isOutside && c.day === 18).disabled, true, 'day after maxDate disabled');
    assert.strictEqual(maxBound.snapshot.panels[0].cells.find((c) => !c.isOutside && c.day === 16).disabled, true, 'Sunday disabled by disabledDate');
    assert.strictEqual(maxBound.snapshot.panels[0].cells.find((c) => !c.isOutside && c.day === 14).disabled, false, 'Friday <= maxDate enabled');
    maxBound.onSelect({ year: 2026, month: 8, day: 16 });
    assert.strictEqual(maxVal, '2026-08-17', 'clicking weekend disabled by disabledDate is ignored');
    maxBound.onSelect({ year: 2026, month: 8, day: 14 });
    assert.strictEqual(maxVal, '2026-08-14', 'clicking valid past weekday commits');

    // Same-month range selection & adaptive/customizable hint
    const sameMonthRange = getDatePickerState({
      mode: 'range',
      open: true,
      year: 2025,
      month: 6,
      value: 10,
      endYear: 2025,
      endMonth: 6,
      endValue: 20,
      showHint: true,
    });
    assert.strictEqual(sameMonthRange.resolvedHint, 'Selected range: June 10, 2025 – June 20, 2025.');
    assert.strictEqual(sameMonthRange.showHintText, true);
    assert.ok(sameMonthRange.panels[0].cells.some((c) => c.day === 15 && !c.isOutside && c.isInRange));
    assert.ok(!sameMonthRange.panels[1].cells.some((c) => !c.isOutside && c.isInRange));

    const partialRange = getDatePickerState({
      mode: 'range',
      year: 2025,
      month: 6,
      value: 10,
      endValue: 0,
      showHint: true,
    });
    assert.strictEqual(partialRange.resolvedHint, 'Start date: June 10, 2025 — select an end date.');

    // Hover preview during range selection highlights cells up to cursor with range styles
    const hoverRange = getDatePickerState({
      mode: 'range',
      open: true,
      year: 2025,
      month: 6,
      value: 10,
      endValue: 0,
      hoverYear: 2025,
      hoverMonth: 6,
      hoverValue: 18,
    });
    assert.ok(hoverRange.panels[0].cells.some((c) => c.day === 10 && !c.isOutside && c.isRangeStart && c.isSelected));
    assert.ok(hoverRange.panels[0].cells.some((c) => c.day === 14 && !c.isOutside && c.isInRange));
    assert.ok(hoverRange.panels[0].cells.some((c) => c.day === 18 && !c.isOutside && c.isRangeEnd && c.isSelected));

    assert.strictEqual(
      getDatePickerState({ mode: 'single', year: 2025, month: 6, value: 15, showHint: true }).resolvedHint,
      'Selected date: June 15, 2025.'
    );
    assert.strictEqual(
      getDatePickerState({ mode: 'year', year: 2027, showHint: true }).resolvedHint,
      'Selected year: 2027.'
    );
    assert.strictEqual(
      getDatePickerState({ mode: 'month', year: 2025, month: 9, showHint: true }).resolvedHint,
      'Selected month: September 2025.'
    );

    // Static string hint auto-shows hint
    const customHintState = getDatePickerState({
      mode: 'single',
      year: 2025,
      month: 6,
      value: 15,
      hint: 'Pilih jadwal pengiriman aktif',
    });
    assert.strictEqual(customHintState.showHintText, true);
    assert.strictEqual(customHintState.resolvedHint, 'Pilih jadwal pengiriman aktif');

    // Callback hint & displayValue receive DatePickerFormatArg (Date instance + metadata)
    const cbDateState = getDatePickerState({
      mode: 'single',
      year: 2025,
      month: 6,
      value: 15,
      hint: (date) => `date ${date.formatted} (${date.iso})`,
      displayValue: (date) => `Tgl: ${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`,
    });
    assert.strictEqual(cbDateState.showHintText, true);
    assert.strictEqual(cbDateState.resolvedHint, 'date June 15, 2025 (2025-06-15)');
    assert.strictEqual(cbDateState.displayText, 'Tgl: 15/6/2025');

    assert.strictEqual(getInputState({ value: 'komerce', hint: (val) => `input: ${val}` }).helpText, 'input: komerce');
    assert.strictEqual(getOtpState({ value: '1234', hint: (val) => `otp: ${val}` }).helpText, 'otp: 1234');
    assert.strictEqual(getDropdownState({ value: 'id', hint: (val) => `selected: ${val}`, displayValue: (val) => `Country: ${val.toUpperCase()}` }).displayText, 'Country: ID');
    assert.strictEqual(getFileState({ fileName: 'invoice.pdf', hint: (name) => `file: ${name}`, fileCount: (n) => `${n} berkas` }).resolvedFileCount, '0 berkas');
    assert.strictEqual(getProgressState(75, (pct) => `Uploading (${pct}%)`).resolvedLabel, 'Uploading (75%)');
    assert.strictEqual(getSliderState({ value: 40, label: (v) => `Volume ${v}%`, hint: (v) => `Current: ${v}`, formatValue: (v) => `${v} dB` }).displayValue, '40 dB');

    // Clearing inputText via controller stays empty instead of snapping back
    let inputCtrlState = {};
    const setInputCtrl = (fn) => { inputCtrlState = fn(inputCtrlState); };
    let inputBound = bindControllerProps({ mode: 'single', editable: true }, inputCtrlState, setInputCtrl, datePickerController);
    inputBound.onInputChange('');
    inputBound = bindControllerProps({ mode: 'single', editable: true }, inputCtrlState, setInputCtrl, datePickerController);
    assert.strictEqual(getDatePickerState(inputBound).inputText, '');

    // Customizable label + Headless Form (createFormController) integration
    const customLabelState = getDatePickerState({
      mode: 'single',
      label: 'Tanggal Pengiriman',
    });
    assert.strictEqual(customLabelState.resolvedLabel, 'Tanggal Pengiriman');

    const form = createFormController({
      initialValues: { deliveryDate: '' },
      rules: { deliveryDate: { required: 'Tanggal pengiriman wajib dipilih.', maxLength: 10 } },
    });
    const emptyField = form.bindField('deliveryDate');
    assert.strictEqual(emptyField.required, true);
    assert.strictEqual(emptyField.maxLength, 10);
    const emptyFormState = getDatePickerState({ mode: 'single', ...emptyField });
    assert.strictEqual(emptyFormState.hasValue, false);
    assert.strictEqual(emptyFormState.hasError, false);

    // Trigger blur without selection -> Punish Late shows errorMessage even when showHint is false
    emptyField.onBlur();
    const errField = form.bindField('deliveryDate');
    const errFormState = getDatePickerState({ mode: 'single', showHint: false, ...errField });
    assert.strictEqual(errFormState.hasError, true);
    assert.strictEqual(errFormState.showHintText, true);
    assert.strictEqual(errFormState.resolvedHint, 'Tanggal pengiriman wajib dipilih.');

    // Selecting a date via bindControllerProps updates form value & clears error (Reward Early)
    let dpCtrl = {};
    const setDpCtrl = (fn) => { dpCtrl = fn(dpCtrl); };
    const dpBound = bindControllerProps({ mode: 'single', year: 2025, month: 6, ...form.bindField('deliveryDate') }, dpCtrl, setDpCtrl, datePickerController);
    dpBound.onSelect({ year: 2025, month: 6, day: 18 });
    const filledField = form.bindField('deliveryDate');
    assert.strictEqual(filledField.value, '2025-06-18');
    assert.strictEqual(filledField.error, false);
    const filledFormState = getDatePickerState({ mode: 'single', ...filledField });
    assert.strictEqual(filledFormState.hasValue, true);
    assert.strictEqual(filledFormState.displayText, '2025-06-18');
    assert.ok(filledFormState.panels[0].cells.some((c) => c.day === 18 && !c.isOutside && c.isSelected));
  });

  it('core-form preserves OTP slot positions on middle edits and paste', () => {
    const val = applyOtpChar('', 2, '9', 4);
    const digits = computeOtpDigits(val, 4);
    assert.deepStrictEqual(digits, ['', '', '9', '']);
    assert.strictEqual(applyOtpPasteString('12 34 56 78', 6), '123456');
    const filtered = filterDropdownOptions(
      [{ label: 'Engineering', value: 'eng' }, { label: 'Marketing', value: 'mkt' }],
      'mark'
    );
    assert.strictEqual(filtered.length, 1);
    assert.strictEqual(filtered[0].value, 'mkt');
    const entries = getDropdownOptions(['Engineering', 'Product', { label: 'Operations', value: 'ops', disabled: true }], '  o  ', 'Product');
    assert.deepStrictEqual(entries, [
      { label: 'Product', value: 'Product', selected: true, disabled: false },
      { label: 'Operations', value: 'ops', selected: false, disabled: true },
    ]);
    assert.deepStrictEqual(getDropdownOptions(undefined, 'xyz', ''), []);
    assert.ok(getIconPath('check').length > 0);
    assert.ok(getToastIconPath('error').length > 0);
  });

  it('core-chart computes SSR-safe metrics, coordinates, and slices for detail cards', () => {
    const data = [
      { label: 'Mon', value: 20 },
      { label: 'Tue', value: 80 },
    ];
    const barState = getChartBarState(data);
    assert.strictEqual(barState.max, 80);
    assert.strictEqual(barState.total, 100);
    assert.strictEqual(barState.barHeight(80), '100%');
    assert.strictEqual(barState.barHeight(20), '25%');

    const lineState = getChartLineState(data);
    assert.strictEqual(lineState.points.length, 2);
    assert.strictEqual(lineState.points[0].x, 0);
    assert.strictEqual(lineState.points[0].y, 75); // 100 - (20/80)*100
    assert.strictEqual(lineState.points[1].x, 100);
    assert.strictEqual(lineState.points[1].y, 0); // 100 - (80/80)*100
    assert.ok(lineState.areaPoints.includes('0,100'));

    const pieState = getChartPieState(data, 20);
    assert.strictEqual(pieState.total, 100);
    assert.strictEqual(pieState.slices.length, 2);
    assert.strictEqual(pieState.slices[0].percentage, 20);
    assert.strictEqual(pieState.slices[1].percentage, 80);
    assert.ok(pieState.ringRadius > 0);
  });

  it('core-chart handles multi-data (multi-series values) for grouped bars and multi-lines', () => {
    const multiData = [
      { label: 'Mon', values: [30, 60] },
      { label: 'Tue', values: [90, 45] },
    ];
    const barState = getChartBarState(multiData);
    assert.strictEqual(barState.max, 90);
    assert.strictEqual(barState.total, 225);
    assert.strictEqual(barState.rows[0].bars.length, 2);
    assert.strictEqual(barState.rows[0].bars[0].colorClass, 'kd:bg-chart-series-1');
    assert.strictEqual(barState.rows[0].bars[1].colorClass, 'kd:bg-chart-series-2');
    assert.strictEqual(barState.rows[1].bars[0].height, '100%');

    const lineState = getChartLineState(multiData);
    assert.strictEqual(lineState.lines.length, 2);
    assert.strictEqual(lineState.lines[0].strokeClass, 'kd:stroke-chart-series-1');
    assert.strictEqual(lineState.lines[1].strokeClass, 'kd:stroke-chart-series-2');
    assert.ok(lineState.lines[0].linePath.startsWith('M '));
    assert.ok(lineState.lines[0].areaPath.endsWith('Z'));
    assert.strictEqual(lineState.points[0].valuesList.length, 2);
    assert.strictEqual(lineState.points[0].valuesList[0].value, 30);
    assert.strictEqual(lineState.points[0].valuesList[1].value, 60);
    assert.strictEqual(lineState.points[0].valuesList[0].y, 100 - (30 / 90) * 100);
    assert.strictEqual(lineState.points[0].valuesList[1].y, 100 - (60 / 90) * 100);
    assert.strictEqual(lineState.dots.length, 4);
    assert.strictEqual(lineState.dots[1].colorClass, 'kd:bg-chart-series-2');

    const customLineState = getChartLineState(
      multiData,
      'stroke-chart-series-1',
      'fill-chart-series-1',
      100,
      (ctx) => `${ctx.label}-${ctx.seriesIndex}-${ctx.seriesName}:${ctx.value}`,
      (v) => `${v} Jt`,
      ['Revenue', 'Cost'],
      ['primary-default', '#10b981'],
      true
    );
    assert.strictEqual(customLineState.lines[0].strokeClass, 'kd:stroke-primary-default');
    assert.strictEqual(customLineState.lines[0].textClass, 'kd:text-primary-default');
    assert.strictEqual(customLineState.lines[0].gradientId, 'chart-line-grad-0');
    assert.strictEqual(customLineState.lines[1].strokeStyle, '#10b981');
    assert.strictEqual(customLineState.dots[0].tooltipText, 'Mon-0-Revenue:30');
    assert.strictEqual(customLineState.dots[1].tooltipText, 'Mon-1-Cost:60');
    assert.strictEqual(customLineState.dots[1].bgStyle, '#10b981');
    assert.strictEqual(customLineState.dots[0].displayValue, '30 Jt');
    assert.strictEqual(customLineState.points[0].sharedTooltip.label, 'Mon');
    assert.strictEqual(customLineState.points[0].sharedTooltip.items.length, 2);
    assert.strictEqual(customLineState.points[0].sharedTooltip.items[0].name, 'Revenue');
    assert.strictEqual(customLineState.points[0].sharedTooltip.items[0].displayValue, '30 Jt');
    assert.strictEqual(customLineState.points[0].sharedTooltip.items[1].colorStyle, '#10b981');
    assert.strictEqual(customLineState.points[0].minY, 40); // highest point at Mon is Cost=60 -> y = 100 - 60 = 40
    assert.strictEqual(customLineState.points[1].minY, 10); // highest point at Tue is Revenue=90 -> y = 100 - 90 = 10

    const mutedLineState = getChartLineState(
      multiData,
      'stroke-chart-series-1',
      'fill-chart-series-1',
      100,
      undefined,
      (v) => `${v} Jt`,
      ['Revenue', 'Cost'],
      ['bg-[#E31A1A]', 'bg-[#10b981]'],
      true,
      [1]
    );
    assert.strictEqual(mutedLineState.lines[0].muted, false);
    assert.strictEqual(mutedLineState.lines[0].strokeStyle, '#E31A1A');
    assert.strictEqual(mutedLineState.lines[1].muted, true);
    assert.strictEqual(mutedLineState.points[0].minY, 70); // Cost (60) is muted, so highest point at Mon is Revenue=30 -> y = 70
    assert.strictEqual(mutedLineState.points[0].sharedTooltip.items.length, 1);
    assert.strictEqual(mutedLineState.points[0].sharedTooltip.items[0].name, 'Revenue');

    const autoScale = resolveChartYScale(multiData);
    assert.deepStrictEqual(autoScale.yTicks, [100, 75, 50, 25, 0]);
    assert.strictEqual(autoScale.maxScale, 100);

    const mutedScale = resolveChartYScale(multiData, undefined, undefined, [0]);
    assert.deepStrictEqual(mutedScale.yTicks, [80, 60, 40, 20, 0]);
    assert.strictEqual(mutedScale.maxScale, 80);

    const zoomedScale = resolveChartYScale(multiData, undefined, undefined, undefined, [0, 1]);
    assert.deepStrictEqual(zoomedScale.yTicks, [80, 60, 40, 20, 0]);
    assert.strictEqual(zoomedScale.maxScale, 80);

    const explicitScale = resolveChartYScale(multiData, [200, 100, 0]);
    assert.deepStrictEqual(explicitScale.yTicks, [200, 100, 0]);
    assert.strictEqual(explicitScale.maxScale, 200);

    const hiddenScale = resolveChartYScale(multiData, []);
    assert.deepStrictEqual(hiddenScale.yTicks, []);
    assert.strictEqual(hiddenScale.maxScale, 0);

    const zeroBarState = getChartBarState(
      [{ label: 'Wed', values: [0, 50] }],
      'bg-chart-series-1',
      false,
      100,
      undefined,
      (v) => `${v}k`,
      ['Organic', 'Ads'],
      ['chart-series-2', '#f59e0b'],
      true
    );
    assert.strictEqual(zeroBarState.rows[0].showDataLabel, false);
    assert.strictEqual(zeroBarState.rows[0].bars[0].showDataLabel, false);
    assert.strictEqual(zeroBarState.rows[0].bars[1].showDataLabel, true);
    assert.strictEqual(zeroBarState.rows[0].bars[1].colorStyle, '#f59e0b');
    assert.strictEqual(zeroBarState.rows[0].sharedTooltip.items[0].name, 'Organic');
    assert.strictEqual(zeroBarState.rows[0].sharedTooltip.items[1].displayValue, '50k');
  });

  it('core-chart computes stacked bar, horizontal bar, scatter, radar, gauge, funnel, and waterfall states', () => {
    const stackedBar = getChartBarState(
      [
        { label: 'Mon', values: [40, 30, 50] },
        { label: 'Tue', values: [25, 25, 30] },
      ],
      'bg-chart-series-1',
      true,
      200
    );
    assert.strictEqual(stackedBar.rows[0].value, 120);
    assert.strictEqual(stackedBar.rows[0].height, '60%');
    assert.strictEqual(stackedBar.rows[0].bars[0].height, '20%');

    const hbar = getChartHorizontalBarState([
      { label: 'Product A', value: 85 },
      { label: 'Product B', value: 40 },
    ]);
    assert.strictEqual(hbar.rows.length, 2);
    assert.strictEqual(hbar.rows[0].width, '85%');
    assert.strictEqual(hbar.rows[0].displayValue, '85%');
    assert.strictEqual(getChartHorizontalBarState([]).rows.length, 0);

    const scatter = getChartScatterState([
      { label: 'P1', x: 25, y: 75, series: 0 },
      { label: 'P2', x: 80, y: 20, series: 2 },
    ]);
    assert.strictEqual(scatter.points.length, 2);
    assert.strictEqual(scatter.points[0].left, '25.0%');
    assert.strictEqual(scatter.points[0].top, '25.0%');
    assert.strictEqual(scatter.points[1].colorClass, 'kd:bg-chart-series-3');
    assert.strictEqual(getChartScatterState([]).points.length, 0);

    const radar = getChartRadarState([
      { label: 'Speed', values: [85, 65] },
      { label: 'Power', values: [70, 80] },
      { label: 'Range', values: [60, 75] },
      { label: 'Defense', values: [75, 85] },
      { label: 'Health', values: [80, 70] },
      { label: 'Magic', values: [65, 90] },
    ]);
    assert.strictEqual(radar.ringPolygons.length, 3);
    assert.strictEqual(radar.spokes.length, 6);
    assert.strictEqual(radar.axes.length, 6);
    assert.strictEqual(radar.series.length, 2);
    assert.strictEqual(radar.series[0].dots.length, 6);
    assert.strictEqual(getChartRadarState([{ label: 'OnlyOne', value: 50 }]).ringPolygons.length, 0);

    const gauge = getChartGaugeState(75, 0, 100);
    assert.strictEqual(gauge.percentage, 75);
    assert.strictEqual(gauge.displayValue, '75%');
    assert.strictEqual(getChartGaugeState(-20, 0, 100).percentage, 0);
    assert.strictEqual(getChartGaugeState(150, 0, 100).percentage, 100);
    assert.strictEqual(getChartGaugeState(NaN, 0, 100).percentage, 0);

    const funnel = getChartFunnelState([
      { label: 'Visitors', value: 12500 },
      { label: 'Leads', value: 8200 },
      { label: 'Closed', value: 620 },
    ]);
    assert.strictEqual(funnel.steps.length, 3);
    assert.strictEqual(funnel.steps[0].width, '100%');
    assert.strictEqual(funnel.steps[0].displayValue, '12,500');
    assert.strictEqual(funnel.steps[1].colorClass, 'kd:bg-chart-series-2');
    assert.strictEqual(getChartFunnelState([]).steps.length, 0);

    const waterfall = getChartWaterfallState(
      [
        { label: 'Start', value: 120 },
        { label: '+Rev', value: 40 },
        { label: '-Cost', value: -30 },
        { label: 'Total', value: 130, isTotal: true },
      ],
      200
    );
    assert.strictEqual(waterfall.bars.length, 4);
    assert.strictEqual(waterfall.bars[0].kind, 'total');
    assert.strictEqual(waterfall.bars[0].bottom, '0.0%');
    assert.strictEqual(waterfall.bars[0].height, '60.0%');
    assert.strictEqual(waterfall.bars[1].kind, 'positive');
    assert.strictEqual(waterfall.bars[1].bottom, '60.0%');
    assert.strictEqual(waterfall.bars[1].height, '20.0%');
    assert.strictEqual(waterfall.bars[2].kind, 'negative');
    assert.strictEqual(waterfall.bars[2].bottom, '65.0%');
    assert.strictEqual(waterfall.bars[2].height, '15.0%');
    assert.strictEqual(waterfall.bars[3].kind, 'total');
    assert.strictEqual(waterfall.netTotal, 130);
    assert.strictEqual(waterfall.bars[1].tooltipText, '+Rev: +40 (Total: 160)');
    assert.strictEqual(getChartWaterfallState([{ label: 'Start', value: 120, tooltip: 'Custom Start' }]).bars[0].tooltipText, 'Custom Start');
    assert.strictEqual(getChartBarState([{ label: 'Mon', value: 120 }]).rows[0].bars[0].tooltipText, 'Mon: 120');
    assert.strictEqual(getChartBarState([{ label: 'Mon', value: 120, tooltip: 'Custom Mon' }]).rows[0].bars[0].tooltipText, 'Custom Mon');
    assert.strictEqual(getChartGaugeState(75, 0, 100).tooltipText, '75 / 100 (75%)');
    assert.strictEqual(getChartGaugeState(75, 0, 100, 'SLA: 75%').tooltipText, 'SLA: 75%');
    assert.strictEqual(radar.hotspots.length, 6);
    assert.strictEqual(radar.hotspots[0].tooltipText, 'Speed: S1 85 • S2 65');
    assert.strictEqual(getChartWaterfallState([]).bars.length, 0);

    // Chart callback formatters (formatTooltip, formatValue, and per-point tooltip callback)
    const formattedBar = getChartBarState(
      [
        { label: 'Q1', value: 1500 },
        { label: 'Q2', value: 2400, tooltip: (ctx) => `Quarter ${ctx.label}: Rp ${ctx.value}` },
      ],
      'bg-chart-series-1',
      false,
      0,
      (ctx) => `${ctx.label} = $${ctx.value}`,
      (val) => `$${val}`
    );
    assert.strictEqual(formattedBar.rows[0].displayValue, '$1500');
    assert.strictEqual(formattedBar.rows[0].bars[0].tooltipText, 'Q1 = $1500');
    assert.strictEqual(formattedBar.rows[1].bars[0].tooltipText, 'Quarter Q2: Rp 2400');

    const formattedPie = getChartPieState(
      [{ label: 'Organic', value: 60 }, { label: 'Paid', value: 40 }],
      30,
      (ctx) => `${ctx.label}: ${ctx.percentage}%`,
      (v) => `${v}k`
    );
    assert.strictEqual(formattedPie.displayTotal, '100k');
    assert.strictEqual(formattedPie.slices[0].tooltipText, 'Organic: 60%');
  });

  it('createTableController manages search, sorting, pagination, and selection with plug-and-play bind helpers', () => {
    const rows = [
      { id: '1', customer: 'Charlie', amount: 300 },
      { id: '2', customer: 'Alice', amount: 100 },
      { id: '3', customer: 'Bob', amount: 200 },
    ];
    const table = createTableController({ data: rows, initialPageSize: 2 });
    let notifyCount = 0;
    const unsub = table.subscribe(() => { notifyCount++; });

    assert.strictEqual(table.getState().totalItems, 3);
    assert.strictEqual(table.getState().totalPages, 2);
    assert.strictEqual(table.getState().rows.length, 2);

    // Sort via bindHeaderSort
    const customerSort = table.bindHeaderSort('customer');
    assert.strictEqual(customerSort.sortable, true);
    assert.strictEqual(customerSort.sortDirection, 'none');
    customerSort.onSort();
    assert.strictEqual(table.bindHeaderSort('customer').sortDirection, 'asc');
    assert.strictEqual(table.getState().rows[0].customer, 'Alice');
    assert.strictEqual(table.getState().rows[1].customer, 'Bob');

    // Pagination via bindPagination
    const pageProps = table.bindPagination();
    assert.strictEqual(pageProps.currentPage, 1);
    assert.strictEqual(pageProps.totalPages, 2);
    pageProps.onPageChange(2);
    assert.strictEqual(table.getState().currentPage, 2);
    assert.strictEqual(table.getState().rows.length, 1);
    assert.strictEqual(table.getState().rows[0].customer, 'Charlie');

    // Selection via bindRowCheckbox & bindHeaderCheckbox
    table.setPage(1);
    const row2Check = table.bindRowCheckbox('2');
    assert.strictEqual(row2Check.checked, false);
    row2Check.onCheckedChange(true);
    assert.strictEqual(table.bindRow('2').selected, true);
    assert.strictEqual(table.bindHeaderCheckbox().indeterminate, true);

    table.bindHeaderCheckbox().onCheckedChange(true);
    assert.strictEqual(table.bindHeaderCheckbox().checked, true);
    assert.strictEqual(table.bindHeaderCheckbox().indeterminate, false);

    // Search via bindSearch resets page to 1 and filters rows
    table.bindSearch().onValueChange('charlie');
    assert.strictEqual(table.getState().totalItems, 1);
    assert.strictEqual(table.getState().rows[0].id, '1');
    assert.ok(notifyCount > 0);
    unsub();
  });

  it('Table engine supports chevronsUpDown, nested/custom sortTableRows, hierarchical computeTableRowSpans, expandable subRows, virtual dynamic heights, infinite scroll appendRows, and O(1) memoized snapshot', () => {
    // 1. chevronsUpDown icon path exists
    assert.ok(ICON_PATHS.chevronsUpDown && ICON_PATHS.chevronsUpDown.length > 0);

    // 2. Nested path & custom comparator in sortTableRows + null/undefined always at end (EC-2)
    const nestedRows = [
      { id: '1', code: 'ORD-10', partner: { name: 'Zebra' }, priority: 'low', score: null },
      { id: '2', code: 'ORD-2', partner: { name: 'Alpha' }, priority: 'high', score: 95 },
      { id: '3', code: 'ORD-1', partner: { name: 'Beta' }, priority: 'medium', score: 80 },
    ];
    assert.strictEqual(getTableCellValue(nestedRows[1], 'partner.name'), 'Alpha');
    assert.strictEqual(getTableCellValue(nestedRows[1], 'partner.missing.deep'), undefined);

    const byPartnerAsc = sortTableRows(nestedRows, 'partner.name', 'asc');
    assert.deepStrictEqual(byPartnerAsc.map((r) => r.id), ['2', '3', '1']);
    const byCodeNatural = sortTableRows(nestedRows, 'code', 'asc');
    assert.deepStrictEqual(byCodeNatural.map((r) => r.code), ['ORD-1', 'ORD-2', 'ORD-10']);

    // Null/undefined always last in both asc and desc
    const byScoreAsc = sortTableRows(nestedRows, 'score', 'asc');
    assert.strictEqual(byScoreAsc[2].id, '1');
    const byScoreDesc = sortTableRows(nestedRows, 'score', 'desc');
    assert.strictEqual(byScoreDesc[2].id, '1');

    // Custom comparator
    const prioOrder = { high: 1, medium: 2, low: 3 };
    const byPrio = sortTableRows(nestedRows, 'priority', 'asc', (a, b) => prioOrder[a.priority] - prioOrder[b.priority]);
    assert.deepStrictEqual(byPrio.map((r) => r.priority), ['high', 'medium', 'low']);

    // 3. Hierarchical computeTableRowSpans (EC-5: child column must not merge across different parent groups)
    const spanRows = [
      { talent: 'Andi', service: 'CS', partner: 'P1' },
      { talent: 'Andi', service: 'CS', partner: 'P2' },
      { talent: 'Budi', service: 'CS', partner: 'P3' },
      { talent: 'Budi', service: 'Ads', partner: 'P4' },
    ];
    const spans = computeTableRowSpans(spanRows, ['talent', 'service']);
    assert.deepStrictEqual(spans.talent, [2, 0, 2, 0]);
    // Row 2 has service='CS' same as Row 1, but talent changed from Andi to Budi -> service must break!
    assert.deepStrictEqual(spans.service, [2, 0, 1, 1]);

    // 4. Collapsible / Expandable rows & Hierarchical subRows (SS-6, FI-2, EC-3)
    const treeData = [
      {
        id: 'P-1',
        name: 'Paket Bundling A',
        amount: 500,
        subRows: [
          { id: 'P-1a', name: 'Item Sepatu', amount: 300 },
          { id: 'P-1b', name: 'Item Kaos Kaki', amount: 200 },
        ],
      },
      {
        id: 'P-2',
        name: 'Produk Satuan B',
        amount: 150,
      },
    ];
    const treeTable = createTableController({
      rows: treeData,
      getRowId: (r) => r.id,
      getSubRows: (r) => r.subRows,
      rowSpanKeys: ['name'],
    });

    // Memoized snapshot referential stability (SS-15, EC-9)
    const snapA = treeTable.getState();
    const snapB = treeTable.getState();
    assert.strictEqual(snapA, snapB, 'getState() must return cached snapshot reference when no mutation occurred');
    assert.strictEqual(snapA.visibleRows.length, 2);
    assert.strictEqual(treeTable.bindExpandTrigger('P-1').expandable, true);
    assert.strictEqual(treeTable.bindExpandTrigger('P-2').expandable, false);

    // Expand P-1 -> subRows flattened into visibleRows with depth=1
    treeTable.bindExpandTrigger('P-1').onToggle();
    const snapExpanded = treeTable.getState();
    assert.notStrictEqual(snapExpanded, snapA);
    assert.strictEqual(snapExpanded.visibleRows.length, 4);
    assert.strictEqual(snapExpanded.rowMeta['P-1'].depth, 0);
    assert.strictEqual(snapExpanded.rowMeta['P-1a'].depth, 1);
    assert.strictEqual(snapExpanded.rowMeta['P-1a'].parentId, 'P-1');
    assert.strictEqual(treeTable.isExpanded('P-1'), true);
    assert.deepStrictEqual(treeTable.bindExpandableRow('P-1', 4), { expanded: true, colSpan: 4 });

    // Search matches deep subRow -> preserves parent row (EC-3)
    treeTable.setQuery('Kaos Kaki');
    assert.strictEqual(treeTable.getState().filteredRows.length, 1);
    assert.strictEqual(treeTable.getState().filteredRows[0].id, 'P-1');
    treeTable.setQuery('');

    // collapseAll & expandAll
    treeTable.collapseAll();
    assert.strictEqual(treeTable.getState().visibleRows.length, 2);
    treeTable.expandAll();
    assert.strictEqual(treeTable.getState().visibleRows.length, 4);

    // 5. Dynamic row height virtual scroll & scrollTop clamping (SS-13, EC-8)
    const dynWin = getVirtualWindow({
      totalItems: 5,
      itemHeights: [40, 80, 40, 100, 40], // total = 300
      containerHeight: 120,
      scrollTop: 50,
      overscan: 0,
    });
    assert.strictEqual(dynWin.totalHeight, 300);
    assert.strictEqual(dynWin.startIndex, 1); // offset 40..120 covers 50
    assert.strictEqual(dynWin.paddingTop, 40);

    // Clamping when scrollTop exceeds maxScroll (EC-8)
    const clampedWin = getVirtualWindow({
      totalItems: 5,
      itemHeight: 40, // total = 200
      containerHeight: 120,
      scrollTop: 99999,
      overscan: 0,
    });
    assert.strictEqual(clampedWin.clampedScrollTop, 80);
    assert.ok(clampedWin.virtualItems.length > 0);

    // 6. Infinite scroll & appendRows with O(1) deduplication (SS-14, EC-7)
    assert.strictEqual(isNearScrollBottom({ scrollTop: 300, clientHeight: 150, scrollHeight: 500 }, 64), true);
    assert.strictEqual(isNearScrollBottom({ scrollTop: 100, clientHeight: 150, scrollHeight: 500 }, 64), false);

    let loadMoreCalls = 0;
    const infTable = createTableController({
      rows: [
        { id: '1', name: 'Row 1' },
        { id: '2', name: 'Row 2' },
      ],
      infinite: {
        enabled: true,
        hasMore: true,
        threshold: 50,
        onLoadMore: () => { loadMoreCalls++; },
      },
    });
    infTable.toggleRow('1', true);
    const infBind = infTable.bindInfiniteScroll();
    infBind.onScroll({ currentTarget: { scrollTop: 360, clientHeight: 100, scrollHeight: 500 } });
    assert.strictEqual(loadMoreCalls, 1);
    assert.strictEqual(infTable.getState().isLoadingMore, true);
    // Repeated scroll while loading must not double-trigger (EC-7)
    infBind.onScroll({ currentTarget: { scrollTop: 380, clientHeight: 100, scrollHeight: 500 } });
    assert.strictEqual(loadMoreCalls, 1);

    // appendRows deduplicates id '2' and adds '3', '4', keeping selection on '1'
    infTable.appendRows(
      [
        { id: '2', name: 'Row 2 dup' },
        { id: '3', name: 'Row 3' },
        { id: '4', name: 'Row 4' },
      ],
      { hasMore: false }
    );
    assert.strictEqual(infTable.getState().allRows.length, 4);
    assert.strictEqual(infTable.getState().isLoadingMore, false);
    assert.strictEqual(infTable.getState().hasMore, false);
    assert.deepStrictEqual(infTable.getState().selectedIds, ['1']);

    // 7. Regression: bindVirtualScroll maxHeight must never shrink across repeated scroll events
    // when clientHeight is smaller than maxHeight due to border-box 1px top/bottom borders.
    const virtCtrl = createTableController({
      rows: Array.from({ length: 60 }, (_, i) => ({ id: `R-${i + 1}` })),
      virtual: { enabled: true, itemHeight: 44, containerHeight: 220, overscan: 2 },
    });
    for (let step = 1; step <= 40; step++) {
      const bind = virtCtrl.bindVirtualScroll();
      const currentMaxH = Number.parseInt(bind.maxHeight, 10);
      bind.onScroll({
        currentTarget: {
          scrollTop: step * 25,
          clientHeight: currentMaxH - 2, // 2px top+bottom border
          scrollHeight: 2640,
        },
      });
    }
    assert.strictEqual(virtCtrl.bindVirtualScroll().maxHeight, '220px');
    assert.strictEqual(virtCtrl.getState().containerHeight, 220);
  });

  it('core-views-data normalizes mixed string and TableCellConfig cells and pageSizeOptions', () => {
    const cells = getTableBodyRowCells(
      [
        { value: 'John Doe', imageSrc: 'placeholder' },
        { badgeLabel: 'Badge' },
        '$1,200',
        { buttonLabel: 'Label' },
      ],
      [
        { id: 'name', label: 'Name' },
        { id: 'status', label: 'Status' },
        { id: 'amount', label: 'Amount', align: 'right' },
        { id: 'actions', label: 'Actions' },
      ]
    );
    assert.strictEqual(cells.length, 4);
    assert.strictEqual(cells[0].value, 'John Doe');
    assert.strictEqual(cells[0].imageSrc, 'placeholder');
    assert.strictEqual(cells[1].badgeLabel, 'Badge');
    assert.strictEqual(cells[2].value, '$1,200');
    assert.strictEqual(cells[2].align, 'right');
    assert.strictEqual(cells[3].buttonLabel, 'Label');

    // Dirty/fallback state (zero hardcoded dummy data in Tier 1)
    const fallbackCells = getTableBodyRowCells(undefined);
    assert.strictEqual(fallbackCells.length, 0);

    const tbl = getTableState({ state: 'default', pageSizeOptions: [10, 25, 50, 100] });
    assert.strictEqual(tbl.isEmpty, true);
    assert.deepStrictEqual(tbl.pageSizeOptions, [10, 25, 50, 100]);

    const defaultTbl = getTableState({});
    assert.deepStrictEqual(defaultTbl.pageSizeOptions, [10, 20, 50]);
  });

  it('Input* state helpers and createFormController handle per-field isolation, punish-late/reward-early, and async abort', async () => {
    assert.strictEqual(getInputState({ errorMessage: 'Invalid' }).hasError, true);
    assert.strictEqual(getInputState({ error: true, hint: 'Hint' }).hasError, true);
    assert.strictEqual(getInputState({ validating: true }).isValidating, true);
    assert.strictEqual(getInputState({ defaultValue: 'hello', maxLength: 100 }).countText, '5 / 100');
    assert.strictEqual(getOtpState({ state: 'error', hint: 'Code' }).hasError, true);
    assert.strictEqual(getDropdownState({ state: 'error', errorMessage: 'Required' }).helpText, 'Required');
    assert.strictEqual(getFileState({ state: 'error', errorMessage: 'Too large' }).hasError, true);

    const abortedValues = [];
    const form = createFormController({
      initialValues: { username: '', email: '' },
      rules: {
        username: {
          required: 'Username required',
          minLength: { value: 3, message: 'Min 3 chars' },
          debounceMs: 15,
          asyncValidate: async (val, signal) => {
            await new Promise((r) => setTimeout(r, 25));
            if (signal.aborted) {
              abortedValues.push(val);
              return null;
            }
            return val === 'taken' ? 'Username already taken' : null;
          },
        },
        email: {
          required: 'Email required',
          pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' },
        },
      },
    });

    let usernameUpdates = 0;
    let emailUpdates = 0;
    form.subscribeField('username', () => { usernameUpdates++; });
    form.subscribeField('email', () => { emailUpdates++; });

    // Typing in email must NOT trigger username subscriber (zero cross-field re-render)
    form.setValue('email', 'bad');
    assert.strictEqual(emailUpdates, 1);
    assert.strictEqual(usernameUpdates, 0);
    // Punish late: error is not shown before blur
    assert.strictEqual(form.getFieldState('email').error, false);

    // On blur, sync validation triggers immediately
    form.handleBlur('email');
    assert.strictEqual(form.getFieldState('email').error, true);
    assert.strictEqual(form.getFieldState('email').errorMessage, 'Invalid email');

    // Reward early: fixing the value while in error state clears the error immediately on change
    form.setValue('email', 'user@komerce.id');
    assert.strictEqual(form.getFieldState('email').error, false);
    assert.strictEqual(form.getFieldState('email').errorMessage, '');

    // Async validation: rapid typing aborts stale in-flight request
    form.handleBlur('username');
    assert.strictEqual(form.getFieldState('username').errorMessage, 'Username required');
    form.setValue('username', 'taken');
    assert.strictEqual(form.getFieldState('username').validating, true);
    await new Promise((r) => setTimeout(r, 20));
    // Type new valid value while 'taken' request is still in-flight
    form.setValue('username', 'available');
    await new Promise((r) => setTimeout(r, 60));
    assert.ok(abortedValues.includes('taken'));
    assert.strictEqual(form.getFieldState('username').validating, false);
    assert.strictEqual(form.getFieldState('username').error, false);
    assert.strictEqual(form.getFieldState('username').errorMessage, '');

    let submitted = null;
    const ok = await form.handleSubmit((vals) => { submitted = vals; });
    assert.strictEqual(ok, true);
    assert.deepStrictEqual(submitted, { username: 'available', email: 'user@komerce.id' });
    form.dispose();
  });

  it('createFormController supports conditional validationMode (onChange, onBlur, onSubmit, and per-field override)', async () => {
    // 1. Form-level onChange (Punish Early, Reward Early) + async sync-gate
    let asyncCalls = 0;
    const earlyForm = createFormController({
      initialValues: { password: '', username: '' },
      validationMode: 'onChange',
      rules: {
        password: { required: 'Required', minLength: { value: 6, message: 'Min 6 chars' } },
        username: {
          required: 'Required',
          minLength: { value: 3, message: 'Min 3 chars' },
          debounceMs: 10,
          asyncValidate: async (val) => {
            asyncCalls++;
            return val === 'admin' ? 'Reserved' : null;
          },
        },
      },
    });
    earlyForm.setValue('password', '123');
    assert.strictEqual(earlyForm.getFieldState('password').error, true);
    assert.strictEqual(earlyForm.getFieldState('password').errorMessage, 'Min 6 chars');
    earlyForm.setValue('password', '123456');
    assert.strictEqual(earlyForm.getFieldState('password').error, false);
    earlyForm.setValue('password', '');
    assert.strictEqual(earlyForm.getFieldState('password').error, true);
    assert.strictEqual(earlyForm.getFieldState('password').errorMessage, 'Required');

    // Sync gate blocks asyncValidate when minLength fails on onChange
    earlyForm.setValue('username', 'ab');
    await new Promise((r) => setTimeout(r, 25));
    assert.strictEqual(asyncCalls, 0);
    assert.strictEqual(earlyForm.getFieldState('username').errorMessage, 'Min 3 chars');
    earlyForm.setValue('username', 'admin');
    await new Promise((r) => setTimeout(r, 25));
    assert.strictEqual(asyncCalls, 1);
    assert.strictEqual(earlyForm.getFieldState('username').errorMessage, 'Reserved');
    earlyForm.dispose();

    // 2. Form-level onTouched with per-field onChange override
    const mixedForm = createFormController({
      initialValues: { email: '', coupon: '' },
      rules: {
        email: { required: 'Email required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' } },
        coupon: { validationMode: 'onChange', minLength: { value: 4, message: 'Min 4 chars' } },
      },
    });
    mixedForm.setValue('email', 'bad');
    mixedForm.setValue('coupon', 'AB');
    assert.strictEqual(mixedForm.getFieldState('email').error, false);
    assert.strictEqual(mixedForm.getFieldState('coupon').error, true);
    assert.strictEqual(mixedForm.getFieldState('coupon').errorMessage, 'Min 4 chars');
    mixedForm.dispose();

    // 3. Form-level onBlur (checkbox/radio also wait for blur)
    const blurForm = createFormController({
      initialValues: { agree: true, plan: 'pro' },
      validationMode: 'onBlur',
      rules: {
        agree: { required: 'Must agree' },
        plan: { required: 'Pick plan' },
      },
    });
    blurForm.bindField('agree', { type: 'checkbox' }).onCheckedChange(false);
    assert.strictEqual(blurForm.getFieldState('agree').error, false);
    blurForm.handleBlur('agree');
    assert.strictEqual(blurForm.getFieldState('agree').error, true);
    // Reward early when in error
    blurForm.bindField('agree', { type: 'checkbox' }).onCheckedChange(true);
    assert.strictEqual(blurForm.getFieldState('agree').error, false);
    blurForm.dispose();

    // 4. Form-level onSubmit (blur does not punish; submit validates; fixing clears error)
    const submitForm = createFormController({
      initialValues: { name: '', agree: false },
      validationMode: 'onSubmit',
      rules: {
        name: { required: 'Name required' },
        agree: { required: 'Agree required' },
      },
    });
    submitForm.setValue('name', '');
    submitForm.handleBlur('name');
    submitForm.bindField('agree', { type: 'checkbox' }).onCheckedChange(false);
    assert.strictEqual(submitForm.getFieldState('name').touched, true);
    assert.strictEqual(submitForm.getFieldState('name').error, false);
    assert.strictEqual(submitForm.getFieldState('agree').error, false);

    const submitOk = await submitForm.handleSubmit(() => {});
    assert.strictEqual(submitOk, false);
    assert.strictEqual(submitForm.getFieldState('name').error, true);
    assert.strictEqual(submitForm.getFieldState('agree').error, true);

    // Reward early after failed submit
    submitForm.setValue('name', 'Budi');
    assert.strictEqual(submitForm.getFieldState('name').error, false);
    submitForm.dispose();
  });

  it('createFormController supports nested/dynamic paths, composable fromRules + validate, subset validation, batch setErrors, anti double-submit, and dispose cleanup', async () => {
    // 1. Nested object + dynamic array with stable ID + composable fromRules + conditional/cross-field/form-level validate
    const initial = {
      type: 'company',
      npwp: '',
      email: '',
      shipping: { city: 'Bandung', zip: 40111 },
      items: [{ id: 'row-1', name: '', qty: 1 }],
    };
    const form = createFormController({
      initialValues: initial,
      validate: [
        fromRules({
          email: { required: 'Email required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' } },
          'shipping.city': { required: 'City required' },
        }),
        (v) => {
          const errs = {};
          if (v.type === 'company' && !v.npwp.trim()) errs['npwp'] = 'NPWP required';
          v.items.forEach((it) => {
            if (!it.name.trim()) errs[`items.${it.id}.name`] = 'Item name required';
          });
          if (v.items.length === 0) errs[''] = 'At least 1 item required';
          return errs;
        },
      ],
    });

    // Nested read/write without mutating original initialValues
    assert.strictEqual(form.getFieldState('shipping.city').value, 'Bandung');
    form.setValue('shipping.city', 'Jakarta');
    assert.strictEqual(form.getValues().shipping.city, 'Jakarta');
    assert.strictEqual(initial.shipping.city, 'Bandung');
    assert.strictEqual(form.getFormState().dirty, true);

    // Subset validation (Step 0 only) does NOT mark Step 1 fields as errored
    const step0 = await form.validate(['email', 'npwp']);
    assert.strictEqual(step0.valid, false);
    assert.strictEqual(step0.errors.email, 'Email required');
    assert.strictEqual(step0.errors.npwp, 'NPWP required');
    assert.strictEqual(step0.errors['items.row-1.name'], undefined);

    // Conditional field: switching type -> 'personal' clears npwp error on re-validate
    form.setValue('email', 'ops@komerce.id');
    form.setValue('type', 'personal');
    const step0Retry = await form.validate(['email', 'npwp']);
    assert.strictEqual(step0Retry.valid, true);
    assert.strictEqual(form.getFieldState('npwp').error, false);

    // Predicate validation for dynamic array group
    const itemsCheck = await form.validate((p) => p.startsWith('items.'));
    assert.strictEqual(itemsCheck.valid, false);
    assert.strictEqual(itemsCheck.errors['items.row-1.name'], 'Item name required');

    // Dynamic array mutation via stable ID & row removal prunes stale child paths
    form.setValue('items.row-1.name', 'Kardus Besar');
    assert.strictEqual(form.getValues().items[0].name, 'Kardus Besar');
    const itemsOk = await form.validate((p) => p.startsWith('items.'));
    assert.strictEqual(itemsOk.valid, true);
    form.setValue('items', []);
    const emptyItems = await form.validate();
    assert.strictEqual(emptyItems.valid, false);
    assert.strictEqual(emptyItems.errors[''], 'At least 1 item required');
    assert.strictEqual(form.getFormState().formError, 'At least 1 item required');

    // Batch setErrors (HTTP 422) + merge + clear all with setErrors({}) + unsafe key guard
    form.setErrors({ email: 'Already registered', '': 'Server rejected', '__proto__.polluted': 'bad' });
    assert.strictEqual(form.getFieldState('email').errorMessage, 'Already registered');
    assert.strictEqual(form.getFormState().formError, 'Server rejected');
    assert.strictEqual(({}).polluted, undefined);
    form.setErrors({ npwp: 'Invalid NPWP' }, { merge: true });
    assert.strictEqual(form.getFieldState('email').errorMessage, 'Already registered');
    assert.strictEqual(form.getFieldState('npwp').errorMessage, 'Invalid NPWP');
    form.setErrors({});
    assert.strictEqual(form.getFieldState('email').error, false);
    assert.strictEqual(form.getFieldState('npwp').error, false);
    assert.strictEqual(form.getFormState().formError, '');

    // Prototype pollution guard on setValue
    form.setValue('__proto__.polluted', 'yes');
    form.setValue('shipping.constructor.prototype.polluted', 'yes');
    assert.strictEqual(({}).polluted, undefined);

    // Reset restores nested initialValues & clears formError
    form.reset();
    assert.strictEqual(form.getValues().shipping.city, 'Bandung');
    assert.strictEqual(form.getFormState().dirty, false);

    // Anti double-submit guard + submitting flag + try/finally recovery
    form.setValue('type', 'personal');
    form.setValue('email', 'ops@komerce.id');
    form.setValue('items.row-1.name', 'Box');
    let submitCalls = 0;
    let releaseSubmit;
    const p1 = form.handleSubmit(async () => {
      submitCalls++;
      await new Promise((r) => { releaseSubmit = r; });
    });
    await new Promise((r) => setTimeout(r, 10));
    assert.strictEqual(form.getFormState().submitting, true);
    const p2 = await form.handleSubmit(() => { submitCalls++; });
    assert.strictEqual(p2, false);
    assert.strictEqual(submitCalls, 1);
    releaseSubmit();
    assert.strictEqual(await p1, true);
    assert.strictEqual(form.getFormState().submitting, false);

    // Form-level async validate with AbortSignal + network failure fallback
    const aborted = [];
    let shouldFail = false;
    const asyncForm = createFormController({
      initialValues: { code: 'A' },
      validate: async (v, { signal }) => {
        await new Promise((r) => setTimeout(r, 20));
        if (signal.aborted) { aborted.push(v.code); return {}; }
        if (shouldFail) throw new Error('Network down');
        return v.code === 'BAD' ? { code: 'Invalid promo' } : {};
      },
    });
    const run1 = asyncForm.validate('code');
    asyncForm.setValue('code', 'BAD');
    const run2 = asyncForm.validate('code');
    await Promise.all([run1, run2]);
    assert.ok(aborted.includes('A'));
    assert.strictEqual(asyncForm.getFieldState('code').errorMessage, 'Invalid promo');
    shouldFail = true;
    const failedRun = await asyncForm.validate();
    assert.strictEqual(failedRun.valid, false);
    assert.strictEqual(asyncForm.getFormState().formError, 'Network down');

    // dispose() clears fieldListeners as well as formListeners
    let leakedUpdates = 0;
    asyncForm.subscribeField('code', () => { leakedUpdates++; });
    asyncForm.dispose();
    asyncForm.setValue('code', 'AFTER');
    assert.strictEqual(leakedUpdates, 0);
    form.dispose();
  });

  it('createOverlayController isolates toast & dialog channels, satisfies 5-framework store contracts, and handles dirty-state bounds', async () => {
    const overlay = createOverlayController({
      maxToasts: 3,
      defaultDuration: 0,
      initialToast: { open: true, type: 'info', title: 'Boot Ready', description: 'Initial banner' },
      initialDialog: { id: 'sync-dialog', heading: 'Confirm Sync', description: 'Deploy now?' },
    });

    // 1. Referential snapshot stability (===) for React 19 useSyncExternalStore
    const snap1 = overlay.getToastSnapshot();
    const snap2 = overlay.getToastSnapshot();
    assert.strictEqual(snap1, snap2);
    assert.strictEqual(snap1.open, true);
    assert.strictEqual(snap1.title, 'Boot Ready');

    // 2. Channel isolation: notify() never fires dialog subscribers; openDialog() never fires toast subscribers
    let toastEvents = 0;
    let dialogEvents = 0;
    const unsubToast = overlay.subscribeToast(() => { toastEvents++; });
    const unsubDialog = overlay.subscribeDialog(() => { dialogEvents++; });

    overlay.success('Order Created', { id: 'ord-1', description: 'AWB #1001' });
    assert.strictEqual(toastEvents, 1);
    assert.strictEqual(dialogEvents, 0);
    assert.notStrictEqual(overlay.getToastSnapshot(), snap1);
    assert.strictEqual(overlay.getToastSnapshot().type, 'success');

    overlay.openDialog({ heading: 'Publish Config' });
    assert.strictEqual(toastEvents, 1);
    assert.strictEqual(dialogEvents, 1);
    assert.strictEqual(overlay.getDialogSnapshot().open, true);

    // 3. Svelte Readable<T> ($store) + Angular RxJS Subscribable<T> ({ next }, .unsubscribe()) contract
    const svelteValues = [];
    const svelteUnsub = overlay.toastStore.subscribe((val) => svelteValues.push(val.title));
    assert.deepStrictEqual(svelteValues, ['Order Created']); // synchronous initial emission

    const rxValues = [];
    const rxSub = overlay.dialogStore.subscribe({ next: (val) => rxValues.push(val.heading) });
    assert.deepStrictEqual(rxValues, ['Publish Config']);
    assert.strictEqual(typeof rxSub.unsubscribe, 'function');
    assert.strictEqual(overlay.toastStore['@@observable'](), overlay.toastStore);
    svelteUnsub();
    rxSub.unsubscribe();

    // 4. Deduplication by id & maxToasts bounded queue (flood 10 toasts -> capped at maxToasts=3)
    for (let i = 1; i <= 10; i++) {
      overlay.info(`Toast #${i}`, { id: `t-${i}` });
    }
    assert.strictEqual(overlay.getToastQueue().length, 3);
    assert.strictEqual(overlay.getToastSnapshot().id, 't-10');
    overlay.warning('Toast #9 Updated In-Place', { id: 't-9' });
    assert.strictEqual(overlay.getToastQueue().length, 3);
    assert.strictEqual(overlay.getToastSnapshot().id, 't-9');
    assert.strictEqual(overlay.getToastSnapshot().title, 'Toast #9 Updated In-Place');

    // 5. Async overlay.promise() transitions in-place from loading -> success & error
    const res = await overlay.promise(Promise.resolve({ count: 42 }), {
      id: 'job-1',
      loading: 'Syncing orders...',
      success: (d) => `Synced ${d.count} orders`,
    });
    assert.strictEqual(res.count, 42);
    assert.strictEqual(overlay.getToastSnapshot().id, 'job-1');
    assert.strictEqual(overlay.getToastSnapshot().type, 'success');
    assert.strictEqual(overlay.getToastSnapshot().title, 'Synced 42 orders');

    // 6. Concurrent overlay.confirm() race-condition guard & async onConfirm error recovery
    const firstConfirm = overlay.confirm({ heading: 'First Confirm' });
    const secondConfirm = overlay.confirm({ heading: 'Second Confirm' });
    assert.strictEqual(await firstConfirm, false); // superseded confirm resolves cleanly to false
    void overlay.confirmDialog();
    assert.strictEqual(await secondConfirm, true);
    assert.strictEqual(overlay.getDialogSnapshot().open, false);

    // 7. Self-subscribing bindControllerProps integration with bindToast()
    let ctrlState = {};
    const setCtrlState = (updater) => { ctrlState = updater(ctrlState); };
    let boundToast = bindControllerProps(overlay.bindToast(), ctrlState, setCtrlState, toastController);
    assert.strictEqual(boundToast.title, 'Synced 42 orders');
    overlay.error('Payment Declined', { description: 'Insufficient balance' });
    boundToast = bindControllerProps(overlay.bindToast(), ctrlState, setCtrlState, toastController);
    assert.strictEqual(boundToast.type, 'error');
    assert.strictEqual(boundToast.title, 'Payment Declined');

    unsubToast();
    unsubDialog();
    overlay.dispose();
  });

  it('Generalized SRP primitives (core-floating, core-collection, core-chart-series) handle dirty state, extremes, and controller composition', () => {
    // 1. core-floating: valid + dirty placement parsing, deck/stack directionality (top vs bottom), NaN/negative bounds
    assert.strictEqual(FLOATING_PLACEMENTS.length, 6);
    assert.deepStrictEqual(parseFloatingPlacement('bottom-center'), {
      placement: 'bottom-center',
      vertical: 'bottom',
      horizontal: 'center',
    });
    assert.deepStrictEqual(parseFloatingPlacement('invalid-corner', 'top-left'), {
      placement: 'top-left',
      vertical: 'top',
      horizontal: 'left',
    });
    assert.deepStrictEqual(parseFloatingPlacement(undefined), {
      placement: 'top-right',
      vertical: 'top',
      horizontal: 'right',
    });

    const topDeck = computeDeckOffset(2, 'top', 10);
    const bottomDeck = computeDeckOffset(2, 'bottom', 10);
    const hiddenDeck = computeDeckOffset(5, 'bottom', 10);
    assert.strictEqual(topDeck.offsetY, 20);
    assert.strictEqual(bottomDeck.offsetY, -20);
    assert.strictEqual(hiddenDeck.hidden, true);
    assert.strictEqual(hiddenDeck.opacity, 0);

    const topStack = computeStackOffset(2, [60, 80, 50], 'top', 10);
    const bottomStack = computeStackOffset(2, [60, NaN, 50], 'bottom', 10);
    assert.strictEqual(topStack.offsetY, 160);
    assert.strictEqual(bottomStack.offsetY, -132);
    assert.strictEqual(computeStackTrackHeight([], true), 0);
    assert.strictEqual(computeStackTrackHeight([60, 80], false, 10, 10), 78);
    assert.strictEqual(computeStackTrackHeight([60, 80], true, 10, 10), 158);

    // 2. core-collection: groupByKey, toggleListItem, filterByCriteria, retainValidIds
    const grouped = groupByKey(
      [
        { id: '1', pos: 'top-left' },
        { id: '2', pos: 'bottom-right' },
        { id: '3', pos: 'top-left' },
      ],
      (x) => x.pos
    );
    assert.strictEqual(grouped['top-left']?.length, 2);
    assert.strictEqual(grouped['bottom-right']?.length, 1);

    assert.deepStrictEqual(toggleListItem([0, 2], 1), [0, 2, 1]);
    assert.deepStrictEqual(toggleListItem([0, 1, 2], 1), [0, 2]);
    assert.deepStrictEqual(
      filterByCriteria(
        [
          { id: 'a', status: 'Delivered', courier: 'JNE' },
          { id: 'b', status: 'In Transit', courier: 'JNE' },
        ],
        { status: 'Delivered', courier: 'all', empty: '' }
      ).map((r) => r.id),
      ['a']
    );
    assert.deepStrictEqual(retainValidIds(['r1', 'r3'], ['r1', 'r2', 'r1', 'r3']), ['r1', 'r3']);

    // 3. core-chart-series: muteSeriesValues, filterActiveSeries, computeNiceTicks
    const mutedMulti = muteSeriesValues([{ label: 'Mon', values: [40, 60, 80] }], [1]);
    assert.deepStrictEqual(mutedMulti[0].values, [40, 0, 80]);
    const mutedSlices = muteSeriesValues([{ label: 'A', value: 30 }, { label: 'B', value: 70 }], [0]);
    assert.strictEqual(mutedSlices[0].value, 0);
    assert.strictEqual(mutedSlices[1].value, 70);
    assert.strictEqual(filterActiveSeries([{ x: 1, y: 2, series: 0 }, { x: 3, y: 4, series: 1 }], [0]).length, 1);
    const ticks = computeNiceTicks(118, 5);
    assert.strictEqual(ticks.max, 200);
    assert.deepStrictEqual(ticks.ticks, [200, 150, 100, 50, 0]);
    assert.deepStrictEqual(computeNiceTicks(-5, 5).ticks, [100, 75, 50, 25, 0]);

    // 4. Controller extensions: overlay placement, form boolean/radio/server-error helpers, table filter + selection pruning
    const ov = createOverlayController({ defaultPlacement: 'bottom-left', defaultDuration: 0 });
    assert.strictEqual(ov.getToastPlacement(), 'bottom-left');
    ov.info('Left Toast');
    assert.strictEqual(ov.getToastSnapshot().placement, 'bottom-left');
    ov.info('Custom Right Toast', { placement: 'top-right', meta: { progress: 65 } });
    assert.strictEqual(ov.getToastSnapshot().placement, 'top-right');
    assert.deepStrictEqual(ov.getToastSnapshot().meta, { progress: 65 });
    ov.setToastPlacement('top-center', true);
    assert.ok(ov.getToastQueue().every((t) => t.placement === 'top-center'));
    ov.dismissAllToasts();
    assert.strictEqual(ov.getToastQueue().length, 0);
    assert.strictEqual(ov.getToastSnapshot().open, false);
    ov.dispose();

    const fm = createFormController({
      initialValues: { agree: false, pay: 'cod', coupon: 'PROMO' },
      rules: { agree: { required: 'Wajib setuju' } },
    });
    const cb = fm.bindField('agree', { type: 'checkbox' });
    assert.strictEqual(cb.checked, false);
    void fm.validate('agree');
    assert.strictEqual(fm.getFieldState('agree').errorMessage, 'Wajib setuju');
    cb.onCheckedChange(true);
    assert.strictEqual(fm.getFieldState('agree').error, false);
    fm.bindField('pay', { type: 'radio', value: 'transfer' }).onValueChange();
    assert.strictEqual(fm.getValues().pay, 'transfer');
    fm.setErrors({ coupon: 'Server 422: Kuota habis' });
    assert.strictEqual(fm.getFieldState('coupon').error, true);
    fm.setErrors({});
    assert.strictEqual(fm.getFieldState('coupon').error, false);
    fm.dispose();

    const tb = createTableController({
      rows: [
        { id: '1', status: 'Delivered', amount: 500 },
        { id: '2', status: 'Delivered', amount: 1500 },
        { id: '3', status: 'Pending', amount: 2000 },
      ],
      initialSelectedIds: ['1', '2', '3'],
      filterFn: (r) => r.amount >= 1000,
    });
    tb.setFilter('status', 'Delivered');
    assert.deepStrictEqual(tb.getState().visibleRows.map((r) => r.id), ['2']);
    tb.setRows([{ id: '2', status: 'Delivered', amount: 1500 }]);
    assert.deepStrictEqual(tb.getState().selectedIds, ['2']);
  });

  it('Per-toast independent auto-dismiss timers, pause/resume (global + single id), and swipe/drag displacement physics handle chaos & edge cases', async () => {
    // Default swipe is bidirectional left/right (Q1); explicit swipeDirections restricts and damps opposite side
    assert.deepStrictEqual(computeSwipeDisplacement(0, 0, 'top-right', 80), {
      offsetX: 0,
      offsetY: 0,
      opacity: 1,
      progress: 0,
      shouldDismiss: false,
      direction: null,
    });
    assert.strictEqual(computeSwipeDisplacement(NaN, Infinity, 'top-right', -10).shouldDismiss, false);

    // Bidirectional left & right dismiss by default
    const rightDismiss = computeSwipeDisplacement(100, 5, 'top-right', 80);
    assert.strictEqual(rightDismiss.shouldDismiss, true);
    assert.strictEqual(rightDismiss.offsetX, 100);
    assert.ok(rightDismiss.opacity < 0.25);
    assert.strictEqual(computeSwipeDisplacement(-100, 0, 'bottom-right', 80).shouldDismiss, true);

    // Restricting swipeDirections to ['right'] rubber-bands left drags
    const rightResist = computeSwipeDisplacement(-100, 0, 'bottom-right', 80, ['right']);
    assert.strictEqual(rightResist.shouldDismiss, false);
    assert.strictEqual(rightResist.offsetX, -20);
    assert.strictEqual(rightResist.opacity, 1);

    // Restricting swipeDirections to ['left'] rubber-bands right drags
    const leftDismiss = computeSwipeDisplacement(-95, 0, 'top-left', 80, ['left']);
    assert.strictEqual(leftDismiss.shouldDismiss, true);
    assert.strictEqual(computeSwipeDisplacement(95, 0, 'top-left', 80, ['left']).shouldDismiss, false);

    // Center corner: vertical flick away from screen edge OR horizontal drag dismisses
    assert.strictEqual(computeSwipeDisplacement(0, -75, 'top-center', 80).shouldDismiss, true);
    assert.strictEqual(computeSwipeDisplacement(0, 75, 'top-center', 80).shouldDismiss, false);
    assert.strictEqual(computeSwipeDisplacement(0, 75, 'bottom-center', 80).shouldDismiss, true);
    assert.strictEqual(computeSwipeDisplacement(90, 0, 'bottom-center', 80).shouldDismiss, true);

    // Inline fallback: horizontal swipe in either direction dismisses
    assert.strictEqual(computeSwipeDisplacement(-90, 0, 'inline', 80).shouldDismiss, true);
    assert.strictEqual(computeSwipeDisplacement(90, 0, 'inline', 80).shouldDismiss, true);

    // Interactive target detection skips buttons/links so clicking Action or Close never starts a drag
    assert.strictEqual(isInteractiveDragTarget({ tagName: 'button' }), true);
    assert.strictEqual(isInteractiveDragTarget({ tagName: 'svg', parentElement: { tagName: 'BUTTON' } }), true);
    assert.strictEqual(isInteractiveDragTarget({ tagName: 'span', parentElement: { tagName: 'div' } }), false);
    assert.strictEqual(isInteractiveDragTarget(null), false);

    // mergeDragStyle composes existing 3D stack transforms without clobbering them
    const baseStyle = { transform: 'translate3d(0, 62px, 0) scale(1)', opacity: '0.8' };
    assert.strictEqual(mergeDragStyle(baseStyle, false, 0, 0, 'top-right'), baseStyle);
    const draggedStyle = mergeDragStyle(baseStyle, true, 40, 0, 'top-right', 80);
    assert.match(draggedStyle.transform, /translate3d\(0, 62px, 0\) scale\(1\) translate3d\(40px, 0px, 0\)/);
    assert.strictEqual(draggedStyle.transition, 'none');

    // 2. Concurrent multi-toast timers: a persistent toast (duration: 0) MUST NOT cancel an earlier timed toast
    const ov = createOverlayController({ defaultPlacement: 'top-right', defaultDuration: 0 });
    const queueSnapshots = [];
    const unsubQueue = ov.subscribeToastQueue((q) => queueSnapshots.push(q.map((t) => t.id)));

    ov.info('Short Toast A', { id: 'a', duration: 45 });
    ov.warning('Medium Toast B', { id: 'b', duration: 110 });
    ov.error('Persistent Toast C', { id: 'c', duration: 0 });
    assert.deepStrictEqual(ov.getToastQueue().map((t) => t.id), ['c', 'b', 'a']);

    // Pause single toast 'b' (simulating mouse drag on 'b'), let 'a' auto-dismiss on schedule
    ov.pauseToast('b');
    await new Promise((r) => setTimeout(r, 70));
    assert.deepStrictEqual(ov.getToastQueue().map((t) => t.id), ['c', 'b']);

    // 'b' is still paused even after 120ms total; once resumed, it finishes its remaining time
    await new Promise((r) => setTimeout(r, 60));
    assert.deepStrictEqual(ov.getToastQueue().map((t) => t.id), ['c', 'b']);
    ov.resumeToast('b');
    await new Promise((r) => setTimeout(r, 130));
    assert.deepStrictEqual(ov.getToastQueue().map((t) => t.id), ['c']);

    // Global pause/resume (simulating hover over ToastViewport) freezes newly added timed toasts too
    ov.pauseToast();
    ov.success('Hovered Toast D', { id: 'd', duration: 40 });
    await new Promise((r) => setTimeout(r, 70));
    assert.deepStrictEqual(ov.getToastQueue().map((t) => t.id), ['d', 'c']);
    ov.resumeToast();
    await new Promise((r) => setTimeout(r, 70));
    assert.deepStrictEqual(ov.getToastQueue().map((t) => t.id), ['c']);
    assert.ok(queueSnapshots.length >= 5);

    unsubQueue();
    ov.dispose();
  });

  it('buildFloatingRegions & createToastHostController orchestrate enter, hover-expand, height cache, and exit lifecycle', async () => {
    const ov = createOverlayController({ defaultPlacement: 'top-right', defaultDuration: 0, defaultShowClose: true });
    const host = createToastHostController(ov, { exitDurationMs: 40 });
    const snapshots = [];
    const unsub = host.subscribe((r) => snapshots.push(r));

    const t1 = ov.success('Saved', { id: 't1', description: 'Record updated' });
    assert.strictEqual(t1.showClose, true);
    assert.strictEqual(t1.showDescription, true);

    // Entering state clears on next tick/frame
    assert.strictEqual(host.getRegions()[0].cards[0].style.opacity, '0');
    await new Promise((r) => setTimeout(r, 20));
    assert.strictEqual(host.getRegions()[0].cards[0].style.opacity, '1');

    // Single toast: hover does NOT expand
    host.setHovered('top-right', true);
    assert.strictEqual(host.getRegions()[0].expanded, false);

    // Second toast: hover DOES expand and updates trackH/viewportH when heights are measured
    ov.info('Second', { id: 't2' });
    await new Promise((r) => setTimeout(r, 20));
    assert.strictEqual(host.getRegions()[0].expanded, true);
    host.setCardHeight('t1', 70);
    host.setCardHeight('t2', 60);
    assert.ok(host.getRegions()[0].trackH >= 140);

    // Dismissing triggers exit animation first, then removes after exitDurationMs
    host.dismiss('t1');
    assert.strictEqual(host.getRegions()[0].cards.some((c) => c.entry.id === 't1' && c.isDismissing), true);
    await new Promise((r) => setTimeout(r, 60));
    assert.strictEqual(host.getRegions()[0].cards.some((c) => c.entry.id === 't1'), false);

    // Pure buildFloatingRegions handles empty items
    assert.deepStrictEqual(buildFloatingRegions({ items: [] }), []);
    assert.ok(snapshots.length >= 4);

    unsub();
    host.destroy();
    ov.dispose();
  });

  it('R39: controlled open on DatePicker (single/month/year) and TimePicker emits onOpenChange(false) upon selection', () => {
    let dpOpen = true;
    let dpState = {};
    const dp = bindControllerProps(
      { open: dpOpen, onOpenChange: (o) => { dpOpen = o; } },
      dpState,
      (fn) => { dpState = fn(dpState); },
      datePickerController
    );
    dp.onSelect({ year: 2026, month: 11, day: 23 });
    assert.strictEqual(dpOpen, false, 'DatePicker selectDay must call raw.onOpenChange(false)');

    let monthOpen = true;
    let monthState = {};
    const mp = bindControllerProps(
      { mode: 'month', open: monthOpen, onOpenChange: (o) => { monthOpen = o; } },
      monthState,
      (fn) => { monthState = fn(monthState); },
      datePickerController
    );
    mp.onMonthChange(6);
    assert.strictEqual(monthOpen, false, 'DatePicker commitMonth in month mode must call raw.onOpenChange(false)');

    let yearOpen = true;
    let yearState = {};
    const yp = bindControllerProps(
      { mode: 'year', open: yearOpen, onOpenChange: (o) => { yearOpen = o; } },
      yearState,
      (fn) => { yearState = fn(yearState); },
      datePickerController
    );
    yp.onYearChange(2028);
    assert.strictEqual(yearOpen, false, 'DatePicker commitYear in year mode must call raw.onOpenChange(false)');

    let tpOpen = true;
    let tpState = {};
    const tp = bindControllerProps(
      { open: tpOpen, onOpenChange: (o) => { tpOpen = o; } },
      tpState,
      (fn) => { tpState = fn(tpState); },
      timePickerController
    );
    tp.onMinuteSelect(30);
    assert.strictEqual(tpOpen, false, 'TimePicker onMinuteSelect must call raw.onOpenChange(false)');
  });

  it('R40: disposeController releases overlay store subscriptions registered via syncControllerEffects', () => {
    const overlay = createOverlayController({ defaultDuration: 0 });
    let toastState = {};
    let toastUpdates = 0;
    const setToastState = (fn) => { toastUpdates++; toastState = fn(toastState); };
    const toastRaw = overlay.bindToast();
    const toastResolved = bindControllerProps(toastRaw, toastState, setToastState, toastController);
    syncControllerEffects(null, toastRaw, toastResolved, toastState, setToastState, toastController);

    let dialogState = {};
    let dialogUpdates = 0;
    const setDialogState = (fn) => { dialogUpdates++; dialogState = fn(dialogState); };
    const dialogRaw = overlay.bindDialog();
    const dialogResolved = bindControllerProps(dialogRaw, dialogState, setDialogState, dialogController);
    syncControllerEffects(null, dialogRaw, dialogResolved, dialogState, setDialogState, dialogController);

    overlay.info('Before dispose');
    overlay.openDialog({ heading: 'Before dispose' });
    assert.strictEqual(toastUpdates, 1);
    assert.strictEqual(dialogUpdates, 1);

    disposeController(toastState, toastController);
    disposeController(dialogState, dialogController);

    overlay.info('After dispose');
    overlay.openDialog({ heading: 'After dispose' });
    assert.strictEqual(toastUpdates, 1, 'disposed toast controller must not receive store notifications');
    assert.strictEqual(dialogUpdates, 1, 'disposed dialog controller must not receive store notifications');
    overlay.dispose();
  });

  it('overlay.confirm() and bindDialog() expose dismiss options and auto-enable preventClose while async onConfirm is loading', async () => {
    const overlay = createOverlayController();
    let releaseConfirm;
    const confirmPromise = overlay.confirm({
      heading: 'Delete item?',
      closeOnEscape: false,
      size: 'lg',
      onConfirm: () => new Promise((r) => { releaseConfirm = r; }),
    });
    const boundBefore = overlay.bindDialog();
    assert.strictEqual(boundBefore.open, true);
    assert.strictEqual(boundBefore.role, 'alertdialog');
    assert.strictEqual(boundBefore.closeOnBackdropClick, false);
    assert.strictEqual(boundBefore.closeOnEscape, false);
    assert.strictEqual(boundBefore.size, 'lg');
    assert.strictEqual(boundBefore.showFooter, true);
    assert.strictEqual(boundBefore.preventClose, false);

    // Start async confirm -> loading becomes true and preventClose automatically locks
    boundBefore.onConfirm();
    const boundDuring = overlay.bindDialog();
    assert.strictEqual(overlay.getDialogSnapshot().loading, true);
    assert.strictEqual(boundDuring.preventClose, true);
    boundDuring.onCancel();
    assert.strictEqual(overlay.getDialogSnapshot().open, true, 'user cancel must be blocked while async confirm is loading');

    releaseConfirm();
    const ok = await confirmPromise;
    assert.strictEqual(ok, true);
    assert.strictEqual(overlay.getDialogSnapshot().open, false);
    overlay.dispose();
  });

  it('R38: groupByKey and createFormController resist prototype-collision and prototype-pollution keys (__proto__, constructor, prototype)', () => {
    const grouped = groupByKey(
      [{ k: 'constructor', v: 1 }, { k: '__proto__', v: 2 }, { k: 'toString', v: 3 }, { k: 'prototype', v: 4 }, { k: 'constructor', v: 5 }],
      (x) => x.k
    );
    assert.strictEqual(grouped.constructor?.length, 2);
    assert.strictEqual(grouped.__proto__?.length, 1);
    assert.strictEqual(grouped.toString?.length, 1);
    assert.strictEqual(grouped.prototype?.length, 1);

    const form = createFormController({ initialValues: { safe: 'ok' } });
    for (const bad of ['__proto__', 'constructor', 'prototype']) {
      form.setValue(bad, 'polluted');
      form.setErrors({ [bad]: 'bad' });
      form.handleBlur(bad);
      void form.validate(bad);
    }
    assert.strictEqual(({}).value, undefined, 'Object.prototype.value must not be polluted');
    assert.strictEqual(({}).error, undefined, 'Object.prototype.error must not be polluted');
    assert.strictEqual(({}).dirty, undefined, 'Object.prototype.dirty must not be polluted');
    assert.deepStrictEqual(form.getValues(), { safe: 'ok' });
    form.dispose();
  });

  it('Review #4: controlled value updates and form.reset() clear stale companion keys across DatePicker, TimePicker, InputFile*, Checkbox, and SwitchButton', () => {
    const form = createFormController({
      initialValues: { date: '', time: '', file: '', drop: '', image: '', agree: false, notify: false },
    });
    let dpState = {}, tpState = {}, fileState = {}, dropState = {}, imgState = {}, cbState = {}, swState = {};
    let dp = bindControllerProps({ ...form.bindField('date') }, dpState, (fn) => { dpState = fn(dpState); }, datePickerController);
    dp.onSelect({ year: 2026, month: 11, day: 18 });
    let tp = bindControllerProps({ ...form.bindField('time') }, tpState, (fn) => { tpState = fn(tpState); }, timePickerController);
    tp.onInputChange('14:30');
    let fi = bindControllerProps({ ...form.bindField('file') }, fileState, (fn) => { fileState = fn(fileState); }, inputFileInputController);
    fi.onFileNameChange('doc.pdf');
    let dz = bindControllerProps({ ...form.bindField('drop') }, dropState, (fn) => { dropState = fn(dropState); }, inputFileDropZoneController);
    dz.onFileNameChange('archive.zip');
    let im = bindControllerProps({ ...form.bindField('image') }, imgState, (fn) => { imgState = fn(imgState); }, inputImageUploaderController);
    im.onFileNameChange('avatar.png');
    im.onPreviewChange('blob:avatar');
    let cb = bindControllerProps({ ...form.bindField('agree') }, cbState, (fn) => { cbState = fn(cbState); }, checkboxController);
    cb.onCheckedChange(true);
    let sw = bindControllerProps({ ...form.bindField('notify') }, swState, (fn) => { swState = fn(swState); }, switchButtonController);
    sw.onCheckedChange(true);

    form.reset();
    dp = bindControllerProps({ ...form.bindField('date') }, dpState, (fn) => { dpState = fn(dpState); }, datePickerController);
    tp = bindControllerProps({ ...form.bindField('time') }, tpState, (fn) => { tpState = fn(tpState); }, timePickerController);
    fi = bindControllerProps({ ...form.bindField('file') }, fileState, (fn) => { fileState = fn(fileState); }, inputFileInputController);
    dz = bindControllerProps({ ...form.bindField('drop') }, dropState, (fn) => { dropState = fn(dropState); }, inputFileDropZoneController);
    im = bindControllerProps({ ...form.bindField('image') }, imgState, (fn) => { imgState = fn(imgState); }, inputImageUploaderController);
    cb = bindControllerProps({ ...form.bindField('agree') }, cbState, (fn) => { cbState = fn(cbState); }, checkboxController);
    sw = bindControllerProps({ ...form.bindField('notify') }, swState, (fn) => { swState = fn(swState); }, switchButtonController);

    assert.strictEqual(dp.snapshot.displayText, 'Select a date');
    assert.strictEqual(dp.snapshot.inputText, '');
    assert.strictEqual(dp.snapshot.hasValue, false);
    assert.strictEqual(tp.snapshot.inputText, '');
    assert.strictEqual(fi.snapshot.displayName, 'No file chosen');
    assert.strictEqual(getFileState(dz).displayName, 'No file chosen');
    assert.strictEqual(getFileState(im).displayName, 'No file chosen');
    assert.strictEqual(im.imageSrc, undefined);
    assert.strictEqual(cb.checked, false);
    assert.strictEqual(sw.checked, false);
    form.dispose();
  });

  it('formatListMarker & getListItemState support unordered bullets, ordered numbering (123/alpha/roman), custom emoji/node markers, and precedence', async () => {
    const { formatListMarker, getListItemState } = await import('../dist/index.js');

    assert.strictEqual(formatListMarker('decimal', 1), '1.');
    assert.strictEqual(formatListMarker('decimal', 12), '12.');
    assert.strictEqual(formatListMarker('decimal'), '1.');
    assert.strictEqual(formatListMarker('decimal', -5), '1.');
    assert.strictEqual(formatListMarker('decimal', 2.9), '2.');
    assert.strictEqual(formatListMarker('lower-alpha', 1), 'a.');
    assert.strictEqual(formatListMarker('lower-alpha', 26), 'z.');
    assert.strictEqual(formatListMarker('lower-alpha', 27), 'aa.');
    assert.strictEqual(formatListMarker('upper-alpha', 3), 'C.');
    assert.strictEqual(formatListMarker('lower-roman', 4), 'iv.');
    assert.strictEqual(formatListMarker('upper-roman', 9), 'IX.');
    assert.strictEqual(formatListMarker('upper-roman', 4000), '4000.');
    assert.strictEqual(formatListMarker('disc'), '•');
    assert.strictEqual(formatListMarker('circle'), '◦');
    assert.strictEqual(formatListMarker('square'), '▪');
    assert.strictEqual(formatListMarker('dash'), '–');
    assert.strictEqual(formatListMarker('check'), '✓');
    assert.strictEqual(formatListMarker('dot'), '');
    assert.strictEqual(formatListMarker('none'), '');

    // Default state: dot + series-1 + sm
    const def = getListItemState({});
    assert.strictEqual(def.isDot, true);
    assert.strictEqual(def.dotBgClass, 'kd:bg-chart-series-1');
    assert.strictEqual(def.titleTextClass, 'kd:text-xs');

    // Ordered without explicit index enables CSS counter fallback and still produces deterministic markerText
    const ordNoIdx = getListItemState({ markerType: 'decimal' });
    assert.strictEqual(ordNoIdx.isOrdered, true);
    assert.strictEqual(ordNoIdx.useCssCounter, true);
    assert.strictEqual(ordNoIdx.markerText, '1.');

    // Ordered with explicit index disables CSS counter and uses formatted index
    const ordWithIdx = getListItemState({ markerType: 'lower-roman', index: 3 });
    assert.strictEqual(ordWithIdx.useCssCounter, false);
    assert.strictEqual(ordWithIdx.markerText, 'iii.');

    // Custom marker (emoji or 0) overrides markerType
    const emojiState = getListItemState({ marker: '🔥', markerType: 'decimal' });
    assert.strictEqual(emojiState.hasCustomMarker, true);
    assert.strictEqual(emojiState.isDot, false);
    assert.strictEqual(getListItemState({ marker: 0 }).hasCustomMarker, true);
    assert.strictEqual(getListItemState({ marker: '' }).hasCustomMarker, false);

    // Hidden when markerType="none" or dotTone="none"
    assert.strictEqual(getListItemState({ markerType: 'none' }).isHidden, true);
    assert.strictEqual(getListItemState({ dotTone: 'none' }).isHidden, true);
  });

  it('MenuItem family helpers & menuItemController support orientation, variants, href sanitization, and disclosure', () => {
    assert.match(getMenuClass('vertical'), /kd:flex-col/);
    assert.match(getMenuClass('horizontal'), /kd:flex-row/);

    assert.match(getMenuButtonClass({ variant: 'primary', active: true }), /kd:bg-primary-default/);
    assert.match(getMenuButtonClass({ variant: 'muted', active: true }), /kd:bg-background-muted/);
    assert.match(getMenuButtonClass({ variant: 'primary', hasActiveChild: true }), /kd:bg-primary-subtle kd:text-primary-subtle-foreground kd:font-medium/);
    assert.match(getMenuButtonClass({ variant: 'muted', hasActiveChild: true }), /kd:bg-background-subtle kd:text-foreground-default kd:font-medium/);
    assert.match(getMenuButtonClass({ variant: 'primary', active: true, hasActiveChild: true }), /kd:bg-primary-default/);
    assert.match(getMenuButtonClass({ showLabel: false }), /kd:justify-center/);
    assert.match(getMenuButtonClass({ size: 'sm' }), /kd:py-1\.5/);

    assert.match(getMenuBadgeClass({ active: true, parentVariant: 'primary' }), /kd:bg-kd-primary-foreground/);
    assert.match(getMenuBadgeClass({ active: true, parentVariant: 'muted' }), /kd:bg-primary-default/);

    assert.match(getMenuSubClass('inline'), /kd:border-l/);
    assert.match(getMenuSubClass('dropdown'), /kd:absolute/);

    assert.strictEqual(getMenuSafeHref(['javascript', ':alert(1)'].join(''), false), '');
    assert.strictEqual(getMenuSafeHref('/orders', true), '');
    assert.strictEqual(getMenuSafeHref('/orders', false), '/orders');

    let state = {};
    const setState = (fn) => { state = fn(state); };
    const changes = [];
    let bound = bindControllerProps({ hasSubmenu: true, defaultExpanded: true, onExpandedChange: (v) => changes.push(v) }, state, setState, menuItemController);
    assert.strictEqual(bound.expanded, true);
    bound.onClick();
    bound = bindControllerProps({ hasSubmenu: true, defaultExpanded: true, onExpandedChange: (v) => changes.push(v) }, state, setState, menuItemController);
    assert.strictEqual(bound.expanded, false);
    assert.deepStrictEqual(changes, [false]);
  });

  it('inputDropdownController & getDropdownState support multi-select, dedupe, maxSelected, uncheck when full, search, onRemoveValue, and form reset', () => {
    // 1. Dedupe & displayValues label resolution
    const snap = getDropdownState({
      multiple: true,
      values: ['jne', 'jne', 'jnt', ''],
      maxSelected: 2,
      maxSelectedHint: 'Maksimal 2 kurir',
      displayValues: [{ value: 'jne', label: 'JNE Express' }, { value: 'jnt', label: 'J&T Express' }],
    });
    assert.deepStrictEqual(snap.selectedValues, ['jne', 'jnt']);
    assert.deepStrictEqual(snap.selectedChips, [
      { value: 'jne', label: 'JNE Express' },
      { value: 'jnt', label: 'J&T Express' },
    ]);
    assert.strictEqual(snap.isMaxReached, true);
    assert.strictEqual(snap.maxHintText, 'Maksimal 2 kurir');
    assert.strictEqual(snap.displayText, 'JNE Express, J&T Express');
    // Default (maxVisibleChips undefined) = auto-fit mode: all selected chips stay in DOM for ResizeObserver measurement
    assert.strictEqual(snap.visibleChips.length, 2);
    assert.strictEqual(snap.hiddenChipCount, 0);
    assert.strictEqual(snap.isChipsWrapped, false);
    assert.strictEqual(snap.hasFixedChipLimit, false);

    // Explicit maxVisibleChips: 1 and 2
    const snapOne = getDropdownState({
      multiple: true,
      values: ['jne', 'jnt'],
      maxVisibleChips: 1,
      displayValues: [{ value: 'jne', label: 'JNE Express' }, { value: 'jnt', label: 'J&T Express' }],
    });
    assert.deepStrictEqual(snapOne.visibleChips, [{ value: 'jne', label: 'JNE Express' }]);
    assert.strictEqual(snapOne.hiddenChipCount, 1);
    assert.strictEqual(snapOne.hiddenChipLabels, 'J&T Express');
    assert.strictEqual(snapOne.hasFixedChipLimit, true);

    const snapTwo = getDropdownState({
      multiple: true,
      values: ['jne', 'jnt', 'sicepat'],
      maxVisibleChips: 2,
      displayValues: [
        { value: 'jne', label: 'JNE Express' },
        { value: 'jnt', label: 'J&T Express' },
        { value: 'sicepat', label: 'SiCepat' },
      ],
    });
    assert.deepStrictEqual(snapTwo.visibleChips, [
      { value: 'jne', label: 'JNE Express' },
      { value: 'jnt', label: 'J&T Express' },
    ]);
    assert.strictEqual(snapTwo.hiddenChipCount, 1);
    assert.strictEqual(snapTwo.hiddenChipLabels, 'SiCepat');
    assert.strictEqual(snapTwo.isChipsWrapped, false);
    assert.strictEqual(snapTwo.hasFixedChipLimit, true);

    for (const unlimited of [0, Infinity]) {
      const snapAll = getDropdownState({
        multiple: true,
        values: ['jne', 'jnt', 'sicepat'],
        maxVisibleChips: unlimited,
      });
      assert.strictEqual(snapAll.visibleChips.length, 3);
      assert.strictEqual(snapAll.hiddenChipCount, 0);
      assert.strictEqual(snapAll.hiddenChipLabels, '');
      assert.strictEqual(snapAll.isChipsWrapped, true);
      assert.strictEqual(snapAll.hasFixedChipLimit, false);
    }

    // 2. getDropdownOptions disables unselected items when maxSelected reached
    const opts = getDropdownOptions(['jne', 'jnt', 'sicepat'], '', ['jne', 'jnt'], 2);
    assert.strictEqual(opts[0].selected, true);
    assert.strictEqual(opts[0].disabled, false);
    assert.strictEqual(opts[2].selected, false);
    assert.strictEqual(opts[2].disabled, true);

    // 3. Uncontrolled controller: toggle, stay open (closeOnSelect default false), search preserved, maxSelected guard, uncheck when full, onRemoveValue
    let state = {};
    const setState = (fn) => { state = fn(state); };
    const emitted = [];
    const raw = {
      multiple: true,
      maxSelected: 2,
      defaultOpen: true,
      onValuesChange: (vals) => emitted.push(vals),
    };
    let bound = bindControllerProps(raw, state, setState, inputDropdownController);
    bound.onSearchChange('j');
    bound = bindControllerProps(raw, state, setState, inputDropdownController);
    assert.strictEqual(bound.searchQuery, 'j');

    bound.onSelect('jne');
    bound = bindControllerProps(raw, state, setState, inputDropdownController);
    assert.deepStrictEqual(bound.values, ['jne']);
    assert.strictEqual(bound.open, true);
    assert.strictEqual(bound.searchQuery, 'j');

    bound.onSelect('jnt');
    bound = bindControllerProps(raw, state, setState, inputDropdownController);
    assert.deepStrictEqual(bound.values, ['jne', 'jnt']);

    // Guard maxSelected: adding a 3rd option is ignored
    const callsBeforeMax = emitted.length;
    bound.onSelect('sicepat');
    bound = bindControllerProps(raw, state, setState, inputDropdownController);
    assert.deepStrictEqual(bound.values, ['jne', 'jnt']);
    assert.strictEqual(emitted.length, callsBeforeMax);

    // Uncheck while full is allowed
    bound.onSelect('jne');
    bound = bindControllerProps(raw, state, setState, inputDropdownController);
    assert.deepStrictEqual(bound.values, ['jnt']);

    // Remove via chip button without closing dropdown
    bound.onRemoveValue('jnt');
    bound = bindControllerProps(raw, state, setState, inputDropdownController);
    assert.deepStrictEqual(bound.values, []);
    assert.strictEqual(bound.open, true);

    // 4. Form reset integration
    const form = createFormController({ initialValues: { couriers: ['jne'] } });
    form.setValue('couriers', ['jne', 'jnt']);
    assert.deepStrictEqual(form.bindField('couriers').value, ['jne', 'jnt']);
    form.reset();
    assert.deepStrictEqual(form.bindField('couriers').value, ['jne']);
  });
});
