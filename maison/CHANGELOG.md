# Changelog

## 1.4.0

- Onglet Carte : plan de la maison en 2D ou en 3D isométrique ; toucher une pièce pour la sélectionner et voir ses appareils.

## 1.3.21

- Cuisine : démarrer / arrêter le four Haier (programme, température, durée, préchauffage) via hOn.

## 1.3.20

- Robot : les pièces associées dans HA apparaissent sous ~20 s (plus besoin d’attendre 10 min).

## 1.3.19

- Robot : message plus clair si HA n’a aucun segment de carte (ex. Q10) pour le nettoyage par pièce.

## 1.3.18

- Onglet robot : plus de trou dans le bloc principal (piles gauche/droite à hauteurs indépendantes).

## 1.3.17

- Onglet robot : grille 2 colonnes corrigée (mise en page cassée par le précédent layout).

## 1.3.16

- Onglet robot : colonnes gauche/droite indépendantes — Nettoyage colle sous le principal, plus de trou dû à Réglages.

## 1.3.15

- Onglet robot : plus de trou sous le bloc principal (la grille n’étire plus les blocs à la hauteur du voisin).

## 1.3.14

- Onglet robot : Nettoyage sous le bloc principal à gauche ; carte à droite.

## 1.3.13

- Onglet robot : Réglages à côté du bloc principal ; Nettoyage placé en dessous.

## 1.3.12

- Robot : changer de mode ne redimensionne plus la popup (les options masquées gardent leur place).

## 1.3.11

- Robot : aspiration seulement si le mode aspire ; débit d’eau / cycles / parcours seulement si la serpillière est active.

## 1.3.10

- Robot : aspiration, débit d’eau, cycles et parcours en boutons icône + label (comme le mode de nettoyage), plus de pilules.

## 1.3.9

- Robot Q10 : débit d’eau / cycles / parcours vraiment appliqués (params via `dpCommon` — les entiers seuls étaient ignorés par HA).

## 1.3.8

- Robot Q10 : débit d’eau, cycles et parcours même si Home Assistant ne crée pas les selects (commande directe via le protocole Q10).

## 1.3.7

- Robot : détection débit d’eau / cycles / parcours même avec options en français ; le volume sonore sort de la personnalisation ; message si les entités sont désactivées dans Home Assistant.


## 1.3.6

- Chauffage : « Soleil » devient « Présent » (à la maison, chauffage max) et « Lune » devient « Absent » (hors de la maison, chauffage min).

## 1.3.5

- Robot : débit d’eau, cycles et parcours de nettoyage (app Roborock) rattachés même s’ils sont orphelins dans HA, affichés dans l’ordre de l’app, et commandables.

## 1.3.4

- Robot : les réglages (débit d’eau, mode…) se commandent à nouveau correctement, et l’écran suit les changements faits dans l’app Roborock (poll HA toutes les 5 s + conservation des listes d’options).

## 1.3.3

- Robot : débit d’eau serpillière aligné sur l’app Roborock (libellés Faible / Moyen / Élevé, valeur courante affichée, ordre mode → aspiration → eau).

## 1.3.2

- Tuiles TV : plus d’interrupteur On/Off sur la tuile ; allumer / éteindre uniquement dans la popup.

## 1.3.1

- Popup robot : paramètres serpillière (intensité, route, débit…) correctement rattachés via le registre HA complet, et affichés dans la personnalisation.

## 1.3.0

- Popup TV : bouton Allumer / Éteindre toujours proposé (beaucoup de TV n’annonçaient pas cette commande).

## 1.2.9

- Popup robot : paramètres serpillière (débit d’eau, intensité, etc.) inclus dans la personnalisation, pas seulement le mode.

## 1.2.8

- Popup robot : garde la personnalisation (mode de nettoyage, puissance d’aspiration). Voyant, NPD, « où es-tu ? », infos… restent dans l’onglet dédié.

## 1.2.7

- Popup de réglages : actions rapides + lien « Réglages avancés » vers l’onglet dédié (Robot, Lumière, Cuisine, Chauffage).

## 1.2.6

- Modal de configuration : largeur de la zone de contenu, moins les marges de la page.

## 1.2.5

- Modal de configuration (feuille de réglages) plus large et un peu plus aérée.

## 1.2.4

- Accueil : sous « Bonjour », phrase simple (ex. « Confort de nuit ») à la place de « Plage Lune · 19,1°… ».
- Cadran : plus de « Consigne …° » au centre ; les boutons − / + suffisent.

## 1.2.3

- Après une mise à jour, l’interface recharge bien le nouveau JS/CSS (plus de vieux cache navigateur).

## 1.2.2

- Accueil : plus de graphique de température ; seul le cadran reste. Le graphique reste sur l’onglet Chauffage.

## 1.2.1

- Accueil : le planning chauffage (Soleil / Lune / jour travaillé) n’apparaît plus ici ; il reste sur l’onglet Chauffage.

## 1.2.0

- Accueil regroupé par catégorie d'équipement (chauffage, ménage, lumières, TV, cuisine…), avec un raccourci vers chaque onglet.
- Onglets dans l'ordre : Accueil, Chauffage, Robot (nom du robot), Lumière, Cuisine, Pièces.
- Robot : carte en direct, nettoyage pièce par pièce (`vacuum.clean_area` sur les zones associées dans HA), mode aspirateur / serpillière, puissance d'aspiration, réglages, usure des consommables et historique.
- Lumière : « Tout allumer / Tout éteindre » et réglages complets de chaque lampe sur la page.
- Cuisine : état du four et programme, programmation (début, fin, durée, départ différé), minuteur de cuisine local, catalogue des programmes, repères de cuisson.

## 1.1.0

- Maison devient une télécommande : via la barre latérale, tout est pilotable sur tous les écrans (PC à la souris compris).
- Appareils découverts automatiquement dans Home Assistant, regroupés par zone (ou par groupe logique si les zones ne sont pas lisibles).
- Lumières (luminosité, blanc, couleur), interrupteurs, chauffage, télévisions (volume, source, lecture), aspirateur, volets, ventilateurs, scènes, scripts, boutons, listes de choix et réglages numériques.
- Liste blanche de domaines et de services côté serveur ; confirmation obligatoire pour les scripts et les boutons.
- Retour immédiat : changement optimiste, attente de l'état réel, message d'erreur clair.
- Nouvelle option `exclude_entities`.

## 1.0.0

- Premier add-on local : ingress avec commandes, kiosque facultatif en lecture seule, connexion par le Supervisor.
