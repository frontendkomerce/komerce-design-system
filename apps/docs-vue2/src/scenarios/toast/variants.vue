<script>
import { Toast } from '@km-design-system/vue2';

export default {
  name: 'Vue2ToastVariantsScenario',
  components: { Toast },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <Toast :open="true" placement="inline" type="success" title="Berhasil disimpan" description="Perubahan toko aktif." :show-description="true" :show-close="false" :duration="0" />
    <Toast :open="true" placement="inline" type="info" title="Sinkronisasi berjalan" description="Memperbarui stok dari gudang." :show-description="true" :show-close="false" :duration="0" />
    <Toast :open="true" placement="inline" type="warning" title="Stok menipis" description="Sisa 3 unit pada SKU utama." :show-description="true" :show-close="false" :duration="0" />
    <Toast :open="true" placement="inline" type="error" title="Gagal mengirim" description="Periksa koneksi internet Anda." :show-description="true" :show-close="false" :duration="0" />
  </div>
</template>
