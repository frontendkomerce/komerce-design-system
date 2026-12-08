import React from 'react';
import { InputMultipleFileUpload, InputMultipleFileUploadItem } from '@km-design-system/react';

export default function ReactInputMultipleFileUploadBasicScenario() {
  return (
    <div className="kd:max-w-md">
      <InputMultipleFileUpload
        label="Lampiran Bukti Retur"
        instruction="Pilih satu atau beberapa berkas sekaligus."
        browseText="Tambah Berkas"
        fileCount="2 berkas terlampir"
      >
        <InputMultipleFileUploadItem status="completed" statusText="420 KB">foto-paket-1.jpg</InputMultipleFileUploadItem>
        <InputMultipleFileUploadItem status="completed" statusText="180 KB">resi-retur.pdf</InputMultipleFileUploadItem>
      </InputMultipleFileUpload>
    </div>
  );
}
