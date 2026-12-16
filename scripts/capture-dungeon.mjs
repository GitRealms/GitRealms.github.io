import { site } from '../src/config.ts';
import { chromium, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

// Capture the app's bundled demo in an isolated context, never a personal campaign.
const root = resolve(import.meta.dirname, '..');
const output = resolve(process.argv[2] || `${root}/output/previews`);
const app = process.env.GITREALMS_CAPTURE_URL || 'http://127.0.0.1:4175/app/';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
try {
  const context = await browser.newContext({
    viewport: { width: 1600, height: 900 },
    deviceScaleFactor: 1,
    serviceWorkers: 'block',
  });
  const errors = [];
  const master = await context.newPage();
  master.on('pageerror', (error) => errors.push(error.message));
  await master.goto(app);
  await expect(master.locator('#app-version')).toHaveText(site.appRelease);
  await master.locator('#welcome [data-action=demo]').click();
  await expect(master.locator('#save-status')).toContainText('Salvato nel browser');
  await expect(master.locator('.map-base-image')).toHaveJSProperty('naturalWidth', 1536);
  await expect(master.locator('#map-select option:checked')).toHaveText(
    'Il santuario sotto le rovine',
  );
  const player = await context.newPage();
  player.on('pageerror', (error) => errors.push(error.message));
  await player.addInitScript(() => {
    const channel = new BroadcastChannel('gitrealms-table-v1');
    channel.onmessage = ({ data }) => {
      if (data.state) window.publicState = data.state;
    };
    window.captureChannel = channel;
  });
  await player.goto(`${app}?view=player`);
  await expect(player.locator('#curtain')).toBeHidden();
  await expect.poll(() => player.evaluate(() => window.publicState?.doors.length)).toBe(4);
  const state = await player.evaluate(() => window.publicState);
  expect(state.doors.filter((door) => door.type === 'secret')).toHaveLength(1);
  expect(state.doors.some((door) => door.trap)).toBe(false);
  expect(state.markers).toHaveLength(1);
  expect(JSON.stringify(state)).not.toMatch(/Bram|journalId|demo-bram|tasca interna/);
  await expect(master.locator('#player-status')).toContainText('Player collegato');

  const capture = async (name, surface = master) => {
    await expect(surface.locator('#toast')).not.toHaveClass(/show/, { timeout: 8000 });
    await surface.mouse.move(2, 2);
    await surface.screenshot({
      path: `${root}/public/assets/${name}.jpg`,
      type: 'jpeg',
      quality: 90,
    });
  };
  const notebook = async (language) => {
    await master.locator('.rail [data-action=journal]').click();
    await master.locator('[data-journal-row="demo-bram"]').click();
    await master.locator('[data-journal-tab=situation]').click();
    await expect(master.locator('[data-journal-fact]')).toHaveCount(2);
    await expect(master.locator('#journal-status')).toContainText(
      language === 'it' ? 'Solo Master' : 'GM only',
    );
    await capture(`notebook-valdombra-${language}`);
    await master.locator('[data-journal-tab=materials]').click();
    await expect(master.locator('.journal-material')).toHaveCount(1);
    await master.screenshot({ path: `${output}/notebook-materials-${language}.png` });
    await master.locator('[data-journal-action=close]').click();
  };
  const bestiary = async (language) => {
    await master.locator('#bestiary-actions-trigger').click();
    await master.locator('#bestiary-actions [data-action=load-bestiary]').click();
    await master.locator('[data-beast-action=starter]').click();
    await expect(master.locator('#bestiary-dialog strong')).toHaveText('32');
    await master.locator('[data-beast-action=close]').first().click();
    await master.locator('#create-element').click();
    await master.locator('#create-menu [data-tool=monster]').click();
    await master.locator('#beast-collection').selectOption('DND-2014-Starter');
    await master.locator('#beast-select').selectOption('srd51-goblin');
    await expect(master.locator('#beast-preview img')).toHaveJSProperty('naturalWidth', 512);
    await capture(`bestiary-valdombra-${language}`);
    await master.locator('[data-beast-action=close]').first().click();
  };
  await master.locator('[data-tab=entities]').click();
  await master.locator('[data-tool=reveal]').click();
  await master.locator('[data-fog-mode=polygon]').click();
  await capture('master-valdombra-it');
  await notebook('it');
  await bestiary('it');

  for (const phase of ['day', 'night']) {
    const toggle = master.locator('[data-action=phase-toggle]');
    if ((await toggle.getAttribute('data-phase')) !== phase) await toggle.click();
    await expect.poll(() => player.evaluate(() => window.publicState?.phase)).toBe(phase);
    // Check decoded pixels against the bundled PNG, not merely the state message.
    const expectedPixel = await player.evaluate(async (source) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1;
      canvas.getContext('2d').drawImage(image, 0, 0, 1, 1);
      return canvas.toDataURL();
    }, `${app}assets/demo/maps/01_santuario_${phase}.png`);
    for (const surface of [master, player]) {
      await expect
        .poll(() =>
          surface.locator('.map-base-image').evaluate(async (image) => {
            await image.decode();
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = 1;
            canvas.getContext('2d').drawImage(image, 0, 0, 1, 1);
            return canvas.toDataURL();
          }),
        )
        .toBe(expectedPixel);
    }
    await player.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );
    await capture(`player-valdombra-${phase}`, player);
  }
  await master.locator('[data-action=phase-toggle]').click();
  await master.locator('#campaign-actions-trigger').click();
  await master.locator('#campaign-actions [data-action=save]').click();
  await expect(master.locator('#save-status')).toContainText('Salvato nel browser');
  await master.locator('[data-action=campaign-menu]').click();
  const download = master.waitForEvent('download');
  await master.locator('[data-action=export]').click();
  await (await download).saveAs(`${output}/valdombra-demo.zip`);
  if (await master.locator('#modal').isVisible())
    await master.locator('#modal [data-action=close-modal]').first().click();
  await master.locator('#language-select').selectOption('en');
  // Translate only the public, fictional demo used for these English screenshots.
  // Authored campaign content is never translated by the app itself.
  await master.evaluate(async () => {
    const translations = {
      'Le rovine di Valdombra': 'The Ruins of Valdombra',
      'Il santuario sotto le rovine': 'The sanctuary beneath the ruins',
      'Il cortile delle voci': 'The courtyard of whispers',
      'La biblioteca dimenticata': 'The forgotten library',
      'Bram, l’oste': 'Bram, the innkeeper',
      'Mira, la guardia': 'Mira, the guard',
      'Lo sconosciuto velato': 'The veiled stranger',
      'Biblioteca · porta con trappola': 'Library · trapped door',
      'Cripta · doppia anta': 'Crypt · double door',
      'Grotte · porta aperta': 'Caves · open door',
      'Parete ovest · segreto scoperto': 'West wall · revealed secret',
      'Santuario · segreto nascosto': 'Sanctuary · hidden secret',
      'Lastre a pressione': 'Pressure plates',
      'Sigillo disinnescato': 'Disarmed seal',
      'Oste della Locanda del Guado': 'Innkeeper at the Ford Inn',
      'Ha una chiave d’ottone nella tasca interna del gilet.':
        'He has a brass key in the inside pocket of his waistcoat.',
      'Il gruppo ha pagato due notti alla locanda.':
        'The party has paid for two nights at the inn.',
      'Un uomo robusto sulla cinquantina, capelli brizzolati e una cicatrice sul sopracciglio.':
        'A sturdy man in his fifties, with greying hair and a scar across his eyebrow.',
      'Parla piano e ascolta molto. Si tocca il sopracciglio quando è nervoso.':
        'He speaks softly and listens carefully. He touches his eyebrow when nervous.',
      'Si trova qui': 'Currently here',
      'Amica di vecchia data': 'An old friend',
      'Chiave d’ottone': 'Brass key',
    };
    const translate = (value) => {
      if (typeof value === 'string') return translations[value] || value;
      if (Array.isArray(value)) return value.map(translate);
      if (value && typeof value === 'object')
        return Object.fromEntries(
          Object.entries(value).map(([key, item]) => [key, translate(item)]),
        );
      return value;
    };
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('gitrealms-local');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const tx = db.transaction('session', 'readwrite');
    const request = tx.objectStore('session').get('current');
    request.onsuccess = () => {
      const session = request.result;
      session.campaign = translate(session.campaign);
      session.infos = translate(session.infos);
      tx.objectStore('session').put(session, 'current');
    };
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  });
  await master.reload();
  await expect(master.locator('#map-select option:checked')).toHaveText(
    'The sanctuary beneath the ruins',
  );
  await expect(master.locator('#player-status')).toContainText('Player connected');
  await master.locator('[data-tab=entities]').click();
  await master.locator('[data-tool=reveal]').click();
  await master.locator('[data-fog-mode=polygon]').click();
  await capture('master-valdombra-en');
  await notebook('en');
  await bestiary('en');
  expect(errors).toEqual([]);
  console.log(`Captured GitRealms ${site.appRelease} and exported the bundled demo in ${output}`);
} finally {
  await browser.close();
}
