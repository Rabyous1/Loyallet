# Loyallet — API Laravel

API REST pour la fidélisation multi-commerçants (Sanctum, PostgreSQL, QR dynamiques).

## Prérequis

- PHP 8.2+
- Composer
- PostgreSQL 14+ (ou SQLite pour un essai local rapide)
- Extension PHP `pdo_pgsql` ou `pdo_sqlite`

## Installation

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Configurer la base dans `.env` :

- **PostgreSQL** : `DB_CONNECTION=pgsql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`
- **SQLite** : `DB_CONNECTION=sqlite` et `DB_DATABASE=database/database.sqlite` (créer le fichier vide si besoin)

Puis :

```bash
php artisan migrate
php artisan db:seed   # optionnel : compte démo (voir ci-dessous)
php artisan serve
```

L’API est exposée sous `http://localhost:8000/api/v1`.

Variables utiles :

- `APP_URL` : URL publique du backend (génération des liens `url()`).
- `FRONTEND_URL` : URL du front Next.js (QR d’inscription, liens wallet dans les réponses).

## Données de démo (seed)

Après `php artisan db:seed` :

| Rôle       | Email                    | Mot de passe   | Slug QR (join) |
|------------|--------------------------|----------------|----------------|
| Commerçant | `merchant@loyallet.test` | `Password123!` | `demo-cafe`    |
| Client     | `client@loyallet.test`   | `Password123!` | —              |

- Formulaire public (à brancher sur Next) : `GET /api/v1/join/demo-cafe`
- Inscription client : `POST /api/v1/join/demo-cafe/enroll`

## Authentification (commerçant)

1. `POST /api/v1/auth/login` avec `email`, `password`
2. Réponse : `token` (Bearer)
3. En-tête suivant : `Authorization: Bearer {token}`

Endpoints protégés : préfixe `/api/v1/merchant/*` (rôle `merchant` requis).

## Sécurité (rappel)

- Mots de passe : cast `hashed` (bcrypt via Laravel).
- Entrées : `FormRequest` avec règles strictes.
- Accès données : requêtes paramétrées (Eloquent).
- Réponses JSON : pas de HTML arbitraire (réduction surface XSS côté API).
- CSRF : non requis pour l’usage **Bearer token** depuis Next ; Sanctum stateful reste disponible si vous passez au mode cookie SPA (`SANCTUM_STATEFUL_DOMAINS`).

## Wallet (mock)

- `GET /api/v1/wallet/apple/{publicId}/manifest`
- `GET /api/v1/wallet/google/{publicId}/link`

À remplacer en production par PassKit signé et Google Wallet API (JWT).

## Dépannage : `POST /auth/login` en 500

1. **Rate limiter** : avec `throttle:api`, Laravel 12 exige un limiteur nommé `api` (sinon erreur dans les logs). Ce projet utilise plutôt **`throttle:120,1`** sur les routes API pour éviter ce piège.
2. **Cache** : avec `CACHE_STORE=database`, le throttle lit la table `cache` avant même le contrôleur. En local, préférez **`CACHE_STORE=file`** dans `.env` (déjà proposé dans `.env.example`).
3. **PostgreSQL** : le login charge l’utilisateur en base. Vérifiez **`extension=pdo_pgsql`** activée dans le **même** `php.ini` que celui utilisé par `php artisan serve` (ou Apache). Commande : `php -m` doit lister `pdo_pgsql`.
