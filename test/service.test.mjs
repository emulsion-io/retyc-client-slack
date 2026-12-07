import test from 'node:test';
import assert from 'node:assert/strict';
import { handleRetyc, showPasteLink, showPasteContent } from '../service.mjs';

test('la commande publie uniquement le lien et conserve les sauts de ligne', async () => {
  const events = [];
  const url = 'https://paste.retyc.com/p/test#key';
  await handleRetyc({
    command: { text: 'un /n deux\ntrois https://exemple.net/n', channel_id: 'C1' },
    ack: async () => events.push('ack'),
    client: { chat: { postMessage: async msg => events.push(msg) } }
  }, { create: async (text, opts) => { events.push(text, opts); return { url }; } });
  assert.deepEqual(events.slice(0, 3), ['ack', 'un\ndeux\ntrois https://exemple.net/n', { expiresIn: '1h' }]);
  const msg = events[3];
  assert.equal(msg.channel, 'C1');
  assert.deepEqual(msg.blocks[1].elements.map(b => b.url ?? b.value), [url, url, url]);
});

test('affichage privé en texte brut avec plusieurs blocs', async () => {
  const text = '<!channel>\n' + 'x'.repeat(3100);
  let reply;
  await showPasteContent({ ack() {}, action: { value: 'sample' }, respond(msg) { reply = msg; } },
    { get: async () => ({ text }) });
  assert.equal(reply.response_type, 'ephemeral');
  assert.equal(reply.blocks.map(b => b.text.text).join(''), text);
  assert.ok(reply.blocks.every(b => b.text.type === 'plain_text'));
});

test('afficher le lien retourne une copie privée avec la clé complète', async () => {
  const url = 'https://paste.retyc.com/p/test#key';
  let reply;
  await showPasteLink({ ack() {}, action: { value: url }, respond(msg) { reply = msg; } });
  assert.equal(reply.response_type, 'ephemeral');
  assert.equal(reply.replace_original, false);
  assert.ok(reply.text.includes('```' + url + '```'));
});
test('la commande vide affiche une aide privée', async () => {
  await handleRetyc({ command: { text: '  ' }, ack: msg => assert.equal(msg.response_type, 'ephemeral') });
});
test('le lien reste disponible si Slack refuse la publication', async () => {
  const url = 'https://paste.retyc.com/p/test#key';
  await handleRetyc({ command: { text: 'test', channel_id: 'C1' }, ack() {},
    client: { chat: { postMessage() { throw new Error(); } } },
    respond(msg) { assert.equal(msg.response_type, 'ephemeral'); assert.ok(msg.text.includes('<' + url + '|Ouvrir le paste>')); }
  }, { create: () => ({ url }) });
});
