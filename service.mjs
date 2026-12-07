import { TooLargeError } from '@retyc/paste';

export async function handleRetyc({ command, ack, respond, client }, retyc) {
  // Le marqueur isolé /n permet de saisir plusieurs lignes depuis la commande Slack.
  const text = command.text.replace(/(^|[ \t])\/n(?=[ \t]|$)[ \t]?/gm, '\n');
  if (!text.trim()) {
    await ack({ response_type: 'ephemeral', text: 'Utilise `/retyc mon message`. Pour plusieurs lignes : `/retyc première ligne /n seconde ligne`.' });
    return;
  }
  await ack();
  let paste;
  try {
    paste = await retyc.create(text, { expiresIn: '1h' });
  } catch (error) {
    await respond({ response_type: 'ephemeral', text: error instanceof TooLargeError
      ? 'Ce texte dépasse la taille maximale acceptée par Retyc.'
      : 'Retyc n’a pas pu créer le paste. Réessaie dans un instant.' });
    return;
  }
  try {
    await client.chat.postMessage({ channel: command.channel_id, ...pasteMessage(paste.url) });
  } catch {
    await respond({ ...pasteMessage(paste.url, true), response_type: 'ephemeral' });
  }
}

function pasteMessage(url, privateReply = false) {
  const note = privateReply ? '\n_Slack n’a pas confirmé le partage dans cette conversation._' : '';
  return {
    text: 'Paste chiffré · Valable 1 h · <' + url + '|Ouvrir le paste>' + note,
    blocks: [
      { type: 'section', text: { type: 'mrkdwn', text: ':lock: *Paste chiffré* · Valable 1 h' + note } },
      { type: 'actions', elements: [
        { type: 'button', text: { type: 'plain_text', text: 'Ouvrir le paste' }, action_id: 'retyc_open', url, style: 'primary' },
        { type: 'button', text: { type: 'plain_text', text: 'Afficher dans Slack' }, action_id: 'retyc_show_content', value: url },
        { type: 'button', text: { type: 'plain_text', text: 'Lien à copier' }, action_id: 'retyc_show_link', value: url }
      ] }
    ],
    unfurl_links: false,
    unfurl_media: false
  };
}

export async function showPasteLink({ ack, action, respond }) {
  await ack();
  await respond({ response_type: 'ephemeral', replace_original: false,
    text: 'Lien à copier\n```' + action.value + '```', unfurl_links: false, unfurl_media: false });
}

export async function showPasteContent({ ack, action, respond }, retyc) {
  await ack();
  let paste;
  try {
    paste = await retyc.get(action.value);
  } catch {
    await respond({ response_type: 'ephemeral', replace_original: false, text: 'Ce paste a expiré ou est indisponible.' });
    return;
  }
  const chunks = paste.text.match(/[\s\S]{1,2900}/gu) ?? [];
  await respond({ response_type: 'ephemeral', replace_original: false,
    text: 'Contenu du paste Retyc',
    blocks: chunks.map(text => ({ type: 'section', text: { type: 'plain_text', text, emoji: false } })),
    unfurl_links: false, unfurl_media: false });
}
