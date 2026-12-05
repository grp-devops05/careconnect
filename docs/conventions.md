# Conventions du projet CareConnect

À lire avant d'écrire du code. Ces règles évitent que chaque service soit fait différemment.

## 1. Structure d'un service (copiez celle d'Auth ou de Fundraising)

```
services/<service>/
├── package.json, .env, .env.example, README.md
└── src/
    ├── app.js            ← crée l'app Express, branche les routes, exporte l'app
    ├── server.js         ← connecte MongoDB puis démarre l'écoute
    ├── config/db.js
    ├── models/           ← schémas Mongoose
    ├── controllers/      ← la logique de chaque route
    ├── routes/           ← relie une adresse à un controller + les rôles autorisés
    ├── middleware/auth.js  ← vérifie le badge (authMiddleware) et le rôle (authorize)
    └── utils/            ← petites fonctions partagées dans le service (erreurs, calculs)
```

## 2. Règles communes

- **Un service = sa base** (`careconnect_<service>`), sur le même serveur MongoDB. On ne lit jamais la base d'un autre service. Pour référencer un objet d'un autre service, on stocke son id en texte (`missionId: String`) et on le demande par HTTP si besoin.
- **Ports** : auth 4001, fundraising 4002, missions 4003, portal 4004.
- **Routes** : noms au pluriel + verbe HTTP. `POST /campaigns` (créer), `GET /campaigns` (liste), `GET /campaigns/:id`, `PATCH /campaigns/:id`.
- **Erreurs** : toujours `{ "message": "..." }`. `400` données invalides, `401` pas de token ou token invalide, `403` rôle non autorisé, `404` introuvable, `409` doublon, `500` erreur serveur.
- **Réponses** : une liste est renvoyée telle quelle (un tableau JSON), un objet seul est renvoyé tel quel, sans enveloppe. Exception : Auth (`login` renvoie `{ message, user, token }`, `me` renvoie `{ user }`).
- **Le badge (JWT)** contient `{ id, role }`. Chaque route protégée passe par `authMiddleware`, puis `authorize(...)`.
- **L'admin passe partout** : on écrit toujours `authorize('treasurer', 'admin')`, jamais `authorize('treasurer')` seul. C'est ça, la suppléance de la présidente.
- **Traçabilité** : chaque enregistrement créé garde `createdBy` (= `req.user.id`) et `createdByRole` (= `req.user.role`). Jamais pris dans le corps de la requête.
- **Argent** : en FCFA, nombres entiers (pas de décimales).
- **Dons anonymes** : on ne stocke jamais de nom de donateur.
- **Ne jamais stocker un total** (montant collecté, dépensé, reste) : on le calcule à la demande.
- **Chaque service** a une route `GET /health`, un `.env.example`, et un README construit comme celui d'Auth.
- **CORS** : `npm install cors` et `app.use(cors())`, pour que le front React puisse appeler le service.
- **Données de démo** : uniquement fictives (les bénéficiaires sont des personnes vulnérables).

## 3. Fundraising ou Missions ?

- **Fundraising, c'est la caisse : l'argent qui entre.** On y crée des **campagnes** (un objectif à atteindre) et on y note chaque jour les **sommes reçues**. Il calcule `collected` et `percent`.
- **Missions, c'est le terrain : ce que l'association fait, et l'argent qui sort.** On y planifie des **missions** (les « descentes »), on y note les **dépenses** et on y écrit les **comptes rendus**. Il calcule `spent` et `remaining`.
- `targetAmount` (campagne) = l'argent qu'on veut **récolter**. `budget` (mission) = l'argent qu'on prévoit de **dépenser**.
- Une campagne peut pointer vers une mission (`missionId`) : « on récolte pour cette mission ».
- **Solde global** = total collecté (Fundraising `/summary`) moins total dépensé (Missions `/expenses/summary`). C'est le front qui fait la soustraction.

## 4. Les modèles de données

### Auth
`User` : name, email (unique), password (haché, jamais renvoyé), role (`admin`, `treasurer`, `secretary`).

### Fundraising
| Modèle | Champs |
| --- | --- |
| `Campaign` | title (requis), description, targetAmount (entier ≥ 1, requis), deadline (date), status (`open` ou `closed`, défaut `open`), missionId (texte, optionnel), createdBy, createdByRole, dates automatiques |
| `Entry` (somme reçue un jour donné) | campaignId (référence `Campaign`, requis), date (défaut : aujourd'hui), amount (entier ≥ 1), channel (`orange_money`, `mtn_momo`, `cash`, `other`), note, createdBy, createdByRole, dates automatiques |

### Missions
| Modèle | Champs |
| --- | --- |
| `Mission` | title (requis), cause, description, location, date, status (`planned`, `done`, `cancelled`, défaut `planned`), budget (entier ≥ 0), campaignId (texte, optionnel), createdBy, createdByRole |
| `Expense` | missionId (référence `Mission`, requis), label (requis), amount (entier ≥ 1), date, createdBy, createdByRole |
| `Report` (compte rendu) | type (`meeting` ou `mission`, requis), title (requis), content (requis), date, missionId (optionnel), createdBy, createdByRole |

### Portal
| Modèle | Champs |
| --- | --- |
| `SiteSettings` (un seul document) | associationName, about, contactEmail, contactPhone, tiktokUrl, updatedBy |
| `Announcement` | title (requis), content, isPublished (défaut `false`), publishedAt (rempli à la première publication), createdBy, createdByRole |

## 5. Les routes et qui peut les utiliser

Le détail exact (champs, exemples) est dans le README de chaque service : **en cas de doute, le README a raison.**

| Service | Route | Qui |
| --- | --- | --- |
| Auth | voir `services/auth/README.md` (login, register, me, users) | voir README |
| Fundraising | `POST /campaigns`, `PATCH /campaigns/:id` | treasurer, admin |
| Fundraising | `GET /campaigns`, `GET /campaigns/:id` (avec `collected` et `percent`) | treasurer, secretary, admin |
| Fundraising | `POST /entries` | treasurer, admin |
| Fundraising | `GET /entries?campaignId=`, `GET /summary` | treasurer, secretary, admin |
| Fundraising | `GET /public/campaigns` (campagnes ouvertes : titre, objectif, `collected`, `percent`, échéance) | **public** |
| Missions | `POST /missions`, `PATCH /missions/:id` | secretary, admin |
| Missions | `GET /missions`, `GET /missions/:id` (avec `spent` et `remaining`) | treasurer, secretary, admin |
| Missions | `POST /expenses` | treasurer, admin |
| Missions | `GET /expenses?missionId=`, `GET /expenses/summary` | treasurer, secretary, admin |
| Missions | `POST /reports` | secretary, admin |
| Missions | `GET /reports?type=&missionId=` | treasurer, secretary, admin |
| Missions | `GET /public/missions` (missions terminées : titre, cause, date) | **public** |
| Portal | `GET /site`, `GET /announcements` (publiées seulement) | **public** |
| Portal | `PUT /site`, `POST /announcements`, `PATCH /announcements/:id`, `DELETE /announcements/:id`, `GET /announcements/all` (brouillons inclus) | admin |

## 6. Construire une fonctionnalité, pas à pas

Exemple : créer une campagne.
1. **Modèle** dans `models/Campaign.js` : champs, `required`, `enum`, `min`, `timestamps: true`.
2. **Controller** dans `controllers/campaigns-controller.js` : lis seulement les champs autorisés dans `req.body`, puis crée :
   ```js
   const data = pick(req.body, ['title', 'description', 'targetAmount', 'deadline']);
   const campaign = await Campaign.create({
     ...data,
     createdBy: req.user.id,
     createdByRole: req.user.role,
   });
   res.status(201).json(campaign);
   ```
3. **Route** dans `routes/campaigns.routes.js` : `router.post('/', authMiddleware, authorize('treasurer', 'admin'), createCampaign)`.
4. **Branche la route** dans `app.js` : `app.use('/campaigns', campaignRoutes)`.
5. **Teste** dans Thunder Client : sans token (401), mauvais rôle (403), bon rôle (201), données invalides (400), id inconnu (404).
6. **Commit** clair, puis pull request vers `main`, relue par un autre membre.

## 7. À ne pas faire

- Modifier le dossier d'un autre service.
- Envoyer `.env` ou `node_modules` sur GitHub.
- Travailler directement sur `main`.
- Garder une pull request ouverte plusieurs jours.
- Copier du code d'un autre projet sans le relire (variables d'anciens projets).
