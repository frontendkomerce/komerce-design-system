<script setup>
import { ref } from 'vue';
import { Badge, Topbar, TopbarContent, TopbarTrigger } from '@km-design-system/vue3';

const toggled = ref(0);
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-2">
    <Topbar aria-label="Header aplikasi">
      <TopbarTrigger aria-label="Buka menu navigasi" @click="toggled += 1" />
      <TopbarContent>
        <span class="kd:text-sm kd:font-semibold">Komerce Seller</span>
        <Badge variant="success">Live</Badge>
      </TopbarContent>
    </Topbar>
    <span data-testid="topbar-clicks" class="kd:text-xs kd:text-foreground-muted">
      Trigger diklik: {{ toggled }}
    </span>
  </div>
</template>
