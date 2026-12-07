# Retyc pour Slack

Tape `/retyc mon message` dans une conversation pour créer un paste valable une heure. Pour saisir plusieurs lignes, utilise `/retyc première ligne /n seconde ligne`.

Slack reçoit le texte de la commande. Le bot le chiffre avant de l’envoyer à Retyc, puis publie le lien dans le canal. Invite le bot dans le canal pour lui permettre de publier. Si Slack refuse la publication, tu reçois le lien en privé.

## Démarrage

1. Installe Node.js 20.12 ou supérieur, puis lance `npm ci`.
2. Crée un fichier `.env` à partir de `.env.example`. Renseigne `SLACK_APP_TOKEN` (jeton d’application) et `SLACK_BOT_TOKEN` (jeton du bot).
3. Lance `npm start` et garde une seule instance du bot en cours d’exécution.

Le bot ouvre une connexion sortante vers Slack en Socket Mode. Il fonctionne sur un serveur sans interface graphique ni port entrant.

## Tests

Lance `npm test`.
