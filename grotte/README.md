# Until Dark

Jeu coopératif d'exploration de grotte, d'après les règles de Sub Terra. Appli indépendante de Ludea, français, mobile en paysage.

- **Règle de l'utilisateur : aucune 3D, que de la 2D. Plateau en 2D isométrique (losange 2:1), nord en haut à droite.** Dangers et objets = icônes (`icons.js`). Personnages = images statiques, animation plus tard.
- Quatre femmes (éclaireuse, grimpeuse, médecin, cheffe = `leader` ; `f: 1` dans `data.js`) et quatre hommes, choix de l'utilisateur.
- `engine.js` : règles pures et déterministes. Une partie = une graine + une liste d'événements ; en multijoueur, chaque téléphone écrit ses événements et tous rejouent la même liste triée.
- `net.js` : salons Firebase (projet `mes-jeux-ecole`, `families/CAVE01<code>/devices/<uid>`) ; partie seule gardée dans `gr_local`.
- `scene.js` (plateau, canvas 2D), `shape.js` (tuiles provisoires), `ui.js` (écrans), `data.js` (nom et textes), `art.js` + `art/` (images remplaçables ; consignes dans `../outils/nano-banana-grotte.md`).
- **Choix à nous, absents du livret** : ouvertures des tuiles par type, répartition des 30 cartes Danger, départage des déplacements d'horreurs. Difficulté non calibrée.
- Mise à jour : augmenter le même N dans `APPV` (`ui.js`), `VERSION` (`sw.js`) et `version.json`.
- Tests : `node test/engine.test.mjs 200`, `node test/balance.mjs`.

## Écran « L'équipe » (à la demande de l'utilisateur)
Joueurs à gauche (leurs personnages sous leur nom ; toucher un personnage affiche sa carte), cartes des personnages à droite, à faire défiler de bas en haut. Bouton « Sélectionner » / « Retirer » sur la carte ; grisée avec « Pris par … » pour les autres. L'écran est construit une fois puis mis à jour, pour ne pas perdre la carte affichée quand un autre joueur choisit. Les cartes forment une pile sur une seule diagonale (à la demande de l'utilisateur) : la suivante arrive d'en bas à droite par-dessus, les précédentes restent dessous, décalées en haut à gauche et assombries. Pas de défilement natif (il saccadait) : position `at` entraînée par le doigt puis posée par un ressort amorti (`lay`, `step`, `hold` dans `ui.js`), transformations seulement, décor du plateau figé pendant cet écran.

## Son
Sons générés mais **préparés à l'avance** (`audio.js`, OfflineAudioContext, écho compris) puis relus : l'ancien écho calculé en direct grésillait sur téléphone (signalé par l'utilisateur). Rien sous 90 Hz, attaques et fins à zéro, limiteur en sortie.
- Écran-titre : `title()` dans `ui.js`, deux images superposées (`art/titre-nuit`, `art/titre-lampe`), puis Start mène à `home()` (prénom, partie).
