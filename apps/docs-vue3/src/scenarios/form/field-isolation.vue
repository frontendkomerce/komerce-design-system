<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { InputText, createFormController, useFormField } from '@km-design-system/vue3';

const controller = createFormController({ initialValues: { shopName: '', city: '' } });
onBeforeUnmount(() => controller.dispose());

const shopField = useFormField(controller, 'shopName');
const cityField = useFormField(controller, 'city');

const shopUpdates = ref(0);
const cityUpdates = ref(0);

watch(() => shopField.state.value.value, () => { shopUpdates.value += 1; });
watch(() => cityField.state.value.value, () => { cityUpdates.value += 1; });

const shopBind = computed(() => { void shopField.state.value; return shopField.bind(); });
const cityBind = computed(() => { void cityField.state.value; return cityField.bind(); });
</script>

<template>
  <div data-testid="scenario-form-isolation" class="kd:grid kd:max-w-lg kd:grid-cols-1 kd:gap-4 sm:kd:grid-cols-2">
    <div class="kd:flex kd:flex-col kd:gap-1">
      <div class="kd:flex kd:items-center kd:justify-between">
        <span class="kd:text-xs kd:font-medium kd:text-foreground-primary">Nama Toko</span>
        <span data-testid="isolation-shop-count" class="kd:text-xs kd:text-foreground-muted">updates: {{ shopUpdates }}</span>
      </div>
      <InputText placeholder="Ketik nama toko..." :show-label="false" :show-hint="false" v-bind="shopBind" />
    </div>
    <div class="kd:flex kd:flex-col kd:gap-1">
      <div class="kd:flex kd:items-center kd:justify-between">
        <span class="kd:text-xs kd:font-medium kd:text-foreground-primary">Kota Asal</span>
        <span data-testid="isolation-city-count" class="kd:text-xs kd:text-foreground-muted">updates: {{ cityUpdates }}</span>
      </div>
      <InputText placeholder="Ketik kota..." :show-label="false" :show-hint="false" v-bind="cityBind" />
    </div>
  </div>
</template>
