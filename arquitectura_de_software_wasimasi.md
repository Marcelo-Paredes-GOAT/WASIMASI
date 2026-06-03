# Arquitectura Técnica WASIMASI

## Tech Stack Propuesto
- **Frontend:** React.js / Next.js con Tailwind CSS (Interactivo, SEO-friendly para reportes de perdidos).
- **Backend:** Node.js con Express o Python con FastAPI (Alta performance para consultas de historial).
- **Base de Datos:** MySQL (según el esquema proporcionado).
- **Autenticación:** JWT (JSON Web Tokens) con roles diferenciados (User/Clinic).

## Endpoints de API (Propuesta)

### Autenticación
- `POST /api/auth/login`: Login dual (Persona/Clínica).
- `POST /api/auth/register/user`: Registro de persona con DNI.
- `POST /api/auth/register/clinic`: Registro de clínica con RUC.

### Mascotas (Dueño)
- `GET /api/pets`: Listar mascotas del usuario autenticado.
- `POST /api/pets`: Crear mascota (Genera `codigo_dni_mascota` en backend: `WM-YYYY-RANDOM`).
- `GET /api/pets/:id`: Detalle de mascota y su historial universal.

### Clínica
- `GET /api/clinic/search?code=WM-XXXX`: Buscar mascota por código DNI único.
- `POST /api/clinic/attention`: Registrar nueva atención médica.
- `GET /api/clinic/patients`: Listar pacientes atendidos recientemente por la clínica.

### Reportes
- `POST /api/reports/lost`: Crear reporte de mascota perdida.
- `GET /api/reports/lost`: Listar mascotas desaparecidas para la comunidad.
