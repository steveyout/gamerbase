# GamerBase Brand Identity & Authentication Architecture

## 1. Brand Identity: App Icon & Favicon Drafts

The visual identity for **GamerBase** combines high-performance gaming hardware architecture (silicon processor dies, trace telemetry, PCB traces) with precision gaming inputs (geometric ergonomic gamepad, D-pad matrix, and tachometer gauges).

### A. Primary App Icon (Desktop / Mobile / App Store)
- **Design Metaphor**: A faceted obsidian gamepad integrated with an energized central processing die and real-time telemetry tachometer gauge.
- **Colorway**: Electric Cyber Cyan (`#00F0FF`), Precision Blue (`#3B82F6`), and Neon Violet (`#8B5CF6`) with metallic outer rim.
- **Production Asset**: Saved in `/public/assets/gamerbase-app-icon.jpg` and vector version in `/public/logo/logo-single.svg`.

### B. High-Contrast Vector Favicon (Browser Tabs & Quick Launch)
- **Design Metaphor**: Bold geometric letter **G** fused with a 4-way gaming D-pad and glowing processor node.
- **Optimization**: Engineered for micro-resolutions (16x16, 32x32, 64x64) with pure black backing to guarantee visibility on light and dark browser headers.
- **Production Asset**: Linked in `/app/layout.jsx` via `/public/favicon.svg`.

---

## 2. AdonisJS v6 MVC & Lucid ORM Authentication Architecture

### MVC Separation of Concerns
```
                    HTTP Request (JSON Payload)
                                │
                                ▼
                       [VineJS Validator]
                  (#validators/user -> signupValidator)
                                │ Validated
                                ▼
                      [AuthController.ts]
               (Calls User Lucid Model & AccessTokens)
                                │
                                ▼
                       [Lucid ORM Model]
               User.create() / User.verifyCredentials()
                                │
                                ▼
                [@adonisjs/auth AccessTokens]
                User.accessTokens.create(user, ['*'])
                                │
                                ▼
                    [MySQL Database (XAMPP)]
              Tables: `users` & `auth_access_tokens`
```

### Core API Contracts
| Method | Endpoint | Description | Guard |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Creates user in MySQL with scrypt-hashed password & returns access token | Guest |
| `POST` | `/api/v1/auth/login` | Validates credentials via `User.verifyCredentials` & issues bearer token | Guest |
| `GET` | `/api/v1/auth/me` | Fetches authenticated user profile, role, karma, and hardware configuration | `auth:api` |
| `POST` | `/api/v1/auth/hardware-profile` | Updates detected WebGL CPU/GPU profile attached to the user record | `auth:api` |
| `POST` | `/api/v1/auth/logout` | Revokes the current access token from `auth_access_tokens` table | `auth:api` |

### Security & Password Storage
- Passwords are encrypted using modern memory-hard cryptographic hashing via `@adonisjs/core/services/hash` (`scrypt`).
- Token strings are generated as cryptographically secure opaque tokens (`oat_...`), stored as SHA-256 hashes in MySQL's `auth_access_tokens` table to prevent token leaks.
