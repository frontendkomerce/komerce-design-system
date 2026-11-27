<script>
import { TabItem, TabPanel, Tabs } from '@komerce-design/vue2';

export default {
  name: 'Vue2TabsBasicScenario',
  components: { TabItem, TabPanel, Tabs },
  data() {
    return { tab: 'semua' };
  },
  methods: {
    setTab(next) {
      this.tab = next;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-4">
    <Tabs aria-label="Status pesanan">
      <TabItem id="tab-semua" controls="panel-semua" :active="tab === 'semua'" :on-click="() => setTab('semua')">
        Semua
      </TabItem>
      <TabItem id="tab-dikirim" controls="panel-dikirim" :active="tab === 'dikirim'" :on-click="() => setTab('dikirim')">
        Dikirim
      </TabItem>
      <TabItem id="tab-selesai" controls="panel-selesai" :active="tab === 'selesai'" :on-click="() => setTab('selesai')">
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
