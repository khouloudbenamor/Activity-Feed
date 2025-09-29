# Activity Feed — README

Un mini-projet **Next.js + React + TypeScript** qui affiche un **journal d’activités** (Activity Feed) avec **barre de filtres**, **tri**, **pagination** et **synchro URL**.  
Objectif : répondre aux *jobs-to-be-done* (debug, compliance, audit, vérification de changements…).

---

## ⚙️ Technologies & versions

- **Next.js** `14.2.4` (dossier `pages/`, API Routes)
- **React** `18.2.0` (hooks, composants contrôlés, `memo`)
- **TypeScript** `5.4.5` (types stricts)
- **Node.js** ≥ `18` recommandé

---

##  Démarrage

```bash
npm i
npm run dev
# http://localhost:3000
```

Build & run prod :
```bash
npm run build
npm start
```

---

## 🗂️ Architecture

```
activity-feed-full/
├─ pages/
│  ├─ index.tsx                 # Page principale (CSR + URL sync)
│  └─ api/
│     ├─ activities.ts          # GET filtré/trié/paginé + options (server)
│     └─ websites/[id].ts       # GET nom du website par id (mock server)
├─ components/
│  ├─ ActivityList.tsx          # Liste d’items + tooltip payload
│  ├─ FilterBar.tsx             # Barre de filtres complète (desktop)
│  ├─ Pagination.tsx            # Pagination (page / pageSize)
│  ├─ StatusPill.tsx            # Badge SUCCESS/FAILED/IN PROGRESS
│  ├─ InfoTooltip.tsx           # Tooltip (payload) en CSS (hover)
│  └─ filters/
│     ├─ Search.tsx
│     ├─ Select.tsx             # Select générique (string | number)
│     ├─ Status.tsx             # Select typé Activity['status']
│     ├─ DateRange.tsx
│     ├─ SortDropdown.tsx
│     ├─ RuleSelect.tsx
│     └─ CacheState.tsx
├─ lib/
│  ├─ types.ts                  # Types TS (Activity, Filters, ApiResponse…)
│  ├─ url.ts                    # toQuery(...) & parseNumber(...)
│  └─ utils.ts                  # helpers (humanize, pretty)
├─ public/
│  └─ activities.json           # Données mockées
├─ styles/
│  └─ globals.css               # Styles simples (desktop ≥ 1280px)
├─ package.json, tsconfig.json, next.config.js, ...
```

> Astuce : vous pouvez ajouter un `lib/constants.ts` (routes, labels, formats, defaults) pour centraliser les constantes globales.

---

## 🧩 Fonctionnalités

### Filtres & recherche
- **Search** : recherche full-text sur `subject`, `type`, `description`, `user.name`,  `supportTicket` *(extensible à `information.detailsType`)*.
- **Status** : `COMPLETED` / `FAILED` / `IN_PROGRESS`.
- **Subject** (ex: CACHE, DNS…).
- **Type** (ex: UPDATE, DELETE…).
- **Website** par **ID** (`websiteId=2`) avec affichage du **nom** via `GET /api/websites/:id`.
- **DateRange** absolu : deux champs `datetime-local` → filtre sur `createdAt` (de… à…).
- **Rules** : dropdown des `match` trouvés dans `information.diff.before/after.rules`.
- **CacheState** : `Tous` / `Désactivé` / `Activé` (déterminé côté serveur par comparaison `before`/`after`, y compris désactivation **globale**).
- **Sort** : `sortBy = createdAt | updatedAt` + `order = asc | desc`.
- **Pagination** : `page` & `pageSize` (12 / 25 / 50).

### Synchro URL
Toutes les sélections sont encodées dans l’URL pour partage/reload (ex.  
`?q=dns&status=FAILED&websiteId=2&rulePath=/images/*&cacheState=disabled&sortBy=updatedAt&order=desc&page=2&pageSize=25`).

### Affichage
- **Heures locales** (UX) ou **UTC** (audit) — cf. section “Dates”.
- **Tooltip payload** (icône “i”) : affiche une boîte lisible des champs simples du `payload` (ex: `recordType: A`, `host: www`, …).
- **Badges** de statut : SUCCESS / FAILED / IN PROGRESS.

---

##  Couverture des *jobs-to-be-done*

- **Vérifier qu’un changement client est bien passé**  
  → Filtrer **websiteId** + **Subject/Type** + **Status=COMPLETED**, trier par **updatedAt desc**.

- **Identifier rapidement un échec pour débloquer une mise en production**  
  → **Status=FAILED**, + éventuellement **DateRange** et **websiteId**.

- **Debug “503 depuis 15 min”**  
  → **DateRange** précis (sur la fenêtre de 15 min) + **websiteId** + **Subject/Type** pertinents.

- **Compliance : prouver désactivation d’une règle cache avant campagne**  
  → **RuleSelect** (chemin) + **CacheState=Disabled** + **DateRange** avant la campagne.

- **Audit : reconstituer le fil d’événements avant incident**  
  → **DateRange** autour de l’incident + **Sort** par `createdAt asc` pour la chronologie.

- **Douleurs** (“échecs noyés” / “plage de dates précise”)  
  → **Status=FAILED** + **DateRange** absolu.

---

##  API (contrat & paramètres)

### `GET /api/activities`
**Query params pris en charge :**
- `q`: string — recherche (subject, type, description, user)
- `status`: `COMPLETED|FAILED|IN_PROGRESS`
- `subject`: string exact
- `type`: string exact
- `websiteId`: number
- `fromTs` / `toTs`: timestamps (ms, filtre sur `createdAt`)
- `rulePath`: string (ex: `/images/*`)
- `cacheState`: `all|disabled|enabled`
- `sortBy`: `createdAt|updatedAt` (défaut: `updatedAt`)
- `order`: `asc|desc` (défaut: `desc`)
- `page`: number (défaut: 1)
- `pageSize`: number (défaut: 12, max 200)

**Réponse :**
```ts
{
  items: Activity[],
  total: number,
  options: {
    statuses: Activity['status'][],
    subjects: string[],
    types: string[],
    websiteIds: number[],
    rules: string[]
  }
}
```

### `GET /api/websites/:id`
Renvoie le **nom** du site pour un `websiteId` (mock) :
```json
{ "id": 2, "name": "Website 2" }
```

---

##  Détails techniques

- **TypeScript strict** : `lib/types.ts` définit `Activity`, `Filters`, `ApiResponse`, etc.
- **Select générique** (`components/filters/Select.tsx`)  
  Accepte `string[]` ou `{ value: number|string, label: string }`.  
  Pour Website : `valueType="number"` → renvoie un **number** (ID).
- **Status typé** (`components/filters/Status.tsx`)  
  Props typées sur `Activity['status']` → plus de cast `unknown`.
- **Rules + CacheState côté serveur**  
  La logique (diff `before/after`, TTL=0, `enabled:false`, `cache→bypass`, disparition de la règle, **globale** `enabled:true → false`) est calculée dans `pages/api/activities.ts`.  
  Le front ne fait que sélectionner `rulePath` + `cacheState`.
- **Pagination serveur** : calcule `total` puis applique le `slice` selon `page` / `pageSize`.
- **Synchro URL** : `lib/url.ts` construit un querystring **propre** (on évite d’écrire les valeurs par défaut).
- **Performances UI** : composants de filtres simples, contrôlés et `memo` pour limiter les rerenders.

---

##  Dates : locale vs UTC

Les données sont en ISO (UTC).  
**Affichage en heure locale** (recommandé UX) dans `ActivityList.tsx` :

```ts
const fmtLocal = (iso: string) =>
  new Intl.DateTimeFormat(undefined, {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: false,
  }).format(new Date(iso));

// Usage
Créé: {fmtLocal(a.createdAt)} | Maj: {fmtLocal(a.updatedAt)}
```

> Pour un affichage **UTC** (audit strict), ajoute `timeZone: 'UTC'` aux options.

---

##  Scénarios d’utilisation

- **Échecs récents sur Website 3** : `status=FAILED`, `websiteId=3`, `sortBy=updatedAt`, `order=desc`.
- **Prouver désactivation cache `/images/*` avant campagne** :  
  `rulePath=/images/*`, `cacheState=disabled`, + `fromTs`/`toTs` couvrant la période.
- **Chronologie avant incident** : `websiteId=1`, `fromTs`/`toTs` autour de l’heure d’incident, `sortBy=createdAt`, `order=asc`.

---

## 📜 Commandes NPM

- `npm run dev` : dev server (HMR)
- `npm run build` : build production
- `npm start` : serveur de prod Next.js

---

## ⚠️ Limites & pistes V2

**Limites (V1)**

1- Catalogue d’IDs partiel : seul websiteId est résolu en nom (mock). userId, projectId, applicationId restent bruts.

2- Filtres dispersés : plusieurs contrôles visibles en même temps.

3- Pas de filtre “ticket” : on ne peut pas cibler rapidement un supportTicket.

4- Pas de visualisation : liste uniquement, aucune vue synthétique.

**Pistes V2**

1- Généraliser la résolution d’IDs : ajouter des endpoints pour users, projects, apps (même principe que websites)

2- Filter Builder : regrouper tous les filtres dans un seul dropdown avec choix des filtres à ajouter (plus compact).

3-Filtre par ticket : champ dédié ticket (ex: SUP-1749) en plus de la recherche texte.

4- Charts : petit bloc “Overview” (compte par statut, timeline d’événements) pour visualiser tendances & pics rapidement.
---

## 💡 Conseils

- Centraliser les valeurs par défaut & labels dans `lib/constants.ts` (optionnel).
- Conserver `package-lock.json`/`yarn.lock` au repo pour des builds reproductibles.
- `.gitignore` classique Next/Node (node_modules, .next, logs, env, caches…).