# Retyc pour Slack

La commande `/retyc` permet de partager un texte dans un canal Slack sous forme de lien temporaire. Slack reçoit le texte de la commande, puis le bot le chiffre avant de l’envoyer au service Retyc Paste.

## Créer l’application dans Slack

1. Ouvre [la gestion des applications Slack](https://api.slack.com/apps) et sélectionne **Create New App**, puis **From a manifest**.
2. Choisis l’espace de travail où utiliser Retyc. Dans l’onglet **JSON**, colle le contenu du fichier [manifest.json](manifest.json).
3. Clique sur **Next**, vérifie le récapitulatif et confirme avec **Create**. Le manifeste déclare la commande `/retyc`, configure les boutons des messages et active le Socket Mode.

## Obtenir les deux jetons

| Variable du fichier `.env` | Où trouver sa valeur dans les réglages de l’application Slack |
| --- | --- |
| `SLACK_APP_TOKEN` | Dans **Basic Information → App-Level Tokens**, clique sur **Generate Token and Scopes**. Donne un nom au jeton, ajoute la permission `connections:write`, puis clique sur **Generate**. Copie le jeton commençant par `xapp-`. |
| `SLACK_BOT_TOKEN` | Dans **OAuth & Permissions**, clique sur **Install to Workspace** et autorise l’installation. De retour sur cette page, copie le **Bot User OAuth Token** commençant par `xoxb-`. |

## Démarrer le bot

Sur la machine qui héberge le bot, installe Node.js 20.12 ou supérieur. La connexion à Slack est sortante et fonctionne sans URL publique. [Documentation Slack sur le Socket Mode](https://docs.slack.dev/apis/events-api/using-socket-mode/)

1. Depuis le dossier du projet, lance `npm ci`.
2. Copie [.env.example](.env.example) vers `.env` et renseigne les deux jetons obtenus dans Slack.
3. Lance `npm start`. Le message « Retyc connecté à Slack » confirme le démarrage.

## Durée de validité

Dans le fichier `.env` du bot, `RETYC_EXPIRES_IN=1h` donne aux nouveaux liens une durée de vie d’une heure à compter de leur création. Le service Retyc accepte actuellement `15m`, `1h`, `4h` et `1d`. Après avoir changé la valeur, redémarre le bot. Chaque message Slack indique la date et l’heure d’expiration du paste.

## Partager un texte

Dans le canal souhaité, invite le bot avec `/invite @Retyc`, puis envoie une commande comme celle-ci :

```text
/retyc Rendez-vous à 14 h
Salle du premier étage
```

Le bot publie un message avec trois boutons. **Ouvrir le paste** ouvre le texte dans le navigateur, **Afficher dans Slack** le montre uniquement à la personne qui clique, et **Lien à copier** lui affiche le lien de partage.

Si Slack refuse la publication dans le canal, la personne qui a lancé la commande reçoit le lien en privé.

## Tests

Depuis le dossier du projet, lance `npm test`.
