import React from 'react';
import { Toast } from '@km-design-system/react';

export default function ReactToastVariantsScenario() {
  return (
    <div className="kd:flex kd:flex-col kd:gap-3">
      <Toast open placement="inline" type="success" title="Berhasil disimpan" description="Perubahan toko aktif." showDescription showClose={false} duration={0} />
      <Toast open placement="inline" type="info" title="Sinkronisasi berjalan" description="Memperbarui stok dari gudang." showDescription showClose={false} duration={0} />
      <Toast open placement="inline" type="warning" title="Stok menipis" description="Sisa 3 unit pada SKU utama." showDescription showClose={false} duration={0} />
      <Toast open placement="inline" type="error" title="Gagal mengirim" description="Periksa koneksi internet Anda." showDescription showClose={false} duration={0} />
    </div>
  );
}
