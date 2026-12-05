# Guide du front (React)

Pour la personne qui construit l'interface dans `web/`. Lisez d'abord `docs/conventions.md` (rôles, routes, modèles) : ce guide en est la suite côté interface.

**Règle d'or : le back est la référence.** Il décide des données, des noms de champs et des droits, et il est déjà écrit et testé. Si une route ne répond pas comme écrit ici, le README du service concerné a raison : prévenez la personne qui l'a écrit, et corrigez ce guide. Si vous avez besoin d'une donnée qui n'existe pas, ne l'inventez pas : demandez-la.

## 1. Ce que le front doit faire

Deux parties dans la même application :
- **Le site public** (sans connexion) : présenter l'association, montrer les campagnes avec leur progression, les annonces, les missions terminées, le lien TikTok.
- **L'espace de gestion** (avec connexion) : la trésorière, la secrétaire et la présidente (admin) gèrent campagnes, sommes reçues, missions, dépenses, comptes rendus et comptes.

L'interface est en **anglais** (décision du groupe). Le code aussi.

## 2. Mise en route

Depuis la racine du dépôt :

```bash
npm create vite@latest web -- --template react
cd web
npm install
npm install react-router-dom
npm run dev          # http://localhost:5173
```

Créez `web/.env` (jamais envoyé sur GitHub) et `web/.env.example` (envoyé, avec les mêmes lignes) :

```
VITE_AUTH_URL=http://localhost:4001
VITE_FUNDRAISING_URL=http://localhost:4002
VITE_MISSIONS_URL=http://localhost:4003
VITE_PORTAL_URL=http://localhost:4004
```

Avec Vite, une variable doit commencer par `VITE_` et se lit avec `import.meta.env.VITE_AUTH_URL`. **N'écrivez jamais `localhost:4001` en dur dans le code** : si une adresse change, il suffit de modifier le `.env`.

Pour tester, il faut MongoDB et les services qui tournent (chacun dans son terminal : `npm install`, un `.env` copié depuis `.env.example`, puis `npm run dev`). Le `JWT_SECRET` est le même partout : demandez-le en privé. Dans `services/auth`, lancez aussi `npm run seed` une fois : ça crée le compte admin.

## 3. Organisation du dossier

```
web/src/
├── api/
│   ├── http.js           ← la fonction qui envoie toutes les requêtes
│   ├── auth.js, fundraising.js, missions.js, portal.js   ← une fonction par route du back
├── context/AuthContext.jsx   ← utilisateur connecté, login, logout
├── components/           ← morceaux réutilisables (barre de progression, tableau, formulaire…)
├── pages/
│   ├── public/           ← Home, CampaignDetail, Login
│   └── admin/            ← Dashboard, Campaigns, Missions, Users, Announcements, Settings
└── App.jsx               ← les routes (adresses) de l'application
```

**Tous les appels au back sont dans `api/`, jamais dans les pages.** Si une route change côté back, vous ne corrigez qu'un seul fichier.

## 4. Parler au back

Une seule fonction envoie toutes les requêtes. Elle ajoute le badge, lit la réponse et gère les erreurs :

```js
// src/api/http.js
export async function request(baseUrl, path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && auth) {          // badge expiré ou invalide
    localStorage.removeItem('token');
    window.location.href = '/login';
  }
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}
```

Une fonction par route, par service :

```js
// src/api/fundraising.js
import { request } from './http';
const BASE = import.meta.env.VITE_FUNDRAISING_URL;

export const getPublicCampaigns = () => request(BASE, '/public/campaigns', { auth: false });
export const getCampaigns = () => request(BASE, '/campaigns');
export const createCampaign = (data) => request(BASE, '/campaigns', { method: 'POST', body: data });
```

**Les erreurs** arrivent toujours sous la forme `{ "message": "..." }` : affichez ce message à l'utilisateur. `401` = pas connecté ou badge expiré, `403` = rôle non autorisé.

**Les réponses** : une liste est un tableau JSON, un objet seul est un objet, sans enveloppe. Exception : Auth (`login` renvoie `{ message, user, token }`, `me` renvoie `{ user }`).

## 5. La connexion

- `POST /auth/login` avec `{ email, password }` répond `{ message, user, token }`. Appelez-le avec `auth: false` (sinon un mauvais mot de passe vous renverrait vers la page de connexion).
- Stockez le `token` dans `localStorage`, et l'utilisateur dans le contexte (`AuthContext`).
- Au rechargement de la page, appelez `GET /auth/me` (qui répond `{ user }`) pour retrouver l'utilisateur à partir du token. Si ça échoue, déconnectez.
- Déconnexion = supprimer le token et vider le contexte.
- Le badge expire (1 heure pour l'instant) : un `401` ramène donc à la page de connexion.

## 6. Qui voit quoi

Le front **cache** ce qui n'est pas autorisé, mais ce n'est que du confort : **la vraie protection est dans le back**. Un utilisateur malin pourrait appeler les routes lui-même, et le back répond alors `403`.

| Rôle | Menu et actions |
| --- | --- |
| Visiteur (non connecté) | Pages publiques uniquement |
| `treasurer` | Dashboard, campagnes (créer, modifier, saisir les sommes reçues), dépenses (saisir), missions et comptes rendus (lecture) |
| `secretary` | Dashboard, missions (créer, modifier), comptes rendus (créer), campagnes et dépenses (lecture) |
| `admin` | Tout, plus la gestion des comptes, les annonces et les réglages du site |

Un petit composant protège les pages (n'oubliez pas que `admin` passe partout) :

```jsx
function RequireRole({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading...</p>;
  if (!user) return <Navigate to="/login" />;
  if (!roles.includes(user.role)) return <p>You do not have access to this page.</p>;
  return children;
}
// <RequireRole roles={['treasurer', 'admin']}><CampaignForm /></RequireRole>
```

## 7. Les champs calculés par le back

Ces champs ne sont **pas stockés** : le back les ajoute dans ses réponses.

| Où | Champs | Sens |
| --- | --- | --- |
| Campagne (Fundraising) | `collected`, `percent` | Argent déjà reçu, et progression par rapport à `targetAmount` |
| Mission (Missions) | `spent`, `remaining` | Argent déjà dépensé, et ce qui reste du `budget` |
| `GET /summary` (Fundraising) | `totalCollected`, `entriesCount`, `openCampaigns` | Totaux globaux |
| `GET /expenses/summary` (Missions) | `totalSpent`, `expensesCount` | Totaux globaux |

## 8. Les pages et leurs routes

**Public (sans connexion)**
| Page | Appelle |
| --- | --- |
| Home : présentation, lien TikTok, annonces, campagnes ouvertes, missions récentes | Portal `GET /site`, `GET /announcements` ; Fundraising `GET /public/campaigns` ; Missions `GET /public/missions` |
| Détail d'une campagne : barre de progression et bouton de partage WhatsApp | `GET /public/campaigns` (puis choisir celle de la page) |
| Login | Auth `POST /auth/login` |

**Gestion (avec connexion)**
| Page | Appelle |
| --- | --- |
| Dashboard : collecté, dépensé, solde | Fundraising `GET /summary` et Missions `GET /expenses/summary` |
| Campaigns : liste, création, modification, saisie des sommes reçues | Fundraising `/campaigns`, `/entries` |
| Missions : liste, création, modification, dépenses, comptes rendus | Missions `/missions`, `/expenses`, `/reports` |
| Users (admin) : liste, création, modification, suppression | Auth : voir `services/auth/README.md` pour les adresses exactes |
| Announcements (admin) : liste avec brouillons, création, publication, suppression | Portal `GET /announcements/all`, `POST`, `PATCH /announcements/:id`, `DELETE` |
| Settings (admin) : réglages du site | Portal `GET /site`, `PUT /site` |

## 9. Les petits détails qui comptent

- **Solde** = collecté − dépensé. Appelez les deux services en parallèle avec `Promise.all([...])`, puis soustrayez.
- **Barre de progression** : le back donne `percent`, qui peut dépasser 100 si l'objectif est atteint. Limitez la largeur de la barre à 100 %, mais affichez le vrai chiffre.
- **Argent** : montants entiers en FCFA. Affichage : `new Intl.NumberFormat('fr-FR').format(n) + ' FCFA'`.
- **Bouton WhatsApp** : un simple lien, sans rien d'autre à installer.
  ```js
  const shareUrl = `https://wa.me/?text=${encodeURIComponent(`${campaign.title} ${window.location.href}`)}`;
  ```
- **Formulaires** : reprenez les règles du back (montant entier ≥ 1, mot de passe ≥ 8 caractères, champs requis) pour prévenir l'utilisateur avant l'envoi. Le back revérifie de toute façon.
- **Chaque écran** gère trois états : chargement, erreur (affichez `message`), liste vide.
- **Connexion lente ou coupée** (cas fréquent à Douala) : un message clair vaut mieux qu'une page blanche.

## 10. Avancer sans attendre le back

Si un service n'est pas prêt, écrivez la fonction dans `api/` avec de fausses données, au même format que le vrai back :

```js
export const getPublicCampaigns = async () => [
  { _id: '1', title: 'Maternity kits', targetAmount: 200000, collected: 80000, percent: 40, deadline: '2026-12-20' },
];
```

Quand le vrai service marche, remplacez le contenu de **cette seule fonction** par l'appel `request(...)`. Les pages n'ont pas à changer.

Pour connaître la vraie forme d'une réponse, testez la route dans Thunder Client **avant** de coder la page.

## 11. Ordre de travail conseillé

1. Mise en route, `api/http.js`, `AuthContext`, page Login, une barre de menu qui dépend du rôle.
2. Page Home (avec données factices au début).
3. Campagnes : liste publique, détail, partage, puis la gestion (créer, saisir une somme reçue).
4. Dashboard (collecté, dépensé, solde).
5. Missions, dépenses, comptes rendus.
6. Gestion des comptes, annonces, réglages (admin).
7. Finitions : messages d'erreur, états de chargement, affichage sur téléphone.

## 12. Règles Git pour le front

- Travaillez uniquement dans `web/`, sur des branches `feature/web-...`.
- Une pull request par page ou par petite partie, relue par un autre membre.
- N'envoyez jamais `.env` ni `node_modules` sur GitHub.
- Si vous avez besoin qu'un service change (une route, un champ), demandez-le à son auteur, ne modifiez pas son dossier.
