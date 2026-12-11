import { chromium } from '@playwright/test';
import { resolve } from 'node:path';
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  const master = await context.newPage();
  await master.goto('http://localhost:4173/');
  await master.locator('#welcome [data-action=demo]').click();
  await master.locator('#save-status[data-status=local]').waitFor();
  await master.locator('[data-action=reveal-all]').click();
  await master.locator('[data-action=confirm-reveal]').click();
  await master.locator('[data-tool=select]').click();
  await master.mouse.move(5, 5);
  await master.screenshot({
    path: resolve(import.meta.dirname, '../public/assets/master-demo.jpg'),
    type: 'jpeg',
    quality: 85,
  });
  const player = await context.newPage();
  await player.goto('http://localhost:4173/?view=player');
  await player.locator('#curtain').waitFor({ state: 'hidden' });
  await player.screenshot({
    path: resolve(import.meta.dirname, '../public/assets/player-demo.jpg'),
    type: 'jpeg',
    quality: 85,
  });
} finally {
  await browser.close();
}
