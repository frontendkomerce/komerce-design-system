import { Component } from '@angular/core';
import { AvatarModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-avatar-basic',
  standalone: true,
  imports: [AvatarModule],
  template: `
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
      <kd-avatar type="initials" initialsText="DW" size="regular" status="online" alt="Dwi Ilham"></kd-avatar>
      <kd-avatar type="initials" initialsText="KM" size="regular" status="away" alt="Komerce Ops"></kd-avatar>
      <kd-avatar type="initials" initialsText="CS" size="regular" status="busy" alt="Customer Care"></kd-avatar>
      <kd-avatar type="icon" size="regular" status="offline" alt="Pengguna"></kd-avatar>
    </div>
  `,
})
export class AvatarBasicScenarioComponent {}
export default AvatarBasicScenarioComponent;
