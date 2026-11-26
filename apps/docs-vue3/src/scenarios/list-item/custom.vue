<script setup>
import { ref } from 'vue';
import { List, ListItem, Badge } from '@komerce-design/vue3';

const selected = ref(0);
</script>

<template>
  <div data-testid="scenario-list-item-custom" class="kd:flex kd:max-w-md kd:flex-col kd:gap-2">
    <List gap="sm" :divided="true">
      <ListItem
        size="md"
        marker="🚀"
        description="Pengiriman instan dalam kota maksimal 3 jam sampai"
        value="Rp 18.000"
        :selected="selected === 0"
        @click="selected = 0"
      >
        Instant Courier
        <template #trailing>
          <Badge variant="success">Tercepat</Badge>
        </template>
      </ListItem>
      <ListItem
        size="md"
        marker="📦"
        description="Estimasi tiba 1–2 hari kerja ke seluruh kota utama"
        value="Rp 11.000"
        :selected="selected === 1"
        @click="selected = 1"
      >
        Reguler Express
        <template #trailing>
          <Badge variant="primary">Populer</Badge>
        </template>
      </ListItem>
      <ListItem
        size="md"
        marker="🚛"
        description="Khusus paket berat di atas 10 kg dengan tarif hemat"
        value="Rp 35.000"
        :selected="selected === 2"
        @click="selected = 2"
      >
        Trucking Cargo
        <template #trailing>
          <Badge variant="outline">Kargo</Badge>
        </template>
      </ListItem>
    </List>
  </div>
</template>
