# FIL D'OR — Application Atelier de Couture (PWA)

Application web progressive (**Progressive Web App**) installable sur **téléphone (Android & iPhone)** et **ordinateur (Windows, macOS, Linux)**, conçue pour une couturière indépendante ou un petit atelier de couture (**Homme, Femme & Enfant**).

## Fonctionnalités incluses

- **Accueil éditorial** : bannière atelier plein écran, indicateurs cliquables (reste à encaisser, encaissé, commandes actives, rendez-vous), cartes **Femme / Homme / Enfant**, livraisons prioritaires et aperçu agenda.
- **Clients & Mesures (Homme, Femme, Enfant)** : recherche instantanée, filtres par univers et VIP, schémas de silhouette dédiés (**Femme / Homme / Enfant**), champs de mesures adaptés en `cm`, historique versionné et contact WhatsApp / Appel.
- **Commandes & Statuts** : pipeline interactif en 5 étapes (`Reçue → Coupe → Couture → Essayage → Prête` + `Livrée`), copie figée des mesures à la création, compteurs d’échéance (`Retard`, `Aujourd'hui`, `Demain`, `J-x`), garde-fou si livraison avec solde impayé, reçus imprimables.
- **Caisse & Paiements (FCFA)** : ventilation **Wave, Orange Money, MTN MoMo, Moov Money, Espèces**, suivi des soldes dus, mode discret (icône œil pour masquer les montants), reçus partageables sur WhatsApp.
- **Agenda & Studio WhatsApp** : ruban hebdomadaire avec repères visuels, validation des demandes clients en ligne, 4 modèles de messages WhatsApp préremplis et personnalisables.
- **Catalogue & Tissus** : lookbook **Modèles** et stock **Tissus** filtrables par **Femme / Homme / Enfant**, ajout de nouveaux modèles avec compression automatique des photos (`< 300 Ko`).
- **Espace Cliente (sans téléchargement)** : prévisualisation du suivi en direct d’une commande (`#CMD`) et formulaire public de prise de rendez-vous relié à l’Agenda.
- **Installation PWA & Offline-First** : `manifest.webmanifest`, `sw.js` (cache complet pour usage hors-ligne), icônes `192×192`, `512×512` et `apple-touch-icon`, sauvegarde/importation JSON.

## Structure du projet

```
fil-dor/
├── index.html
├── manifest.webmanifest
├── sw.js
├── css/
│   └── styles.css
├── js/
│   ├── app.js
│   ├── icons.js
│   ├── store.js
│   └── views.js
├── icons/
│   ├── icon-192.png
│   ├── icon-512.png
│   └── apple-touch-icon.png
└── images/
    ├── hero.jpg
    ├── femme-wax.jpg
    ├── femme-dentelle.jpg
    ├── homme-bazin.jpg
    ├── enfant-ceremonie.jpg
    └── tissus.jpg
```

## Déployer & installer sur téléphone / ordinateur

- **Lien direct HTTPS (GitHub Pages)** : https://paterne2588-dotcom.github.io/fil-dor/
- **Dépôt GitHub** : https://github.com/paterne2588-dotcom/fil-dor

Vous pouvez aussi héberger le dossier `fil-dor/` sur **Netlify Drop** (`https://app.netlify.com/drop`), **Vercel** ou **Cloudflare Pages** (aucune étape de compilation nécessaire).

### Installation utilisateur

- **Android (Chrome)** : ouvrir le lien → Menu `⋮` → *Installer l’application*.
- **iPhone / iPad (Safari)** : ouvrir le lien → bouton *Partager* → *Sur l’écran d’accueil*.
- **Ordinateur (Chrome / Edge)** : cliquer sur l’icône d’installation dans la barre d’adresse (ou le bouton *Installer FIL D'OR* dans le menu de gauche).

## Lancement local (développement)

```bash
cd fil-dor
python3 -m http.server 4173
```

Puis ouvrir `http://localhost:4173`.
