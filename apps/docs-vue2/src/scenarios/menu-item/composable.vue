<script>
import { IconPlaceholder, Menu, MenuAction, MenuBadge, MenuButton, MenuItem, MenuSub, MenuSubButton, MenuSubItem } from '@km-design-system/vue2';

export default {
  name: 'Vue2MenuItemComposableScenario',
  components: { IconPlaceholder, Menu, MenuAction, MenuBadge, MenuButton, MenuItem, MenuSub, MenuSubButton, MenuSubItem },
  data() {
    return { active: 'variants', level1: true, level2: true };
  },
};
</script>

<template>
  <div class="kd:w-72 kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:p-2">
    <Menu aria-label="Menu komposabel 3 level">
      <MenuItem>
        <div class="kd:flex kd:w-full kd:items-center kd:gap-1">
          <MenuButton :has-submenu="true" :expanded="level1" @click="level1 = !level1">
            <IconPlaceholder slot="leadingIcon" />
            Katalog Produk
          </MenuButton>
          <MenuBadge>4</MenuBadge>
          <MenuAction aria-label="Tambah kategori">+</MenuAction>
        </div>
        <MenuSub v-if="level1">
          <MenuSubItem>
            <div class="kd:flex kd:w-full kd:items-center kd:gap-1">
              <MenuSubButton :has-submenu="true" :expanded="level2" @click="level2 = !level2">
                <IconPlaceholder slot="leadingIcon" />
                Inventori
              </MenuSubButton>
              <MenuBadge>3</MenuBadge>
            </div>
            <MenuSub v-if="level2">
              <MenuSubItem>
                <div class="kd:flex kd:w-full kd:items-center kd:gap-1">
                  <MenuSubButton :active="active === 'variants'" @click="active = 'variants'">
                    <IconPlaceholder slot="leadingIcon" />
                    Varian SKU
                  </MenuSubButton>
                  <MenuBadge>12</MenuBadge>
                </div>
              </MenuSubItem>
              <MenuSubItem>
                <MenuSubButton href="#stock" :active="active === 'stock'" @click="active = 'stock'">
                  <IconPlaceholder slot="leadingIcon" />
                  Stok Menipis
                </MenuSubButton>
              </MenuSubItem>
            </MenuSub>
          </MenuSubItem>
        </MenuSub>
      </MenuItem>
    </Menu>
  </div>
</template>
