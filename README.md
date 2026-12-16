# Patient Admission Management App

A full-stack web app for hospital staff to manage admitted patients: add and edit patient records, search and filter the list, mark patients as discharged, and delete records with confirmation. Data is stored in MySQL so it survives backend restarts.

## Live Demo

- **Frontend:** https://patient-admission-management-system-khaki.vercel.app/
- **Backend API:** https://patient-admission-backend-257e.onrender.com/
- **API Root:** https://patient-admission-backend-257e.onrender.com/api/
- **Patients API:** https://patient-admission-backend-257e.onrender.com/api/patients/
## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19 (JavaScript), Vite, native fetch API, plain CSS |
| Backend | Python, Django 6.1, Django REST Framework |
| Database | MySQL (`mysqlclient`) |
| Backend server | Gunicorn + WhiteNoise (deployment), Django development server (local) |

Secrets are read from environment variables and local `.env` files are ignored by Git.

**Security and demo notice:** This is a portfolio demonstration, not a production hospital system. It does not implement authentication or role-based access control, so the API is publicly accessible and records can be read or modified by anyone who can reach it. Use fictional sample data only. Never enter real patient information or other sensitive personal data.

## Features

- Add a patient with all required fields
- View all patients in a table on desktop and stacked cards on tablet/mobile
- Search patients by name (case-insensitive)
- Filter by Ward, Department and Doctor, individually or combined
- Edit patient details
- Delete a patient only after confirming the browser prompt
- Mark an admitted patient as Discharged
- Loading, saving, empty and error states
- Validation on both frontend and backend with clear error messages

### Patient Fields and Validation

| Field | Type | Validation |
| --- | --- | --- |
| Name | Text | Required; letters and spaces only; max 100 characters |
| Age | Number | Required; whole number from 0 to 120 inclusive |
| Gender | Select | Required; `Male`, `Female`, `Other` |
| Ward | Select | Required; `General`, `ICU`, `Private`, `Emergency` |
| Department | Select | Required; `Cardiology`, `Neurology`, `Orthopedics`, `General Medicine`, `Pediatrics` |
| Doctor | Select | Required; `Dr. Ravi`, `Dr. Priya`, `Dr. Kumar`, `Dr. Anjali` |
| Admission Date | Date | Required; valid `YYYY-MM-DD`; today or earlier (no future dates) |
| Status | Select | `Admitted` (default) or `Discharged`; changed using the Discharge action |

The backend enforces these rules in `Backend/patients/serializers.py` and returns HTTP `400` with field-specific messages. The frontend applies corresponding validation in `Frontend/src/utils/patientValidation.js`.

## Screenshots

### Patient list â€“ desktop

![Patient list on desktop](screenshots/patients-desktop.png)

### Add patient form

![Add patient form](screenshots/add-patient-form.png)

### Patient list â€“ tablet (stacked cards)

![Patient list on tablet](screenshots/patients-tablet.png)

### Patient list â€“ mobile

![Patient list on mobile](screenshots/patients-mobile.png)

## Project Structure

```text
PatientAdmissionApp/
├── Backend/
│   ├── config/                  # Django settings and root URLs
│   ├── patients/
│   │   ├── migrations/
│   │   └── tests/               # API and validation tests
│   ├── .env.example
│   ├── manage.py
│   └── requirements.txt
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/          # Patient form, filters and table
│   │   ├── hooks/               # Patient data and CRUD operations
│   │   ├── styles/              # Global, component and responsive CSS
│   │   ├── utils/               # Constants, helpers and validation
│   │   ├── api.js               # Native fetch API helper
│   │   ├── App.jsx              # Main application and filtering
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   └── package.json
├── screenshots/
├── .gitignore
└── README.md

## Run Locally

### Prerequisites

- Python 3.12+ (developed with Python 3.14)
- MySQL 8 running locally
- Node.js 20.19+ or 22.12+ (developed with Node 26) and npm

### 1. Create the MySQL database

```sql
CREATE DATABASE patient_admission_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

### 2. Start the backend

From the repository root:

```powershell
cd Backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

On macOS/Linux use `source venv/bin/activate` and `cp .env.example .env` instead.

Edit `Backend/.env` and set your MySQL credentials plus a Django secret key. Generate a key with:

```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Then run:

```powershell
python manage.py migrate
python manage.py runserver
```

The API is available at `http://127.0.0.1:8000/api/patients/`.

### 3. Start the frontend

Open a second terminal from the repository root:

```powershell
cd Frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend falls back to `http://127.0.0.1:8000/api/` when `VITE_API_URL` is not set. To use a different API URL, copy `Frontend/.env.example` to `Frontend/.env` and set `VITE_API_URL` (include the trailing `/api/`).

## Environment Variables

### Backend (`Backend/.env`)

| Variable | Purpose | Local example |
| --- | --- | --- |
| `DJANGO_SECRET_KEY` | Django secret key (required) | Generate a random value |
| `DJANGO_DEBUG` | Debug mode | `True` locally, `False` in production |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated allowed hosts | `127.0.0.1,localhost` |
| `DJANGO_TIME_ZONE` | Time zone used for the "no future date" check | `Asia/Kolkata` |
| `DB_NAME` | MySQL database name | `patient_admission_db` |
| `DB_USER` | MySQL user | `root` |
| `DB_PASSWORD` | MySQL password | Your local password |
| `DB_HOST` | MySQL host | `localhost` |
| `DB_PORT` | MySQL port | `3306` |
| `DB_REQUIRE_SSL` | Require SSL for hosted MySQL | `False` locally |
| `DB_SSL_CA` | Optional CA certificate path | Empty locally |
| `CORS_ALLOWED_ORIGINS` | Comma-separated frontend origins | `http://localhost:5173,http://127.0.0.1:5173` |
| `CORS_ALLOW_ALL_ORIGINS` | Allow every origin (avoid in production) | `False` |
| `CSRF_TRUSTED_ORIGINS` | Comma-separated trusted HTTPS origins | Empty locally |

### Frontend (`Frontend/.env`)

| Variable | Purpose | Local example |
| --- | --- | --- |
| `VITE_API_URL` | Base URL of the Django API, including `/api/` | `http://127.0.0.1:8000/api/` |

## API Reference

Base URL: `/api/`

| Method | Endpoint | Purpose | Success |
| --- | --- | --- | --- |
| `GET` | `/api/patients/` | List all patients (newest first) | `200 OK` |
| `POST` | `/api/patients/` | Add a patient | `201 Created` |
| `GET` | `/api/patients/{id}/` | Get one patient | `200 OK` |
| `PUT` | `/api/patients/{id}/` | Update a patient | `200 OK` |
| `PATCH` | `/api/patients/{id}/` | Partially update (used to mark Discharged) | `200 OK` |
| `DELETE` | `/api/patients/{id}/` | Delete a patient | `204 No Content` |

Example request:

```json
POST /api/patients/
{
  "name": "Rahul Sharma",
  "age": 42,
  "gender": "Male",
  "ward": "ICU",
  "department": "Cardiology",
  "doctor": "Dr. Priya",
  "admission_date": "2026-12-15",
  "status": "Admitted"
}
```

Example validation error (`400 Bad Request`):

```json
{
  "name": ["Name must contain letters only."],
  "age": ["Age must be between 0 and 120."],
  "admission_date": ["Admission date cannot be in the future."]
}
```

## Tests and Checks

Backend tests use Django REST Framework's test client and cover CRUD, discharge, delete, required fields, name rules, age boundaries and non-integers, select-field choices, invalid status, future/invalid admission dates and rejected updates:

```powershell
cd Backend
.\venv\Scripts\python.exe manage.py test patients
```

Frontend production build check:

```powershell
cd Frontend
npm run build
```

Local verification performed:

- 23 backend API tests passing

- Vite production build passing
- Browser end-to-end checks at 1440, 1024, 768, 390 and 320 px: add, validation messages, search, all filters, edit, discharge, delete cancel/confirm, no horizontal overflow, no console errors
- Patient records confirmed to remain in MySQL after stopping and restarting the Django server

## Deployment Notes

- **Backend:** install `Backend/requirements.txt`, set all backend environment variables in the hosting dashboard, run `python manage.py migrate` and `python manage.py collectstatic --noinput` during release, then start with `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT`.
- **Frontend:** build with `npm run build` from `Frontend/`, set `VITE_API_URL` to the deployed backend's `/api/` URL, and publish the `dist/` directory as a static site. Vite inlines `VITE_*` variables at build time, so set `VITE_API_URL` before building.
- Set `DJANGO_DEBUG=False`, a strong `DJANGO_SECRET_KEY`, the deployed host in `DJANGO_ALLOWED_HOSTS`, and the deployed frontend origin in `CORS_ALLOWED_ORIGINS`.
- Use a hosted MySQL database and set `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` (and SSL variables if required by the provider). Run `python manage.py migrate` against that database before using the app.
