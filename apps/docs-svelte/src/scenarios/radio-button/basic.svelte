<script lang="ts">
  import { RadioButton } from '@km-design-system/svelte';

  let courier = $state('jne');
</script>

<div class="kd:flex kd:flex-col kd:gap-3">
  <div class="kd:flex kd:flex-col kd:gap-2">
    <RadioButton name="courier-svelte" value="jne" checked={courier === 'jne'} onChange={(v) => (courier = v)}>
      JNE Reguler
    </RadioButton>
    <RadioButton name="courier-svelte" value="sicepat" checked={courier === 'sicepat'} onChange={(v) => (courier = v)}>
      SiCepat Express
    </RadioButton>
    <RadioButton name="courier-svelte" value="jnt" checked={courier === 'jnt'} onChange={(v) => (courier = v)}>
      J&amp;T Express
    </RadioButton>
  </div>
  <span data-testid="radio-selected" class="kd:text-sm kd:text-foreground-muted">
    Terpilih: {courier}
  </span>
</div>
