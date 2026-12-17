import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderDocument } from '../src/render.ts';
import { content } from '../src/content.ts';
import { site, bestiaryDownload, itemsDownload } from '../src/config.ts';

test('both languages have static content, matching SEO links and a real app entry', () => {
  for (const language of ['it', 'en'] as const) {
    const html = renderDocument(language);
    assert.ok(html.includes(`<html lang="${language}">`));
    assert.ok(html.includes(content[language].heading));
    assert.ok(html.includes('hreflang="it"'));
    assert.ok(html.includes('hreflang="en"'));
    assert.ok(html.includes('href="/app/"'));
    assert.equal(html.includes('href="#"'), false);
    assert.ok(html.includes(site.repository));
    assert.ok(html.includes(`/assets/master-valdombra-${language}.jpg`));
    assert.ok(html.includes('/assets/player-valdombra-day.jpg'));
    assert.equal(html.includes('undefined'), false);
  }
});
test('donations appear only when configured and privacy remains specific to campaign files', () => {
  const html = renderDocument('it');
  assert.equal(html.includes('Offrimi una birra'), Boolean(site.donateUrl));
  assert.ok(html.includes('non vengono caricati su un server da GitRealms'));
  assert.ok(html.includes('licenza MIT'));
});

test('current release and bestiary coverage remain consistent in both static languages', () => {
  for (const language of ['it', 'en'] as const) {
    const html = renderDocument(language);
    assert.ok(html.includes(`href="${site.repository}/releases/tag/${site.appRelease}"`));
    assert.ok(html.includes(`href="${bestiaryDownload}"`));
    assert.ok(html.includes(`href="${itemsDownload}" download`));
    assert.ok(html.includes('href="#database">Database</a>'));
    assert.ok(html.includes(`href="${site.bestiary}/tree/main/collections"`));
    assert.ok(html.includes('id="bestiary"'));
    assert.ok(html.includes(`/assets/bestiary-valdombra-${language}.jpg`));
    assert.ok(content[language].bestiary.coverage.includes('IT/EN'));
    assert.ok(content[language].bestiary.coverage.includes('2014'));
    assert.ok(content[language].bestiary.coverage.includes('homebrew'));
    assert.doesNotMatch(
      content[language].bestiary.coverage,
      /(?<![\d.])\d+ (?:creatures?|illustrated creatures)\b/,
    );
    assert.doesNotMatch(content[language].bestiary.fileNote, /\d+ (?:ritratti|portraits)/);
    assert.equal(html.includes('0.2.0'), false);
    assert.equal(html.includes('0.3.0'), false);
    assert.ok(html.includes('width="1600" height="900"'));
    assert.ok(html.includes(language === 'it' ? 'Aggiungi pin' : 'Add pin'));
  }
});

test('direct bestiary download is a complete portable collection with embedded portraits and source attribution', async () => {
  const pack = JSON.parse(
    await readFile(new URL(`../public${bestiaryDownload}`, import.meta.url), 'utf8'),
  );
  assert.equal(pack.format, 'gitrealms-bestiary');
  assert.equal(pack.version, 1);
  assert.equal(pack.collection.id, site.bestiaryCollection);
  assert.equal(pack.collection.version, '0.2.0');
  assert.equal(pack.entries.length, pack.collection.coverage.total);
  assert.ok(
    pack.entries.every(
      (beast: {
        portrait: string;
        englishName: string;
        description: string;
        descriptionIt: string;
      }) =>
        /^data:image\/webp;base64,/.test(beast.portrait) &&
        beast.englishName &&
        beast.description &&
        beast.descriptionIt,
    ),
  );
  assert.ok(pack.attribution.includes('Creative Commons Attribution 4.0'));
  assert.ok(renderDocument('it').includes(`download="${site.bestiaryCollection}.json"`));
});
