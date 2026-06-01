# SpendWise AI - Quick Start

## Step 1: Database

```powershell
mysql -u root -p
source /full/path/to/schema.sql;
exit
```

Or in PowerShell:

```powershell
Get-Content schema.sql | mysql -u root -p
```

## Step 2: Backend

1. Open the `backend/` folder in VS Code.
2. Set the required environment variables:
   ```powershell
   $env:DB_PASSWORD="your_mysql_password"
   $env:JWT_SECRET="change-this-to-a-long-random-secret-at-least-32-characters"
   ```
3. Optional, only if you use email features:
   ```powershell
   $env:MAIL_USERNAME="your@email.com"
   $env:MAIL_PASSWORD="your_app_password"
   ```
4. Run the backend:
   ```powershell
   mvn spring-boot:run
   ```
5. Visit http://localhost:8080/swagger-ui.html

## Step 3: Frontend

1. Open the `frontend/` folder in a new VS Code window.
2. Install dependencies and start Vite:
   ```powershell
   npm install
   npm run dev
   ```
3. Visit http://localhost:5173

## Ports

- Frontend: http://localhost:5173
- Backend API: http://localhost:8080
- Swagger UI: http://localhost:8080/swagger-ui.html
