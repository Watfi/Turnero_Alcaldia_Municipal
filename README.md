# Sistema de Turnos — Alcaldía La Virginia 
Hecho por: Santiago Mosquera Tabina

Sistema web de gestión de turnos con prioridades para atención al ciudadano. Permite a los ciudadanos sacar turno desde un kiosco, a los operadores llamar turnos desde un panel y visualizar el estado en pantallas públicas.

---

## Tecnologías

| Capa | Tecnología |
|---|---|
| Backend | Java 17 · Spring Boot 3.4.5 · Spring Data JPA · Hibernate |
| Base de datos | MySQL 8 |
| Frontend | Angular 19 · Standalone Components · Signals API · Tailwind CSS |
| Documentación API | SpringDoc OpenAPI 3 (Swagger UI) |
| Notificaciones | Spring Mail (SMTP Gmail) |
| Build backend | Apache Maven (bundled NetBeans) |
| Build frontend | Node.js / npm · Angular CLI |

---

## Requisitos previos

- Java 17 o superior
- MySQL 8 corriendo en `localhost:3306`
- Node.js 18+ y npm
- NetBeans 17+ (o cualquier IDE con soporte Maven)

---

## Configuración inicial

### 1. Base de datos

```sql
CREATE DATABASE IF NOT EXISTS turnero_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

El archivo `turnero_db.sql` contiene la estructura y datos de ejemplo de secretarías y servicios. Importarlo una vez:

```bash
mysql -u root -p turnero_db < turnero_db.sql
```

La propiedad `spring.jpa.hibernate.ddl-auto=update` crea o actualiza las tablas automáticamente al arrancar.

### 2. Variables de entorno — correo (opcional)

Para activar el envío real de notificaciones por correo:

1. En Gmail: **Configuración → Seguridad → Verificación en 2 pasos → Contraseñas de aplicación**
2. Generar contraseña para "TurneroMunicipal" (16 caracteres)
3. Definir antes de arrancar:

```powershell
# PowerShell
$env:GMAIL_USER         = "tu.correo@gmail.com"
$env:GMAIL_APP_PASSWORD = "xxxx xxxx xxxx xxxx"
```

Sin estas variables la app arranca igual en **modo demo** (los correos se imprimen en el log).

---

## Correr la aplicación

### Backend (NetBeans)

1. Abrir el proyecto en NetBeans
2. Verificar que MySQL esté corriendo
3. Click derecho en el proyecto → **Clean and Build**
4. Luego **Run** (F6)

El backend queda disponible en `http://localhost:8080`

### Backend (línea de comandos)

```bash
# Desde la raíz del proyecto
mvn spring-boot:run
```

### Frontend

```bash
cd frontend
npm install
npm start
```

El frontend queda disponible en `http://localhost:4200` con proxy hacia `localhost:8080`.

> **Nota:** en producción el frontend se compila con `npm run build` y Spring Boot sirve los archivos estáticos desde `src/main/resources/static/`.

---

## Módulos y URLs

Con la aplicación corriendo, los módulos accesibles son:

| Módulo | URL | Descripción |
|---|---|---|
| **Kiosco — Identificación** | `/kiosco/identificacion` | Pantalla inicial del kiosco. El ciudadano ingresa tipo y número de documento, nombre completo, correo y categoría de atención (Regular / Adulto Mayor / Embarazada / Discapacidad). |
| **Kiosco — Secretaría** | `/kiosco/secretaria` | Selección de la secretaría a la que se dirige el ciudadano. |
| **Kiosco — Motivo / Servicio** | `/kiosco/motivo/:secretariaId` | Selección del servicio específico dentro de la secretaría elegida. |
| **Kiosco — Turno asignado** | `/kiosco/turno-asignado` | Confirmación con número de turno generado (ej. `HAC-015`). |
| **Panel de administración** | `/admin/panel` | Panel del operador: llamar siguiente turno, finalizar o cancelar atención, ver cola en espera y reportes de servicios frecuentes por secretaría. |
| **Display / Pantalla pública** | `/display` | Pantalla de visualización para sala de espera. Muestra en tiempo real los turnos en atención y la cola por secretaría con imágenes temáticas. |
| **Swagger UI** | `http://localhost:8080/swagger-ui.html` | Documentación interactiva de todos los endpoints REST. |
| **API Docs (JSON)** | `http://localhost:8080/api-docs` | Especificación OpenAPI 3 en formato JSON. |

---

## Endpoints REST

### Secretarías — `/api/secretarias`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/secretarias` | Lista todas las secretarías activas con sus servicios y conteos de espera |
| GET | `/api/secretarias/{id}` | Obtiene una secretaría por ID |
| GET | `/api/secretarias/{id}/servicios` | Lista los servicios de una secretaría |

### Turnos — `/api/turnos`

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/turnos` | Registra un nuevo turno y envía notificación por correo |
| POST | `/api/turnos/llamar/{servicioId}` | Llama al siguiente turno del servicio aplicando reglas de prioridad |
| PUT | `/api/turnos/{id}/finalizar` | Finaliza la atención de un turno en curso |
| PUT | `/api/turnos/{id}/cancelar` | Cancela un turno en espera o en atención |
| GET | `/api/turnos/{id}` | Obtiene un turno por ID |
| GET | `/api/turnos/numero/{numeroTurno}` | Consulta un turno por número legible (ej. `HAC-015`) |
| GET | `/api/turnos?estado=ESPERANDO` | Lista turnos filtrados por estado (`ESPERANDO`, `EN_ATENCION`, `FINALIZADO`, `CANCELADO`) |
| GET | `/api/turnos/esperando/servicio/{servicioId}` | Cola de espera de un servicio específico |
| GET | `/api/turnos/esperando/secretaria/{secretariaId}` | Cola de espera de todos los servicios de una secretaría |
| GET | `/api/turnos/estadisticas` | Estadísticas del día (atendidos, en espera, cancelados) |
| GET | `/api/turnos/reportes/servicios-frecuentes` | Reporte de servicios más solicitados agrupados por secretaría |

---

## Reglas de negocio

### Categorías de atención

Los turnos se emiten con una de cuatro categorías:

| Valor | Descripción |
|---|---|
| `REGULAR` | Ciudadano sin condición especial |
| `ADULTO_MAYOR` | Adulto mayor (atención preferencial) |
| `EMBARAZADA` | Mujer embarazada |
| `DISCAPACIDAD` | Persona con discapacidad |

### Algoritmo de selección al llamar siguiente

Al llamar el siguiente turno se aplican estas reglas en orden:

1. **Prioridad** — Adulto Mayor, Embarazada y Discapacidad tienen precedencia sobre Regular
2. **Aging automático** — Turnos Regular con más de N minutos de espera (configurable, defecto 10 min) suben automáticamente a prioridad efectiva `ADULTO_MAYOR`
3. **Fairness 3:1** — Cada 3 turnos prioritarios consecutivos se intercala 1 Regular para evitar inanición
4. **FIFO** — Dentro del mismo nivel de prioridad se respeta el orden de llegada

### Numeración de turnos

Cada turno recibe un número legible compuesto por el código del servicio más un correlativo de 3 dígitos:

```
HAC-001   →  Hacienda, primer turno del día
SAL-003   →  Salud, tercer turno del día
PQRS-015  →  PQRS, decimoquinto turno del día
```

El contador es por servicio y persiste en base de datos con bloqueo pesimista para evitar duplicados en concurrencia.

---

## Estructura del proyecto

```
Turnero/
│
├── pom.xml                          # Dependencias y build Maven
├── nbactions.xml                    # Acciones de NetBeans (Run / Debug)
├── turnero_db.sql                   # Script SQL con datos iniciales
│
├── src/main/java/com/example/Turnero/
│   │
│   ├── TurneroApplication.java      # Punto de entrada Spring Boot
│   │
│   ├── config/
│   │   ├── CorsConfig.java          # Permite peticiones cross-origin desde el frontend Angular
│   │   ├── DataInitializer.java     # Carga secretarías y servicios iniciales si la BD está vacía
│   │   └── OpenApiConfig.java       # Configura título y metadatos de Swagger UI
│   │
│   ├── controller/
│   │   ├── SecretariaController.java  # Endpoints GET /api/secretarias
│   │   └── TurnoController.java       # Endpoints /api/turnos (registro, llamada, finalización, reportes)
│   │
│   ├── dto/
│   │   ├── SecretariaDTO.java         # Respuesta con datos de secretaría y lista de servicios
│   │   ├── ServicioDTO.java           # Datos de un servicio con conteo de turnos en espera
│   │   ├── TurnoRequestDTO.java       # Cuerpo del POST para registrar turno
│   │   ├── TurnoResponseDTO.java      # Respuesta completa con datos del turno y posición en cola
│   │   └── ApiErrorDTO.java           # Respuesta de error estructurada con código y mensaje
│   │
│   ├── entity/
│   │   ├── Secretaria.java            # Entidad JPA: secretaría municipal (nombre, color, icono)
│   │   ├── Servicio.java              # Entidad JPA: servicio dentro de una secretaría (código, contador)
│   │   └── Turno.java                 # Entidad JPA: turno de atención con ciclo de vida completo
│   │
│   ├── enums/
│   │   ├── EstadoTurno.java           # ESPERANDO · EN_ATENCION · FINALIZADO · CANCELADO
│   │   └── Prioridad.java             # REGULAR · ADULTO_MAYOR · EMBARAZADA · DISCAPACIDAD
│   │
│   ├── exception/
│   │   ├── TurneroException.java      # Excepción de negocio con código HTTP asociado
│   │   └── GlobalExceptionHandler.java # @ControllerAdvice: convierte excepciones en ApiErrorDTO
│   │
│   ├── repository/
│   │   ├── SecretariaRepository.java  # Spring Data JPA para secretarías
│   │   ├── ServicioRepository.java    # Incluye bloqueo pesimista (PESSIMISTIC_WRITE) para contador
│   │   └── TurnoRepository.java       # Queries JPQL para colas por estado, servicio y reportes agregados
│   │
│   ├── service/
│   │   ├── TurnoService.java          # Interfaz del servicio principal
│   │   ├── NotificacionService.java   # Interfaz de notificaciones por correo
│   │   └── impl/
│   │       ├── TurnoServiceImpl.java      # Lógica de negocio: prioridad, aging, fairness, numeración
│   │       └── NotificacionServiceImpl.java # Envío de correo con Spring Mail; modo demo sin credenciales
│   │
│   └── util/
│       └── FairnessCounter.java       # Contador thread-safe de turnos prioritarios consecutivos por servicio
│
└── frontend/
    └── src/app/
        │
        ├── app.routes.ts              # Rutas lazy-loaded del SPA Angular
        ├── app.config.ts              # Configuración de providers (HttpClient, Router)
        │
        ├── core/
        │   ├── models/turno.model.ts  # Interfaces TypeScript: SecretariaDTO, TurnoResponse, KioscoState
        │   └── services/
        │       ├── api.service.ts         # Cliente HTTP centralizado con todos los métodos REST
        │       └── kiosco-state.service.ts # Estado compartido entre pantallas del kiosco (Angular Signals)
        │
        ├── features/
        │   ├── kiosco/pages/
        │   │   ├── identificacion/    # Pantalla 1: documento, nombre, correo, categoría de atención
        │   │   ├── secretaria/        # Pantalla 2: selección de secretaría con tarjetas
        │   │   ├── motivo/            # Pantalla 3: selección de servicio dentro de la secretaría
        │   │   └── turno-asignado/    # Pantalla 4: número de turno asignado y datos de confirmación
        │   │
        │   ├── admin/pages/panel/     # Panel del operador con sidebar colapsable y módulo de reportes
        │   └── display/pages/display/ # Pantalla pública con imágenes temáticas por secretaría
        │
        └── shared/components/
            ├── kiosco-header.component.ts  # Encabezado reutilizable del kiosco
            └── kiosco-footer.component.ts  # Pie reutilizable del kiosco
```

---

## Estados de un turno

```
Kiosco registra
      │
      ▼
  ESPERANDO ──► EN_ATENCION ──► FINALIZADO
                     │
                     └──────────► CANCELADO
```

| Estado | Descripción |
|---|---|
| `ESPERANDO` | Turno registrado, aguardando llamada del operador |
| `EN_ATENCION` | Operador llamó al ciudadano, atención en curso |
| `FINALIZADO` | Atención completada exitosamente |
| `CANCELADO` | Turno cancelado antes o durante la atención |

---

## Parámetros de negocio configurables

```properties
# src/main/resources/application.properties

# Minutos de espera para que un turno REGULAR suba de prioridad automáticamente
app.pqrs.aging.minutos=10

# Turnos prioritarios consecutivos antes de intercalar uno REGULAR (fairness)
app.fairness.ratio=3
```

---

## Licencia

Proyecto académico — Universidad Visión de las Americás   · 2025
