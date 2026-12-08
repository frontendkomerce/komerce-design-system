import { Component } from '@angular/core';
import { AvatarModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-avatar-sizes',
  standalone: true,
  imports: [AvatarModule],
  template: `
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
      <kd-avatar type="initials" initialsText="MN" size="mini" [showStatus]="false" alt="Mini"></kd-avatar>
      <kd-avatar type="initials" initialsText="SM" size="small" [showStatus]="false" alt="Small"></kd-avatar>
      <kd-avatar type="initials" initialsText="RG" size="regular" [showStatus]="false" alt="Regular"></kd-avatar>
      <kd-avatar type="initials" initialsText="LG" size="large" [showStatus]="false" alt="Large"></kd-avatar>
      <kd-avatar type="initials" initialsText="XL" size="x-large" [showStatus]="false" alt="Extra Large"></kd-avatar>
    </div>
  `,
})
export class AvatarSizesScenarioComponent {}
export default AvatarSizesScenarioComponent;
