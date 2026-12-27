# transactions-service (Centavo)

Servicio de registro y categorización de gastos. Fuente de verdad del historial de transacciones.

## Estructura

```text
transactions-service/
├── README.md
├── .env.example
├── package.json
├── tsconfig.json
└── src/
    ├── index.ts                # Punto de entrada HTTP (Express)
    ├── routes/
    │   └── transactions.ts     # POST/GET /transactions
    ├── lib/
    │   └── logger.ts           # Logger JSON con redacción de campos sensibles
    └── store/
        └── transactions.ts     # Repositorio en memoria (reemplazable por DB)
```

## Variables de entorno

- `PORT` (por defecto `3002`)
- `NODE_ENV`

## Ejecución local

```bash
npm install
npm run dev      # desarrollo
npm run build && npm start
```

## Endpoints

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/health` | Estado del servicio |
| `POST` | `/transactions` | Crea una transacción `{ amount, category, date }` (`date` = `YYYY-MM-DD`). Devuelve `201` |
| `GET` | `/transactions` | Lista transacciones (más recientes primero). Filtros opcionales: `category`, `from`, `to` |

## Pendiente

- Validar sesión contra `auth-service` (los endpoints hoy son públicos; ownership por usuario).
- Persistencia real, edición y eliminación, gestión de categorías.
- Notificar a `budgets-service` al registrar un gasto.
