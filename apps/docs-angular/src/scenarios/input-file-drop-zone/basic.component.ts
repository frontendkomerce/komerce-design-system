import { Component } from '@angular/core';
import { InputFileDropZoneModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-input-file-drop-zone-basic',
  standalone: true,
  imports: [InputFileDropZoneModule],
  template: `
    <div class="kd:max-w-md">
      <kd-input-file-drop-zone
        label="Unggah Manifest Pengiriman"
        primaryText="Tarik & lepas berkas di sini"
        supportingText="Mendukung CSV atau XLSX hingga 10 MB."
        browseText="Pilih Berkas"
      ></kd-input-file-drop-zone>
    </div>
  `,
})
export class InputFileDropZoneBasicScenarioComponent {}
export default InputFileDropZoneBasicScenarioComponent;
