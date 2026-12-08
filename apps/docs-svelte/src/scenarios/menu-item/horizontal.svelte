<script lang="ts">
  import { IconPlaceholder, Menu, MenuBadge, MenuButton, MenuItem, MenuSub, MenuSubButton, MenuSubItem } from '@km-design-system/svelte';

  let active = $state('overview');
  let open = $state(false);
</script>

<div class="kd:pb-24">
  <Menu orientation="horizontal" ariaLabel="Navigasi atas" className="kd:rounded-kd-xl kd:border kd:border-border-default kd:bg-background-default kd:p-1.5">
    <MenuItem className="kd:w-auto">
      <MenuButton variant="primary" active={active === 'overview'} onClick={() => { active = 'overview'; open = false; }}>
        {#snippet leadingIcon()}<IconPlaceholder />{/snippet}
        Ringkasan
      </MenuButton>
    </MenuItem>
    <MenuItem className="kd:w-auto">
      <MenuButton hasSubmenu expanded={open} onClick={() => (open = !open)}>
        {#snippet leadingIcon()}<IconPlaceholder />{/snippet}
        Pengiriman
      </MenuButton>
      {#if open}
        <MenuSub layout="dropdown">
          <MenuSubItem>
            <div class="kd:flex kd:w-full kd:items-center kd:gap-1">
              <MenuSubButton active={active === 'pickup'} onClick={() => { active = 'pickup'; open = false; }}>
                {#snippet leadingIcon()}<IconPlaceholder />{/snippet}
                Jadwal Pickup
              </MenuSubButton>
              <MenuBadge>8</MenuBadge>
            </div>
          </MenuSubItem>
          <MenuSubItem>
            <MenuSubButton active={active === 'tracking'} onClick={() => { active = 'tracking'; open = false; }}>
              {#snippet leadingIcon()}<IconPlaceholder />{/snippet}
              Lacak Resi
            </MenuSubButton>
          </MenuSubItem>
        </MenuSub>
      {/if}
    </MenuItem>
  </Menu>
</div>
