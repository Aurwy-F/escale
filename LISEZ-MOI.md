# Escale

Carnet de voyage pour téléphone. Les données restent sur l'appareil.

## Lancer sur l'ordinateur

    npm install
    npm run build
    npm run preview

## Mettre sur le téléphone

Héberge le contenu du dossier `dist` sur un site en HTTPS, ouvre l'adresse sur le téléphone,
puis « Ajouter à l'écran d'accueil ». Ouvre l'app une fois en ligne : elle marche ensuite hors ligne.

## Fiches destination

Visa et activités : `src/data.ts`, vérifiés le 26/12/2026. Les règles changent : revérifie avant de réserver.

Vols, arrivée et hôtels : `src/practical.ts`, relevés le 26/12/2026. Ce sont des repères, ils ne se mettent pas à jour seuls.

Photos : `public/photos`, issues de Wikimedia Commons. Les auteurs et licences sont dans `public/photos/credits.json` et affichés dans les réglages de l'app.
