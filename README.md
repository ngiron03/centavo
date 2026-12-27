# Centavo

**Centavo** es una aplicación de finanzas personales diseñada para uso individual. Permite registrar y categorizar gastos, administrar presupuestos y recibir alertas automáticas cuando existe riesgo de sobregasto, además de generar reportes periódicos para dar seguimiento a la salud financiera.

## Estructura del monorepo

Cada componente vive en su propia carpeta independiente dentro del repositorio:

```text
.
├── frontend/               # Interfaz web (dashboard)
├── auth-service/           # Servicio de autenticación
├── transactions-service/   # Servicio de registro y categorización de gastos
├── budgets-service/        # Servicio de gestión de presupuestos
├── notifications-service/  # Servicio de alertas y notificaciones
├── reports-service/        # Servicio de reportes automáticos
└── README.md
```

## Propósito de cada pieza

### `frontend` (Dashboard)
Aplicación web orientada al usuario final. Centraliza la experiencia de Centavo en un dashboard donde es posible:
- Iniciar sesión y gestionar la cuenta.
- Registrar, editar y consultar gastos por categoría y fecha.
- Configurar presupuestos y monitorear su porcentaje de uso.
- Visualizar alertas de sobregasto y consultar reportes financieros.

### `auth-service` (Autenticación)
Responsable de la identidad y el acceso seguro a la plataforma:
- Registro e inicio de sesión del usuario.
- Emisión, renovación y validación de credenciales/tokens de sesión.
- Protección del acceso a los recursos privados del resto de los microservicios.

### `transactions-service` (Registro y categorización de gastos)
Núcleo del registro financiero diario:
- Alta, edición, eliminación y consulta de gastos.
- Asignación y gestión de categorías para clasificar cada movimiento.
- Fuente de verdad del historial de transacciones consumido por otros servicios.

### `budgets-service` (Presupuestos)
Encargado del control de límites de gasto:
- Creación y actualización de presupuestos (globales o por categoría y período).
- Cálculo del consumo acumulado frente a los límites configurados.
- Detección de umbrales de advertencia y eventos de sobregasto.

### `notifications-service` (Alertas)
Gestiona la comunicación oportuna de eventos relevantes para el usuario:
- Recepción de eventos de alerta (por ejemplo, acercamiento al límite o sobregasto detectado).
- Generación, almacenamiento y entrega de notificaciones visibles en el dashboard o por el canal configurado.
- Historial y estado de lectura de alertas.

### `reports-service` (Reportes automáticos)
Genera información agregada para el análisis financiero:
- Consolidación automática y periódica de datos de gastos y presupuestos.
- Generación de resúmenes (mensuales, por categoría, comparativos de presupuesto vs. gasto real).
- Exposición de reportes listos para su consulta o exportación desde el dashboard.

## Arquitectura

```mermaid
flowchart TD
    User(["Usuario"]) --> Frontend["frontend (Dashboard)"]

    Frontend --> Auth["auth-service (Autenticación)"]
    Frontend --> Transactions["transactions-service (Gastos y Categorización)"]
    Frontend --> Budgets["budgets-service (Presupuestos)"]
    Frontend --> Notifications["notifications-service (Alertas)"]
    Frontend --> Reports["reports-service (Reportes Automáticos)"]

    Transactions -->|"Notifica gasto registrado"| Budgets
    Budgets -->|"Dispara alerta de sobregasto"| Notifications
    Reports -->|"Consulta movimientos"| Transactions
    Reports -->|"Consulta límites y avance"| Budgets
```

### Flujo principal resumido
1. **Acceso:** El usuario se autentica desde `frontend` mediante `auth-service`.
2. **Registro y control:** Al registrar un gasto en `transactions-service`, `budgets-service` evalúa el impacto sobre los presupuestos vigentes.
3. **Alertas:** Si un presupuesto alcanza el umbral de aviso o se excede, `budgets-service` notifica a `notifications-service` para emitir la alerta de sobregasto.
4. **Reportes:** De forma periódica o bajo demanda, `reports-service` recopila información de `transactions-service` y `budgets-service` para generar los reportes automáticos mostrados en el `frontend`.
