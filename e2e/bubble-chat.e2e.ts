import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;
const SCENARIOS = ['bubble-chat/basic', 'bubble-chat/states'] as const;

test.describe(`BubbleChat docs (${FRAMEWORK})`, () => {
  test('BubbleChat: merender pesan masuk, keluar, dan status error', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'bubble-chat');
    await docs.goto();
    await docs.assertScenariosAndMeta(SCENARIOS);

    await expect(docs.demoBox('bubble-chat/basic')).toContainText('JNE12345');
    await expect(docs.demoBox('bubble-chat/states')).toContainText('Gagal mengirim pesan');
    expect(errors).toEqual([]);
  });
});
