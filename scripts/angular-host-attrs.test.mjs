import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { runAngularConsumer } from './angular-browser-harness.mjs';

const CONSUMER_SOURCE = `import { Component, NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { InputTextModule } from "./InputText";
import { CheckboxModule } from "./Checkbox";
import { TabPanelModule } from "./TabPanel";
import { CardHeaderModule } from "./CardHeader";

@Component({
  standalone: false,
  selector: "kd-host-attr-consumer",
  template: \`
    <kd-input-text id="kd-attr-input" name="kd-attr-name" label="Email"></kd-input-text>
    <kd-card-header id="kd-attr-card" title="Judul kartu"></kd-card-header>
    <kd-input-text [id]="dynamicId" label="Dynamic"></kd-input-text>
    <kd-checkbox id="kd-attr-check" name="kd-attr-check-name">Setuju</kd-checkbox>
    <kd-tab-panel id="kd-attr-panel">Panel</kd-tab-panel>
  \`,
})
export default class HostAttrConsumer {
  dynamicId = "kd-attr-dynamic";
}

@NgModule({
  declarations: [HostAttrConsumer],
  imports: [CommonModule, InputTextModule, CheckboxModule, TabPanelModule, CardHeaderModule],
  exports: [HostAttrConsumer],
})
export class HostAttrConsumerModule {}
`;

const EXPRESSION = `(() => {
  const owners = (sel) => [...document.querySelectorAll(sel)].map((el) => el.tagName.toLowerCase());
  document.querySelector('label[for="kd-attr-input"]').click();
  return {
    input: owners('[id="kd-attr-input"]'),
    inputName: owners('[name="kd-attr-name"]'),
    cardTitle: owners('[title="Judul kartu"]'),
    labelFocus: document.activeElement && document.activeElement.id,
    dynamic: owners('[id="kd-attr-dynamic"]'),
    check: owners('[id="kd-attr-check"]').filter((t) => t.startsWith('kd-')),
    checkName: owners('[name="kd-attr-check-name"]').filter((t) => t.startsWith('kd-')),
    panel: owners('[id="kd-attr-panel"]'),
  };
})()`;

describe('Angular hosts do not duplicate forwarded attributes (S0d)', () => {
  it('static id/name/title given to a component element do not stay on the component element', async () => {
    const check = await runAngularConsumer({
      components: ['InputText', 'Checkbox', 'TabPanel', 'CardHeader'],
      consumerName: 'HostAttrConsumer',
      consumerSource: CONSUMER_SOURCE,
      tag: 's0d',
      expression: EXPRESSION,
    });

    assert.deepEqual(check.input, ['input'], 'static id on <kd-input-text> must exist once, on the <input>');
    assert.deepEqual(check.inputName, ['input'], 'static name on <kd-input-text> must exist once, on the <input>');
    assert.deepEqual(check.cardTitle, [], 'a title prop rendered as heading text must not stay on the <kd-card-header> host as a native tooltip');
    assert.equal(check.labelFocus, 'kd-attr-input', 'label[for] must focus the inner <input>');
    assert.deepEqual(check.dynamic, ['input'], '[id] binding must still reach the inner <input>');
    assert.deepEqual(check.check, [], 'static id must not stay on the <kd-checkbox> host');
    assert.deepEqual(check.checkName, [], 'static name must not stay on the <kd-checkbox> host');
    assert.deepEqual(check.panel, ['div'], 'static id on <kd-tab-panel> must exist once, on the panel element');
  });
});
