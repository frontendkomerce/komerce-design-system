import { useStore, For, Show } from '@builder.io/mitosis';
import List from '../components/List.lite';
import ListItem from '../components/ListItem.lite';
import ListItemContent from '../components/ListItemContent.lite';
import ListItemTitle from '../components/ListItemTitle.lite';
import ListItemDescription from '../components/ListItemDescription.lite';
import ListItemTrailing from '../components/ListItemTrailing.lite';
import { cn, type ListMarkerType } from '../components/utils';

export default function ListItemExample() {
  const state = useStore({
    mode: 'decimal' as ListMarkerType,
    useEmoji: false,
    modes: [
      { id: 'decimal' as ListMarkerType, emoji: false, label: '1, 2, 3 (Decimal)' },
      { id: 'disc' as ListMarkerType, emoji: false, label: 'Disc (•)' },
      { id: 'lower-alpha' as ListMarkerType, emoji: false, label: 'a, b, c (Alpha)' },
      { id: 'upper-alpha' as ListMarkerType, emoji: false, label: 'A, B, C (Upper Alpha)' },
      { id: 'lower-roman' as ListMarkerType, emoji: false, label: 'i, ii, iii (Roman)' },
      { id: 'upper-roman' as ListMarkerType, emoji: false, label: 'I, II, III (Upper Roman)' },
      { id: 'circle' as ListMarkerType, emoji: false, label: 'Circle (◦)' },
      { id: 'square' as ListMarkerType, emoji: false, label: 'Square (▪)' },
      { id: 'dash' as ListMarkerType, emoji: false, label: 'Dash (–)' },
      { id: 'check' as ListMarkerType, emoji: false, label: 'Check (✓)' },
      { id: 'dot' as ListMarkerType, emoji: true, label: 'Custom Emoji / Node' },
      { id: 'dot' as ListMarkerType, emoji: false, label: 'Dot' },
      { id: 'none' as ListMarkerType, emoji: false, label: 'None' },
    ],
  });

  return (
    <div class="kd:flex kd:w-full kd:flex-col kd:gap-4">
      <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-1.5">
        <For each={state.modes}>
          {(item) => (
            <button key={item.label} type="button" class={cn('kd:cursor-pointer kd:rounded-kd-md kd:border kd:px-2.5 kd:py-1 kd:text-xs kd:font-medium kd:transition-colors', state.mode === item.id && state.useEmoji === item.emoji ? 'kd:border-primary-default kd:bg-primary-default kd:text-kd-primary-foreground' : 'kd:border-border-default kd:bg-background-default kd:text-foreground-muted kd:hover:text-foreground-default')} onClick={() => { state.mode = item.id; state.useEmoji = item.emoji; }}>
              {item.label}
            </button>
          )}
        </For>
      </div>
      <List ordered={state.mode === 'decimal' || state.mode === 'lower-alpha' || state.mode === 'upper-alpha' || state.mode === 'lower-roman' || state.mode === 'upper-roman'} gap="sm">
        <ListItem size="md" markerType={state.mode} marker={state.useEmoji ? '🚀' : ''} dotTone={state.mode === 'check' ? 'success' : 'series-1'}>
          <ListItemContent>
            <ListItemTitle>Instant &amp; Express Shipping</ListItemTitle>
            <ListItemDescription>Express same-day and next-day courier fulfilment</ListItemDescription>
          </ListItemContent>
          <ListItemTrailing>5,420</ListItemTrailing>
        </ListItem>
        <ListItem size="md" markerType={state.mode} marker={state.useEmoji ? '📦' : ''} dotTone={state.mode === 'check' ? 'success' : 'series-2'}>
          <ListItemContent>
            <ListItemTitle>Warehouse Fulfilment</ListItemTitle>
            <ListItemDescription>Multi-warehouse inventory sync and automated packing</ListItemDescription>
          </ListItemContent>
          <ListItemTrailing>4,110</ListItemTrailing>
        </ListItem>
        <ListItem size="md" markerType={state.mode} marker={state.useEmoji ? '🔥' : ''} dotTone={state.mode === 'check' ? 'success' : 'series-3'}>
          <ListItemContent>
            <ListItemTitle>COD Settlement</ListItemTitle>
            <ListItemDescription>Automated COD reconciliation and instant payout</ListItemDescription>
          </ListItemContent>
          <ListItemTrailing>2,950</ListItemTrailing>
        </ListItem>
      </List>
      <Show when={state.useEmoji}>
        <div class="kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-subtle kd:p-3">
          <List gap="sm">
            <ListItem size="sm" marker="⚡">
              <ListItemTitle>Webhook Dispatch Latency</ListItemTitle>
              <ListItemTrailing>120ms</ListItemTrailing>
            </ListItem>
            <ListItem size="sm" marker="✅">
              <ListItemTitle>Top SLA Performance</ListItemTitle>
              <ListItemTrailing>99.4%</ListItemTrailing>
            </ListItem>
          </List>
        </div>
      </Show>
    </div>
  );
}
