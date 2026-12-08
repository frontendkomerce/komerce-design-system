<script setup>
import { ref } from 'vue';
import { IconPlaceholder, Menu, MenuBadge, MenuButton, MenuItem, MenuSub, MenuSubButton, MenuSubItem } from '@km-design-system/vue3';

const active = ref('overview');
const open = ref(false);
</script>

<template>
  <div class="kd:pb-24">
    <Menu orientation="horizontal" aria-label="Navigasi atas" class-name="kd:rounded-kd-xl kd:border kd:border-border-default kd:bg-background-default kd:p-1.5">
      <MenuItem class-name="kd:w-auto">
        <MenuButton variant="primary" :active="active === 'overview'" @click="active = 'overview'; open = false">
          <template #leadingIcon><IconPlaceholder /></template>
          Ringkasan
        </MenuButton>
      </MenuItem>
      <MenuItem class-name="kd:w-auto">
        <MenuButton :has-submenu="true" :expanded="open" @click="open = !open">
          <template #leadingIcon><IconPlaceholder /></template>
          Pengiriman
        </MenuButton>
        <MenuSub v-if="open" layout="dropdown">
          <MenuSubItem>
            <div class="kd:flex kd:w-full kd:items-center kd:gap-1">
              <MenuSubButton :active="active === 'pickup'" @click="active = 'pickup'; open = false">
                <template #leadingIcon><IconPlaceholder /></template>
                Jadwal Pickup
              </MenuSubButton>
              <MenuBadge>8</MenuBadge>
            </div>
          </MenuSubItem>
          <MenuSubItem>
            <MenuSubButton :active="active === 'tracking'" @click="active = 'tracking'; open = false">
              <template #leadingIcon><IconPlaceholder /></template>
              Lacak Resi
            </MenuSubButton>
          </MenuSubItem>
        </MenuSub>
      </MenuItem>
    </Menu>
  </div>
</template>
