import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { InputTextModule, createFormController } from '@km-design-system/angular';

@Component({
  selector: 'scenario-form-field-isolation',
  standalone: true,
  imports: [CommonModule, InputTextModule],
  template: `
    <div data-testid="scenario-form-isolation" class="kd:grid kd:max-w-lg kd:grid-cols-1 kd:gap-4 sm:kd:grid-cols-2">
      <div class="kd:flex kd:flex-col kd:gap-1">
        <div class="kd:flex kd:items-center kd:justify-between">
          <span class="kd:text-xs kd:font-medium kd:text-foreground-primary">Nama Toko</span>
          <span data-testid="isolation-shop-count" class="kd:text-xs kd:text-foreground-muted">updates: {{ shopUpdates }}</span>
        </div>
        <kd-input-text
          placeholder="Ketik nama toko..."
          [showLabel]="false"
          [showHint]="false"
          [value]="shopBind.value"
          (onValueChange)="shopBind.onValueChange($event)"
          (onBlur)="shopBind.onBlur()"
        ></kd-input-text>
      </div>
      <div class="kd:flex kd:flex-col kd:gap-1">
        <div class="kd:flex kd:items-center kd:justify-between">
          <span class="kd:text-xs kd:font-medium kd:text-foreground-primary">Kota Asal</span>
          <span data-testid="isolation-city-count" class="kd:text-xs kd:text-foreground-muted">updates: {{ cityUpdates }}</span>
        </div>
        <kd-input-text
          placeholder="Ketik kota..."
          [showLabel]="false"
          [showHint]="false"
          [value]="cityBind.value"
          (onValueChange)="cityBind.onValueChange($event)"
          (onBlur)="cityBind.onBlur()"
        ></kd-input-text>
      </div>
    </div>
  `,
})
export class AngularFormFieldIsolationScenarioComponent implements OnDestroy {
  controller = createFormController({ initialValues: { shopName: '', city: '' } });
  shopBind = this.controller.bindField('shopName');
  cityBind = this.controller.bindField('city');
  shopUpdates = 0;
  cityUpdates = 0;

  private unsubShop = this.controller.subscribeField('shopName', () => {
    this.shopUpdates += 1;
    this.shopBind = this.controller.bindField('shopName');
  });
  private unsubCity = this.controller.subscribeField('city', () => {
    this.cityUpdates += 1;
    this.cityBind = this.controller.bindField('city');
  });

  ngOnDestroy() {
    this.unsubShop();
    this.unsubCity();
    this.controller.dispose();
  }
}

export default AngularFormFieldIsolationScenarioComponent;
