<script setup>
import { ref } from 'vue';
import { InputTextArea } from '@km-design-system/vue3';

const note = ref('');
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
      @value-change="(v) => (note = v)"
    />
    <span data-testid="input-textarea-value" class="kd:text-sm kd:text-foreground-muted">
      Panjang: {{ note.length }} karakter
    </span>
  </div>
</template>
