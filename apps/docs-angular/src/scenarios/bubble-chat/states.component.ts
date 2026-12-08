import { Component } from '@angular/core';
import { BubbleChatModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-bubble-chat-states',
  standalone: true,
  imports: [BubbleChatModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-3">
      <kd-bubble-chat direction="outgoing" state="default">
        Pesan terkirim normal ke pelanggan.
      </kd-bubble-chat>
      <kd-bubble-chat direction="outgoing" state="error">
        Gagal mengirim pesan. Ketuk untuk mencoba lagi.
      </kd-bubble-chat>
    </div>
  `,
})
export class BubbleChatStatesScenarioComponent {}
export default BubbleChatStatesScenarioComponent;
