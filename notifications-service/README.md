# notifications-service (Centavo)

Servicio de alertas y notificaciones de sobregasto.

## Estructura

```text
notifications-service/
├── README.md
├── .env.example
├── package.json
├── tsconfig.json
└── src/
    ├── index.ts                  # Punto de entrada HTTP (Express)
    ├── routes/
    │   └── notifications.ts      # Eventos de transacción y consulta/lectura de alertas
    ├── lib/
    │   ├── budgetEvaluator.ts    # Evalúa una transacción contra budgets-service y transactions-service
    │   └── logger.ts             # Logger JSON con redacción de campos sensibles
    └── store/
        └── alerts.ts             # Repositorio en memoria de alertas (reemplazable por DB)
```

## Variables de entorno

- `PORT` (por defecto `3004`)
- `NODE_ENV`
- `BUDGETS_SERVICE_URL` (por defecto `http://localhost:3003`)
- `TRANSACTIONS_SERVICE_URL` (por defecto `http://localhost:3002`)
- `ALERT_THRESHOLD_PERCENT` (por defecto `80`)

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
| `POST` | `/notifications/events/transaction` | Recibe `{ transactionId?, amount, category, date }` (`date` = `YYYY-MM-DD`), evalúa el gasto acumulado del periodo contra el presupuesto correspondiente y genera una alerta (`threshold_warning` o `overspent`) si aplica. Devuelve `201` si se creó alerta, `200` si no aplica, o `502` si no se puede consultar un servicio externo |
| `GET` | `/notifications/alerts` | Lista alertas generadas (más recientes primero). Filtros opcionales: `category`, `period`, `type`, `read` |
| `PATCH` | `/notifications/alerts/:id/read` | Marca una alerta como leída |

## Pendiente

- Validar sesión contra `auth-service` (los endpoints hoy son públicos; ownership por usuario).
- Persistencia real de alertas y entrega por canales externos (email, push, etc.).
- Idempotencia para evitar alertas duplicadas por el mismo evento de transacción.
- Integración automática cuando `transactions-service` o `budgets-service` publiquen eventos.
