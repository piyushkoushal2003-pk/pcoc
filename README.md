# 🐾 PetCare Pro - Deployment-Ready Pet Consultation Platform

[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-v4.21-blue.svg)](https://expressjs.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg)](https://www.docker.com/)
[![Tests](https://img.shields.io/badge/Tests-17%20Passing-brightgreen.svg)](tests/api.test.js)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A production-grade, full-stack pet consultation and veterinary healthcare platform. Features instant **24/7 AI-powered pet symptom triage**, an **accredited veterinarian appointment scheduler**, an **evidence-based animal disease library**, and a **species-specific care guide**.

---

## ✨ Key Features

- **🤖 24/7 AI Pet Health Assistant (`/api/consult/ai`)**:
  - Analyzes pet symptoms (coughing, vomiting, lethargy, limping, eating refusal).
  - Flags **Emergency Red Flags** (toxic ingestion such as chocolate, grapes, lilies; GDV bloat; respiratory distress; urinary blockages).
  - Produces structured triage grading (*Critical Emergency*, *Urgent*, *Moderate*, *Routine*).
  - Outlines immediate first-aid steps, what *not* to do, and matches appropriate veterinary specialties.
  - Seamless "Schedule Vet with Summary" pre-fill action.
- **👨‍⚕️ Veterinarian Directory & Live Booking (`/api/vets`, `/api/bookings`)**:
  - Certified specialist profiles with credentials, reviews, and clinical wings.
  - Live calendar availability check by date.
  - Generates verifiable booking reference codes (`PCP-YYYY-XXXX`).
- **📅 Appointment Management (`/api/bookings/:reference`)**:
  - Instant lookup by booking reference or owner email.
  - Cancellation and status updates.
- **📚 Evidence-Based Medical Library (`/api/animals`, `/api/animals/search`)**:
  - Deep veterinary reference covering Dogs, Cats, Avian, Rabbits, Aquarium Fish, Small Rodents, and Reptiles.
  - Filterable by species and disease severity.
- **🛡️ Enterprise Security & Hardening**:
  - `helmet` with custom Content Security Policy (permitting Google Fonts & CDN).
  - `express-rate-limit` for global API and sensitive AI triage routes.
  - `compression` for optimal gzip/brotli asset delivery.
  - `morgan` HTTP access logging.
  - Non-root user in lightweight Alpine Docker container.
  - Centralized JSON error shielding.

---

## 📁 Project Architecture

```
web-project/
├── .github/
│   └── workflows/
│       └── ci.yml               # Automated GitHub Actions test pipeline
├── public/                      # Static client assets
│   ├── css/
│   │   └── style.css            # Custom animations, glassmorphism, toast styling
│   ├── js/
│   │   ├── api.js               # Clean async client API wrapper
│   │   └── app.js               # UI controller, routing, chat, modals, live search
│   └── index.html               # Semantic, accessible HTML5 layout
├── src/
│   ├── config/
│   │   └── config.js            # Environment configuration
│   ├── data/
│   │   ├── animals.js           # Comprehensive animal & disease repository
│   │   └── vets.js              # Veterinarians directory & schedules
│   ├── middleware/
│   │   ├── errorHandler.js      # Centralized 404 and 500 error handler
│   │   └── rateLimiter.js       # IP rate limiting policies
│   └── routes/
│       ├── animals.js           # /api/animals & /api/animals/search
│       ├── api.js               # Master API router
│       ├── bookings.js          # /api/bookings (create, lookup, cancel)
│       ├── consult.js           # /api/consult/ai (AI triage engine)
│       ├── health.js            # /api/health (system telemetry & uptime)
│       └── vets.js              # /api/vets & /api/vets/:id/slots
├── tests/
│   └── api.test.js              # 17 automated integration tests
├── .dockerignore
├── .env.example
├── .gitignore
├── docker-compose.yml           # Local & server container stack
├── Dockerfile                   # Multi-stage hardened Alpine container
├── package.json
├── Procfile                     # Heroku / Railway execution entry
├── render.yaml                  # Render.com blueprint
├── server.js                    # Production Express server entrypoint
└── vercel.json                  # Vercel serverless configuration
```

---

## 🚀 Quick Start (Local Setup)

### Prerequisites
- [Node.js](https://nodejs.org/) v18.0.0 or higher
- [npm](https://www.npmjs.com/) v9.0.0 or higher

### 1. Clone & Install Dependencies
```bash
cd web-project
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Default configuration:
```env
PORT=3000
NODE_ENV=development
CORS_ORIGIN=*
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=200
```

### 3. Start Development Server
```bash
# Starts with live file watcher (Node.js native --watch mode)
npm run dev
```

Visit the application in your browser:
- **Web App**: [http://localhost:3000](http://localhost:3000)
- **Health Telemetry**: [http://localhost:3000/api/health](http://localhost:3000/api/health)
- **API Documentation**: [http://localhost:3000/api](http://localhost:3000/api)

### 4. Run Automated Test Suite
```bash
npm test
```

---

## 🐳 Docker Deployment

### Run with Docker Compose (Recommended)
```bash
# Build and run container in detached mode
docker-compose up -d --build

# View container logs
docker-compose logs -f

# Check health status
docker-compose ps
```

### Build and Run Manually
```bash
# Build production image
docker build -t petcare-pro:latest .

# Run container mapped to port 3000
docker run -d \
  --name petcare-pro \
  -p 3000:3000 \
  -e NODE_ENV=production \
  --restart unless-stopped \
  petcare-pro:latest
```

---

## ☁️ Cloud Deployment Guides

### Option 1: Render.com (One-Click)
1. Push this repository to GitHub or GitLab.
2. In Render Dashboard, click **New +** &rarr; **Blueprint**.
3. Select your repository. Render will automatically detect [`render.yaml`](render.yaml) and configure the web service with healthchecks enabled.

### Option 2: Railway.app / Heroku
1. Install Railway CLI or connect via the dashboard.
2. Railway detects the [`Procfile`](Procfile) and [`package.json`](package.json) automatically.
3. Set environment variable `PORT` if needed (Railway assigns `PORT` dynamically).

### Option 3: Vercel
1. Run `vercel deploy` in the project root.
2. Uses [`vercel.json`](vercel.json) to route all requests through `server.js`.

### Option 4: Linux VPS (Ubuntu / Debian + Nginx + PM2)
```bash
# 1. Install PM2 process manager
sudo npm install -g pm2

# 2. Start application daemon
pm2 start server.js --name "petcare-pro"
pm2 save
pm2 startup

# 3. Nginx Reverse Proxy snippet (/etc/nginx/sites-available/petcare):
server {
    server_name yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 🔌 REST API Reference

| Method | Endpoint | Description | Sample Query / Body |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | System health, uptime & memory | N/A |
| `GET` | `/api/animals` | List all animals with summaries | `?category=Canine` |
| `GET` | `/api/animals/:id` | Specific animal details & diseases | N/A |
| `GET` | `/api/animals/search` | Search species and conditions | `?q=cough` |
| `GET` | `/api/vets` | List certified veterinarians | `?specialty=Exotics` |
| `GET` | `/api/vets/:id/slots` | Available appointment slots | `?date=2026-10-05` |
| `POST` | `/api/bookings` | Create new confirmed booking | `{ petName, petType, ownerName, ownerEmail, date, timeSlot, ... }` |
| `GET` | `/api/bookings` | List or filter bookings | `?email=user@test.com` or `?reference=PCP-...` |
| `GET` | `/api/bookings/:ref` | Retrieve booking by reference code | N/A |
| `DELETE` | `/api/bookings/:ref` | Cancel existing appointment | N/A |
| `POST` | `/api/consult/ai` | AI clinical triage evaluation | `{ message: "Dog vomiting bile", petType: "dog" }` |

---

## 🧪 Testing

The platform includes automated tests verifying all endpoints, rate limits, schema validation, and triage alerts:

```bash
npm test
```

Sample output:
```text
✔ GET /api/health returns 200 with healthy status
✔ GET /api returns API documentation index
✔ GET /api/animals returns full list of animals
✔ GET /api/animals/dog returns dog medical data
✔ GET /api/animals/search?q=cough returns relevant matches
✔ GET /api/vets returns list of certified vets
✔ POST /api/bookings creates a new confirmed appointment
✔ POST /api/consult/ai provides structured clinical assessment
✔ POST /api/consult/ai flags critical toxic emergency
✔ GET / serves index.html
✔ 17 passing (0 failures)
```

---

## 📄 License
This project is open-source and released under the [MIT License](LICENSE).
