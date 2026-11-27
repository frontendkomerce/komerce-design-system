# MenuItem

A secondary or expandable navigation item used within a menu hierarchy. It supports optional icons and badges, plus a submenu content slot for nested destinations.

## When to Use

- Use for secondary destinations or parent items that reveal nested navigation.
- Use Active when the item is selected or its submenu is expanded.

## Usage Guidelines

- Keep labels concise and clearly related to their parent section.
- Use the trailing icon to communicate expansion when submenu content is available.
- Keep nesting shallow and preserve a clear visual relationship between parent and submenu items.
- Use badges only for meaningful, concise status information.

## Live Preview & Usage

<ComponentPreview name="MenuItem" />

## Props & Variants

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `label` | `string` | `''` | - |
| `href` | `string` | `''` | - |
| `target` | `string` | `''` | - |
| `rel` | `string` | `''` | - |
| `variant` | `'primary' \| 'muted'` | `'muted'` | primary, muted |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | sm, md, lg |
| `active` | `boolean` | `false` | - |
| `expanded` | `boolean` | `false` | - |
| `defaultExpanded` | `boolean` | `-` | - |
| `hasSubmenu` | `boolean` | `false` | - |
| `disabled` | `boolean` | `false` | - |
| `showLabel` | `boolean` | `true` | - |
| `showLeadingIcon` | `boolean` | `false` | - |
| `showTrailingIcon` | `boolean` | `false` | - |
| `leadingIcon` | `Component \| ReactNode \| Slot` | `-` | - |
| `trailingIcon` | `Component \| ReactNode \| Slot` | `-` | - |
| `showBadge` | `boolean` | `false` | - |
| `badgeLabel` | `string` | `''` | - |
| `submenuLayout` | `'inline' \| 'dropdown'` | `'inline'` | inline, dropdown |
| `className` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |
| `onClick` | `() => void` | `-` | - |
| `onExpandedChange` | `(expanded: boolean) => void` | `-` | - |

### `Menu`

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | vertical, horizontal |
| `ariaLabel` | `string` | `''` | - |
| `role` | `string` | `''` | - |
| `className` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |

### `MenuAction`

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `ariaLabel` | `string` | `'Menu action'` | - |
| `disabled` | `boolean` | `false` | - |
| `className` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |
| `onClick` | `() => void` | `-` | - |

### `MenuBadge`

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `variant` | `'default' \| 'inverse'` | `'default'` | default, inverse |
| `active` | `boolean` | `false` | - |
| `parentVariant` | `'primary' \| 'muted'` | `'muted'` | primary, muted |
| `className` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |

### `MenuButton`

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `label` | `string` | `''` | - |
| `href` | `string` | `''` | - |
| `target` | `string` | `''` | - |
| `rel` | `string` | `''` | - |
| `variant` | `'primary' \| 'muted'` | `'muted'` | primary, muted |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | sm, md, lg |
| `active` | `boolean` | `false` | - |
| `expanded` | `boolean` | `false` | - |
| `hasSubmenu` | `boolean` | `false` | - |
| `disabled` | `boolean` | `false` | - |
| `showLabel` | `boolean` | `true` | - |
| `showTrailingIcon` | `boolean` | `false` | - |
| `leadingIcon` | `Component \| ReactNode \| Slot` | `-` | - |
| `trailingIcon` | `Component \| ReactNode \| Slot` | `-` | - |
| `className` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |
| `onClick` | `() => void` | `-` | - |

### `MenuSub`

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `layout` | `'inline' \| 'dropdown'` | `'inline'` | inline, dropdown |
| `className` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |

### `MenuSubButton`

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `label` | `string` | `''` | - |
| `href` | `string` | `''` | - |
| `target` | `string` | `''` | - |
| `rel` | `string` | `''` | - |
| `size` | `'sm' \| 'md' \| 'lg'` | `'sm'` | sm, md, lg |
| `active` | `boolean` | `false` | - |
| `expanded` | `boolean` | `false` | - |
| `hasSubmenu` | `boolean` | `false` | - |
| `disabled` | `boolean` | `false` | - |
| `showTrailingIcon` | `boolean` | `false` | - |
| `leadingIcon` | `Component \| ReactNode \| Slot` | `-` | - |
| `trailingIcon` | `Component \| ReactNode \| Slot` | `-` | - |
| `className` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |
| `onClick` | `() => void` | `-` | - |

### `MenuSubItem`

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `className` | `string` | `''` | - |
| `children` | `ReactNode \| Slot \| ng-content` | `-` | - |

## Design Tokens & Color Customization

`MenuItem` consumes canonical Figma semantic color tokens. You can customize its colors either by passing semantic/brand utility classes via `className` or by rebinding the underlying CSS custom properties (`--color-*`) on the component or a parent wrapper:

| Tailwind Token Class | CSS Variable | UI Role |
| :--- | :--- | :--- |
| `bg-background-muted` | `--color-background-muted` | Background / Surface fill |
| `ring-focus-ring-primary` | `--color-focus-ring-primary` | Focus ring highlight |
| `text-foreground-default` | `--color-foreground-default` | Text / Foreground color |
| `text-foreground-muted` | `--color-foreground-muted` | Text / Foreground color |

```tsx
// 1. Direct token override via className
<MenuItem className="bg-brand-kompack-primary text-kd-primary-foreground" />

// 2. Scoped CSS variable token rebinding (updates all internal elements using that token)
<MenuItem className="[--color-primary-default:var(--color-brand-komship-primary)]" />
```
