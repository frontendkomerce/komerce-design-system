<script lang="ts">
  import { onDestroy } from 'svelte';
  import { InputText, createFormController } from '@km-design-system/svelte';

  const controller = createFormController({ initialValues: { shopName: '', city: '' } });

  let shopBind = $state(controller.bindField('shopName'));
  let cityBind = $state(controller.bindField('city'));
  let shopUpdates = $state(0);
  let cityUpdates = $state(0);

  const unsubShop = controller.subscribeField('shopName', () => {
    shopUpdates += 1;
    shopBind = controller.bindField('shopName');
  });
  const unsubCity = controller.subscribeField('city', () => {
    cityUpdates += 1;
    cityBind = controller.bindField('city');
  });

  onDestroy(() => {
    unsubShop();
    unsubCity();
    controller.dispose();
  });
</script>

<div data-testid="scenario-form-isolation" class="kd:grid kd:max-w-lg kd:grid-cols-1 kd:gap-4 sm:kd:grid-cols-2">
  <div class="kd:flex kd:flex-col kd:gap-1">
    <div class="kd:flex kd:items-center kd:justify-between">
      <span class="kd:text-xs kd:font-medium kd:text-foreground-primary">Nama Toko</span>
      <span data-testid="isolation-shop-count" class="kd:text-xs kd:text-foreground-muted">updates: {shopUpdates}</span>
    </div>
    <InputText placeholder="Ketik nama toko..." showLabel={false} showHint={false} {...shopBind} />
  </div>
  <div class="kd:flex kd:flex-col kd:gap-1">
    <div class="kd:flex kd:items-center kd:justify-between">
      <span class="kd:text-xs kd:font-medium kd:text-foreground-primary">Kota Asal</span>
      <span data-testid="isolation-city-count" class="kd:text-xs kd:text-foreground-muted">updates: {cityUpdates}</span>
    </div>
    <InputText placeholder="Ketik kota..." showLabel={false} showHint={false} {...cityBind} />
  </div>
</div>
