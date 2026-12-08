import React, { useState } from 'react';
import { InputFileInput } from '@km-design-system/react';

export default function ReactInputFileInputBasicScenario() {
  const [fileName, setFileName] = useState('');

  return (
    <div className="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
      <InputFileInput
        label="Dokumen Invoice"
        buttonText="Pilih Berkas"
        placeholder="Belum ada berkas dipilih"
        hint="Format PDF atau PNG, maks. 5 MB."
        fileName={fileName}
        onFileNameChange={setFileName}
      />
    </div>
  );
}
