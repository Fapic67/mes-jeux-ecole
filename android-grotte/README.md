# Until Dark, appli Android (APK)

Projet Capacitor 8 qui affiche https://fapic67.github.io/mes-jeux-ecole/grotte/ : le jeu se met à jour tout seul, l'APK n'est à refaire que pour l'icône, le nom ou le code Android.

- Paquet `io.github.fapic67.grotte` (à ne jamais changer), aucun plugin. `MainActivity` : plein écran, paysage, écran toujours allumé, son sans toucher, bouton retour → `window.grBack()` du jeu.
- Clé de signature propre à l'appli (`last-lamp.jks`, alias `lastlamp`), gardée par l'utilisateur, **jamais dans le dépôt**.
- Compiler : `npm install`, `npx cap sync android`, `cd android && ./gradlew assembleRelease` (SDK 36), puis `zipalign` et `apksigner`. Avant une nouvelle version, augmenter `versionCode` et `versionName` dans `android/app/build.gradle`.
- Publié : `telechargement/until-dark.apk`.
