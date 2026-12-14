# NOURIA

Application web progressive en français pour la lecture du Coran, les horaires de prière, les invocations et l’apprentissage.

## Lancer l’application

1. Installer Node.js LTS.
2. Ouvrir ce dossier dans VS Code.
3. Dans un terminal, exécuter :

   ```sh
   npm install
   npm run dev
   ```

4. Ouvrir l’adresse locale affichée par Vite.

Pour vérifier la version de production :

```sh
npm run build
npm run preview
```

## Installation et mode hors ligne

NOURIA peut être installée depuis le menu du navigateur lorsque le site est servi en HTTPS.

- Android/Chrome : menu ⋮, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».
- iPhone/Safari : bouton Partager, puis « Sur l’écran d’accueil ».

Au premier chargement, l’application met en cache ses pages, styles, scripts et icônes. Les données consultées sont mises en cache avec une stratégie réseau d’abord, cache ensuite. Les fichiers audio ne sont pas téléchargés automatiquement : sur « Écouter le Coran », choisir une sourate puis utiliser « Télécharger pour écouter sans internet ». La liste « Téléchargements » permet de les supprimer. Une bannière apparaît lorsque l’appareil est hors ligne.

L’écoute sans connexion suppose que le navigateur autorise le téléchargement du fichier audio et que la sourate a été téléchargée à l’avance.

## Déploiement sur GitHub Pages

1. Créer un dépôt GitHub nommé `nouria`. Pour une publication gratuite sur GitHub Pages, le dépôt doit être public.
2. Dans un terminal ouvert **dans le dossier NOURIA**, initialiser et pousser le projet :

   ```sh
   git init
   git add .
   git commit -m "Publier NOURIA"
   git branch -M main
   git remote add origin https://github.com/Ramuo224/nouria.git
   git push -u origin main
   ```

   Ces commandes sont à lancer une seule fois. Si le dossier a déjà un dépôt Git configuré, ne pas refaire `git init` ni `git remote add`.
3. Vérifier que `base` dans `vite.config.js` vaut `/nouria/`, puis installer les dépendances et publier :

   ```sh
   npm install
   npm run deploy
   ```

   La commande crée ou met à jour la branche `gh-pages`.
4. Dans les paramètres du dépôt GitHub, ouvrir **Settings → Pages** et sélectionner la branche `gh-pages` comme source.
5. Après la publication, ouvrir `https://ramuo224.github.io/nouria/` sur le téléphone pour installer l’application.

Le `.gitignore` du projet exclut les dépendances, le build, le PDF du cahier des charges et le dossier `image/` (non utilisé par l’application).

Sur Android, ouvrir le menu ⋮ puis « Installer l’application » ou « Ajouter à l’écran d’accueil ». Sur iPhone, utiliser **Partager → Sur l’écran d’accueil**. L’icône NOURIA sera alors ajoutée aux applications de l’appareil.

## Aperçu des écrans

- Accueil : fond vert profond, accents dorés, cartes de navigation et résumé des prières.
- Coran : liste des sourates, texte arabe et traduction, lecteur continu avec repères de versets.
- Apprendre et Espace Enfants : progression, mémorisation, quiz sourcés et coloriage tactile.
- Invocations et pratique : fiches avec références consultables et compteurs enregistrés sur l’appareil.

## Sources et contenu

Les textes coraniques et les horaires viennent des services Al Quran Cloud et Aladhan. Les références de hadith renvoient à leur page exacte sur Sunnah.com. Les contenus religieux sont limités aux passages cités ; les questions particulières ou divergences d’école doivent être adressées à une personne qualifiée.

Les API et fichiers audio sont des services tiers : vérifier leurs conditions d’utilisation avant toute diffusion publique.
