<script lang="ts">
  import { IconPlaceholder, Menu, MenuAction, MenuBadge, MenuButton, MenuItem, MenuSub, MenuSubButton, MenuSubItem } from '@km-design-system/svelte';

  let active = $state('variants');
  let level1 = $state(true);
  let level2 = $state(true);
</script>

<div class="kd:w-72 kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:p-2">
  <Menu ariaLabel="Menu komposabel 3 level">
    <MenuItem>
      <div class="kd:flex kd:w-full kd:items-center kd:gap-1">
        <MenuButton hasSubmenu expanded={level1} onClick={() => (level1 = !level1)}>
          {#snippet leadingIcon()}<IconPlaceholder />{/snippet}
          Katalog Produk
        </MenuButton>
        <MenuBadge>4</MenuBadge>
        <MenuAction ariaLabel="Tambah kategori">+</MenuAction>
      </div>
      {#if level1}
        <MenuSub>
          <MenuSubItem>
            <div class="kd:flex kd:w-full kd:items-center kd:gap-1">
              <MenuSubButton hasSubmenu expanded={level2} onClick={() => (level2 = !level2)}>
                {#snippet leadingIcon()}<IconPlaceholder />{/snippet}
                Inventori
              </MenuSubButton>
              <MenuBadge>3</MenuBadge>
            </div>
            {#if level2}
              <MenuSub>
                <MenuSubItem>
                  <div class="kd:flex kd:w-full kd:items-center kd:gap-1">
                    <MenuSubButton active={active === 'variants'} onClick={() => (active = 'variants')}>
                      {#snippet leadingIcon()}<IconPlaceholder />{/snippet}
                      Varian SKU
                    </MenuSubButton>
                    <MenuBadge>12</MenuBadge>
                  </div>
                </MenuSubItem>
                <MenuSubItem>
                  <MenuSubButton href="#stock" active={active === 'stock'} onClick={() => (active = 'stock')}>
                    {#snippet leadingIcon()}<IconPlaceholder />{/snippet}
                    Stok Menipis
                  </MenuSubButton>
                </MenuSubItem>
              </MenuSub>
            {/if}
          </MenuSubItem>
        </MenuSub>
      {/if}
    </MenuItem>
  </Menu>
</div>
