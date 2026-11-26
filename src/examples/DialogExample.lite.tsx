import { useStore, Show } from '@builder.io/mitosis';
import Dialog from '../components/Dialog.lite';
import DialogHeader from '../components/DialogHeader.lite';
import DialogTitle from '../components/DialogTitle.lite';
import DialogDescription from '../components/DialogDescription.lite';
import DialogFooter from '../components/DialogFooter.lite';
import DialogClose from '../components/DialogClose.lite';
import Button from '../components/Button.lite';
import InputText from '../components/InputText.lite';
import SwitchButton from '../components/SwitchButton.lite';
import Badge from '../components/Badge.lite';

export default function DialogExample() {
  const state = useStore({
    open: true, mode: 'composable', closeOnBackdropClick: true, closeOnEscape: true,
    preventClose: false, name: 'Pedro Duarte', username: '@peduarte', lastAction: 'Ready',
  });

  return (
    <div class="flex w-full flex-col gap-4">
      <div class="flex flex-wrap items-center justify-between gap-2 rounded-kd-xl border border-border-default bg-background-subtle p-3">
        <div class="flex flex-wrap items-center gap-2">
          <Button size="small" variant={state.mode === 'composable' ? 'primary' : 'outline'} onClick={() => { state.mode = 'composable'; state.open = true; }}>Composable (Custom)</Button>
          <Button size="small" variant={state.mode === 'default' ? 'primary' : 'outline'} onClick={() => { state.mode = 'default'; state.open = true; }}>Default (Confirm)</Button>
          <Show when={!state.open}>
            <Button size="small" variant="secondary" onClick={() => { state.open = true; }}>Reopen Dialog</Button>
          </Show>
        </div>
        <Badge variant="outline">{state.lastAction}</Badge>
      </div>
      <div class="flex flex-wrap items-center gap-4 px-1">
        <SwitchButton size="small" checked={state.closeOnBackdropClick} onCheckedChange={(v) => { state.closeOnBackdropClick = v; }}>Close on Backdrop</SwitchButton>
        <SwitchButton size="small" checked={state.closeOnEscape} onCheckedChange={(v) => { state.closeOnEscape = v; }}>Close on Escape</SwitchButton>
        <SwitchButton size="small" checked={state.preventClose} onCheckedChange={(v) => { state.preventClose = v; }}>Prevent Close</SwitchButton>
      </div>
      <Show when={state.mode === 'composable'}>
        <Dialog id="dialog-composable-demo" inline={true} open={state.open} closeOnBackdropClick={state.closeOnBackdropClick} closeOnEscape={state.closeOnEscape} preventClose={state.preventClose} onOpenChange={(next) => { state.open = next; state.lastAction = next ? state.lastAction : 'Closed'; }}>
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>Make changes to your profile here. Click save when you are done.</DialogDescription>
          </DialogHeader>
          <div class="flex flex-col gap-3 py-1">
            <InputText label="Name" showLabel={true} value={state.name} onValueChange={(v) => { state.name = v; }} />
            <InputText label="Username" showLabel={true} value={state.username} onValueChange={(v) => { state.username = v; }} />
          </div>
          <DialogFooter>
            <DialogClose disabled={state.preventClose}>Cancel</DialogClose>
            <Button variant="primary" onClick={() => { state.lastAction = 'Saved ' + state.name; state.open = false; }}>Save changes</Button>
          </DialogFooter>
        </Dialog>
      </Show>
      <Show when={state.mode === 'default'}>
        <Dialog id="dialog-default-demo" inline={true} open={state.open} role="alertdialog" heading="Are you absolutely sure?" description="This action cannot be undone. This will permanently delete your account and remove your data from our servers." showFooter={true} destructive={true} cancelLabel="Cancel" confirmLabel="Yes, delete account" closeOnBackdropClick={state.closeOnBackdropClick} closeOnEscape={state.closeOnEscape} preventClose={state.preventClose} onOpenChange={(next) => { state.open = next; }} onCancel={() => { state.lastAction = 'Cancelled'; }} onConfirm={() => { state.lastAction = 'Confirmed delete'; }} />
      </Show>
    </div>
  );
}
