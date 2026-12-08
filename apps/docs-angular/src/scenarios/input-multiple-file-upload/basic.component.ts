import { Component } from '@angular/core';
import { InputMultipleFileUploadItemModule, InputMultipleFileUploadModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-input-multiple-file-upload-basic',
  standalone: true,
  imports: [InputMultipleFileUploadModule, InputMultipleFileUploadItemModule],
  template: `
    <div class="kd:max-w-md">
      <kd-input-multiple-file-upload
        label="Lampiran Bukti Retur"
        instruction="Pilih satu atau beberapa berkas sekaligus."
        browseText="Tambah Berkas"
        fileCount="2 berkas terlampir"
      >
        <kd-input-multiple-file-upload-item status="completed" statusText="420 KB">foto-paket-1.jpg</kd-input-multiple-file-upload-item>
        <kd-input-multiple-file-upload-item status="completed" statusText="180 KB">resi-retur.pdf</kd-input-multiple-file-upload-item>
      </kd-input-multiple-file-upload>
    </div>
  `,
})
export class InputMultipleFileUploadBasicScenarioComponent {}
export default InputMultipleFileUploadBasicScenarioComponent;
