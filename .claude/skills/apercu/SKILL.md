---
name: apercu
description: Capture un ou plusieurs écrans de l'app Zhōngwén (onglets, jardin, village, marché de nuit) dans un vrai navigateur, et liste les erreurs et les débordements. À utiliser pour vérifier un changement visuel, au lieu d'écrire un script Playwright à chaque fois.
---

# Aperçu

```bash
python3 .claude/skills/apercu/apercu.py accueil,voyage --sortie <dossier>
python3 .claude/skills/apercu/apercu.py jardin,village,yeshi --tout --heure nuit --large --sortie <dossier>
python3 .claude/skills/apercu/apercu.py village --tout --morceaux 3 --instant 12 --meteo pluie --sortie <dossier>
```

Écrans : `accueil`, `apprendre`, `mots`, `quiz`, `jeux`, `explorer`, `profil`, `boutique`, `voyage`, `jardin`, `village`, `yeshi` (marché de nuit).

Options :

| Option | Effet |
|---|---|
| `--sortie DOSSIER` | où écrire les images (mettre le dossier brouillon de la session) |
| `--largeur 390` `--hauteur 844` | taille de l'écran (390 = iPhone) |
| `--sombre` | mode sombre |
| `--langue en` | `en`, `es` ou `de` |
| `--heure nuit` | moment du jardin et du village : `jour`, `soir`, `nuit`, `aube` |
| `--date 2026-04-10T11:00` | fausse date (saison, fêtes) |
| `--tout` | possède tous les éléments du jardin et toutes les boutiques |
| `--voyage argent` | section de l'onglet Voyage |
| `--avant "code js"` | code lancé dans la page avant la capture (ouvrir une fiche…) |
| `--calme` | coupe les animations (images stables) |
| `--plein` | capture toute la page, pas seulement l'écran |
| `--large` | jardin, village, yeshi : aussi le décor entier en une image (`<écran>-large.png`) |
| `--morceaux 3` | le décor entier coupé en 3 images lisibles de 1000 px (`<écran>-large-1.png`…) ; active `--large` |
| `--instant 12` | fige toutes les animations à 12 s (passants, oiseaux, fumée visibles au même moment) |
| `--meteo pluie` | météo du jardin et du village : `pluie` ou `clair` |
| `--texte` | pas d'image : affiche le texte visible de l'écran (le moins cher) |
| `--planche` | réunit toutes les images en une seule, à moitié de taille (`planche.png`) |

Sortie : une ligne par écran (image et débordement horizontal en pixels, 0 = bon), puis les erreurs.
Pour dépenser le moins :

1. Vérifier un contenu (textes, boutons, traductions) : `--texte`, sans regarder d'image.
2. Vérifier un rendu : `--planche`, puis lire seulement `planche.png` (une image au lieu de plusieurs).
3. Lire une image seule seulement pour un détail.
