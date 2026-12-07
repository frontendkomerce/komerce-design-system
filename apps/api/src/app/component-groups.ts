import { GROUP_COMPONENTS, GROUP_ICONS, normalizeGroup } from '../domain/artifact-path.js';
import type { FigmaComponentSpec } from '../domain/models.js';

const COMPOUND_PARENTS = [
  'InputMultipleFileUpload', 'InputDropdown', 'ToggleGroup', 'Breadcrumb', 'BubbleChat',
  'Card', 'Chart', 'Dialog', 'ListItem', 'Topbar', 'Sidebar', 'Stepper', 'Table', 'Toast', 'MenuItem',
] as const;

export function inferCompoundParent(compName: string): string | undefined {
  if (compName === 'TabItem') return 'Tabs';
  if (compName === 'Menu' || compName === 'MenuButton' || compName === 'MenuBadge' || compName === 'MenuAction' || compName === 'MenuSub' || compName === 'MenuSubItem' || compName === 'MenuSubButton') return 'MenuItem';
  for (const parent of COMPOUND_PARENTS) {
    if (compName !== parent && compName.startsWith(parent)) return parent;
  }
  return undefined;
}

export function resolveComponentGroup(
  rawGroup: string | undefined,
  compName: string,
  compSpec?: FigmaComponentSpec
): string {
  const norm = normalizeGroup(rawGroup);
  if (norm) return norm;
  if (compSpec?.pageName && compSpec.pageName.toLowerCase() === GROUP_ICONS) return GROUP_ICONS;
  if (compName.toLowerCase().includes('icon')) return GROUP_ICONS;
  return GROUP_COMPONENTS;
}
