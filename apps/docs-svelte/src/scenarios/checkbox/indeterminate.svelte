<script lang="ts">
  import { Checkbox } from '@km-design-system/svelte';

  let itemA = $state(true);
  let itemB = $state(false);
  let allChecked = $derived(itemA && itemB);
  let someChecked = $derived((itemA || itemB) && !allChecked);

  function toggleAll(next: boolean) {
    itemA = next;
    itemB = next;
  }
</script>

<div class="kd:flex kd:flex-col kd:gap-3">
  <Checkbox checked={allChecked} indeterminate={someChecked} onCheckedChange={toggleAll}>
    Pilih semua kurir
  </Checkbox>
  <div class="kd:flex kd:flex-col kd:gap-2 kd:pl-6">
    <Checkbox checked={itemA} onCheckedChange={(v) => (itemA = v)}>
      JNE Reguler
    </Checkbox>
    <Checkbox checked={itemB} onCheckedChange={(v) => (itemB = v)}>
      SiCepat Reguler
    </Checkbox>
  </div>
</div>
