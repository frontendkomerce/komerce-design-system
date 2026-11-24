# TabPanel

## Live Preview & Usage

<ComponentPreview name="TabPanel" />

## Props & Variants

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `id` | `string` | `-` | - |
| `labelledBy` | `string` | `-` | - |
| `active` | `boolean` | `false` | - |
| `className` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |

## Design Tokens & Color Customization

`TabPanel` consumes canonical Figma semantic color tokens. You can customize its colors either by passing semantic/brand utility classes via `className` or by rebinding the underlying CSS custom properties (`--color-*`) on the component or a parent wrapper:

| Tailwind Token Class | CSS Variable | UI Role |
| :--- | :--- | :--- |
| `ring-focus-ring-primary` | `--color-focus-ring-primary` | Focus ring highlight |

```tsx
// 1. Direct token override via className
<TabPanel className="bg-brand-kompack-primary text-kd-primary-foreground" />

// 2. Scoped CSS variable token rebinding (updates all internal elements using that token)
<TabPanel className="[--color-primary-default:var(--color-brand-komship-primary)]" />
```
