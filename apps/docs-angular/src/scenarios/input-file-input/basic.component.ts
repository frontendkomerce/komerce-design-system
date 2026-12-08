import { Component } from '@angular/core';
import { InputFileInputModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-input-file-input-basic',
  standalone: true,
  imports: [InputFileInputModule],
  template: `
    <div class="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
      <kd-input-file-input
        label="Dokumen Invoice"
        buttonText="Pilih Berkas"
        placeholder="Belum ada berkas dipilih"
        hint="Format PDF atau PNG, maks. 5 MB."
        [fileName]="fileName"
        (onFileNameChange)="fileName = $event"
      ></kd-input-file-input>
    </div>
  `,
})
export class InputFileInputBasicScenarioComponent {
  fileName = '';
}
export default InputFileInputBasicScenarioComponent;
