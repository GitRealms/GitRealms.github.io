import { chromium, expect } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

// A fresh browser context with public demo data only; never reads an existing campaign.
const root = resolve(import.meta.dirname, '..');
const images = resolve(process.argv[2] || `${root}/demo/maps`);
const output = resolve(process.argv[3] || `${root}/output/previews`);
const app = process.env.GITREALMS_CAPTURE_URL || 'http://127.0.0.1:4175/app/';
await mkdir(output, { recursive: true });
const maps = await Promise.all(
  ['day', 'night'].map(async (phase) => ({
    name: `01_santuario_${phase}.png`,
    mimeType: 'image/png',
    buffer: await readFile(resolve(images, `01_santuario_${phase}.png`)),
  })),
);
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({
    viewport: { width: 1600, height: 1100 },
    deviceScaleFactor: 1,
    serviceWorkers: 'block',
  });
  const errors = [];
  const master = await context.newPage();
  master.on('pageerror', (error) => errors.push(error.message));
  await master.goto(app);
  await master.locator('.header-actions [data-action=new-campaign]').click();
  await master.locator('[name=campaignName]').fill('Le rovine di Valdombra');
  await master.locator('[name=mapMode][value=images]').check();
  await master.locator('#campaign-map-files').setInputFiles(maps);
  await master.locator('[name=storageMode][value=browser]').check();
  await master.locator('[name=curtain]').uncheck();
  await master.locator('#create-campaign-submit').click();
  await expect(master.locator('#save-status')).toContainText('Salvato nel browser');
  await master.locator('[data-action=save]').click();
  await expect(master.locator('#save-status')).toContainText('Salvato nel browser');

  await master.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('gitrealms-local');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const session = await new Promise((resolve, reject) => {
      const request = db.transaction('session').objectStore('session').get('current');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const map = session.campaign.maps[session.campaign.activeMap];
    const point = (x, y) => ({ x: x / 1536, y: y / 1024 });
    const trap = (values = {}) => ({
      status: 'armed',
      trigger: 'Una lastra cede sotto il peso.',
      detection: 'Percezione CD 14',
      disarm: 'Arnesi da scasso CD 13',
      effect: 'Dardi dalle pareti; il Master risolve il tiro.',
      showPlayers: false,
      area: null,
      ...values,
    });
    const door = (name, x, y, width, angle, values = {}) => ({
      id: crypto.randomUUID(),
      ...point(x, y),
      name,
      type: 'normal',
      open: false,
      requirement: '',
      geometry: { width: width / 1536, angle },
      leaves: 1,
      hinge: 'start',
      swing: 1,
      discovered: true,
      ...values,
    });
    map.title = 'Il santuario sotto le rovine';
    map.phase = 'day';
    map.grid.visible = false;
    map.viewport = { x: 0, y: 0, zoom: 1.08 };
    map.notes =
      '## I segreti di Valdombra\nIl cortile è già esplorato. Oltre le porte, una biblioteca dimenticata e grotte illuminate dai cristalli.\n\n**La regia resta al Master**\n- Rivela le aree con pennello o poligono.\n- Il rosa indica un passaggio segreto.\n- Il rosso delimita una trappola armata.\n- La porta della biblioteca è anche una trappola: un solo elemento.\n\n**Atmosfera:** acqua nella fontana, passi sulla pietra e bagliori nelle grotte.\n\nDadi e miniature restano sul tavolo.';
    map.doors = [
      door('Biblioteca · porta con trappola', 751, 304, 64, 0, {
        components: {
          trap: trap({ area: { shape: 'rectangle', width: 82 / 1536, height: 60 / 1024 } }),
        },
        notes:
          'Il filo è collegato alla maniglia. Aprire la porta non fa scattare automaticamente la trappola.',
      }),
      door('Cripta · doppia anta', 746, 699, 64, 0, {
        leaves: 2,
        type: 'locked',
        locked: true,
        requirement: 'Chiave del custode o arnesi CD 15',
      }),
      door('Grotte · porta aperta', 948, 478, 72, 90, { leaves: 2, open: true }),
      door('Parete ovest · segreto scoperto', 548, 408, 76, 90, {
        type: 'secret',
        discovered: true,
      }),
      door('Santuario · segreto nascosto', 1124, 831, 72, 90, {
        type: 'secret',
        discovered: false,
        requirement: 'Premere il simbolo dell’albero.',
      }),
    ];
    map.markers = [
      {
        id: crypto.randomUUID(),
        ...point(749, 595),
        kind: 'trap',
        name: 'Lastre a pressione',
        notes: 'Trappola nascosta nel salone. Solo il Master conosce l’innesco.',
        visible: false,
        details: trap({ area: { shape: 'rectangle', width: 168 / 1536, height: 92 / 1024 } }),
      },
      {
        id: crypto.randomUUID(),
        ...point(389, 625),
        kind: 'trap',
        name: 'Sigillo disinnescato',
        notes: 'I giocatori hanno già neutralizzato il sigillo.',
        visible: false,
        details: trap({
          status: 'disarmed',
          showPlayers: true,
          area: { shape: 'circle', radius: 49 / 1536 },
        }),
      },
    ];
    map.pins = [
      {
        id: crypto.randomUUID(),
        ...point(315, 390),
        number: 1,
        title: 'Il cortile delle voci',
        notes: 'La fontana sussurra il nome del custode.',
      },
      {
        id: crypto.randomUUID(),
        ...point(850, 137),
        number: 2,
        title: 'La biblioteca dimenticata',
        notes: 'Un diario indica il sentiero per il santuario.',
      },
    ];
    map.creatures = [];
    map.spells = [];
    map.rooms = [];
    map.effects = [];
    map.atmosphere = false;
    const fog = document.createElement('canvas');
    fog.width = 1536;
    fog.height = 1024;
    const ctx = fog.getContext('2d');
    ctx.fillRect(0, 0, 1536, 1024);
    ctx.clearRect(0, 0, 530, 1024);
    ctx.clearRect(530, 323, 420, 356);
    ctx.clearRect(713, 675, 67, 75);
    ctx.clearRect(943, 451, 154, 132);
    // The party has explored the lower shrine, while the connecting secret stays private.
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    [
      [1148, 748],
      [1281, 651],
      [1475, 718],
      [1500, 902],
      [1405, 976],
      [1190, 951],
      [1108, 874],
    ].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fill();
    const blob = await new Promise((resolve) => fog.toBlob(resolve, 'image/png'));
    map.fogInitialized = true;
    session.fogs.set(session.campaign.activeMap, blob);
    session.files.set(map.fogFile, blob);
    session.files.set(
      'campaign.json',
      new Blob([JSON.stringify(session.campaign, null, 2)], { type: 'application/json' }),
    );
    session.infos[0].title = map.title;
    await new Promise((resolve, reject) => {
      const tx = db.transaction('session', 'readwrite');
      tx.objectStore('session').put(session, 'current');
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  });
  await master.reload();
  await expect(master.locator('#map-select option:checked')).toHaveText(
    'Il santuario sotto le rovine',
  );
  await expect(master.locator('.map-base-image')).toHaveJSProperty('naturalWidth', 1536);
  const player = await context.newPage();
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
  expect(JSON.stringify(state)).not.toContain('Santuario · segreto nascosto');
  expect(state.doors.filter((door) => door.type === 'secret')).toHaveLength(1);
  expect(state.doors.some((door) => door.trap)).toBe(false);
  expect(state.markers).toHaveLength(1);
  await expect(master.locator('#player-status')).toContainText('Player collegato');

  await master.locator('[data-tab=entities]').click();
  await expect(master.locator('[data-tool=room-rect], [data-tool=room-poly]')).toHaveCount(0);
  await master.locator('[data-tool=reveal]').click();
  await master.locator('[data-fog-mode=polygon]').click();
  await expect(master.locator('[data-fog-mode=polygon]')).toHaveAttribute('aria-pressed', 'true');
  await master.mouse.move(2, 2);
  await master.screenshot({ path: `${output}/master-dungeon.png` });
  await master.screenshot({
    path: `${root}/public/assets/master-valdombra-it.jpg`,
    type: 'jpeg',
    quality: 90,
  });
  await master.locator('[data-tab=notes]').click();
  await master.mouse.move(2, 2);
  await master.screenshot({ path: `${output}/master-dungeon-notes.png` });
  await master.locator('[data-tab=entities]').click();
  await master.locator('[data-entity=doors]').first().click();
  await expect(master.locator('[name=has-door]')).toHaveCount(0);
  await expect(master.locator('[name=has-trap]')).toBeChecked();
  await master.screenshot({ path: `${output}/master-dungeon-door-trap.png` });
  await master.keyboard.press('Escape');
  for (const phase of ['day', 'night']) {
    const toggle = master.locator('[data-action=phase-toggle]');
    if ((await toggle.getAttribute('data-phase')) !== phase) await toggle.click();
    await expect.poll(() => player.evaluate(() => window.publicState?.phase)).toBe(phase);
    const expectedImage = await master.evaluate(
      async (source) => {
        const image = new Image();
        image.src = `data:image/png;base64,${source}`;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        canvas.getContext('2d').drawImage(image, 0, 0, 1, 1);
        return canvas.toDataURL();
      },
      maps[phase === 'day' ? 0 : 1].buffer.toString('base64'),
    );
    // Wait for the requested image on both surfaces, not just the state message.
    for (const surface of [master, player]) {
      await expect
        .poll(() =>
          surface.locator('.map-base-image').evaluate(async (img) => {
            await img.decode();
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = 1;
            canvas.getContext('2d').drawImage(img, 0, 0, 1, 1);
            return canvas.toDataURL();
          }),
        )
        .toBe(expectedImage);
    }
    await player.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );
    await player.screenshot({
      path: `${root}/public/assets/player-valdombra-${phase}.jpg`,
      type: 'jpeg',
      quality: 90,
    });
  }
  const toggle = master.locator('[data-action=phase-toggle]');
  if ((await toggle.getAttribute('data-phase')) !== 'day') await toggle.click();
  await master.locator('[data-action=save]').click();
  await expect(master.locator('#save-status')).toContainText('Salvato nel browser');
  await master.locator('[data-action=campaign-menu]').click();
  const download = master.waitForEvent('download');
  await master.locator('[data-action=export]').click();
  await (await download).saveAs(`${output}/valdombra-demo.zip`);
  await master.keyboard.press('Escape');
  await master.locator('#language-select').selectOption('en');
  await master.evaluate(async () => {
    const db = await new Promise((resolve) => {
      const request = indexedDB.open('gitrealms-local');
      request.onsuccess = () => resolve(request.result);
    });
    const tx = db.transaction('session', 'readwrite');
    const request = tx.objectStore('session').get('current');
    request.onsuccess = () => {
      const session = request.result;
      session.campaign.name = 'The Ruins of Valdombra';
      const map = session.campaign.maps[session.campaign.activeMap];
      map.title = 'The sanctuary beneath the ruins';
      map.doors.forEach((door, i) => {
        door.name = [
          'Library · trapped door',
          'Crypt · double door',
          'Caves · open door',
          'West wall · revealed secret',
          'Sanctuary · hidden secret',
        ][i];
      });
      map.markers[0].name = 'Pressure plates';
      map.markers[1].name = 'Disarmed seal';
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
  await master.locator('[data-tab=entities]').click();
  await expect(master.locator('#player-status')).toContainText('Player connected');
  await master.locator('[data-tool=reveal]').click();
  await master.locator('[data-fog-mode=polygon]').click();
  await expect(master.locator('[data-fog-mode=polygon]')).toHaveText('Polygon');
  await expect(master.locator('[data-fog-mode=brush]')).toHaveText('Brush');
  await master.mouse.move(2, 2);
  await master.screenshot({
    path: `${root}/public/assets/master-valdombra-en.jpg`,
    type: 'jpeg',
    quality: 90,
  });
  expect(errors).toEqual([]);
  console.log(`Captured real Master views and exported the demo campaign in ${output}`);
} finally {
  await browser.close();
}
