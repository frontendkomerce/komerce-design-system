import React from 'react';
import { InputImageUploader } from '@km-design-system/react';

export default function ReactInputImageUploaderBasicScenario() {
  return (
    <div className="kd:max-w-md">
      <InputImageUploader
        label="Foto Produk Utama"
        primaryText="Unggah foto produk"
        supportingText="JPG atau PNG, rasio 1:1 disarankan."
        chooseText="Pilih Gambar"
      />
    </div>
  );
}
