import { Component } from '@angular/core';
import { CheckboxModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-checkbox-indeterminate',
  standalone: true,
  imports: [CheckboxModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-3">
      <kd-checkbox
        [checked]="allChecked"
        [indeterminate]="someChecked"
        (onCheckedChange)="toggleAll($event)"
      >
        Pilih semua kurir
      </kd-checkbox>
      <div class="kd:flex kd:flex-col kd:gap-2 kd:pl-6">
        <kd-checkbox [checked]="itemA" (onCheckedChange)="itemA = $event">
          JNE Reguler
        </kd-checkbox>
        <kd-checkbox [checked]="itemB" (onCheckedChange)="itemB = $event">
          SiCepat Reguler
        </kd-checkbox>
      </div>
    </div>
  `,
})
export class CheckboxIndeterminateScenarioComponent {
  itemA = true;
  itemB = false;

  get allChecked(): boolean {
    return this.itemA && this.itemB;
  }

  get someChecked(): boolean {
    return (this.itemA || this.itemB) && !this.allChecked;
  }

  toggleAll(next: boolean) {
    this.itemA = next;
    this.itemB = next;
  }
}
export default CheckboxIndeterminateScenarioComponent;
