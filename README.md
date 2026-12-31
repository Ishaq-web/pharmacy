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

- Website: http://localhost:5173
- Admin: http://localhost:5174

Staff login: `admin@pharmacy.com` / `Admin@12345`

Each app keeps its own demo data in browser storage for its port. Payments, WhatsApp messages and automations are simulated.

## Documentation

Complete project guidance, workflows, routes, and troubleshooting:

[DOCUMENTATION.md](./DOCUMENTATION.md)
