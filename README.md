# RestaurantPOS

A restaurant point-of-sale management system designed to simplify restaurant operations, including menu management, table management, order processing, kitchen operations, inventory tracking, and business reports.

The project follows a **Modular Monolith Architecture** for the backend and a feature-based structure for the frontend.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, Vite |
| UI & Styling | Tailwind CSS 4, Lucide React |
| State Management | Zustand, TanStack Query |
| Form & Validation | React Hook Form, Zod |
| Backend | C#, ASP.NET Core 10 |
| ORM | Entity Framework Core |
| Database | PostgreSQL 16 |
| Cache & Distributed Lock | Redis 7 |
| Realtime | SignalR |
| Code Quality | ESLint, Prettier, CSharpier |
| Containerization | Docker, Docker Compose |
| CI/CD | GitHub Actions |

## Project Structure

```text
restaurant-pos/
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── restaurant-pos-backend/
│   ├── src/
│   │   └── RestaurantPos.Api/
│   │       ├── Infrastructure/
│   │       ├── Modules/
│   │       ├── Shared/
│   │       └── Program.cs
│   ├── .editorconfig
│   ├── Directory.Build.props
│   └── dotnet-tools.json
│
├── restaurant-pos-frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── store/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.js
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## Prerequisites

Install the following tools before running the project:

- [Git](https://git-scm.com/)
- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [Node.js](https://nodejs.org/) (version 20 or later)
- npm (version 10 or later)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)

## Getting Started

### 1. Clone the Repository

```bash
git clone <https://github.com/Thanh2775/restaurant-pos.git>
cd restaurant-pos
```

### 2. Configure Environment Variables

Create a `.env` file in the project root based on `.env.example`.

```bash
cp .env.example .env
```

On Windows PowerShell, you can use:

```powershell
Copy-Item .env.example .env
```

Example configuration:

```env
# PostgreSQL
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=restaurant_pos_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_local_password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Backend
BACKEND_PORT=8080
```

Update the values according to your local environment.

### 3. Start Infrastructure with Docker Compose

Docker Compose is used to run PostgreSQL and Redis.

Start the services:

```bash
docker compose up -d
```

Check container status:

```bash
docker compose ps
```

View service logs:

```bash
docker compose logs -f postgres
docker compose logs -f redis
```

Stop the services:

```bash
docker compose down
```

PostgreSQL data is persisted in the `pgdata` Docker volume, so stopping the containers does not remove database data.

> **Note:** If port `5432` is already being used by another PostgreSQL instance, change `POSTGRES_PORT` in `.env` (for example, to `5433`). Use the same port when configuring the backend connection.

### 4. Run the Backend

Navigate to the backend directory:

```bash
cd restaurant-pos-backend
```

Restore local .NET tools and dependencies:

```bash
dotnet tool restore
dotnet restore
```

Configure the PostgreSQL and Redis connection strings using `appsettings.Development.json` or .NET User Secrets.

For local development, the connection hosts are:

- PostgreSQL: `localhost`
- Redis: `localhost`

Run the API:

```bash
dotnet run --project src/RestaurantPos.Api
```

The API URL and port depend on the backend launch settings.

### 5. Run the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd restaurant-pos-frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file based on `.env.example` and configure:

```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_SIGNALR_HUB_URL=http://localhost:8080/hubs
```

Update these URLs to match the backend configuration.

Start the development server:

```bash
npm run dev
```

Vite will display the local frontend URL, usually:

```text
http://localhost:5173
```

## Code Quality

### Backend

```bash
dotnet csharpier check .
dotnet build
dotnet test
```

### Frontend

```bash
npm run format:check
npm run lint
npm run build
```

## CI Workflow

GitHub Actions automatically runs code quality checks and build verification on pushes and pull requests targeting the `main` and `develop` branches.

- **Backend:** CSharpier formatting check and .NET build.
- **Frontend:** Prettier formatting check, ESLint, and Vite production build.

## Additional Documentation

- [Backend README](./restaurant-pos-backend/README.md)
- [Frontend README](./restaurant-pos-frontend/README.md)