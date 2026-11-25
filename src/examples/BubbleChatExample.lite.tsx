import { useStore } from '@builder.io/mitosis';
import BubbleChat from '../components/BubbleChat.lite';
import BubbleChatFile from '../components/BubbleChatFile.lite';
import BubbleChatMedia from '../components/BubbleChatMedia.lite';
import BubbleChatFooter from '../components/BubbleChatFooter.lite';

export default function BubbleChatExample() {
  const state = useStore({
    resent: false,
  });

  return (
    <div class="kd:flex kd:w-full kd:flex-col kd:gap-3">
      <BubbleChat direction="incoming">
        <p class="kd:whitespace-pre-wrap kd:text-sm kd:font-normal">Hello, can you share the latest invoice?</p>
        <BubbleChatFooter>
          <span>10:24 AM</span>
        </BubbleChatFooter>
      </BubbleChat>
      <BubbleChat direction="outgoing">
        <BubbleChatFile>
          <span class="kd:truncate kd:text-sm kd:font-medium">invoice-q3.pdf</span>
          <span class="kd:text-xs kd:font-normal kd:text-foreground-muted">2.4 MB</span>
        </BubbleChatFile>
        <BubbleChatFooter align="between">
          <span>Delivered</span>
          <span>10:26 AM</span>
        </BubbleChatFooter>
      </BubbleChat>
      <BubbleChat direction="incoming">
        <BubbleChatMedia kind="video">
          <span class="kd:truncate kd:text-sm kd:font-medium">walkthrough.mp4</span>
          <span class="kd:text-xs kd:font-normal kd:text-foreground-muted">24.8 MB • 01:08</span>
        </BubbleChatMedia>
        <BubbleChatFooter>
          <span>10:27 AM</span>
        </BubbleChatFooter>
      </BubbleChat>
      <BubbleChat direction="outgoing" state={state.resent ? 'default' : 'error'}>
        <p class="kd:whitespace-pre-wrap kd:text-sm kd:font-normal">Let me know once you review it.</p>
        <BubbleChatFooter align="between" className={state.resent ? '' : 'kd:text-destructive-default'}>
          <button type="button" class="kd:cursor-pointer kd:text-xs kd:font-medium kd:underline" onClick={() => { state.resent = !state.resent; }}>
            {state.resent ? 'Delivered (Undo)' : 'Failed to send • Tap to retry'}
          </button>
          <span>10:28 AM</span>
        </BubbleChatFooter>
      </BubbleChat>
    </div>
  );
}
