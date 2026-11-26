# ListItem

## Live Preview & Usage

<ComponentPreview name="ListItem" />

## Props & Variants

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `value` | `string` | `''` | - |
| `badge` | `string` | `''` | - |
| `description` | `string` | `''` | - |
| `markerType` | `ListMarkerType \| string` | `'dot'` | - |
| `marker` | `ReactNode \| Slot \| ng-content` | `-` | - |
| `trailing` | `ReactNode \| Slot \| ng-content` | `-` | - |
| `index` | `number` | `0` | - |
| `dotTone` | `ListDotTone \| string` | `'series-1'` | - |
| `size` | `ListSize \| string` | `'sm'` | - |
| `href` | `string` | `''` | - |
| `selected` | `boolean` | `false` | - |
| `disabled` | `boolean` | `false` | - |
| `divider` | `boolean` | `false` | - |
| `className` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |
| `onClick` | `() => void` | `-` | - |

### `List`

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `ordered` | `boolean` | `false` | - |
| `gap` | `'none' \| 'sm' \| 'md' \| 'lg'` | `'sm'` | none, sm, md, lg |
| `divided` | `boolean` | `false` | - |
| `ariaLabel` | `string` | `''` | - |
| `className` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |

## Design Tokens & Color Customization

`ListItem` consumes canonical Figma semantic color tokens. You can customize its colors either by passing semantic/brand utility classes via `className` or by rebinding the underlying CSS custom properties (`--color-*`) on the component or a parent wrapper:

| Tailwind Token Class | CSS Variable | UI Role |
| :--- | :--- | :--- |
| `bg-background-interactive` | `--color-background-interactive` | Background / Surface fill |
| `bg-background-muted` | `--color-background-muted` | Background / Surface fill |
| `border-border-default` | `--color-border-default` | Border / Divider stroke |
| `ring-focus-ring-primary` | `--color-focus-ring-primary` | Focus ring highlight |
| `text-foreground-default` | `--color-foreground-default` | Text / Foreground color |
| `text-foreground-muted` | `--color-foreground-muted` | Text / Foreground color |

```tsx
// 1. Direct token override via className
<ListItem className="bg-brand-kompack-primary text-kd-primary-foreground" />

// 2. Scoped CSS variable token rebinding (updates all internal elements using that token)
<ListItem className="[--color-primary-default:var(--color-brand-komship-primary)]" />
```
