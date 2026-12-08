<script lang="ts">
  import { InputTextArea } from '@km-design-system/svelte';

  let note = $state('');
</script>

<div class="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
  <InputTextArea
    label="Catatan Pengiriman"
    placeholder="Contoh: Titipkan di pos satpam"
    rows={3}
    maxLength={120}
    showCharacterCount
    value={note}
    onValueChange={(v) => (note = v)}
  />
  <span data-testid="input-textarea-value" class="kd:text-sm kd:text-foreground-muted">
    Panjang: {note.length} karakter
  </span>
</div>
