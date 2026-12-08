import React from 'react';
import { BubbleChat } from '@km-design-system/react';

export default function ReactBubbleChatStatesScenario() {
  return (
    <div className="kd:flex kd:flex-col kd:gap-3">
      <BubbleChat direction="outgoing" state="default">
        Pesan terkirim normal ke pelanggan.
      </BubbleChat>
      <BubbleChat direction="outgoing" state="error">
        Gagal mengirim pesan. Ketuk untuk mencoba lagi.
      </BubbleChat>
    </div>
  );
}
