# Haïku — jeu de mots zen pour Edwina

Ce dossier contient la version actuelle du jeu, publiée comme page sur claude.ai.

## Contenu
- `index.html` : tout le jeu (HTML, CSS et JavaScript dans un seul fichier).
- `bg/` : images de fond des contrées (zen, éléments, saisons, jardin, océan, cosmos ; 900 × 1599, JPEG) : 4ᵉ élément de la ligne du chapitre dans `CH`, aussi proposées comme fond d'accueil.
- `icon.svg`, `icon-180.png` : icône du lotus.

## Ce que fait le jeu
- 12 contrées de 30 étapes, soit 360 étapes, sur une carte appelée « La Voie ». Les mots vont de 5 à 10 lettres et sont tirés d'un dictionnaire français intégré.
- Types de jeux : mot mystère (façon Wordle, validation automatique, lettres vertes reportées sur la ligne suivante), anagramme, pétales (pendu), mots cachés, mots croisés. Épreuves spéciales : Vitesse, Brume, Sommet.
- **Mot mystère (toutes les parties, Brume et Mot du jour compris) : seuls les mots qui existent sont acceptés** : sinon la ligne passe en rouge, tremble, puis se vide en gardant les lettres déjà trouvées (l'essai n'est pas compté). Dictionnaire `mots/<longueur>.txt` (≈ 394 000 mots de 4 à 13 lettres, majuscules sans accents, pluriels, féminins et toutes les conjugaisons : an-array-of-french-words (MIT) + Hunspell de Grammalecte développé avec `unmunch` (MPL 2.0), voir `mots/LICENSE.txt`), chargé à l'ouverture d'une partie et gardé dans le cache `hkmots-N` de `sw.js` (à changer seulement si `mots/` change) ; les mots du jeu sont toujours acceptés ; tant que le dictionnaire n'est pas chargé (pas de connexion, échec du téléchargement), aucun mot hors du jeu n'est accepté : message « Dictionnaire pas encore chargé » + « Réessayer » (`noDic`), lettres gardées.
- **Mot du jour** : le bouton de l'accueil clignote (lueur dorée, `#daily.todo`) tant que le mot du jour n'est pas trouvé (`P.d[today()]` vide).
- **Mot de chaque étape propre à chaque joueur** (`wordFor`) : tiré parmi les mots de même longueur (mot prévu + réserve `REST`), graine = identifiant du joueur + étape (`hash`) : stable, identique sur tous ses téléphones, différent d'un joueur à l'autre ; « changer de mot » (`P.v`) reste prioritaire. Le Mot du jour reste commun à tous.
- Points de chakra (1 à 3 par mot), 7 chakras à éveiller avec des récompenses, mot du jour, flamme de constance, cadeau du jour, mode test.
- Interface « liquid glass », pensée d'abord pour mobile.

## Application mobile (PWA)
- Installable : `manifest.webmanifest`, `sw.js` (hors-ligne ; **changer `VERSION` à chaque mise à jour**), icônes du lotus dans `icons/` (192, 512, maskable).
- Plus de dépendance à claude.ai (`claude.use` retiré).
- **Joueurs** : écran « Qui joue ? » au démarrage (Edwina et Fabrice créés d'office, « + Nouveau joueur »). Toucher sa photo sur l'accueil : changer de joueur, de photo, de nom, groupe, supprimer. Le dernier joueur choisi est repris au lancement.
- Données sur le téléphone : `hk_pl` = `{id: état du joueur}` (même état qu'avant, plus `name` et `photo`), `hk_act` = joueur actif, `hk_del` = joueurs supprimés.
- **Groupe (progression partagée entre téléphones)** : « Jouer à plusieurs téléphones » → « Créer un groupe » (code de 12 caractères `HKxx-xxxx-xxxx`, à partager) ou saisir le code → « Rejoindre ». Firebase (projet `mes-jeux-ecole`, déjà utilisé par Ludea : auth anonyme + Firestore REST, mêmes règles) : chaque téléphone publie tous ses joueurs dans `families/<code>/devices/<uid>` et lit ceux des autres (au lancement, toutes les 45 s, au retour dans l'appli, après chaque mot). Fusion par joueur avec `mergeP` (records : maximum, le reste : le plus récent). En rejoignant, un joueur local du même prénom est fusionné avec celui du groupe. La course sur La Voie montre tous les joueurs du groupe. La fenêtre « Groupe » du profil liste les membres (photo, prénom, étape, points, point vert si l'appli est ouverte sur un autre téléphone ; `grpMem`).
- Test sans Firebase : `localStorage.hk_test_base` = adresse d'un faux serveur.

## (Historique) Dépendance à claude.ai, remplacée
Le jeu utilise le runtime des artefacts claude.ai via `claude.use("user")` et `claude.use("db")` :
- **Comptes** : identité et photo de profil Claude de chaque joueur.
- **Sauvegarde** : état privé de chaque joueur dans `data/users/<id>/state`.
- **Course** : progression publique de chaque joueur dans `players/<id>`, avec les champs `cur`, `pts`, `fl` et `ph` (photo personnalisée).

Hors de claude.ai, `claude` n'existe pas. Le jeu fonctionne alors en local, avec `localStorage`, mais sans comptes ni course.

## Objectif suivant
En faire une vraie application mobile installable (PWA, ou APK Android via Capacitor) avec l'icône du lotus, tout en gardant :
1. un compte par joueur (Fabrice et Edwina) ;
2. une sauvegarde partagée pour la course sur La Voie ;
3. les photos de profil.

Une piste possible : un petit backend (Firebase ou Supabase par exemple) qui remplace `claude.use("user")` et `claude.use("db")`, avec le même modèle de données.

## Version
À chaque modification, augmenter le même nombre dans `APPV` (`index.html`), `VERSION` (`sw.js`, `haiku-vN`) et `version.json`. Au lancement, l'appli se met à jour toute seule si `version.json` est plus récent (une tentative par version et par 5 min) ; sinon elle affiche un bandeau « Nouvelle version vN · Mettre à jour » quand `version.json` est plus récent ; le bouton « Mettre à jour · vN » en bas de l'accueil force la mise à jour.

## Duel Karmique
Sur La Voie, toucher le portrait d'un autre joueur ouvre sa carte avec le bouton rouge (épées) : pour 10 points, on le défie (`to` = joueur visé) ; un seul duel en attente par joueur visé (`duelBusy`). Chez lui, un nœud rouge qui pulse s'insère entre l'épreuve en cours et la suivante (`P.dpos` = étape au premier affichage) ; la suivante ne s'ouvre qu'après le duel. Épreuve « L'Ascension » : 5 mots mystères de 5 à 6 lettres (5, 5, 6, 6, 6 ; tirés d'après l'identifiant du duel, `ascWords`), une seule réserve de 20 essais pour toute la montée ; un mot non trouvé en 6 essais ou la réserve vide = perdu. Gagné +10 (compte aussi pour l'éveil des chakras), perdu −5, et ces 5 points vont au joueur qui a lancé le duel (`dG`) ; accepter puis fuir = perdu. Données synchronisées dans le joueur : `duels` (défis lancés), `dres` (résultats 1 / −1 / 0 en cours), `dsn` (annonces vues) ; le lanceur voit les résultats à l'accueil.

## Recueil et Cycles
- **Recueil** (bouton de l'accueil, écran `#rec`, `renderRec`) : mots trouvés par chapitre (`P.rec = {chapitre: [mots], j: [mots du jour]}`, `recWin` à chaque réussite, `recBuild` reconstruit d'après les étapes réussies au premier passage), « ? » pour les étapes restantes du cycle, toucher un mot = sa définition ; chapitre terminé = son haïku (`HAIKU`, 12 haïkus 5-7-5 écrits pour l'appli, `P.hk`).
- **Cycles** : La Voie terminée, « Renaître » (accueil ou bas de La Voie) remet les étapes à zéro avec de nouveaux mots (`P.cyc`, points des étapes passées gardés dans `P.ks`) ; épreuves plus dures (`hd()` : un essai de moins au cycle II, deux ensuite ; Sommet 3 essais ; Vitesse −15 % puis −30 %). Badge du cycle (II, III…) sur le portrait de La Voie. Synchronisation : le cycle le plus avancé fait foi pour les étapes (`mergeP`).

## Méditation (v50)
Bouton « Méditation » de l'accueil : mots de 5 à 7 lettres à l'infini, 6 essais chacun, sans points ni flamme. Une série s'arrête au premier mot perdu ; record de mots enchaînés par joueur (`P.med`, synchronisé, maximum). Les mots trouvés entrent dans la section « Méditation » du Recueil.

## Musiques (v54)
25 morceaux générés en WebAudio (`AMB`), un par moitié de chapitre + l'accueil, chacun avec un titre (`MT`), affiché quelques secondes en bas de l'écran quand il commence (`#mtl`). Style chillout varié : nappes et cloches, et pour la plupart une rythmique douce (`bpm`, `bt` = lofi, down, dub, soft, bossa, trip), une basse (`bs`), un piano électrique (`ky`) ou un arpège (`ar`). Récompense du chakra Plexus solaire « Fond et musique d'accueil » : choix de la musique de l'accueil (`P.opt.hm`) parmi les morceaux débloqués sur La Voie (`musList`).
- **Fond animé de l'accueil** (v78) : le fond dérive et zoome lentement (`hdrift`, 48 s) ; parallaxe selon l'inclinaison du téléphone (`deviceorientation`, `PX`, `pxLoop`) : fond, étoiles et menu bougent à des profondeurs différentes ; sans capteur, lente orbite automatique ; le menu flotte (`hfloat`). Zoom lent du fond (`hzoom`, ×1 → ×1,32 en 18 s, aller-retour) et du menu (×1,04). Coupé si « réduire les animations ».
- **Mot en cours repris** (v82) : quand l'appli passe en arrière-plan, la partie en cours est gardée (`hk_run`, `runSave` ; pas les tests, duels ni méditation) ; au relancement, elle est rouverte telle quelle (`runLoad`, 24 h au plus, chrono de Vitesse repris là où il était) avant l'accueil : un duel reçu entre-temps attend la fin du mot (il se présente à « Suivant » ou à l'accueil).
- **Chakra Bindu** (v83-84) : « Fond d'accueil » (Plexus solaire, 160 points) et « Musique d'accueil » (Bindu, 210 points, option `hm`) sont deux récompenses séparées ; chaque récompense a son propre nom de chakra. `awMig` décale une fois (`awv`) le compteur d'éveils `aw` des joueurs déjà au-delà, pour ne pas redonner les bougies.
- **Nouveaux chakras** (v85) : chaque récompense a son propre chakra, éveillé à un total de points (`CHK`, trié par seuil, clé `k`). Les éveils sont mémorisés par chakra (`P.awk`, migration `awMig` depuis l'ancien rang `aw`), ce qui permet d'intercaler de nouveaux chakras sans redonner les bougies (`cd`).
  Racine 30 (bol chantant) · Sacré 80 (pétales) · Plexus solaire 160 (fond d'accueil) · Bindu 210 (musique d'accueil) · Cœur 260 (2 bougies) · **Talu 330 : tuiles de lettres** (Lumière, Pierre, Bois, Papier de riz, Verre ; `opt.tl`, classes `tl-*` sur `<html>`, seulement les tuiles vides ou en cours d'écriture) · Gorge 400 (voix) · **Hara 480 : bouclier karmique** (refuser un duel une fois tous les 7 jours, `dres` = 2, le lanceur récupère sa mise `dR`, `P.shd`) · Troisième œil 580 (ciel étoilé) · **Soma 680 : thème de nuit** (`opt.nuit` → `data-theme=dark`) · Couronne 800 (aura) · **Akasha 950 : ciel vivant** (pluie, neige, lucioles, brume sur l'accueil, `opt.fx`, calque `#hfx`) · **Manas 1100 : jardin de haïkus** (Recueil : un élément par moitié de chapitre achevée, `garden`) · **Nirvana 1300 : portrait doré** (`opt.gold`, anneau doré visible par tout le groupe, `goldOf`).
- **En-têtes** : écrans du jeu, Recueil et Mode test : chevron rond en verre sombre (comme le chevron flottant), titre posé directement sur le fond.
- **Ascension** (v86) : chaque mot trouvé rend un essai à la réserve (`ascStep`, « +1 essai ») ; trouver un mot sur le dernier essai ne fait donc plus perdre la montée.

- **Chakra Chitta (1 200 points, v95) : style des images.** Choix Origami / Épuré / Rêverie dans l'écran des chakras (`P.opt.sty`). Images des anciens styles dans `bg/epure/` et `bg/reverie/` (liste `STYF`), `bgU(clé)` donne le chemin ; un chapitre sans image dans ce style garde l'image Origami. Ces images ne sont pas préchargées : le service worker les garde en cache dès qu'elles sont vues. Prompts des 16 images manquantes : `outils/haiku-prompts-styles-manquants.md`.

- **Télécharger une image (v97-v98).** L'image agrandie d'un chapitre (miniature sur La Voie) a un bouton « Télécharger » : lien de téléchargement dans le navigateur ; dans l'APK 1.2+, `window.HaikuNative.save(url, nom)` (DownloadManager, Images › Haiku) ; dans l'APK 1.1, le bouton demande de mettre l'appli à jour.

- **À deux (v100) : mot mystère coopératif entre deux téléphones du groupe.** Bouton « À deux » de l'accueil → choix d'un joueur qui a l'appli ouverte (présence du groupe, `UID[joueur]` = son téléphone) → invitation ; l'invité la voit en 5 s au plus (petit relevé du champ `coop` de chaque téléphone), « Jouer » / « Non merci ». L'hôte tire un mot (liste du mot du jour) ; grille commune de 8 essais, le premier joueur alterne à chaque partie (v104 : l’hôte commence les parties impaires, l’invité les paires, `coMyTurn`) ; on voit les lettres que l'autre tape (cases en pointillés) puis ses essais validés en couleurs. Pendant la partie, chaque téléphone relit celui de l'autre toutes les 1,2 s et republie son état toutes les 5 s (présence) ; 40 s sans signe = « a quitté la partie ». Fin : l'hôte peut « Rejouer ensemble ». Échanges : champ `coop` du document de chaque téléphone (`families/HK…/devices/{uid}`), écrit seul (`updateMask`), la synchronisation habituelle n'écrit plus que `ts` et `data`. Points (v101) : partie gagnée = 3 points en 3 essais au plus, 2 jusqu’à 5, sinon 1 (perdue : 0), pour chacun des deux joueurs, sur son téléphone (`P.co = {sid-gn: points}`, fusionné par maximum, compté dans `earned`). Pas de Recueil. Grille (v103) : cases à la taille normale (calculée sur 6 lignes), la grille des 8 essais défile au doigt (`#board.scr`), la ligne en cours reste en vue (`coScroll`) et le bandeau « À toi » reste fixé en haut.

- **Défi (v105)** : même invitation que À deux (le joueur choisi doit avoir l'appli ouverte), même mot pour les deux, mais chacun sa grille de 6 essais ; à droite de chaque ligne, la progression de l'adversaire en petits carrés de couleur, sans les lettres (`vsMini`). Le premier qui trouve gagne (heure de l'essai gagnant ; une victoire est confirmée quand l'autre téléphone a publié après elle, 8 s au plus) ; si aucun ne trouve : égalité. Points pour le gagnant seulement : 3 / 2 / 1 selon ses essais (`P.co`). L'hôte peut lancer un « Nouveau défi ». Code : `CO.vs`, `G.vs`, `vsSync`, `vsEnd`. Accueil : sous La Voie, deux cartes plus petites dans le même style, « À deux » et « Défi » (`.hc`), à la place de l'icône « À deux » de la rangée du bas.

- **Trophées (v106)** : troisième carte sous La Voie (« Trophées · Classement ») → écran `#tro` (`renderTro`) : classement des joueurs du groupe en **Défi** (gagnés / perdus / nuls, `P.vr = {partie: 1 | -1 | 0}` enregistré à la fin de chaque défi, `P.vrp` = adversaire, fusionné entre téléphones) et en **Duel Karmique** (gagnés / perdus d'après `P.dres`), médailles or / argent / bronze, joueur actif entouré ; puis « Tes face-à-face » (score en Défi contre chaque adversaire). Les défis joués avant la v106 ne sont pas comptés.

- **v107** : accueil simplifié (à la demande de l'utilisateur) : boutons « Continuer » et « Méditation » retirés ; « Trophées » devient un bouton rond à la suite de « Mot du jour » et « Recueil » (`#trob`) ; sous La Voie, seulement les cartes « À deux » et « Défi ». Le mode Méditation (`startMed`) reste dans le code, sans accès depuis l'accueil.

- **v108** : flou de l'image de fond des cartes de chapitre de La Voie divisé par 2 (`.chap.cbg::before`, 16 px → 8 px), à la demande de l'utilisateur.

- **v109** : flou du fond des cartes de chapitre de La Voie encore divisé par 2 (8 px → 4 px), à la demande de l'utilisateur.

- **v110** : Duel Karmique, appli fermée pendant la montée = plus de défaite : rien n'est enregistré au début de la montée (`ascGo`), le duel revient à la prochaine ouverture ; les anciens duels « en cours » (`dres = 0`, comptés comme perdus) sont effacés et redeviennent à faire (`awMig`, `mergeP`). Fuir avec le bouton retour reste une défaite.

- **v111** : Duel Karmique, un seul duel par jour envoyé à un même joueur (`duelToday` : un duel de `P.duels` vers ce joueur daté d'aujourd'hui ; message « Tu as déjà défié … aujourd'hui »).
