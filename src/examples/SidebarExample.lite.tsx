import { Show, useStore } from '@builder.io/mitosis';
import Sidebar from '../components/Sidebar.lite';
import SidebarBrand from '../components/SidebarBrand.lite';
import SidebarNav from '../components/SidebarNav.lite';
import SidebarSection from '../components/SidebarSection.lite';
import SidebarAccount from '../components/SidebarAccount.lite';
import Menu from '../components/Menu.lite';
import MenuItem from '../components/MenuItem.lite';

export default function SidebarExample() {
  const state = useStore({ expanded: true, activeItem: 'dashboard' });

  return (
    <div class="kd:flex kd:flex-col kd:items-start kd:gap-3">
      <button
        type="button"
        class="kd:rounded-kd-md kd:border kd:border-border-default kd:bg-background-default kd:px-2.5 kd:py-1 kd:text-xs kd:font-medium kd:text-foreground-default kd:hover:bg-background-muted"
        onClick={() => { state.expanded = !state.expanded; }}
      >
        {state.expanded ? 'Collapse Sidebar' : 'Expand Sidebar'}
      </button>
      <Sidebar expanded={state.expanded}>
        <SidebarBrand expanded={state.expanded}>
          <span class="kd:flex kd:h-6 kd:w-6 kd:shrink-0 kd:items-center kd:justify-center kd:rounded-kd-md kd:bg-primary-default kd:text-xs kd:font-semibold kd:text-kd-primary-foreground" aria-hidden="true">K</span>
          <Show when={state.expanded}>
            <span class="kd:truncate kd:text-sm kd:font-semibold kd:text-foreground-default">Komerce</span>
          </Show>
        </SidebarBrand>
        <SidebarNav expanded={state.expanded}>
          <SidebarSection label="Management" expanded={state.expanded}>
            <Menu>
              <MenuItem label="Dashboard" variant="primary" active={state.activeItem === 'dashboard'} showLabel={state.expanded} showTrailingIcon={state.expanded} onClick={() => { state.activeItem = 'dashboard'; }} />
              <MenuItem label="Orders" variant="primary" active={state.activeItem === 'orders'} showLabel={state.expanded} showBadge={state.expanded} badgeLabel="12" onClick={() => { state.activeItem = 'orders'; }} />
              <MenuItem label="Products" variant="primary" active={state.activeItem === 'products'} showLabel={state.expanded} showTrailingIcon={state.expanded} onClick={() => { state.activeItem = 'products'; }} />
            </Menu>
          </SidebarSection>
        </SidebarNav>
        <SidebarAccount expanded={state.expanded}>
          <span class="kd:flex kd:h-8 kd:w-8 kd:shrink-0 kd:items-center kd:justify-center kd:rounded-full kd:bg-background-subtle kd:text-xs kd:font-medium kd:text-foreground-muted" aria-hidden="true">LM</span>
          <Show when={state.expanded}>
            <span class="kd:flex kd:min-w-0 kd:flex-1 kd:flex-col">
              <span class="kd:truncate kd:text-sm kd:font-semibold kd:text-foreground-default">Workspace</span>
              <span class="kd:truncate kd:text-xs kd:font-normal kd:text-foreground-muted">team@komerce.id</span>
            </span>
          </Show>
        </SidebarAccount>
      </Sidebar>
    </div>
  );
}
