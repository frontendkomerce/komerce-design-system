# Stat

## Live Preview & Usage

<ComponentPreview name="Stat" />

## Props & Variants

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `label` | `string` | `''` | - |
| `value` | `string` | `''` | - |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | sm, md, lg |
| `muted` | `boolean` | `false` | - |
| `reversed` | `boolean` | `false` | - |
| `className` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |

## Design Tokens & Color Customization

`Stat` consumes canonical Figma semantic color tokens. You can customize its colors either by passing semantic/brand utility classes via `className` or by rebinding the underlying CSS custom properties (`--color-*`) on the component or a parent wrapper:

| Tailwind Token Class | CSS Variable | UI Role |
| :--- | :--- | :--- |
| `text-foreground-default` | `--color-foreground-default` | Text / Foreground color |
| `text-foreground-muted` | `--color-foreground-muted` | Text / Foreground color |

```tsx
// 1. Direct token override via className
<Stat className="bg-brand-kompack-primary text-kd-primary-foreground" />

// 2. Scoped CSS variable token rebinding (updates all internal elements using that token)
<Stat className="[--color-primary-default:var(--color-brand-komship-primary)]" />
```
