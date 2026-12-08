<script lang="ts">
  import { TabItem, TabPanel, Tabs } from '@km-design-system/svelte';

  let tab = $state<'semua' | 'dikirim' | 'selesai'>('semua');
</script>

<div class="kd:flex kd:flex-col kd:gap-4">
  <Tabs ariaLabel="Status pesanan">
    <TabItem id="tab-semua" controls="panel-semua" active={tab === 'semua'} onClick={() => (tab = 'semua')}>
      Semua
    </TabItem>
    <TabItem id="tab-dikirim" controls="panel-dikirim" active={tab === 'dikirim'} onClick={() => (tab = 'dikirim')}>
      Dikirim
    </TabItem>
    <TabItem id="tab-selesai" controls="panel-selesai" active={tab === 'selesai'} onClick={() => (tab = 'selesai')}>
      Selesai
    </TabItem>
  </Tabs>
  <TabPanel id="panel-semua" labelledBy="tab-semua" active={tab === 'semua'}>
    Menampilkan seluruh 240 pesanan aktif.
  </TabPanel>
  <TabPanel id="panel-dikirim" labelledBy="tab-dikirim" active={tab === 'dikirim'}>
    Menampilkan 48 pesanan dalam perjalanan kurir.
  </TabPanel>
  <TabPanel id="panel-selesai" labelledBy="tab-selesai" active={tab === 'selesai'}>
    Menampilkan 192 pesanan yang sudah diterima.
  </TabPanel>
</div>
