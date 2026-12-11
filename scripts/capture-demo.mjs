import { chromium, expect } from '@playwright/test';
import { resolve } from 'node:path';

// Read only the two approved map images, never campaign metadata or private notes.
const maps = process.argv[2];
if (!maps) throw new Error('Usage: node scripts/capture-demo.mjs /path/to/daggerford/maps');
const files = ['giorno', 'notte'].map((suffix) => resolve(maps, `01_daggerford_${suffix}.png`));
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
    serviceWorkers: 'block',
  });
  const master = await context.newPage();
  master.on('console', (msg) => {
    if (msg.type() === 'error') console.error(msg.text());
  });
  master.on('pageerror', (error) => console.error(error));
  await master.goto('http://localhost:4173/');
  await master.locator('.header-actions [data-action=new-campaign]').click();
  await master.locator('[name=campaignName]').fill('Daggerford · La città sul fiume');
  await master.locator('[name=mapMode][value=images]').check();
  await master.locator('#campaign-map-files').setInputFiles(files);
  await master.locator('[name=storageMode][value=browser]').check();
  await master.locator('[name=curtain]').uncheck();
  await master.locator('#create-campaign-submit').click();
  await expect(master.locator('#save-status')).toContainText('Salvato nel browser', {
    timeout: 30000,
  });
  await master.locator('[data-action=save]').click();
  await expect(master.locator('#save-status')).toContainText('Salvato nel browser', {
    timeout: 30000,
  });
  await master.evaluate(async () => {
    const db = await new Promise((resolve) => {
      const r = indexedDB.open('gitrealms-local');
      r.onsuccess = () => resolve(r.result);
    });
    const tx = db.transaction('session', 'readwrite');
    const store = tx.objectStore('session');
    const request = store.get('current');
    request.onsuccess = () => {
      const session = request.result;
      session.campaign.name = 'Daggerford · La città sul fiume';
      const map = session.campaign.maps[session.campaign.activeMap];
      map.title = 'Daggerford';
      map.notes =
        '## Una città da esplorare\nLe mura proteggono un intreccio di vicoli, botteghe e piazze. Sul fiume arrivano le prime barche.\n\n**Atmosfera:** voci al mercato, campane e acqua corrente.\n\n**Spunti dimostrativi**\n- Incontra una guida alla porta della città.\n- Cerca informazioni al mercato.\n- Scegli quale strada seguire prima del tramonto.';
      map.grid.visible = false;
      map.creatures = [];
      map.markers = [];
      map.doors = [
        {
          id: 'public-gate',
          x: 0.56,
          y: 0.1,
          name: 'Porta della città',
          type: 'normal',
          open: true,
          requirement: '',
        },
      ];
      map.pins = [
        {
          id: 'public-1',
          x: 0.56,
          y: 0.3,
          number: 1,
          title: 'Il mercato',
          notes: 'Un incontro per iniziare la prossima avventura.',
        },
        {
          id: 'public-2',
          x: 0.74,
          y: 0.25,
          number: 2,
          title: 'La fortezza',
          notes: 'Una strada, una voce, una nuova storia.',
        },
      ];
      store.put(session, 'current');
    };
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  });
  await master.reload();
  await expect(master.locator('#campaign-name')).toContainText('Daggerford');
  await master.locator('[data-action=reveal-all]').click();
  await master.locator('[data-action=confirm-reveal]').click();
  await master.locator('[data-tool=select]').click();
  await master.locator('[data-action=save]').click();
  await expect(master.locator('#save-status')).toContainText('Salvato nel browser');
  await master.mouse.move(5, 5);
  await master.screenshot({
    path: resolve(import.meta.dirname, '../public/assets/master-daggerford.jpg'),
    type: 'jpeg',
    quality: 90,
  });
  const player = await context.newPage();
  await player.goto('http://localhost:4173/?view=player');
  await expect(player.locator('#curtain')).toBeHidden();
  await expect(player.locator('.map-base-image')).toHaveJSProperty('complete', true);
  for (const phase of ['day', 'night']) {
    const previous = await master.locator('.map-base-image').getAttribute('src');
    await master.locator(`[data-phase=${phase}]`).click();
    if (phase === 'night')
      await expect(master.locator('.map-base-image')).not.toHaveAttribute('src', previous);
    await expect(player.locator('.map-base-image')).toHaveAttribute('src', /blob:/);
    // Observe the rendered source after the Player has received the new phase.
    await expect(master.locator(`[data-phase=${phase}]`)).toHaveClass(/active/);
    const expected = await master.locator('.map-base-image').getAttribute('src');
    // Master and Player have separate blob URLs; compare actual decoded pixels instead.
    await expect
      .poll(async () =>
        player.locator('.map-base-image').evaluate(async (img) => {
          await img.decode();
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 1;
          canvas.getContext('2d').drawImage(img, 0, 0, 1, 1);
          return canvas.toDataURL();
        }),
      )
      .toBe(
        await master.locator('.map-base-image').evaluate(async (img) => {
          await img.decode();
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 1;
          canvas.getContext('2d').drawImage(img, 0, 0, 1, 1);
          return canvas.toDataURL();
        }),
      );
    if (!expected) throw new Error('Missing map source');
    await player.screenshot({
      path: resolve(import.meta.dirname, `../public/assets/player-daggerford-${phase}.jpg`),
      type: 'jpeg',
      quality: 90,
    });
  }
} finally {
  await browser.close();
}
