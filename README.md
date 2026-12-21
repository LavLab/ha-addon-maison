# Maison – dépôt d’apps Home Assistant

App **Maison** (ex-add-on) : télécommande tactile et plein écran de la maison, servie par Home Assistant (ingress).

## Installation

Maison est une **app** (pas une intégration). Ne pas l’ajouter via **Marketplace** : celui-ci refuse les dépôts d’apps (« holds apps… »).

1. Home Assistant → **Paramètres → Apps → Installer une app** (anciennement Modules complémentaires → Boutique).
2. Menu ⋮ en haut à droite → **Dépôts** → Ajouter → `https://github.com/LavLab/ha-addon-maison`.
3. Dans la boutique, ouvrir **Maison**, puis Installer et Démarrer.
4. Activer « Afficher dans la barre latérale ».

Documentation et options : voir [maison/DOCS.md](maison/DOCS.md).

## Mises à jour

Une nouvelle version est publiée en incrémentant `version` dans `maison/config.yaml`, en ajoutant une entrée dans le CHANGELOG, puis en poussant sur `main`. Home Assistant installe ensuite la mise à jour automatiquement (si les mises à jour auto sont activées).
