---
name: traduire
description: Traductions de l'app Zhōngwén (en, es, de) — liste les textes tx('…') sans traduction, puis ajoute les traductions dans js/i18n/{en,es,de}.js sans doublon. À utiliser après chaque ajout de texte dans l'app, au lieu de chercher et d'éditer les dictionnaires à la main.
---

# Traduire

Les textes de l'app sont écrits en français dans le code : `tx('Texte')`.
Chaque langue a trois dictionnaires (`js/i18n/en.js`, `en-contenu.js`, `en-culture.js`, pareil pour es et de).

## 1. Trouver ce qui manque

```bash
python3 .claude/skills/traduire/traduire.py manque              # fichiers .js modifiés depuis le dernier commit
python3 .claude/skills/traduire/traduire.py manque js/views/voyage.js js/voyage.js
```

Affiche chaque texte sans traduction et les langues où il manque.

## 2. Ajouter les traductions

Un objet JSON : la clé française, puis `[anglais, espagnol, allemand]`. Directement sur l'entrée standard :

```bash
python3 .claude/skills/traduire/traduire.py ajouter - <<'EOF'
{
  "Argent#monnaie": ["Money", "Dinero", "Geld"],
  "Écouter la phrase": ["Listen to the sentence", "Escuchar la frase", "Den Satz anhören"]
}
EOF
```

Les clés déjà présentes dans `js/i18n/<langue>.js` sont sautées. Une clé `Texte#contexte` sert quand un même
texte français a deux sens (voir `js/i18n.js`).
