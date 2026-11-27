# Dialog

## Live Preview & Usage

<ComponentPreview name="Dialog" />

## Props & Variants

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `id` | `string` | `-` | - |
| `open` | `boolean` | `false` | - |
| `defaultOpen` | `boolean` | `-` | - |
| `inline` | `boolean` | `false` | - |
| `role` | `'dialog' \| 'alertdialog'` | `'dialog'` | dialog, alertdialog |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl' \| 'full'` | `'md'` | sm, md, lg, xl, full |
| `ariaLabel` | `string` | `''` | - |
| `heading` | `string` | `''` | - |
| `description` | `string` | `''` | - |
| `showDescription` | `boolean` | `true` | - |
| `showCloseButton` | `boolean` | `true` | - |
| `showFooter` | `boolean` | `false` | - |
| `closeLabel` | `string` | `'Close'` | - |
| `closeIcon` | `Component \| ReactNode \| Slot` | `-` | - |
| `cancelLabel` | `string` | `'Cancel'` | - |
| `confirmLabel` | `string` | `'Continue'` | - |
| `destructive` | `boolean` | `false` | - |
| `closeOnBackdropClick` | `boolean` | `true` | - |
| `closeOnEscape` | `boolean` | `true` | - |
| `preventClose` | `boolean` | `false` | - |
| `lockScroll` | `boolean` | `true` | - |
| `className` | `string` | `''` | - |
| `backdropClassName` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |
| `onOpenChange` | `(open: boolean) => void` | `-` | - |
| `onClose` | `() => void` | `-` | - |
| `onCancel` | `() => void` | `-` | - |
| `onConfirm` | `() => void` | `-` | - |
| `onInteractOutside` | `(event: unknown) => void` | `-` | - |
| `onEscapeKeyDown` | `(event: unknown) => void` | `-` | - |

### `DialogClose`

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `disabled` | `boolean` | `false` | - |
| `ariaLabel` | `string` | `''` | - |
| `className` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |
| `onClick` | `() => void` | `-` | - |

### `DialogDescription`

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `id` | `string` | `''` | - |
| `className` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |

### `DialogFooter`

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `className` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |

### `DialogHeader`

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `className` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |

### `DialogTitle`

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `id` | `string` | `''` | - |
| `className` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |

## Design Tokens & Color Customization

`Dialog` consumes canonical Figma semantic color tokens. You can customize its colors either by passing semantic/brand utility classes via `className` or by rebinding the underlying CSS custom properties (`--color-*`) on the component or a parent wrapper:

| Tailwind Token Class | CSS Variable | UI Role |
| :--- | :--- | :--- |
| `bg-background-default` | `--color-background-default` | Background / Surface fill |
| `bg-background-interactive` | `--color-background-interactive` | Background / Surface fill |
| `bg-background-muted` | `--color-background-muted` | Background / Surface fill |
| `bg-destructive-background` | `--color-destructive-background` | Background / Surface fill |
| `bg-destructive-hover` | `--color-destructive-hover` | Background / Surface fill |
| `bg-destructive-pressed` | `--color-destructive-pressed` | Background / Surface fill |
| `bg-overlay-backdrop` | `--color-overlay-backdrop` | Background / Surface fill |
| `bg-primary-default` | `--color-primary-default` | Background / Surface fill |
| `bg-primary-hover` | `--color-primary-hover` | Background / Surface fill |
| `bg-primary-pressed` | `--color-primary-pressed` | Background / Surface fill |
| `bg-secondary-default` | `--color-secondary-default` | Background / Surface fill |
| `bg-secondary-hover` | `--color-secondary-hover` | Background / Surface fill |
| `border-border-default` | `--color-border-default` | Border / Divider stroke |
| `ring-focus-ring-primary` | `--color-focus-ring-primary` | Focus ring highlight |
| `text-foreground-default` | `--color-foreground-default` | Text / Foreground color |
| `text-foreground-muted` | `--color-foreground-muted` | Text / Foreground color |
| `text-kd-primary-foreground` | `--color-kd-primary-foreground` | Text / Foreground color |
| `text-kd-secondary-foreground` | `--color-kd-secondary-foreground` | Text / Foreground color |

```tsx
// 1. Direct token override via className
<Dialog className="bg-brand-kompack-primary text-kd-primary-foreground" />

// 2. Scoped CSS variable token rebinding (updates all internal elements using that token)
<Dialog className="[--color-primary-default:var(--color-brand-komship-primary)]" />
```
