<script>
import { InputText, createFormController } from '@km-design-system/vue2';

export default {
  name: 'Vue2FormFieldIsolationScenario',
  components: { InputText },
  data() {
    const controller = createFormController({ initialValues: { shopName: '', city: '' } });
    return {
      controller,
      shopBind: controller.bindField('shopName'),
      cityBind: controller.bindField('city'),
      shopUpdates: 0,
      cityUpdates: 0,
    };
  },
  mounted() {
    this.unsubShop = this.controller.subscribeField('shopName', () => {
      this.shopUpdates += 1;
      this.shopBind = this.controller.bindField('shopName');
    });
    this.unsubCity = this.controller.subscribeField('city', () => {
      this.cityUpdates += 1;
      this.cityBind = this.controller.bindField('city');
    });
  },
  beforeDestroy() {
    if (this.unsubShop) this.unsubShop();
    if (this.unsubCity) this.unsubCity();
    this.controller.dispose();
  },
};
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
