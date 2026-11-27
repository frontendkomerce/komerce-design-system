<script>
import { TabItem, TabPanel, Tabs } from '@komerce-design/vue2';

export default {
  name: 'Vue2TabsDisabledScenario',
  components: { TabItem, TabPanel, Tabs },
  data() {
    return {
      tab: 'reguler',
    };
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
    <Tabs aria-label="Layanan pengiriman">
      <TabItem
        id="tab-reguler"
        controls="panel-reguler"
        :active="tab === 'reguler'"
        :show-icon="true"
        :show-num="true"
        num="128"
        :on-click="() => setTab('reguler')"
      >
        Reguler
      </TabItem>
      <TabItem
        id="tab-express"
        controls="panel-express"
        :active="tab === 'express'"
        :show-num="true"
        num="34"
        :on-click="() => setTab('express')"
      >
        Express
      </TabItem>
      <TabItem
        id="tab-luar-negeri"
        controls="panel-luar-negeri"
        :active="tab === 'luar-negeri'"
        :disabled="true"
        :show-num="true"
        num="0"
        :on-click="() => setTab('luar-negeri')"
      >
        Luar Negeri (Nonaktif)
      </TabItem>
      <TabItem
        id="tab-kargo"
        controls="panel-kargo"
        :active="tab === 'kargo'"
        :show-num="true"
        num="19"
        :on-click="() => setTab('kargo')"
      >
        Kargo Berat
      </TabItem>
    </Tabs>
    <TabPanel id="panel-reguler" labelled-by="tab-reguler" :active="tab === 'reguler'">
      Layanan Reguler: 128 resi aktif (estimasi 2–3 hari kerja).
    </TabPanel>
    <TabPanel id="panel-express" labelled-by="tab-express" :active="tab === 'express'">
      Layanan Express: 34 resi prioritas esok sampai.
    </TabPanel>
    <TabPanel id="panel-luar-negeri" labelled-by="tab-luar-negeri" :active="tab === 'luar-negeri'">
      Layanan pengiriman internasional belum diaktifkan untuk toko ini.
    </TabPanel>
    <TabPanel id="panel-kargo" labelled-by="tab-kargo" :active="tab === 'kargo'">
      Layanan Kargo Berat: 19 pengiriman partai besar (&gt;10 kg).
    </TabPanel>
    <span data-testid="tabs-disabled-active" class="kd:text-xs kd:text-foreground-muted">
      Tab aktif: {{ tab }}
    </span>
  </div>
</template>
