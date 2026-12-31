---
name: publier
description: Publie l'app Zhōngwén en une commande — versions, tests (logique + navigation), commit, envoi sur la branche de travail puis sur main. À utiliser seulement après l'accord de l'utilisateur, au lieu de lancer ces étapes une par une.
---

# Publier

Une seule commande, depuis la racine du dépôt. Le message de commit est passé en argument
(ou sur l'entrée standard). Il doit finir par les lignes d'attribution que donne la session.

```bash
python3 .claude/skills/publier/publier.py "$(cat <<'EOF'
Titre court du changement

Détail en une ou deux lignes.

<lignes d'attribution données par la session>
EOF
)"
```

Ce que fait le script, dans l'ordre, en s'arrêtant à la première erreur :

1. `node tools/versions.js`
2. `node tests/logique.mjs` — doit dire « Tous les tests passent. »
3. `node tests/navigation.mjs` (5 min au plus) — doit dire « aucune erreur »
4. `git add -A` puis commit
5. envoi sur la branche courante, puis sur `main` (4 essais si le réseau coupe, jamais de force)

Il affiche une ligne par étape. En cas d'échec, il montre la fin de la sortie fautive et ne commite rien.
Lancer avec un délai long : `timeout` de l'outil Bash à 400000 ms.
