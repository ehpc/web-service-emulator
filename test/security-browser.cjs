'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-background-networking'] });
  try {
    const page = await browser.newPage();
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      return url.hostname === '127.0.0.1' && url.port === '8081' ? route.continue() : route.abort();
    });
    const settings = page.waitForResponse(response => new URL(response.url()).pathname === '/settings' && response.ok());
    await page.goto('http://127.0.0.1:8081/');
    await (await settings).finished();
    assert.match(await page.title(), /Эмулятор веб-сервисов/);
    for (const name of ['Hello, world!', 'Ping, pong', 'Multiple endpoints', 'Cycled steps', 'Session test']) {
      assert.ok(await page.getByText(name, { exact: true }).count(), `missing service ${name}`);
    }
    assert.equal(await page.locator('.service[data-id="1003"]').count(), 1);
    const editable = page.locator('.service').filter({ has: page.locator('.panel-heading .edit') }).first();
    const name = await editable.locator('.service-name').textContent();
    await editable.locator('.panel-heading .edit').click();
    const editor = page.locator('#serviceEditor');
    await editor.waitFor({ state: 'visible' });
    assert.equal(await editor.locator('input[name="name"]').inputValue(), name);
    assert.ok((await editor.locator('.header-text').textContent()).includes(name));
    console.log('Rendered actual admin layout, service partials and editor behavior in Chromium.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
