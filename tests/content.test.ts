import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderDocument } from '../src/render.ts';
import { content } from '../src/content.ts';
import { site } from '../src/config.ts';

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
