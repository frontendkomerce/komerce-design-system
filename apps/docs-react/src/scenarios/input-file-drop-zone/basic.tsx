import React from 'react';
import { InputFileDropZone } from '@km-design-system/react';

export default function ReactInputFileDropZoneBasicScenario() {
  return (
    <div className="kd:max-w-md">
      <InputFileDropZone
        label="Unggah Manifest Pengiriman"
        primaryText="Tarik & lepas berkas di sini"
        supportingText="Mendukung CSV atau XLSX hingga 10 MB."
        browseText="Pilih Berkas"
      />
    </div>
  );
}
