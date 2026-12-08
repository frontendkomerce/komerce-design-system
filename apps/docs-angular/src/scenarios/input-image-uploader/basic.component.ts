import { Component } from '@angular/core';
import { InputImageUploaderModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-input-image-uploader-basic',
  standalone: true,
  imports: [InputImageUploaderModule],
  template: `
    <div class="kd:max-w-md">
      <kd-input-image-uploader
        label="Foto Produk Utama"
        primaryText="Unggah foto produk"
        supportingText="JPG atau PNG, rasio 1:1 disarankan."
        chooseText="Pilih Gambar"
      ></kd-input-image-uploader>
    </div>
  `,
})
export class InputImageUploaderBasicScenarioComponent {}
export default InputImageUploaderBasicScenarioComponent;
