<script>
import { InputTextArea } from '@km-design-system/vue2';

export default {
  name: 'Vue2InputTextAreaBasicScenario',
  components: { InputTextArea },
  data() {
    return { note: '' };
  },
  methods: {
    onValueChange(v) {
      this.note = v;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
    <InputTextArea
      label="Catatan Pengiriman"
      placeholder="Contoh: Titipkan di pos satpam"
      :rows="3"
      :max-length="120"
      :show-character-count="true"
      :value="note"
      @value-change="onValueChange"
    />
    <span data-testid="input-textarea-value" class="kd:text-sm kd:text-foreground-muted">
      Panjang: {{ note.length }} karakter
    </span>
  </div>
</template>
