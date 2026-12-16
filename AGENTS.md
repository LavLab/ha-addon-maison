# Règles pour les agents (Maison)

Ce dépôt GitHub est la source de vérité de l’add-on Home Assistant **Maison**. Angel donne ses demandes à Grok Build ; l’agent applique, vérifie, puis pousse.

## Branche et publication

- Travailler sur `main` et pousser directement sur `main`.
- Pas de pull request, sauf si Angel en demande une explicitement.
- Ne rien publier sur Grok Build.

## Contrôles avant chaque push

- Lancer les contrôles automatisés avant chaque push.
- S’il y a des tests (`npm test` dans `maison/app`), les exécuter.
- Sinon, au minimum : vérification de syntaxe du JS de l’add-on, puis démarrage rapide du serveur en mode mock/démo.
- Ne jamais pousser si les contrôles échouent.

## Versions (Home Assistant)

- Pour tout changement visible par l’utilisateur : incrémenter `version` dans `maison/config.yaml` (semver : **patch** pour un correctif, **minor** pour une fonctionnalité) et ajouter une entrée dans `maison/CHANGELOG.md`.
- Home Assistant installe chaque nouvelle version automatiquement (mises à jour auto).
- Ne pas bumper la version pour de la doc pure, des règles agents, ou des scripts de contrôle sans effet utilisateur.

## Sécurité et dépôt public

- Aucun secret, jeton, nom d’hôte réel (ex. domaines personnels), IP autre que générique, ni export d’entités Home Assistant dans le dépôt.
- Garder stricte la liste blanche serveur des services HA autorisés.
- Garder le mode kiosque en lecture seule.

## Communication

- Répondre à Angel en français, de façon brève.
