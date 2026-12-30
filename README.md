# Aether Clinic & Pharmacy

Frontend-only demo split into two independent apps:

- `website/` — public pharmacy and clinic website
- `admin/` — staff dashboard

## Setup

```bash
npm run install:all
```

## Run

```bash
npm run website
npm run admin
```

<<<<<<< HEAD
- Website: http://localhost:5173
- Admin: http://localhost:5174

Staff login: `admin@pharmacy.com` / `Admin@12345`

Each app keeps its own demo data in browser storage for its port. Payments, WhatsApp messages and automations are simulated.
=======
Open the public website at `/`. Staff pages at `/app` require login with `admin@pharmacy.com` / `Admin@12345`.

All workflows use demo data persisted in localStorage. Payments, WhatsApp messages and automations are simulated.
>>>>>>> b37a489fb99af720043d8cdb5ff73ee142f2bdbe

## Documentation

Complete project guidance, workflows, routes, and troubleshooting:

[DOCUMENTATION.md](./DOCUMENTATION.md)
