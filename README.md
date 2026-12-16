# Maison – dépôt d'add-ons Home Assistant

Add-on **Maison** : télécommande tactile et plein écran de la maison, servie par Home Assistant (ingress).

## Installation

1. Home Assistant → Paramètres → Modules complémentaires → Boutique → menu ⋮ → Dépôts.
2. Ajouter l'URL `https://github.com/LavLab/ha-addon-maison`.
3. Ouvrir **Maison** dans la boutique, puis Installer et Démarrer.
4. Activer « Afficher dans la barre latérale ».

Documentation et options : voir [maison/DOCS.md](maison/DOCS.md).

## Mises à jour

Une nouvelle version est publiée en incrémentant `version` dans `maison/config.yaml`, en ajoutant une entrée dans le CHANGELOG, puis en fusionnant sur `main`. Home Assistant installe ensuite la mise à jour automatiquement (si les mises à jour auto sont activées).
