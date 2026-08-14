# GEC-CI Pro — Application réelle de traçabilité & conformité

Application complète et fonctionnelle pour GROUPE EXPERTISE CONSULTING – CI, conforme au
Manuel Opérationnel et aux Annexes A à F. Contrairement à la première version (démonstration
en mémoire de navigateur), celle-ci est **connectée à une vraie base de données persistante**
et **fonctionne réellement hors-ligne** avec synchronisation différée.

## Ce qui a changé par rapport à la version précédente

| | Version précédente | Cette version |
|---|---|---|
| Données | En mémoire du navigateur (perdues à la fermeture) | PostgreSQL + PostGIS, persistantes |
| Zones réglementées | Calcul JavaScript simulé | Vraies géométries PostGIS, requêtes `ST_Contains` |
| Hors-ligne | Non | Oui — file d'attente IndexedDB + `POST /api/sync` |
| Authentification | Aucune | JWT + rôles (admin / agent / pme) |
| Certificats | Numérotation locale | Numérotation séquentielle centralisée côté serveur, vérification publique par QR |
| Architecture | 1 fichier HTML | Backend Node.js/Express + Frontend PWA installable |

## Architecture

```
gecci-pro-app/
├── docker-compose.yml       ← démarre tout en une commande
├── backend/                 ← API Node.js/Express + PostgreSQL/PostGIS
│   ├── server.js            ← toutes les routes API (Annexe F.7)
│   ├── schema.sql           ← modèle de données (Annexe F.3)
│   ├── seed.js               ← charge le dossier pilote OUATTARA + zones réelles
│   └── db.js
└── frontend/                ← PWA (Progressive Web App) — installable sur mobile
    ├── index.html, app.js, idb.js, sw.js, manifest.json
    └── react.js, react-dom.js, babel.js, tailwind.min.css (autonomes, aucune dépendance internet)
```

- **Backend** : Node.js/Express, PostgreSQL 16 + extension PostGIS 3.4 (moteur géospatial réel :
  `ST_Contains` vérifie si un point GPS tombe dans une zone interdite — forêt classée, réserve OIPR,
  servitude de cours d'eau, zone tampon, domaine public). JWT pour l'authentification, RBAC (Annexe F.8).
- **Frontend** : Progressive Web App (PWA) — s'installe sur l'écran d'accueil d'un téléphone Android
  ou iOS comme une vraie application, fonctionne hors-ligne (Service Worker + IndexedDB), se
  synchronise automatiquement au retour du réseau (Annexe F.1).

### Pourquoi une PWA plutôt que Flutter/React Native compilé ?

Le cahier des charges (Annexe F.10) recommande Flutter ou React Native. Dans cet environnement de
développement, je ne peux ni publier sur le Play Store / App Store, ni tester une compilation native
sur un vrai téléphone. La PWA livrée ici est le choix le plus honnête pour un résultat **réellement
utilisable immédiatement** : elle s'installe comme une application, fonctionne hors-ligne, et tourne
sur n'importe quel smartphone Android ou iPhone via le navigateur — sans rien à installer depuis un
store. Si vous voulez ensuite une vraie application native (icône Play Store, notifications push,
accès plus poussé au capteur GPS), cette PWA peut être encapsulée avec **Capacitor** (outil qui
transforme une PWA existante en projet Android Studio / Xcode) en une à deux journées de travail
supplémentaires — le code métier n'a pas besoin d'être réécrit.

## Démarrage rapide (avec Docker — recommandé)

Prérequis : Docker et Docker Compose installés sur votre machine ou votre serveur.

```bash
cd gecci-pro-app
docker compose up -d --build
```

Puis, une seule fois, chargez les données pilotes (dossier OUATTARA Mamadou + zones réglementées réelles) :

```bash
docker compose exec backend node seed.js
```

L'application est accessible sur :
- Frontend (PWA) : http://localhost:8080
- API backend : http://localhost:4000/api

Comptes de démonstration (mot de passe `gecci2026` pour tous) :
- `admin@gecci.ci` — Administrateur GEC-CI (accès complet)
- `agent.nawa@gecci.ci` — Agent terrain GEC-CI
- `ouattara@gecci.ci` — Utilisateur PME (Menuiserie-Scierie OUATTARA)
- `kone@gecci.ci` — Utilisateur PME (Atelier Koné Menuiserie)

**Important — sécurité avant mise en production** : changez le mot de passe de tous les comptes,
changez `JWT_SECRET` dans `docker-compose.yml`, et changez le mot de passe PostgreSQL par défaut
(`gecci_pro_2026`) avant toute utilisation avec de vraies données clients.

## Démarrage sans Docker (installation manuelle)

### 1. Backend

```bash
cd backend
npm install
# assurez-vous qu'un serveur PostgreSQL 16+ avec l'extension postgis est accessible
# éditez .env avec les identifiants de votre base
node seed.js       # crée le schéma + charge les données pilotes (une seule fois)
node server.js      # démarre l'API sur le port 4000
```

### 2. Frontend

Le frontend est un ensemble de fichiers statiques (aucune compilation nécessaire) :

```bash
cd frontend
python3 -m http.server 8080
# ou : npx serve -p 8080
```

Ouvrez http://localhost:8080 dans votre navigateur. Pour un accès depuis un téléphone sur le
terrain, servez ce dossier depuis un vrai serveur web (nginx, Apache, ou un hébergeur statique)
accessible depuis le réseau mobile, et renseignez son adresse dans Paramètres → Serveur GEC-CI Pro,
ou modifiez `window.GECCI_API_BASE` dans `index.html`.

## Installer l'application sur un téléphone (PWA)

1. Ouvrez l'adresse du frontend dans Chrome (Android) ou Safari (iPhone).
2. Menu du navigateur → **« Ajouter à l'écran d'accueil »** (ou **« Installer l'application »**
   si Chrome le propose automatiquement).
3. L'icône GEC-CI Pro apparaît comme une application normale. Elle fonctionne hors-ligne pour
   la capture GPS et la création d'arbres (Annexe F.1) ; les autres actions nécessitent une
   connexion pour l'instant (voir « Limites connues » ci-dessous).

## Ce qui est réellement implémenté (testé de bout en bout dans cet environnement)

- Authentification JWT + 3 rôles (admin, agent, pme) avec restriction d'accès réelle par rôle
- Moteur géospatial PostGIS réel : test `ST_Contains` d'un point GPS contre 6 zones réglementées
  géoréférencées (forêt classée, réserve OIPR, périmètre de reboisement, zone tampon, servitude
  de cours d'eau, domaine public) — blocage automatique testé et vérifié
- Cycle complet : création de site → accord foncier → nouvel arbre avec vérification GPS →
  5 phases de transformation verrouillées séquentiellement → transaction → certificat d'origine
  avec numérotation séquentielle centralisée côté serveur et signature — testé de bout en bout
- **Mode hors-ligne réel testé** : création d'un arbre en coupant la connexion réseau → l'app
  enregistre dans IndexedDB → reconnexion → bouton « Synchroniser » → l'arbre apparaît dans la
  base PostgreSQL avec son identifiant de synchronisation (`client_uuid`), preuve que le cycle
  différé fonctionne réellement (pas une simulation)
- Vérification publique d'un certificat par son numéro (endpoint sans authentification, pour un
  usage futur de scan QR lors d'un contrôle routier)
- Facturation, formules tarifaires, journal d'audit horodaté — tous branchés sur la vraie base

## Limites connues de cette version pilote (à ne pas dissimuler)

- **Hors-ligne partiel** : seule la création d'un arbre (l'action la plus critique sur le terrain,
  celle qui doit fonctionner sans réseau selon le Manuel §7.1) passe par la file d'attente
  hors-ligne dans cette version. La validation des phases, la création de client/site, et les
  transactions nécessitent une connexion. Étendre la file d'attente aux autres actions est un
  travail mécanique de quelques jours sur la base déjà posée (`POST /api/sync` accepte déjà
  plusieurs types d'événements, il suffit d'en ajouter).
- **QR code** : c'est un rendu graphique illustratif (grille déterministe), pas un vrai encodage
  QR scannable. Pour un vrai QR scannable et signé numériquement (Annexe C.5), il faut intégrer
  une bibliothèque de génération QR (`qrcode` côté serveur) — non incluse ici pour rester dans le
  temps imparti, mais l'endpoint de vérification publique (`GET /api/certificats/:numero/verifier`)
  qu'un QR pointerait est déjà fonctionnel.
- **Couches SIG des zones** : les 6 zones chargées sont des polygones de démonstration
  géoréférencés dans la bonne région (Nawa/Côte d'Ivoire), pas les vraies couches officielles
  SODEFOR/OIPR. En production, il faut importer les vrais fichiers GeoJSON/Shapefile de ces
  organismes (Annexe F.5) — la table `zones_reglementees` et l'import PostGIS sont prêts à les
  recevoir tels quels.
- **Hébergement** : cette application tourne actuellement dans un environnement de développement
  temporaire. Pour un accès permanent depuis le terrain, il faut la déployer sur un vrai serveur
  (VPS, cloud) avec un nom de domaine et un certificat HTTPS — indispensable pour qu'un
  Service Worker fonctionne correctement en dehors de `localhost`.
- **Synthèse vocale hors-ligne** (Annexe F.6, module IA vocal pour utilisateurs non-lettrés) n'est
  pas encore intégrée dans cette version ; la version précédente utilisait la synthèse vocale du
  navigateur (qui nécessite une connexion sur la plupart des appareils). Un moteur TTS/STT
  réellement embarqué et hors-ligne est un chantier séparé, comme indiqué à l'Annexe F.9 (phase V2).

## Prochaines étapes suggérées

1. Déployer sur un vrai serveur (je peux vous accompagner sur le choix : VPS mutualisé à partir de
   ~5 000 FCFA/mois suffit largement pour démarrer avec quelques dizaines de PME).
2. Étendre la file d'attente hors-ligne aux autres actions terrain.
3. Intégrer une vraie génération de QR code scannable et signé.
4. Importer les vraies couches SIG SODEFOR/OIPR quand vous les obtiendrez de vos partenaires
   institutionnels.
5. Si vous voulez une icône sur le Play Store / App Store : encapsuler cette PWA avec Capacitor.
