import { test, expect } from '@playwright/test';
import { site, sourceZip, bestiaryDownload } from '../../src/config.ts';

test('static Italian and English pages, keyboard view tabs and FAQ work', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Il tuo mondo.');
  await expect(page.locator('.release-badge')).toContainText(site.appRelease);
  await expect(page.locator('.bestiary-download')).toHaveAttribute('href', bestiaryDownload);
  await expect(page.locator('#bestiary')).toContainText(
    'Incantesimi, trucchetti, oggetti e creature in un unico database da scaricare.',
  );
  await expect(page.locator('.purpose')).toContainText('Baldur’s Gate II');
  await page.locator('#navigation a[href="#installation"]').click();
  await expect(page.locator('#installation h2')).toContainText('Non serve essere programmatori.');
  await expect(page.locator('#installation .recommended')).toBeVisible();
  await expect(page.locator('.local-install pre')).toHaveText('npm install\nnpm run dev');
  await expect(
    page.getByRole('link', { name: `Scarica ZIP · ${site.appRelease}` }),
  ).toHaveAttribute('href', sourceZip);
  await expect(page.locator('.recommended a.button')).toHaveAttribute('href', '/app/');
  await expect(page.locator('#master-preview')).toBeVisible();
  await expect(page.locator('#master-preview img')).toHaveJSProperty('naturalHeight', 900);
  await expect(page.locator('#master-preview img')).toHaveAttribute(
    'src',
    '/assets/master-valdombra-it.jpg',
  );
  await expect(page.locator('#master-preview .preview-legend')).toContainText(
    'Rosa: passaggi segreti',
  );
  await page.locator('.product').screenshot({ path: 'test-results/home-master.png' });
  await page.locator('#master-tab').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#notebook-tab')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#notebook-preview')).toBeVisible();
  await expect(page.locator('#notebook-preview img')).toHaveAttribute(
    'src',
    '/assets/notebook-valdombra-it.jpg',
  );
  await expect(page.locator('#notebook-preview img')).toHaveJSProperty('naturalWidth', 1600);
  await expect(page.locator('#notebook-preview .preview-legend')).toContainText(
    'Azzurro: neutrale',
  );
  await page.locator('.product').screenshot({ path: 'test-results/home-notebook.png' });
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#bestiary-tab')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#bestiary-preview img')).toHaveJSProperty('naturalWidth', 1600);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#player-tab')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#player-preview')).toBeVisible();
  await expect(page.locator('.day-label')).toHaveText('Giorno');
  await expect(page.locator('.night-label')).toHaveText('Notte');
  const day = page.locator('#player-preview img').first();
  const night = page.locator('#player-preview .night-half');
  await expect(day).toHaveJSProperty('naturalWidth', 1600);
  await expect(night).toHaveJSProperty('naturalWidth', 1600);
  // Read both rectangles in the same frame: smooth anchor scrolling moves the viewport.
  const boxes = await page.locator('#player-preview').evaluate((panel) =>
    [...panel.querySelectorAll('img')].map((image) => {
      const { x, y, width, height } = image.getBoundingClientRect();
      return { x, y, width, height };
    }),
  );
  expect(boxes[0]).toEqual(boxes[1]);
  await expect(night).toHaveCSS('clip-path', 'inset(0px 0px 0px 50%)');
  await page.locator('.product').screenshot({ path: 'test-results/home-player.png' });
  await page.locator('.faq summary').first().click();
  await expect(page.locator('.faq details').first()).toHaveAttribute('open', '');
  await page.locator('.header-right [lang=en]').click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toContainText('Your world.');
  await expect(page.locator('#master-preview img')).toHaveAttribute(
    'src',
    '/assets/master-valdombra-en.jpg',
  );
  await expect(page.locator('.purpose')).toContainText('Baldur’s Gate II');
  await expect(page.locator('#installation h2')).toContainText('No programming skills needed.');
  await page.locator('#notebook-tab').click();
  await expect(page.locator('#notebook-preview img')).toHaveAttribute(
    'src',
    '/assets/notebook-valdombra-en.jpg',
  );
  await expect(page.locator('#notebook-preview img')).toHaveJSProperty('naturalWidth', 1600);
  await expect(page.locator('.journal-showcase')).toContainText('One person, one profile');
  await page.locator('#player-tab').click();
  await expect(page.locator('.day-label')).toHaveText('Day');
  await expect(page.locator('.night-label')).toHaveText('Night');
  await expect(page.locator('a.button.primary').first()).toHaveAttribute('href', '/app/');
  await expect(page.locator('.product-frame img').first()).toHaveJSProperty('naturalWidth', 1600);
  await page.screenshot({ path: 'test-results/site-desktop.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('mobile navigation and both languages fit without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.menu-toggle').click();
  await expect(page.locator('#navigation')).toBeVisible();
  await page.locator('#navigation a[href="#how"]').click();
  await expect(page.locator('.menu-toggle')).toHaveAttribute('aria-expanded', 'false');
  for (const path of ['/', '/en/']) {
    await page.goto(path);
    const layout = await page.evaluate(() => ({
      width: innerWidth,
      scroll: document.documentElement.scrollWidth,
      overflow: [...document.querySelectorAll('body *')]
        .map((e) => ({ tag: e.tagName, cls: e.className, right: e.getBoundingClientRect().right }))
        .filter((e) => e.right > innerWidth + 1)
        .slice(0, 8),
    }));
    await page.screenshot({
      path: `test-results/mobile-${path === '/' ? 'it' : 'en'}.png`,
      fullPage: true,
    });
    expect(layout.scroll <= layout.width, JSON.stringify(layout)).toBe(true);
  }
  for (const width of [800, 900, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/en/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  await page.screenshot({ path: 'test-results/site-mobile.png', fullPage: true });
});

test('the website remains readable with JavaScript disabled', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('http://localhost:4175/en/');
  await expect(page.locator('h1')).toContainText('Your world.');
  await expect(page.locator('#master-preview img')).toHaveAttribute(
    'src',
    '/assets/master-valdombra-en.jpg',
  );
  await expect(page.locator('.journal-showcase')).toContainText('One person, one profile');
  await expect(page.locator('#installation h2')).toContainText('No programming skills needed.');
  await expect(page.locator('#installation pre')).toHaveText('npm install\nnpm run dev');
  await expect(
    page.getByRole('link', { name: `Download ZIP · ${site.appRelease}` }),
  ).toHaveAttribute('href', sourceZip);
  await expect(page.locator('#bestiary')).toContainText(
    'Spells, cantrips, items, and creatures in one downloadable database.',
  );
  await expect(page.locator('.bestiary-download')).toHaveAttribute('href', bestiaryDownload);
  await expect(page.locator('.release-badge')).toContainText(site.appRelease);
  await expect(page.locator('.faq summary').first()).toBeVisible();
  await context.close();
});

test('embedded PWA loads its assets under /app and its offline cache leaves the website intact', async ({
  page,
  context,
}) => {
  await page.goto('/app/');
  await expect(page.locator('#app-version')).toHaveText(site.appRelease);
  await page.locator('#welcome [data-action=demo]').click();
  await expect(page.locator('#save-status')).toContainText('Salvato nel browser');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect(page.locator('#app-version')).toHaveText(site.appRelease);
  const scope = await page.evaluate(
    async () => (await navigator.serviceWorker.getRegistration())?.scope,
  );
  expect(scope).toBe('http://localhost:4175/app/');
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#app-version')).toHaveText(site.appRelease);
  await page.locator('.rail [data-action=journal]').click();
  await page.locator('[data-journal-row="demo-bram"]').click();
  await expect(page.locator('#journal-name')).toHaveText('Bram, l’oste');
  await page.locator('[data-journal-tab=situation]').click();
  await expect(page.locator('[data-journal-fact]').first()).toHaveValue(
    'Ha una chiave d’ottone nella tasca interna del gilet.',
  );
  await page.locator('[data-journal-tab=materials]').click();
  await expect(page.locator('.journal-material img')).toHaveJSProperty('naturalWidth', 600);
  await context.setOffline(false);
  await page.goto('/en/');
  await expect(page.locator('h1')).toContainText('Your world.');
  await expect(page.locator('#master-preview img')).toHaveAttribute(
    'src',
    '/assets/master-valdombra-en.jpg',
  );
  expect(await page.evaluate(() => navigator.serviceWorker.controller)).toBeNull();
});

test('bestiary downloads directly as a portable JSON without navigating away or requiring GitHub', async ({
  page,
}) => {
  await page.goto('/');
  const event = page.waitForEvent('download');
  await page.locator('.bestiary-download').click();
  const file = await event;
  expect(file.suggestedFilename()).toBe(site.databaseFile);
  const { readFile } = await import('node:fs/promises');
  const pack = JSON.parse(await readFile((await file.path())!, 'utf8'));
  expect(pack.format).toBe('gitrealms-database');
  expect(pack.bestiary.entries).toHaveLength(409);
  expect(pack.items.entries).toHaveLength(520);
  expect(
    pack.spells.entries.filter((entry: { language: string }) => entry.language === 'it'),
  ).toHaveLength(658);
  expect(new URL(page.url()).pathname).toBe('/');
});
