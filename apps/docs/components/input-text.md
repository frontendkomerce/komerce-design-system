# InputText

A single-line input for collecting short-form information such as names, titles, email addresses, search terms, or other concise values.

## When to Use

- Use when the expected value fits on one line.
- Use for short, structured, or predictable information.
- Use a text area when users may need to enter multiple lines.

## Usage Guidelines

- Use a persistent, descriptive label.
- Match the input type and keyboard to the expected value in implementation.
- Use placeholder text as an example only.
- Provide actionable validation feedback and preserve the entered value.
- Use leading or trailing icons only when they clarify meaning or provide a relevant action.

## Live Preview & Usage

<ComponentPreview name="InputText" />

## Props & Variants

| Prop | Type | Default | Options |
| :--- | :--- | :--- | :--- |
| `value` | `string` | `''` | - |
| `defaultValue` | `string` | `''` | - |
| `name` | `string` | `-` | - |
| `id` | `string` | `-` | - |
| `type` | `'text' \| 'email' \| 'password' \| 'search' \| 'tel' \| 'url' \| 'number'` | `'text'` | text, email, password, search, tel, url, number |
| `label` | `string` | `''` | - |
| `placeholder` | `string` | `''` | - |
| `autoComplete` | `string` | `-` | - |
| `hint` | `string \| ((value: string) => string)` | `''` | - |
| `error` | `boolean` | `false` | - |
| `errorMessage` | `string` | `''` | - |
| `validating` | `boolean` | `false` | - |
| `disabled` | `boolean` | `false` | - |
| `readOnly` | `boolean` | `false` | - |
| `required` | `boolean` | `false` | - |
| `showLabel` | `boolean` | `true` | - |
| `showHint` | `boolean` | `true` | - |
| `showCharacterCount` | `boolean` | `false` | - |
| `maxLength` | `number` | `200` | - |
| `showLeftIcon` | `boolean` | `false` | - |
| `showRightIcon` | `boolean` | `false` | - |
| `leftIcon` | `Component \| ReactNode \| Slot` | `-` | - |
| `rightIcon` | `Component \| ReactNode \| Slot` | `-` | - |
| `className` | `string` | `''` | - |
| `onValueChange` | `(value: string) => void` | `-` | - |
| `onChange` | `(event: unknown) => void` | `-` | - |
| `onBlur` | `(event: unknown) => void` | `-` | - |
| `onFocus` | `(event: unknown) => void` | `-` | - |

## Design Tokens & Color Customization

`InputText` consumes canonical Figma semantic color tokens. You can customize its colors either by passing semantic/brand utility classes via `className` or by rebinding the underlying CSS custom properties (`--color-*`) on the component or a parent wrapper:

| Tailwind Token Class | CSS Variable | UI Role |
| :--- | :--- | :--- |
| `bg-background-default` | `--color-background-default` | Background / Surface fill |
| `bg-background-muted` | `--color-background-muted` | Background / Surface fill |
| `border-border-default` | `--color-border-default` | Border / Divider stroke |
| `border-destructive-border` | `--color-destructive-border` | Border / Divider stroke |
| `border-primary-border-emphasis` | `--color-primary-border-emphasis` | Border / Divider stroke |
| `ring-focus-ring-error` | `--color-focus-ring-error` | Focus ring highlight |
| `ring-focus-ring-primary` | `--color-focus-ring-primary` | Focus ring highlight |
| `text-destructive-default` | `--color-destructive-default` | Text / Foreground color |
| `text-foreground-default` | `--color-foreground-default` | Text / Foreground color |
| `text-foreground-muted` | `--color-foreground-muted` | Text / Foreground color |
| `text-foreground-subtle` | `--color-foreground-subtle` | Text / Foreground color |
| `text-kd-destructive-foreground` | `--color-kd-destructive-foreground` | Text / Foreground color |

```tsx
// 1. Direct token override via className
<InputText className="bg-brand-kompack-primary text-kd-primary-foreground" />

// 2. Scoped CSS variable token rebinding (updates all internal elements using that token)
<InputText className="[--color-primary-default:var(--color-brand-komship-primary)]" />
```
