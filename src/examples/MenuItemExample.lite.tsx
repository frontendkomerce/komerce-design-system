import { Show, useStore } from '@builder.io/mitosis';
import Menu from '../components/Menu.lite';
import MenuItem from '../components/MenuItem.lite';
import MenuButton from '../components/MenuButton.lite';
import MenuBadge from '../components/MenuBadge.lite';
import MenuSub from '../components/MenuSub.lite';
import MenuSubItem from '../components/MenuSubItem.lite';
import MenuSubButton from '../components/MenuSubButton.lite';
import IconPlaceholder from '../icons/IconPlaceholder.lite';

export default function MenuItemExample() {
  const state = useStore({ active: 'variants', level1: true, level2: true, hOpen: false });

  return (
    <div class="kd:flex kd:w-full kd:flex-col kd:gap-6">
      <Menu orientation="horizontal" ariaLabel="Top navigation" className="rounded-kd-xl border border-border-default bg-background-default p-1.5">
        <MenuItem>
          <MenuButton variant="primary" active={state.active === 'home'} leadingIcon={IconPlaceholder} onClick={() => { state.active = 'home'; state.hOpen = false; }}>
            Overview
          </MenuButton>
        </MenuItem>
        <MenuItem>
          <MenuButton hasSubmenu expanded={state.hOpen} leadingIcon={IconPlaceholder} onClick={() => { state.hOpen = !state.hOpen; }}>
            Catalog
          </MenuButton>
          <Show when={state.hOpen}>
            <MenuSub layout="dropdown">
              <MenuSubItem>
                <div class="kd:flex kd:items-center kd:gap-1">
                  <MenuSubButton active={state.active === 'all-items'} leadingIcon={IconPlaceholder} onClick={() => { state.active = 'all-items'; state.hOpen = false; }}>All Items</MenuSubButton>
                  <MenuBadge>24</MenuBadge>
                </div>
              </MenuSubItem>
            </MenuSub>
          </Show>
        </MenuItem>
      </Menu>

      <div class="kd:w-64 kd:rounded-kd-xl kd:border kd:border-border-default kd:bg-background-default kd:p-2">
        <Menu ariaLabel="Sidebar navigation">
          <MenuItem label="Dashboard" variant="primary" active={state.active === 'dashboard'} leadingIcon={IconPlaceholder} showBadge badgeLabel="New" onClick={() => { state.active = 'dashboard'; }} />
          <MenuItem>
            <div class="kd:flex kd:items-center kd:gap-1">
              <MenuButton hasSubmenu expanded={state.level1} leadingIcon={IconPlaceholder} onClick={() => { state.level1 = !state.level1; }}>Products</MenuButton>
              <MenuBadge>4</MenuBadge>
            </div>
            <Show when={state.level1}>
              <MenuSub>
                <MenuSubItem>
                  <div class="kd:flex kd:items-center kd:gap-1">
                    <MenuSubButton hasSubmenu expanded={state.level2} leadingIcon={IconPlaceholder} onClick={() => { state.level2 = !state.level2; }}>Inventory</MenuSubButton>
                    <MenuBadge>3</MenuBadge>
                  </div>
                  <Show when={state.level2}>
                    <MenuSub>
                      <MenuSubItem>
                        <div class="kd:flex kd:items-center kd:gap-1">
                          <MenuSubButton active={state.active === 'variants'} leadingIcon={IconPlaceholder} onClick={() => { state.active = 'variants'; }}>Variants</MenuSubButton>
                          <MenuBadge>12</MenuBadge>
                        </div>
                      </MenuSubItem>
                      <MenuSubItem>
                        <MenuSubButton href="#stock" leadingIcon={IconPlaceholder} active={state.active === 'stock'} onClick={() => { state.active = 'stock'; }}>Stock Alerts</MenuSubButton>
                      </MenuSubItem>
                    </MenuSub>
                  </Show>
                </MenuSubItem>
              </MenuSub>
            </Show>
          </MenuItem>
        </Menu>
      </div>
    </div>
  );
}
