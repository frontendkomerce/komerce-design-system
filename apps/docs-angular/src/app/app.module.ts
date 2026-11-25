import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import { ButtonBasicScenarioComponent } from '../scenarios/button/basic.component';
import { ToastBasicScenarioComponent } from '../scenarios/toast/basic.component';
import { AlertDialogBasicScenarioComponent } from '../scenarios/alert-dialog/basic.component';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    ButtonBasicScenarioComponent,
    ToastBasicScenarioComponent,
    AlertDialogBasicScenarioComponent,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
