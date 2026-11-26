import { Component } from '@angular/core';
import { ListItemModule } from '@komerce-design/angular';

@Component({
  selector: 'scenario-list-item-basic',
  standalone: true,
  imports: [ListItemModule],
  template: `
    <div class="kd:flex kd:max-w-sm kd:flex-col kd:gap-2">
      <kd-list-item dotTone="series-1" value="540">JNE Reguler</kd-list-item>
      <kd-list-item dotTone="series-2" value="320">SiCepat Express</kd-list-item>
      <kd-list-item badge="TOP" value="210">J&amp;T Express</kd-list-item>
    </div>
  `,
})
export class ListItemBasicScenarioComponent {}
export default ListItemBasicScenarioComponent;
