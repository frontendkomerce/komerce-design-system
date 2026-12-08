import { Component } from '@angular/core';
import { BubbleChatModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-bubble-chat-basic',
  standalone: true,
  imports: [BubbleChatModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-3">
      <kd-bubble-chat direction="incoming">
        Halo kak, apakah paket dengan resi JNE12345 sudah dikirim?
      </kd-bubble-chat>
      <kd-bubble-chat direction="outgoing">
        Halo! Paket sudah dijemput kurir pukul 14.00 WIB hari ini.
      </kd-bubble-chat>
    </div>
  `,
})
export class BubbleChatBasicScenarioComponent {}
export default BubbleChatBasicScenarioComponent;
