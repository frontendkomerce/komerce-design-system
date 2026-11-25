import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import {
  BadgeModule,
  CardHeaderModule,
  CardModule,
  DividerModule,
  InputDropdownItemModule,
  InputDropdownModule,
} from '@komerce-design/angular';
import { AppComponent } from './app.component';
import { ComponentPageComponent } from './component-page.component';
import { ButtonBasicScenarioComponent } from '../scenarios/button/basic.component';
import { ButtonVariantsScenarioComponent } from '../scenarios/button/variants.component';
import { ButtonDisabledScenarioComponent } from '../scenarios/button/disabled.component';
import { ToastBasicScenarioComponent } from '../scenarios/toast/basic.component';
import { AlertDialogBasicScenarioComponent } from '../scenarios/alert-dialog/basic.component';

@NgModule({
  declarations: [AppComponent, ComponentPageComponent],
  imports: [
    BrowserModule,
    BadgeModule,
    CardModule,
    CardHeaderModule,
    DividerModule,
    InputDropdownModule,
    InputDropdownItemModule,
    ButtonBasicScenarioComponent,
    ButtonVariantsScenarioComponent,
    ButtonDisabledScenarioComponent,
    ToastBasicScenarioComponent,
    AlertDialogBasicScenarioComponent,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
