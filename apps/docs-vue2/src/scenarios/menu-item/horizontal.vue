<script>
import { IconPlaceholder, Menu, MenuBadge, MenuButton, MenuItem, MenuSub, MenuSubButton, MenuSubItem } from '@km-design-system/vue2';

export default {
  name: 'Vue2MenuItemHorizontalScenario',
  components: { IconPlaceholder, Menu, MenuBadge, MenuButton, MenuItem, MenuSub, MenuSubButton, MenuSubItem },
  data() {
    return { active: 'overview', open: false };
  },
};
</script>

<template>
  <div class="kd:pb-24">
    <Menu orientation="horizontal" aria-label="Navigasi atas" class-name="kd:rounded-kd-xl kd:border kd:border-border-default kd:bg-background-default kd:p-1.5">
      <MenuItem class-name="kd:w-auto">
        <MenuButton variant="primary" :active="active === 'overview'" @click="active = 'overview'; open = false">
          <IconPlaceholder slot="leadingIcon" />
          Ringkasan
        </MenuButton>
      </MenuItem>
      <MenuItem class-name="kd:w-auto">
        <MenuButton :has-submenu="true" :expanded="open" @click="open = !open">
          <IconPlaceholder slot="leadingIcon" />
          Pengiriman
        </MenuButton>
        <MenuSub v-if="open" layout="dropdown">
          <MenuSubItem>
            <div class="kd:flex kd:w-full kd:items-center kd:gap-1">
              <MenuSubButton :active="active === 'pickup'" @click="active = 'pickup'; open = false">
                <IconPlaceholder slot="leadingIcon" />
                Jadwal Pickup
              </MenuSubButton>
              <MenuBadge>8</MenuBadge>
            </div>
          </MenuSubItem>
          <MenuSubItem>
            <MenuSubButton :active="active === 'tracking'" @click="active = 'tracking'; open = false">
              <IconPlaceholder slot="leadingIcon" />
              Lacak Resi
            </MenuSubButton>
          </MenuSubItem>
        </MenuSub>
      </MenuItem>
    </Menu>
  </div>
</template>
