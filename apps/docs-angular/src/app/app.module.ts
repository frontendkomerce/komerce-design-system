import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import {
  BadgeModule,
  CardHeaderModule,
  CardModule,
  DividerModule,
  InputDropdownItemModule,
  InputDropdownModule,
} from '@km-design-system/angular';
import { AppComponent } from './app.component';
import { ComponentPageComponent } from './component-page.component';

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
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
