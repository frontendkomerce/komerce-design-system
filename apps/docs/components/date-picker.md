# DatePicker

## Live Preview & Usage

<ComponentPreview name="DatePicker" />

## Headless Form & Dynamic Callback Formatting (`DatePickerFormatArg`)

`DatePicker` integrates plug-and-play with [`createFormController` (`form.bindField`)](/core/headless-form) and [Date & Calendar Primitives (`parseDateInput`, `buildCalendarPanel`)](/core/headless-primitives). Both `hint` and `displayValue` accept a standard callback function `(date: DatePickerFormatArg) => string` where `date` is a native `Date` instance enriched with `{ year, month, day, iso, formatted, time, startDate, endDate, range, mode, hasValue }`:

```tsx
<DatePicker
  mode="single"
  editable={true}
  showTime={true}
  showHint={true}
  hint={(date) =>
    date.hasValue
      ? `Jadwal pengiriman: ${date.toLocaleDateString('id-ID', { dateStyle: 'long' })} pukul ${date.time}`
      : 'Ketik ekspresi seperti "besok", "3 hari lagi", atau pilih tanggal'
  }
  {...form.bindField('deliveryDate')}
/>
```

## Props & Variants

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `id` | `string` | `-` | - |
| `name` | `string` | `-` | - |
| `mode` | `'single' \| 'range' \| 'month' \| 'year'` | `'single'` | single, range, month, year |
| `align` | `'left' \| 'right'` | `'left'` | left, right |
| `rightIcon` | `Component \| ReactNode \| Slot` | `-` | - |
| `editable` | `boolean` | `false` | - |
| `open` | `boolean` | `false` | - |
| `showLabel` | `boolean` | `true` | - |
| `showHint` | `boolean` | `false` | - |
| `required` | `boolean` | `false` | - |
| `disabled` | `boolean` | `false` | - |
| `error` | `boolean` | `false` | - |
| `errorMessage` | `string` | `''` | - |
| `validating` | `boolean` | `false` | - |
| `value` | `number \| string` | `0` | - |
| `month` | `number` | `0` | - |
| `year` | `number` | `0` | - |
| `today` | `string` | `''` | - |
| `selectedMonth` | `number` | `0` | - |
| `selectedYear` | `number` | `0` | - |
| `startMonth` | `number` | `0` | - |
| `startYear` | `number` | `0` | - |
| `endValue` | `number` | `0` | - |
| `endMonth` | `number` | `0` | - |
| `endYear` | `number` | `0` | - |
| `hoverValue` | `number` | `0` | - |
| `hoverMonth` | `number` | `0` | - |
| `hoverYear` | `number` | `0` | - |
| `minYear` | `number` | `1904` | - |
| `maxYear` | `number` | `0` | - |
| `yearGridTitle` | `string` | `'Select Year'` | - |
| `inputText` | `string` | `''` | - |
| `label` | `string` | `''` | - |
| `placeholder` | `string` | `'Select a date'` | - |
| `hint` | `string \| ((date: DatePickerFormatArg) => string)` | `''` | - |
| `displayValue` | `string \| ((date: DatePickerFormatArg) => string)` | `''` | - |
| `className` | `string` | `''` | - |
| `snapshot` | `DatePickerSnapshot` | `-` | - |
| `onValueChange` | `(value: string) => void` | `-` | - |
| `onBlur` | `(event?: unknown) => void` | `-` | - |
| `onSelect` | `(val: number \| { year: number; month: number; day: number }) => void` | `-` | - |
| `onHoverDate` | `(val: { year: number; month: number; day: number }) => void` | `-` | - |
| `onOpenChange` | `(open: boolean) => void` | `-` | - |
| `onMonthStep` | `(delta: number) => void` | `-` | - |
| `onViewModeChange` | `(mode: 'days' \| 'months' \| 'years') => void` | `-` | (mode: 'days, months, years') => void |
| `onInputChange` | `(text: string) => void` | `-` | - |

## Design Tokens & Color Customization

`DatePicker` consumes canonical Figma semantic color tokens. You can customize its colors either by passing semantic/brand utility classes via `className` or by rebinding the underlying CSS custom properties (`--color-*`) on the component or a parent wrapper:

| Tailwind Token Class | CSS Variable | UI Role |
| :--- | :--- | :--- |
| `bg-background-default` | `--color-background-default` | Background / Surface fill |
| `bg-background-muted` | `--color-background-muted` | Background / Surface fill |
| `bg-background-subtle` | `--color-background-subtle` | Background / Surface fill |
| `bg-primary-default` | `--color-primary-default` | Background / Surface fill |
| `bg-primary-subtle` | `--color-primary-subtle` | Background / Surface fill |
| `border-border-default` | `--color-border-default` | Border / Divider stroke |
| `border-border-subtle` | `--color-border-subtle` | Border / Divider stroke |
| `border-destructive-border` | `--color-destructive-border` | Border / Divider stroke |
| `ring-focus-ring-error` | `--color-focus-ring-error` | Focus ring highlight |
| `ring-focus-ring-primary` | `--color-focus-ring-primary` | Focus ring highlight |
| `text-destructive-default` | `--color-destructive-default` | Text / Foreground color |
| `text-destructive-foreground` | `--color-destructive-foreground` | Text / Foreground color |
| `text-foreground-default` | `--color-foreground-default` | Text / Foreground color |
| `text-foreground-muted` | `--color-foreground-muted` | Text / Foreground color |
| `text-primary-foreground` | `--color-primary-foreground` | Text / Foreground color |

```tsx
// 1. Direct token override via className
<DatePicker className="bg-brand-kompack-primary text-primary-foreground" />

// 2. Scoped CSS variable token rebinding (updates all internal elements using that token)
<DatePicker className="[--color-primary-default:var(--color-brand-komship-primary)]" />
```
