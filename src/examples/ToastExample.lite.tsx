import { For, Show, useStore } from '@builder.io/mitosis';
import Toast from '../components/Toast.lite';
import ToastViewport from '../components/ToastViewport.lite';
import Toaster from '../components/Toaster.lite';
import { toast } from '../components/utils';

interface ToastDemoItem {
  id: string;
  type: 'default' | 'success' | 'error' | 'warning' | 'info';
  title: string;
  description: string;
  duration: number;
  timestamp: string;
}

export default function ToastExample() {
  const state = useStore({
    seq: 4,
    items: [
      { id: 't-1', type: 'success', title: 'Manifest ORD-401 Tersinkronisasi', description: 'Geser kartu ke kiri atau kanan (drag/flick) untuk dismiss.', duration: 0, timestamp: 'Baru saja' },
      { id: 't-2', type: 'info', title: 'Kurir Menuju Gudang Sortir', description: 'Toast persistent tetap aktif hingga di-dismiss.', duration: 0, timestamp: '1m lalu' },
      { id: 't-3', type: 'warning', title: 'Kapasitas Rak Hampir Penuh', description: 'Klik "+ Stack Toast" untuk melihat tumpukan floating ala Sonner.', duration: 0, timestamp: '2m lalu' },
    ] as ToastDemoItem[],
    removeItem(id: string) { state.items = state.items.filter((item) => item.id !== id); },
    addTimed() {
      state.seq = state.seq + 1;
      state.items = [{ id: 't-' + String(state.seq), type: 'success', title: 'Auto-Dismiss ORD-' + String(state.seq) + ' (3.5s)', description: 'Akan tertutup sendiri dalam 3.5 detik (jeda saat hover/drag).', duration: 3500, timestamp: '3.5s' }, ...state.items];
    },
    triggerStack() {
      const types: Array<'info' | 'success' | 'warning' | 'error'> = ['success', 'info', 'warning', 'error'];
      state.seq = state.seq + 1;
      toast('Notifikasi #' + String(state.seq), { type: types[state.seq % types.length] || 'info', description: 'Hover atau tekan Alt+T / F8 untuk expand & navigasi seluruh daftar toast.', showClose: true, duration: 6000 });
    },
    burstScrollable() {
      const types: Array<'info' | 'success' | 'warning' | 'error'> = ['info', 'success', 'warning', 'error'];
      const batch: ToastDemoItem[] = [0, 1, 2, 3].map((idx) => {
        state.seq = state.seq + 1;
        return { id: 't-' + String(state.seq), type: types[idx] || 'info', title: 'Antrean Paket ORD-' + String(state.seq), description: 'Scroll daftar aktif atau drag mouse ke kiri/kanan untuk dismiss.', duration: idx % 2 === 0 ? 6000 : 0, timestamp: idx % 2 === 0 ? '6s' : 'Tetap' };
      });
      state.items = [...batch, ...state.items];
    },
  });

  return (
    <div class="kd:flex kd:w-full kd:flex-col kd:gap-3">
      <Toaster placement="top-right" closeButton={true} />
      <div class="kd:flex kd:flex-wrap kd:items-center kd:justify-between kd:gap-2">
        <span class="kd:text-xs kd:font-medium kd:text-foreground-muted">Aktif: {state.items.length} toast (drag kiri/kanan untuk dismiss)</span>
        <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-1.5">
          <button type="button" class="kd:cursor-pointer kd:rounded-kd-md kd:bg-primary-default kd:px-2.5 kd:py-1 kd:text-xs kd:font-medium kd:text-kd-primary-foreground kd:hover:bg-primary-hover" onClick={() => state.triggerStack()}>+ Stack Toast</button>
          <button type="button" class="kd:cursor-pointer kd:rounded-kd-md kd:border kd:border-border-default kd:bg-background-default kd:px-2.5 kd:py-1 kd:text-xs kd:font-medium kd:text-foreground-default kd:hover:bg-background-muted" onClick={() => state.addTimed()}>+ Timed (3.5s)</button>
          <button type="button" class="kd:cursor-pointer kd:rounded-kd-md kd:border kd:border-border-default kd:bg-background-default kd:px-2.5 kd:py-1 kd:text-xs kd:font-medium kd:text-foreground-default kd:hover:bg-background-muted" onClick={() => state.burstScrollable()}>+ Burst 4</button>
          <Show when={state.items.length > 0}>
            <button type="button" class="kd:cursor-pointer kd:rounded-kd-md kd:px-2 kd:py-1 kd:text-xs kd:font-medium kd:text-foreground-muted kd:hover:bg-background-muted kd:hover:text-foreground-default" onClick={() => { state.items = []; toast.dismissAll(); }}>Clear</button>
          </Show>
        </div>
      </div>
      <ToastViewport inline={true} expanded={true} scrollable={true} placement="top-right" className="kd:max-h-60 kd:max-w-none">
        <Show when={state.items.length === 0}>
          <div class="kd:flex kd:w-full kd:items-center kd:justify-center kd:py-8 kd:text-xs kd:text-foreground-muted">Tidak ada toast aktif. Klik tombol di atas untuk memicu notifikasi.</div>
        </Show>
        <For each={state.items}>
          {(item) => (
            <Toast
              key={item.id} id={item.id} open={true}
              type={item.type === 'success' ? 'success' : item.type === 'error' ? 'error' : item.type === 'warning' ? 'warning' : item.type === 'info' ? 'info' : 'default'}
              placement="inline"
              title={item.title} description={item.description} showDescription={true}
              showClose={true} timestamp={item.timestamp} showTimestamp={true}
              duration={item.duration} draggable={true} swipeThreshold={56}
              onClose={() => state.removeItem(item.id)}
            />
          )}
        </For>
      </ToastViewport>
    </div>
  );
}
