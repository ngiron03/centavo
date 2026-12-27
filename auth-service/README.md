# auth-service (Centavo)

Servicio de autenticación encargado de la identidad y el acceso seguro a la plataforma Centavo.

## Responsabilidades

- Registro de usuarios (`POST /auth/register`).
- Inicio de sesión (`POST /auth/login`).
- Verificación de sesión activa (`GET /auth/session`).
- Cierre de sesión / revocación básica (`POST /auth/logout`).

## Reglas de seguridad obligatorias

Complementan y se alinean con [`Agents.md`](./Agents.md):

1. **Nunca loguear credenciales ni tokens en texto plano.** Todo log debe pasar por [`src/security/logger.ts`](./src/security/logger.ts), que redacta automáticamente campos sensibles (`password`, `passwordHash`, `token`, `authorization`, `cookie`, `secret`, `session`).
2. **Validación centralizada de sesión.** Toda emisión y validación de sesiones (incluyendo el middleware `requireSession`) debe pasar exclusivamente por [`src/security/session.ts`](./src/security/session.ts). No se permite verificar tokens directamente en rutas u otros módulos.
3. **Hashing de contraseñas.** Implementado en [`src/security/password.ts`](./src/security/password.ts) usando `scrypt` (`node:crypto`) con *salt* aleatorio de 16 bytes por usuario y comparación en tiempo constante (`crypto.timingSafeEqual`). Cualquier modificación a esta lógica requiere justificación explícita en el plan antes de ejecutarse.
4. **Secretos por entorno.** `SESSION_SECRET` debe configurarse mediante variable de entorno en producción (mínimo 32 caracteres). Nunca hardcodear secretos reales en el repositorio.

## Estructura

```text
auth-service/
├── Agents.md
├── README.md
├── .env.example
├── package.json
├── tsconfig.json
└── src/
    ├── index.ts                # Punto de entrada HTTP (Express)
    ├── routes/
    │   └── auth.ts             # Rutas /auth/register, /auth/login, /auth/session, /auth/logout
    ├── security/
    │   ├── logger.ts           # Logger con sanitización de secretos
    │   ├── password.ts         # Hash y verificación de contraseñas (scrypt)
    │   └── session.ts          # Módulo central único de emisión y validación de sesiones
    └── store/
        └── users.ts            # Repositorio en memoria (reemplazable por DB)
```

## Variables de entorno

Copiar `.env.example` a `.env` y ajustar los valores:

- `PORT` (por defecto `3001`)
- `SESSION_SECRET` (obligatorio en producción; mínimo 32 caracteres)
- `SESSION_TTL_SECONDS` (por defecto `3600`, 1 hora)
- `NODE_ENV` (`development` | `production`)

## Ejecución local

Requiere Node.js 20+:

```bash
npm install
npm run build
npm start
```

Para desarrollo:

```bash
npm run dev
```

## Endpoints

| Método | Ruta | Auth | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | No | Estado del servicio |
| `POST` | `/auth/register` | No | Registra un usuario (`{ email, password }`) y devuelve `{ user, token, expiresAt }` |
| `POST` | `/auth/login` | No | Autentica (`{ email, password }`) y devuelve `{ user, token, expiresAt }` |
| `GET` | `/auth/session` | Bearer | Valida la sesión mediante el módulo central y devuelve `{ valid: true, user, expiresAt }` |
| `POST` | `/auth/logout` | Bearer | Revoca el token de sesión actual |
