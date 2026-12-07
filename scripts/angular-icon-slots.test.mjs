import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { runAngularConsumer } from './angular-browser-harness.mjs';

const PIXEL_GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const CONSUMER_SOURCE = `import { Component, NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ButtonModule } from "./Button";
import { InputTextModule } from "./InputText";

@Component({
  standalone: false,
  selector: "kd-prop-icon",
  template: \`<svg data-testid="prop-icon" width="16" height="16" viewBox="0 0 24 24"><rect width="16" height="16"></rect></svg>\`,
})
export class PropIconComp {}

@Component({
  standalone: false,
  preserveWhitespaces: true,
  selector: "kd-icon-slot-consumer",
  template: \`
    <div id="btn-projected"><kd-button [showLeftIcon]="true"><svg leftIcon data-projected="btn" width="16" height="16" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle></svg>Save</kd-button></div>
    <div id="input-projected"><kd-input-text [showLeftIcon]="true" placeholder="Search"><svg leftIcon data-projected="input" width="16" height="16" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle></svg></kd-input-text></div>
    <div id="btn-img"><kd-button [showLeftIcon]="true"><img leftIcon data-projected="btn-img" src="${PIXEL_GIF}" width="16" height="16" alt="" />Img</kd-button></div>
    <div id="input-img"><kd-input-text [showLeftIcon]="true"><img leftIcon data-projected="input-img" src="${PIXEL_GIF}" width="16" height="16" alt="" /></kd-input-text></div>
    <div id="btn-i"><kd-button [showLeftIcon]="true"><i leftIcon data-projected="btn-i" class="icon-x" style="display:inline-block;width:16px;height:16px"></i>FontIcon</kd-button></div>
    <div id="input-i"><kd-input-text [showLeftIcon]="true"><i leftIcon data-projected="input-i" class="icon-x" style="display:inline-block;width:16px;height:16px"></i></kd-input-text></div>
    <div id="btn-fallback"><kd-button [showLeftIcon]="true">Fallback</kd-button></div>
    <div id="input-fallback"><kd-input-text [showLeftIcon]="true"></kd-input-text></div>
    <div id="btn-whitespace"><kd-button [showLeftIcon]="true"><span slot="leftIcon">   </span>Whitespace</kd-button></div>
    <div id="input-whitespace"><kd-input-text [showLeftIcon]="true"><span slot="leftIcon">   </span></kd-input-text></div>
    <div id="btn-prop-wins"><kd-button [showLeftIcon]="true" [leftIcon]="propIcon"><svg leftIcon data-projected="overridden" width="16" height="16" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle></svg>PropWins</kd-button></div>
  \`,
})
export default class IconSlotConsumer {
  propIcon = PropIconComp;
}

@NgModule({
  declarations: [IconSlotConsumer, PropIconComp],
  imports: [CommonModule, ButtonModule, InputTextModule],
  exports: [IconSlotConsumer],
})
export class IconSlotConsumerModule {}
`;

describe('Angular named icon slots in headless Chrome (R55)', () => {
  it('R55: renders projected <svg leftIcon>, <img leftIcon>, and <i leftIcon> in Angular Button and InputText without duplicate fallback icons and preserves fallback on absent or whitespace-only projection', async () => {
    const check = await runAngularConsumer({
      components: ['Button', 'InputText'],
      consumerName: 'IconSlotConsumer',
      consumerSource: CONSUMER_SOURCE,
      tag: 'r55',
      expression: `(async () => {
        const inspect = (id, sel) => {
          const root = document.getElementById(id);
          const icons = [...root.querySelectorAll('svg, img, i')];
          const projected = sel ? root.querySelector(sel) : null;
          const rect = projected ? projected.getBoundingClientRect() : null;
          return {
            iconCount: icons.length,
            projectedPresent: Boolean(projected),
            projectedVisible: Boolean(rect && rect.width > 0 && rect.height > 0),
          };
        };
        return {
          btnProjected: inspect('btn-projected', '[data-projected="btn"]'),
          inputProjected: inspect('input-projected', '[data-projected="input"]'),
          btnImg: inspect('btn-img', '[data-projected="btn-img"]'),
          inputImg: inspect('input-img', '[data-projected="input-img"]'),
          btnI: inspect('btn-i', '[data-projected="btn-i"]'),
          inputI: inspect('input-i', '[data-projected="input-i"]'),
          btnFallback: inspect('btn-fallback', null),
          inputFallback: inspect('input-fallback', null),
          btnWhitespace: inspect('btn-whitespace', null),
          inputWhitespace: inspect('input-whitespace', null),
          btnPropWins: inspect('btn-prop-wins', '[data-testid="prop-icon"]'),
        };
      })()`,
    });

    assert.deepEqual(check.btnProjected, { iconCount: 1, projectedPresent: true, projectedVisible: true }, 'Button with projected <svg leftIcon> must render only the projected icon');
    assert.deepEqual(check.inputProjected, { iconCount: 1, projectedPresent: true, projectedVisible: true }, 'InputText with projected <svg leftIcon> must render only the projected icon');
    assert.deepEqual(check.btnImg, { iconCount: 1, projectedPresent: true, projectedVisible: true }, 'Button with projected <img leftIcon> must render only the projected icon');
    assert.deepEqual(check.inputImg, { iconCount: 1, projectedPresent: true, projectedVisible: true }, 'InputText with projected <img leftIcon> must render only the projected icon');
    assert.deepEqual(check.btnI, { iconCount: 1, projectedPresent: true, projectedVisible: true }, 'Button with projected <i leftIcon> must render only the projected icon');
    assert.deepEqual(check.inputI, { iconCount: 1, projectedPresent: true, projectedVisible: true }, 'InputText with projected <i leftIcon> must render only the projected icon');
    assert.equal(check.btnFallback.iconCount, 1, 'Button without projected icon must render fallback icon');
    assert.equal(check.inputFallback.iconCount, 1, 'InputText without projected icon must render fallback icon');
    assert.equal(check.btnWhitespace.iconCount, 1, 'Button with whitespace-only projection must keep fallback icon');
    assert.equal(check.inputWhitespace.iconCount, 1, 'InputText with whitespace-only projection must keep fallback icon');
    assert.deepEqual(check.btnPropWins, { iconCount: 1, projectedPresent: true, projectedVisible: true }, 'Button with leftIcon prop and projected icon must let prop win');
  });
});
