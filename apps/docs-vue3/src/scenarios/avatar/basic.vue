<script setup>
import { Avatar } from '@km-design-system/vue3';
</script>

<template>
  <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
    <Avatar type="initials" initials-text="DW" size="regular" status="online" alt="Dwi Ilham" />
    <Avatar type="initials" initials-text="KM" size="regular" status="away" alt="Komerce Ops" />
    <Avatar type="initials" initials-text="CS" size="regular" status="busy" alt="Customer Care" />
    <Avatar type="icon" size="regular" status="offline" alt="Pengguna" />
  </div>
</template>
