import { Component } from '@angular/core';
import { ListModule, ListItemModule } from '@komerce-design/angular';

@Component({
  selector: 'scenario-list-item-basic',
  standalone: true,
  imports: [ListModule, ListItemModule],
  template: `
    <kd-list gap="sm" className="kd:max-w-sm">
      <kd-list-item dotTone="series-1">
        <div class="kd:flex kd:w-full kd:items-center kd:justify-between kd:gap-2">
          <span>JNE Reguler</span>
          <span class="kd:font-semibold">540</span>
        </div>
      </kd-list-item>
      <kd-list-item dotTone="series-2">
        <div class="kd:flex kd:w-full kd:items-center kd:justify-between kd:gap-2">
          <span>SiCepat Express</span>
          <span class="kd:font-semibold">320</span>
        </div>
      </kd-list-item>
      <kd-list-item marker="TOP">
        <div class="kd:flex kd:w-full kd:items-center kd:justify-between kd:gap-2">
          <span>J&amp;T Express</span>
          <span class="kd:font-semibold">210</span>
        </div>
      </kd-list-item>
    </kd-list>
  `,
})
export class ListItemBasicScenarioComponent {}
export default ListItemBasicScenarioComponent;
