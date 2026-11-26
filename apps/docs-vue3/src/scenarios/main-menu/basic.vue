<script setup>
import { ref } from 'vue';
import { MainMenu } from '@komerce-design/vue3';

const active = ref('dashboard');
</script>

<template>
  <div class="kd:flex kd:max-w-xs kd:flex-col kd:gap-1">
    <MainMenu :active="active === 'dashboard'" @click="active = 'dashboard'">Dashboard</MainMenu>
    <MainMenu :active="active === 'orders'" :show-badge="true" badge-label="8" @click="active = 'orders'">
      Pesanan
    </MainMenu>
    <MainMenu :disabled="true">Arsip</MainMenu>
    <span data-testid="main-menu-active" class="kd:mt-2 kd:text-sm kd:text-foreground-muted">
      Aktif: {{ active }}
    </span>
  </div>
</template>
