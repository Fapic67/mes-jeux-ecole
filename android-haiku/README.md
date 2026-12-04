# Haïku — appli Android (APK)

Projet Capacitor 8 : l'appli affiche le site https://fapic67.github.io/mes-jeux-ecole/haiku/ .
Le jeu se met donc à jour tout seul, sans nouvel APK. Il faut seulement refaire l'APK pour changer l'icône, le nom ou les plugins.

- Paquet : `io.github.fapic67.haiku` · nom : Haïku · icône du lotus (déjà générée dans `android/app/src/main/res/mipmap-*`).
- Plugins : `@capacitor-community/text-to-speech` (la voix qui dit le mot trouvé) et `@capacitor/app` (bouton retour du téléphone).

## Compiler (une seule fois, environ 20 minutes la première fois)

### 1. Installer les outils
- **Node.js** (version LTS) : https://nodejs.org
- **Android Studio** : https://developer.android.com/studio (il installe aussi le SDK Android et Java). Ouvre-le une première fois et laisse-le finir ses téléchargements.

### 2. Préparer le projet
Dans un terminal, dans le dossier du dépôt `mes-jeux-ecole` à jour (`git pull`) :

```
cd android-haiku
npm install
npx cap sync android
npx cap open android
```

La dernière commande ouvre le projet dans Android Studio. Attends la fin de la barre « Gradle sync » en bas.

### 3. Créer l'APK signé
1. Menu **Build → Generate Signed App Bundle or APK…** → **APK** → Next.
2. **Key store path → Create new…**
   - Fichier : par exemple `haiku.jks`, **en dehors du dépôt** (dans tes documents).
   - Choisis un mot de passe, alias `haiku`, ton nom dans « First and Last Name ».
   - **Garde ce fichier et le mot de passe précieusement** : sans eux, impossible de publier une mise à jour de l'APK (il faudrait désinstaller puis réinstaller l'appli). Ne le mets jamais dans le dépôt.
3. Next → **release** → **Create**.
4. L'APK est dans `android-haiku/android/app/release/app-release.apk`.

### 4. Le publier
Copie `app-release.apk` dans `telechargement/haiku.apk` du dépôt, puis commit et push (ou envoie-le à Claude dans une session).
Il sera téléchargeable à : https://fapic67.github.io/mes-jeux-ecole/telechargement/haiku.apk

## Installer sur un téléphone
1. Ouvre l'adresse ci-dessus sur le téléphone, télécharge le fichier.
2. Ouvre-le ; Android demande d'autoriser l'installation depuis ce navigateur (« sources inconnues ») : accepte, puis **Installer**.
3. **Les données de l'APK sont séparées de la version installée depuis Chrome** : dans l'APK, rejoins le groupe (« Jouer à plusieurs téléphones » → code → Rejoindre) pour retrouver la progression, puis désinstalle la version Chrome si tu veux.
