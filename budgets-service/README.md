# budgets-service (Centavo)

Servicio de gestión de presupuestos por categoría y periodo.

## Estructura

```text
budgets-service/
├── README.md
├── .env.example
├── package.json
├── tsconfig.json
└── src/
    ├── index.ts                # Punto de entrada HTTP (Express)
    ├── routes/
    │   └── budgets.ts          # POST/GET /budgets
    ├── lib/
    │   └── logger.ts           # Logger JSON con redacción de campos sensibles
    └── store/
        └── budgets.ts          # Repositorio en memoria (reemplazable por DB)
```

## Variables de entorno

- `PORT` (por defecto `3003`)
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
| `POST` | `/budgets` | Crea un presupuesto `{ category, limitAmount, period }` (`period` = `YYYY-MM`). Devuelve `201` (o `409` si ya existe para esa categoría y periodo) |
| `GET` | `/budgets` | Lista presupuestos (más recientes primero). Filtros opcionales: `category`, `period` |

## Pendiente

- Validar sesión contra `auth-service` (los endpoints hoy son públicos; ownership por usuario).
- Persistencia real, actualización y eliminación de presupuestos.
- Cálculo del consumo acumulado frente a los límites configurados (consumiendo `transactions-service`).
- Emisión de alertas de umbral y sobregasto hacia `notifications-service`.
