/** `DatePicker` → `datePickerController`: the Tier 1 spec each controller-backed component binds. */
export function controllerSpecName(componentName: string): string {
  return `${componentName.charAt(0).toLowerCase()}${componentName.slice(1)}Controller`;
}
