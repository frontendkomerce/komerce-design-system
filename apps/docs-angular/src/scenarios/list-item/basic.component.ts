import { Component } from '@angular/core';
import {
  ListModule,
  ListItemModule,
  ListItemTitleModule,
  ListItemTrailingModule,
} from '@km-design-system/angular';

@Component({
  selector: 'scenario-list-item-basic',
  standalone: true,
  imports: [ListModule, ListItemModule, ListItemTitleModule, ListItemTrailingModule],
  template: `
    <kd-list gap="sm" className="kd:max-w-sm">
      <kd-list-item dotTone="series-1">
        <kd-list-item-title>JNE Reguler</kd-list-item-title>
        <kd-list-item-trailing>540</kd-list-item-trailing>
      </kd-list-item>
      <kd-list-item dotTone="series-2">
        <kd-list-item-title>SiCepat Express</kd-list-item-title>
        <kd-list-item-trailing>320</kd-list-item-trailing>
      </kd-list-item>
      <kd-list-item marker="TOP">
        <kd-list-item-title>J&amp;T Express</kd-list-item-title>
        <kd-list-item-trailing>210</kd-list-item-trailing>
      </kd-list-item>
    </kd-list>
  `,
})
export class ListItemBasicScenarioComponent {}
export default ListItemBasicScenarioComponent;
