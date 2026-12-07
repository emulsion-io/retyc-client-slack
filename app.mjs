import bolt from '@slack/bolt';
import { Client } from '@retyc/paste';
import { handleRetyc, showPasteLink, showPasteContent } from './service.mjs';

const { SLACK_APP_TOKEN, SLACK_BOT_TOKEN } = process.env;
if (!SLACK_APP_TOKEN || !SLACK_BOT_TOKEN) throw new Error('Renseigne SLACK_APP_TOKEN et SLACK_BOT_TOKEN dans .env.');
const slack = new bolt.App({ token: SLACK_BOT_TOKEN, appToken: SLACK_APP_TOKEN, socketMode: true });
const retyc = new Client();
const expiresIn = process.env.RETYC_EXPIRES_IN?.trim() || undefined;
slack.command('/retyc', args => handleRetyc(args, retyc, expiresIn));
slack.action('retyc_open', ({ ack }) => ack());
slack.action('retyc_show_link', showPasteLink);
slack.action('retyc_show_content', args => showPasteContent(args, retyc));
await slack.start();
console.log('Retyc connecté à Slack. La commande /retyc accepte le texte directement.');
