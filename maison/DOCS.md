# Maison

Home Assistant reste le moteur. L'add-on lit les états par l'API de Home Assistant, les pousse en direct à l'écran et transmet les commandes. Il sert de télécommande pour toute la maison, au doigt comme à la souris.

## Utilisation

- **Toucher une tuile** fait l'action évidente : allumer ou éteindre une lumière, une prise ou une télévision, lancer une scène.
- **Bouton ⋯ ou appui long** : ouvre les réglages de l'appareil (luminosité, couleur, volume, source, puissance de l'aspirateur, options…).
- Les scripts et les boutons demandent un second appui pour confirmer.
- La tuile change tout de suite, tourne pendant l'envoi, puis suit l'état réel renvoyé par Home Assistant. En cas de refus ou sans réponse, un message rouge l'explique et l'état réel revient.

Onglets : **Accueil** (équipements regroupés par catégorie), **Chauffage**, **Robot** (carte, pièces, aspirateur ou serpillière, puissance, entretien), **Lumière**, **Cuisine** (four, programmation, minuteur, catalogue des programmes, repères de cuisson) et **Pièces**, rangées par zone de Home Assistant ou, à défaut, par groupes logiques. Les onglets Robot, Lumière et Cuisine n'apparaissent que si la maison a l'équipement correspondant. Les entités techniques (sauvegardes, téléphones, diagnostics) restent masquées.

Le minuteur de cuisine est propre à chaque écran : il sonne sur l'écran où il a été lancé, sans passer par Home Assistant.

## Commandes autorisées

Le serveur n'accepte que ces services, sur une entité affichée du même domaine. Tout le reste est refusé (par exemple `homeassistant.restart`, `shell_command`, `automation`, `lock`).

| Domaine | Services |
|---|---|
| `light` | `turn_on` (luminosité, blanc, couleur), `turn_off`, `toggle` |
| `switch`, `input_boolean` | `turn_on`, `turn_off`, `toggle` |
| `climate` | `set_temperature` (5 à 35 °C au pas de l'appareil), `set_hvac_mode`, `set_preset_mode` |
| `media_player` | `turn_on`, `turn_off`, `volume_set`, `volume_up`, `volume_down`, `volume_mute`, `select_source`, `media_play_pause`, `media_play`, `media_pause`, `media_next_track`, `media_previous_track` |
| `vacuum` | `start`, `pause`, `stop`, `return_to_base`, `locate`, `set_fan_speed`, `clean_area` (zones associées au robot seulement) |
| `cover` | `open_cover`, `close_cover`, `stop_cover`, `set_cover_position` |
| `fan` | `turn_on`, `turn_off`, `toggle`, `set_percentage`, `set_preset_mode`, `oscillate` |
| `scene` | `turn_on` |
| `script` | `turn_on` (avec confirmation) |
| `button`, `input_button` | `press` (avec confirmation) |
| `select`, `input_select` | `select_option` (valeur de la liste de l'entité) |
| `number`, `input_number` | `set_value` (bornes et pas de l'entité) |

Les valeurs sont vérifiées une à une : luminosité de 1 à 100 %, blanc dans les bornes de la lampe, source dans la liste de la télévision, et ainsi de suite. « Revenir au planning » lance `script.chauffage_reset_planning`. Les capteurs restent en lecture.

Nettoyage pièce par pièce : HA 2026.3 ou plus récent, avec un robot qui le propose (Roborock, Ecovacs, Matter). Associer une fois les pièces du robot aux zones de HA : Paramètres → Entités → le robot → roue dentée → « Associer les segments aux zones ». Maison ne propose que les zones associées. La carte du robot passe par le serveur de l'add-on ; son jeton d'accès ne part jamais vers le navigateur.

## Options

- `exclude_entities` : entités à ne jamais afficher ni piloter, une par ligne. Le joker `*` est accepté, par exemple `switch.robotord_*`.
- `kiosk_port` : voir plus bas.

## Installation

1. Copier le dossier `maison` dans `/addons/maison` sur la machine HA OS. Par exemple avec l'add-on Samba share ou Advanced SSH & Web Terminal :
   `tar -xzf maison.tar.gz -C /addons`
2. Paramètres → Modules complémentaires → Boutique des modules complémentaires → menu ⋮ → Rechercher des mises à jour (recharger la boutique).
3. Section « Modules complémentaires locaux » : ouvrir Maison, puis Installer (ou Mettre à jour). L'image est construite sur la machine, ce qui prend une à deux minutes.
4. Démarrer. Activer « Afficher dans la barre latérale » pour avoir l'entrée Maison.

Variante par dépôt : la racine du dépôt contient `repository.yaml` et l'add-on est dans `ha-addon/maison/`, ce qui est la structure lue par le Supervisor. Boutique → ⋮ → Dépôts → ajouter l'URL du dépôt. Le Supervisor clone le dépôt sans identifiant : il doit donc être accessible publiquement (ou recopié vers un dépôt public), ce qui n'est pas le cas aujourd'hui.

## Accès

**Barre latérale (ingress).** Réservé aux utilisateurs connectés à Home Assistant. Tout est pilotable, sur PC comme sur tablette ou téléphone.

**Kiosque PC/TV (facultatif).** Pour un écran sans compte Home Assistant :

1. Onglet Configuration : `kiosk_port: 8099`.
2. Section Réseau : choisir le port de l'hôte, par exemple `8099`.
3. Redémarrer l'add-on et ouvrir `http://<adresse-de-HA>:8099/` en plein écran.

Ce port est toujours en lecture seule : le serveur refuse toute commande, quel que soit l'écran. Il n'a pas de mot de passe, donc toute personne sur le réseau local peut voir l'affichage. Ne pas l'ouvrir sur Internet.

## Développement hors add-on

Hors du Supervisor, le même serveur lit `HA_URL` (adresse https de Home Assistant) et `HA_TOKEN` (jeton longue durée), et `MAISON_EXCLUDE` (entités à masquer, séparées par des virgules). Sans jeton, il affiche des données d'exemple et les commandes restent locales.

```bash
HA_URL=https://ha.example.fr HA_TOKEN=... node server/maison.mjs
```
