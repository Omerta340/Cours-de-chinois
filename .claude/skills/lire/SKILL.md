---
name: lire
description: Lire et chercher dans le code de l'app Zhōngwén en gaspillant le moins possible — recherche avec extraits courts, sommaire d'un fichier, une seule fonction, des lignes coupées. À utiliser au lieu de Read et Grep sur ce dépôt, dont beaucoup de lignes (dessins SVG, dictionnaires) font des milliers de caractères.
---

# Lire

```bash
python3 .claude/skills/lire/lire.py cherche "openVillage" js          # où c'est : fichier:ligne + extrait de 140 caractères
python3 .claude/skills/lire/lire.py plan js/village-dessins.js         # sommaire : définitions et numéros de ligne
python3 .claude/skills/lire/lire.py voir js/village-dessins.js keeper  # une seule fonction (ou const, ou clé d'objet)
python3 .claude/skills/lire/lire.py voir js/views/village.js 140-180   # des lignes précises
```

- Les lignes sont coupées à 220 caractères (`…(+N)` dit combien il en reste).
- `cherche` montre 40 résultats au plus, puis le nombre par fichier : préciser alors le chemin.
- Ordre conseillé : `cherche` ou `plan`, puis `voir` sur la partie utile. Ne lire un fichier entier
  qu'en dernier recours, et avec Read sur une plage (`offset`, `limit`).
- Pour modifier, `Edit` a besoin d'avoir lu le fichier : lire seulement la plage à changer avec Read.
