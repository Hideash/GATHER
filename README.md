# GATHER — Event Registration and QR Check-in System

GATHER is a web-based event management and registration system that allows organizers to manage events, attendees to register and receive QR-code tickets, and staff to verify tickets through QR scanning at event entrances.

This project was developed as an internship activity covering three implementation levels.

## Features

### Level 1 — Core Features

- Browse published events and view event details.
- Register for events using attendee information.
- Generate QR-code tickets after registration.
- Retrieve tickets using a ticket code and matching email address or mobile number.
- Staff login and authentication.
- Validate tickets and check in attendees.
- View registered attendees.

### Level 2 — Extended Features

- Create and manage events.
- Automatically place attendees on a waitlist when an event reaches capacity.
- Automatically promote the earliest waitlisted attendee when a confirmed registration is cancelled.
- Cancel attendee registrations.
- View dashboard statistics and registration analytics.
- Export attendee records to CSV.
- Undo attendee check-ins.

### Level 3 — Advanced Features

- Scan QR-code tickets using a camera.
- Prevent duplicate check-ins through database locking.
- Protect event registration and check-in operations against concurrent requests.
- Generate ticket codes using Java's `SecureRandom`.
- Apply rate limiting to ticket lookup and check-in endpoints.
- Send registration and waitlist-promotion emails.
- Support Admin and Staff roles with different permissions.
- Maintain audit logs for important staff actions.

**Deployment status:** The application is currently configured for local development. Production deployment and HTTPS verification have not yet been completed.

## Technology Stack

**Frontend**

- React
- Vite
- JavaScript
- Axios
- React Router
- HTML5 QR Code
- QRCode React
- Lucide React

**Backend**

- Java 17
- Spring Boot
- Spring Web
- Spring Data JPA
- Spring Security
- Spring Mail
- ZXing

**Database**

- MySQL

## Requirements

Install the following before running the application:

- Java Development Kit (JDK) 17
- MySQL Server 8 or compatible version
- Node.js and npm
- Git

A Mailtrap account is needed to test email delivery through the configured sandbox SMTP service.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Hideash/GATHER.git
cd GATHER
```

### 2. Create the database

Open MySQL and execute:

```sql
CREATE DATABASE gather_db;
```

The application uses Hibernate's `update` setting to create or update database tables automatically when the backend starts.

### 3. Configure backend environment variables

Open a PowerShell terminal in the `GATHER` folder, then navigate to the backend:

```powershell
cd gather-backend
```

Set the required environment variables:

```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/gather_db"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"

$env:MAIL_USERNAME="your_mailtrap_username"
$env:MAIL_PASSWORD="your_mailtrap_password"
```

Replace the placeholder values with your own MySQL and Mailtrap credentials.

The `.env.example` file is provided as a reference. Spring Boot does not automatically load `.env` files, so these variables must be set in the terminal before starting the backend.

### 4. Run the backend

While inside the `gather-backend` folder:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend runs at:

`http://localhost:8080`

### 5. Run the frontend

Open a **separate terminal** in the main `GATHER` folder:

```powershell
cd gather-frontend
npm install
npm run dev
```

The frontend runs at:

`http://localhost:5173`

Keep both terminals running while using the application.

## Demo Login

The application automatically initializes a default Admin account if one does not already exist.

| Field    | Value              |
| -------- | ------------------ |
| Username | `admin`            |
| Password | `GatherStaff2026!` |
| Role     | ADMIN              |

**Important:** These credentials are intended for demonstration purposes only. Change the default credentials before any production deployment.

## Sample Events

The application initializes two sample events when the events table is empty:

- **Cebu Dev Meetup 2026** — Ayala Center Cebu, Function Room 2
- **Cebu Tech Workshop 2026** — Cebu City

Both are initialized as published events.

## Database Structure

The application uses four primary database entities:

| Table           | Description                                                                          |
| --------------- | ------------------------------------------------------------------------------------ |
| `events`        | Stores event information, schedules, venues, capacity, and publication status.       |
| `registrations` | Stores attendee details, ticket codes, registration status, and check-in timestamps. |
| `staff_users`   | Stores staff usernames, encoded passwords, and assigned roles.                       |
| `audit_logs`    | Records important actions performed by staff.                                        |

Each registration belongs to an event through an `event_id` relationship. Registrations have statuses such as `CONFIRMED`, `WAITLISTED`, `CHECKED_IN`, and `CANCELLED`.

## Security and Validation

- Passwords are stored using BCrypt hashing.
- Spring Security manages authentication and role-based authorization.
- Admin and Staff accounts have different permissions.
- Ticket retrieval requires a valid ticket code and at least one matching verification detail: email or mobile number.
- Ticket lookup is limited to 10 requests per IP address per minute.
- Check-in is limited to 60 requests per IP address per minute.
- Database pessimistic write locks help prevent conflicting simultaneous registrations and duplicate check-ins.
- Audit logs record actions such as check-ins, cancellations, waitlist promotions, and check-in reversals.

## Known Limitations

- The application is configured for local development and has not been deployed to a production hosting environment.
- HTTPS deployment and remote-device camera verification have not been completed.
- The frontend currently uses the local backend address `http://localhost:8080/api`.
- CORS is configured to allow the local frontend at `http://localhost:5173`.
- Email delivery uses Mailtrap sandbox SMTP configuration.

## Running the Application Locally

1. Start MySQL Server.
2. Create the `gather_db` database.
3. Set the backend environment variables.
4. Start the Spring Boot backend.
5. Start the React frontend in a separate terminal.
6. Open `http://localhost:5173`.
7. Log in using the demo Admin credentials.

## Project Repository

[GitHub — GATHER](https://github.com/Hideash/GATHER)

## Assessment Level Reached

**Implemented:** Level 1, Level 2, and Level 3 application features.

The application includes event registration, QR ticket generation, staff check-in, event management, waitlist handling, dashboard analytics, CSV export, secure ticket codes, rate limiting, email notifications, role-based access, and audit logging.

**Remaining:** Production deployment and HTTPS verification have not been completed. The application can currently be run locally using the setup instructions below.

## Acceptance Checklist

### Level 1 – Core Features
- [x] Public event listing and event details
- [x] Attendee registration
- [x] QR ticket generation and ticket lookup
- [x] Staff login
- [x] QR-based check-in
- [x] Attendee list and registration management

### Level 2 – Extended Features
- [x] Event creation and management
- [x] Waitlist handling and automatic promotion
- [x] Registration cancellation
- [x] Dashboard and registration analytics
- [x] CSV attendee export
- [x] Undo check-in functionality

### Level 3 – Advanced Features
- [x] Camera-based QR scanning
- [x] Protection against concurrent check-ins
- [x] Secure QR ticket codes
- [x] Rate limiting
- [x] Email notifications
- [x] Role-based access control
- [x] Audit logging
- [ ] Production deployment with HTTPS
- [ ] Remote-device camera verification through deployed HTTPS

**Note:** Checkmarks indicate implemented and locally tested application features. Deployment-related requirements remain incomplete.

---

**GATHER — Event Registration and QR Check-in System**  
Internship Activity Project
