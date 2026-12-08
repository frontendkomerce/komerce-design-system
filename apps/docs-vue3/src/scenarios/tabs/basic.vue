<script setup>
import { ref } from 'vue';
import { TabItem, TabPanel, Tabs } from '@km-design-system/vue3';

const tab = ref('semua');
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-4">
    <Tabs aria-label="Status pesanan">
      <TabItem id="tab-semua" controls="panel-semua" :active="tab === 'semua'" @click="tab = 'semua'">
        Semua
      </TabItem>
      <TabItem id="tab-dikirim" controls="panel-dikirim" :active="tab === 'dikirim'" @click="tab = 'dikirim'">
        Dikirim
      </TabItem>
      <TabItem id="tab-selesai" controls="panel-selesai" :active="tab === 'selesai'" @click="tab = 'selesai'">
        Selesai
      </TabItem>
    </Tabs>
    <TabPanel id="panel-semua" labelled-by="tab-semua" :active="tab === 'semua'">
      Menampilkan seluruh 240 pesanan aktif.
    </TabPanel>
    <TabPanel id="panel-dikirim" labelled-by="tab-dikirim" :active="tab === 'dikirim'">
      Menampilkan 48 pesanan dalam perjalanan kurir.
    </TabPanel>
    <TabPanel id="panel-selesai" labelled-by="tab-selesai" :active="tab === 'selesai'">
      Menampilkan 192 pesanan yang sudah diterima.
    </TabPanel>
  </div>
</template>
