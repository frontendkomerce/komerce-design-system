# ListItem

## Live Preview & Usage

<ComponentPreview name="ListItem" />

## Props & Variants

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `value` | `string` | `''` | - |
| `badge` | `string` | `''` | - |
| `dotTone` | `'series-1' \| 'series-2' \| 'series-3' \| 'muted' \| 'none'` | `'series-1'` | series-1, series-2, series-3, muted, none |
| `className` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |

## Design Tokens & Color Customization

`ListItem` consumes canonical Figma semantic color tokens. You can customize its colors either by passing semantic/brand utility classes via `className` or by rebinding the underlying CSS custom properties (`--color-*`) on the component or a parent wrapper:

| Tailwind Token Class | CSS Variable | UI Role |
| :--- | :--- | :--- |
| `bg-background-muted` | `--color-background-muted` | Background / Surface fill |
| `bg-chart-series-1` | `--color-chart-series-1` | Background / Surface fill |
| `bg-chart-series-2` | `--color-chart-series-2` | Background / Surface fill |
| `bg-chart-series-3` | `--color-chart-series-3` | Background / Surface fill |
| `bg-foreground-muted` | `--color-foreground-muted` | Background / Surface fill |
| `text-foreground-default` | `--color-foreground-default` | Text / Foreground color |

```tsx
// 1. Direct token override via className
<ListItem className="bg-brand-kompack-primary text-kd-primary-foreground" />

// 2. Scoped CSS variable token rebinding (updates all internal elements using that token)
<ListItem className="[--color-primary-default:var(--color-brand-komship-primary)]" />
```
