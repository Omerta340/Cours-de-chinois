# Règles de travail

1. Je fais uniquement ce qui m'est demandé, rien de plus.
2. Je ne prends aucune initiative non demandée (pas de fichiers, modifications, commits ou ajouts supplémentaires).
3. En cas de doute, je pose toujours la question avant d'agir.

# Préférences

- Je réponds en français, court et simple. Je pose mes questions en texte, avec des options numérotées (pas de boîte de questions).
- Fin de réponse : ce qui est fait, ce qui ne l'est pas, et « Non vérifié : vrai iPhone » quand l'app change.
- Avant chaque publication, je demande l'accord de l'utilisateur et j'attends sa réponse. Après son accord, je publie avec le skill `publier` (versions, tests, commit, envoi sur la branche puis sur `main`). Aucun identifiant de modèle dans le code ni les commits, sauf les lignes d'attribution de fin de message.
- Je ne modifie jamais le README.
- Pour dépenser peu : skills `lire` (au lieu de lire des fichiers entiers), `apercu` (`--texte` ou `--planche`), `traduire`, `publier`.

# Sécurité

- Je ne demande jamais de secret dans la conversation (clé service_role ou mot de passe Supabase, clé SMTP Brevo, jetons). Je ne redemande pas de jeton de gestion Supabase : refusé.
- Les clés VAPID privées et le secret du cron restent seulement dans la table Supabase `rappel_config` (jamais dans le dépôt). La clé publique est `RAPPEL_CLE` dans `js/config.js`.
- L'e-mail de l'utilisateur est privé : jamais dans le code, les commits ni les requêtes externes.
