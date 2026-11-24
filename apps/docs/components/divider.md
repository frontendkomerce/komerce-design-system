# Divider

## Live Preview & Usage

<ComponentPreview name="Divider" />

## Props & Variants

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | horizontal, vertical |
| `className` | `string` | `''` | - |

## Design Tokens & Color Customization

`Divider` consumes canonical Figma semantic color tokens. You can customize its colors either by passing semantic/brand utility classes via `className` or by rebinding the underlying CSS custom properties (`--color-*`) on the component or a parent wrapper:

| Tailwind Token Class | CSS Variable | UI Role |
| :--- | :--- | :--- |
| `bg-border-default` | `--color-border-default` | Background / Surface fill |

```tsx
// 1. Direct token override via className
<Divider className="bg-brand-kompack-primary text-kd-primary-foreground" />

// 2. Scoped CSS variable token rebinding (updates all internal elements using that token)
<Divider className="[--color-primary-default:var(--color-brand-komship-primary)]" />
```
