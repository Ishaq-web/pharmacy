# Aether Clinic & Pharmacy — Complete Documentation

Yeh document is project ki poori guidance hai: project kya hai, kaise chalta hai, kaise start karein, har page kya karta hai, data kahan save hota hai, aur demo workflows kaise test karein.

<<<<<<< HEAD
Public website `website/` mein hai (`http://localhost:5173`). Staff dashboard `admin/` mein hai (`http://localhost:5174`). Dono frontend-only apps alag ports par chalti hain, is liye browser storage bhi alag rehta hai.

=======
>>>>>>> b37a489fb99af720043d8cdb5ff73ee142f2bdbe
---

## 1. Project kya hai?

**Aether Clinic & Pharmacy** ek **frontend-only** demo hai. Is mein do surfaces hain:

<<<<<<< HEAD
1. **Public website** — patients/customers ke liye (`website/`, `http://localhost:5173`)
2. **Staff dashboard** — pharmacy + aesthetic clinic operations ke liye (`admin/`, `http://localhost:5174/app`)
=======
1. **Public website** — patients/customers ke liye (`/`)
2. **Staff dashboard** — pharmacy + aesthetic clinic operations ke liye (`/app`)
>>>>>>> b37a489fb99af720043d8cdb5ff73ee142f2bdbe

Yeh real hospital/pharmacy software nahi hai. Is mein:

- koi backend nahi
- koi database nahi
- koi real login/security nahi
- koi real payment nahi
- koi real WhatsApp API nahi

Saara kaam **demo data + browser state** se chalta hai. Changes **localStorage** mein save hoti hain, is liye refresh ke baad bhi reh sakti hain.

Brand: **Aether Clinic & Pharmacy**  
Location (demo): 18-C MM Alam Road, Gulberg III, Lahore  
Currency: **PKR**

---

## 2. Yeh project kis tarah kaam karta hai?

Simple flow:

```text
Browser
  └─ React app (Vite)
       ├─ Pages (public + staff)
       ├─ Zustand store  ← saara shared demo data yahan hai
       └─ localStorage   ← refresh ke baad data wapas aata hai
```

Jab aap koi action karte ho, jaise POS checkout, medicine add, appointment book:

1. Page button/form se store action call hota hai
2. Store memory mein data update karta hai
3. Dashboard numbers, tables, alerts usi store se dubara calculate hote hain
4. Zustand persist data ko `localStorage` key `aether-clinic-demo-v3` mein save karta hai

Is liye dashboard ke numbers hardcoded nahi hain. Woh medicines, sales, appointments, patients, expenses waghaira se live nikalte hain.

---

## 3. Technology stack

| Tool | Kaam |
|---|---|
| React 19 | UI |
| Vite | Dev server aur build |
| JavaScript | Language |
| Tailwind CSS v4 | Styling |
| React Router | Pages/routes |
| Zustand | Global frontend state |
| localStorage | Demo persistence |
| React Hook Form + Zod | Forms aur validation |
| Recharts | Charts |
| Framer Motion | Animations |
| Lucide React | Icons |

Shadcn-style UI components `src/components/ui` mein hain. Path alias `@` ka matlab `src/` hai. Example: `@/store/useAppStore`.

---

## 4. Project start kaise karein

Computer par Node.js hona chahiye.

```bash
cd C:\Users\Apple\Desktop\pharmacy
<<<<<<< HEAD
npm run install:all
```

Do alag terminals mein:

```bash
npm run website
npm run admin
=======
npm install
npm run dev
>>>>>>> b37a489fb99af720043d8cdb5ff73ee142f2bdbe
```

Phir browser mein kholen:

- Public website: [http://localhost:5173/](http://localhost:5173/)
<<<<<<< HEAD
- Staff login: [http://localhost:5174/login](http://localhost:5174/login)
- Staff dashboard: [http://localhost:5174/app](http://localhost:5174/app) (login required)

Website par Login / Staff demo staff login (`http://localhost:5174/login`) kholta hai. Admin header ka Website button public site kholta hai.
=======
- Staff login: [http://localhost:5173/login](http://localhost:5173/login)
- Staff dashboard: [http://localhost:5173/app](http://localhost:5173/app) (login required)

Agar 5173 busy ho to Vite next port use karega, jaise `5174`. Terminal mein jo Local URL aaye, wahi kholen.
>>>>>>> b37a489fb99af720043d8cdb5ff73ee142f2bdbe

Useful commands:

```bash
<<<<<<< HEAD
npm run install:all   # dono apps ki dependencies
npm run website       # public website
npm run admin         # staff dashboard
```

Har app ke andar `npm run build`, `npm run preview` aur `npm run lint` bhi chal sakte hain. Build files us app ke `dist/` folder mein jati hain.
=======
npm run dev      # local demo chalana
npm run build    # production build banana
npm run preview  # build ko locally dekhna
npm run lint     # code lint check
```

Build files `dist/` folder mein jati hain.
>>>>>>> b37a489fb99af720043d8cdb5ff73ee142f2bdbe

---

## 5. Folder structure

```text
pharmacy/
<<<<<<< HEAD
├─ website/                   # public site, port 5173
│  ├─ src/pages/public/       # customer-facing pages
│  └─ package.json
├─ admin/                     # staff dashboard, port 5174
│  ├─ src/pages/admin/        # dashboard modules
│  ├─ src/pages/LoginPage.jsx
│  └─ package.json
├─ package.json               # website, admin, install:all
├─ README.md
└─ DOCUMENTATION.md
=======
├─ index.html                 # App ka HTML shell, fonts, title
├─ package.json               # scripts aur libraries
├─ vite.config.js             # Vite + Tailwind + @ alias
├─ README.md                  # short start guide
├─ DOCUMENTATION.md           # yeh complete guide
├─ public/                    # static files
└─ src/
   ├─ main.jsx                # React start, BrowserRouter
   ├─ App.jsx                 # saari routes
   ├─ index.css               # Tailwind + colors/fonts
   ├─ data/seed.js            # original demo data
   ├─ store/useAppStore.js    # saari actions + localStorage
   ├─ lib/nav.js              # staff sidebar menu
   ├─ lib/utils.js            # currency, dates, CSV, stock/expiry helpers
   ├─ components/
   │  ├─ layout/AdminLayout.jsx
   │  ├─ shared/              # PageHeader, StatCard, EmptyState, ConfirmDialog
   │  └─ ui/                  # Button, Input, Card, Dialog
   └─ pages/
      ├─ public/PublicPages.jsx
      └─ admin/
         ├─ DashboardPage.jsx
         ├─ MedicinesPage.jsx
         ├─ POSPage.jsx
         ├─ ModulePages.jsx   # pharmacy + clinic modules
         └─ OpsPages.jsx      # automation, finance, staff, settings
>>>>>>> b37a489fb99af720043d8cdb5ff73ee142f2bdbe
```

---

## 6. Design system

Colors:

- Primary: `#087F5B`
- Secondary: `#DDF5EA`
- Background: `#F7FAF8`
- Surface: `#FFFFFF`
- Text: `#172B25`
- Muted: `#75847C`
- Accent: `#D9A86C`
- Danger: `#DC4444`

Fonts:

- Body: Outfit
- Headings: Cormorant Garamond

---

## 7. Demo data

Pehli dafa app khulne par `src/data/seed.js` yeh records banata hai:

| Data | Count |
|---|---|
| Medicines | 50 |
| Categories | 15 |
| Suppliers | 8 |
| Patients | 60 |
| Appointments | 30 |
| Sales | 25 |
| Purchases | 12 |
| Prescriptions | 10 |
| Treatment records | 15 |
| Expenses | 20 |
| Notifications | 30 |
| WhatsApp demo messages | 20 |
| Automation rules | 10 |
| Practitioners | 4 |
| Treatments | 5 |

Medicines real-style names use karti hain, jaise Panadol Extra, Augmentin 625mg, Risek 20mg.

**Reset demo** button staff header aur Settings mein hai. Yeh seed data wapas laata hai.

Agar purana localStorage data confuse kare, browser DevTools → Application → Local Storage se `aether-clinic-demo-v3` delete karke page refresh kar sakte ho. Ya seedha **Reset demo** dabayein.

---

## 8. Shared store: `useAppStore`

File: `src/store/useAppStore.js`

Yeh project ka dimagh hai. Is mein data aur actions dono hain.

Important data:

- `medicines`, `categories`, `suppliers`, `purchases`
- `sales`, `returns`, `cart`, `stockMovements`
- `patients`, `appointments`, `treatments`, `practitioners`
- `prescriptions`, `consultations`, `treatmentRecords`
- `expenses`, `notifications`, `whatsappMessages`, `templates`
- `automationRules`, `executionHistory`, `staff`, `settings`
- `currentRole`, `patientSession`

Important actions:

| Action | Kya hota hai |
|---|---|
| `saveMedicine` / `archiveMedicine` | medicine add/edit/archive |
| `adjustStock` | quantity change + movement history |
| `savePurchase` / `receivePurchase` | PO banana, stock receive |
| `addToCart` / `checkout` | POS sale, stock kam, sales history |
| `saveReturn` | return + stock wapas |
| `saveAppointment` | booking; duplicate slot block |
| `savePatient` | patient add/edit |
| `sendWhatsAppDemo` / `retryWhatsApp` | simulated messages |
| `runRule` | automation simulation |
| `loginPatient` / `logoutPatient` | public patient portal |
| `resetDemo` | original demo data |

Toast messages bhi store se aate hain. Success green, error red.

---

## 9. Public website guide

<<<<<<< HEAD
Public pages `website/src/pages/public/PublicPages.jsx` mein hain. Website `/login` staff login ko admin app par bhej deta hai.
=======
Public pages `src/pages/public/PublicPages.jsx` mein hain.
>>>>>>> b37a489fb99af720043d8cdb5ff73ee142f2bdbe

| URL | Page | Guidance |
|---|---|---|
| `/` | Home | Hero, services, medicines, treatments, testimonials, hours |
| `/about` | About | Clinic intro |
| `/store` | Pharmacy store | Search + category filter |
| `/store/:id` | Product details | Price, generic name, prescription note |
| `/categories` | Categories | Formulary groups |
| `/services` | Aesthetic services | Treatments list |
| `/microneedling` | Microneedling | Prep/aftercare + book CTA |
| `/booking` | Appointment booking | 8-step flow |
| `/contact` | Contact | Demo enquiry form |
<<<<<<< HEAD
| `/login` | Staff login redirect | Opens `http://localhost:5174/login` |
=======
| `/login` | Staff login | Email + password required |
>>>>>>> b37a489fb99af720043d8cdb5ff73ee142f2bdbe
| `/patient-login` | Patient login | Demo patient login |
| `/register` | Patient registration | Naya demo patient |
| `/patient` | Patient dashboard | Appointments, orders, prescriptions |

### Staff login

```text
Email: admin@pharmacy.com
Password: Admin@12345
```

Yeh frontend-only session hai. Login `sessionStorage` mein save hota hai. Refresh ke baad session rehta hai. Tab close karne par logout ho jata hai. Successful login `/app` dashboard kholta hai.

### Patient login

Patient login ab `/patient-login` par hai.

Demo email:

```text
ayesha.rahman@mail.demo
```

Password nahi hai. Email seed patients se match hona chahiye. Login ke baad `/patient` khulta hai.

### Appointment booking — 8 steps

1. Treatment select
2. Practitioner select
3. Date select
4. Available time slot select
5. Patient name/phone/email
6. Screening questions
7. Consent
8. Review + typed signature

Important:

- Yeh booking **medical clearance nahi** hai
- Same practitioner + same date + same start time dubara book nahi ho sakta
- Blocked date par booking reject hoti hai
- Successful booking staff dashboard ke Appointments mein aa jati hai

Time slots: `10:00`, `11:00`, `12:00`, `15:00`, `16:00`  
Working hours: `09:00 - 21:00`  
Break: `13:00 - 14:00`

---

## 10. Staff dashboard guide

Staff app `/app` se start hota hai. Layout `AdminLayout.jsx` hai.

Header mein:

- module search
- **Demo data** label
- role switcher
- notifications bell
- **Reset demo**
- **Website** link

Desktop par left sidebar collapse ho sakti hai. Mobile par upar chips se navigation hoti hai.

### Role switching

Yeh **demo preview** hai, real security nahi.

| Role | Typically dikhne wale modules |
|---|---|
| Admin | saare modules |
| Pharmacist | pharmacy + alerts |
| Practitioner | clinic pages |
| Receptionist | patients, appointments, POS, WhatsApp |

Role header dropdown ya **User Roles** page se change hota hai.

---

## 11. Staff pages — kya kahan hai

### Main

**Dashboard `/app`**

Live cards:

- Total Revenue, Today's Sales, Monthly Revenue, Net Profit
- Total Medicines, Low Stock, Expiring Medicines
- Total Patients
- Today's / Upcoming / Completed Appointments
- Pending Prescriptions

Saath mein charts, recent sales, upcoming appointments, recent patients, low-stock alerts, expiry alerts, quick actions.

**Analytics `/app/analytics`**

Sales range, practitioner performance, treatment revenue.

### Pharmacy

**Medicines `/app/medicines`**

- search, category/stock/expiry filter, sorting, pagination
- add/edit modal
- archive with confirmation
- fields: name, generic, brand, SKU, barcode, category, manufacturer, strength, form, prices, qty, min stock, batch, dates, prescription flag

**Categories `/app/categories`**  
Add/edit/delete + search.

**Inventory `/app/inventory`**  
Low/out/expiring/expired counts, batch list, movement history.

**Stock Adjustments `/app/stock-adjustments`**  
Quantity plus/minus + note. History save hoti hai.

**Purchases `/app/purchases`**

1. Create purchase order
2. Supplier + medicines + qty
3. Discount/tax/total
4. Receive stock → medicine quantity barhti hai
5. Invoice preview/print

**Suppliers `/app/suppliers`**  
Add/edit, contact, outstanding balance, purchase history.

**POS `/app/pos`**

1. Medicine search / category / barcode
2. Product click karke cart
3. Qty +/-, Remove
4. Customer, discount, tax
5. Cash / Card / Digital / Split
6. Checkout

Checkout ke baad:

- sale history update
- stock kam
- stock movement add
- notification add
- invoice preview
- toast: payment simulated hai

**Sales History `/app/sales-history`**  
Search, payment filter, CSV export.

**Returns `/app/returns`**  
Sale select karke return. Demo stock wapas add hota hai.

**Prescriptions `/app/prescriptions`**  
Simulated upload, details, approve/reject, dispense.

### Clinic

**Patients `/app/patients`**  
Search, Active/Inactive filter, add/edit, profile.

**Patient profile `/app/patients/:id`**  
Tabs: Overview, Appointments, Prescriptions, Pharmacy Orders, Payments, Treatment History, Documents, Activity.

**Appointments `/app/appointments`**  
Search + status/date/practitioner/treatment filters. Check in, edit, reschedule, cancel. Duplicate slot block.

Statuses:

`Pending`, `Confirmed`, `Checked In`, `In Consultation`, `In Progress`, `Completed`, `Cancelled`, `No Show`, `Rescheduled`

**Calendar `/app/calendar`**  
Daily / Weekly / Monthly, practitioner filter, previous/today/next, blocked dates, appointment popup, move to 15:00.

**Treatments `/app/treatments`**  
Service cards: description, duration, price, prep, aftercare, practitioner. Add/edit modal.

**Practitioners `/app/practitioners`**  
Qualifications, specialization, hours, leave, assigned appointments.

**Consultations `/app/consultations`**  
Screening form, consent signature, contraindication flags. Yeh medical clearance nahi.

**Treatment Records `/app/treatment-records`**  
Add/edit procedure notes, products, response, aftercare, follow-up.

### Automation

**Automation Center `/app/automation`**

- rule create/edit/delete
- enable/disable
- Run test
- execution history
- purchase suggestions

Simulation sirf tab chalti hai jab app open ho. App band hone par koi background job nahi chalti.

**WhatsApp `/app/whatsapp`**

- sent/delivered/read/failed/pending stats
- 14 templates: appointments + pharmacy
- editor, preview, enable/disable, send test, retry failed

Har message **simulated demo** hai. Real WhatsApp nahi jata.

**Notifications `/app/notifications`**  
Search, category, unread filter, mark all read, detail dialog.

**Alerts `/app/alerts`**  
Low stock / out of stock / expiry alerts live medicines se.

### Finance

**Expenses `/app/expenses`** — add + search  
**Payments `/app/payments`** — customer payments, supplier outstanding, refunds  
**Financial Reports `/app/financial-reports`** — daily/weekly/monthly/yearly + charts + daily closing snapshot

### Management

**Staff `/app/staff`** — directory, add, edit  
**User Roles `/app/roles`** — demo role switch  
**Reports `/app/reports`** — tabs, search, CSV, print  
**Settings `/app/settings`** — profile, hours, notifications, currency, tax, receipt, theme, demo reset

---

## 12. End-to-end workflows

### A. POS sale

1. `/app/pos` kholen
2. Panadol Extra add karein
3. Checkout
4. Invoice dekhein
5. Inventory/Dashboard/Sales History check karein — stock kam aur sale add honi chahiye

### B. Purchase receive

1. `/app/purchases` → Create purchase order
2. Item add karke save
3. **Receive stock**
4. Inventory mein quantity barhni chahiye

### C. Public booking

1. `/booking` kholen
2. 8 steps complete karein
3. Confirmation dekhein
4. `/app/appointments` mein naya record check karein
5. Same slot dubara try karein — duplicate block hona chahiye

### D. Prescription review

1. `/app/prescriptions`
2. Upload simulated file
3. Approve / Reject / Dispense

### E. WhatsApp + automation demo

1. `/app/whatsapp` → Send test
2. `/app/automation` → Run test
3. Notification bell count badh sakta hai

---

## 13. Validation, empty states, confirmations

- Forms required fields check karte hain
- Medicines aur patients React Hook Form + Zod use karte hain
- Tables/lists par search aksar available hai
- Delete/archive/cancel se pehle confirmation dialog aata hai
- Empty lists par Empty State dikhta hai
- Important actions par toast aata hai

---

## 14. Stock aur expiry rules

Helpers: `src/lib/utils.js`

Stock:

- quantity `0` → **Out of Stock**
- quantity `<= minStock` → **Low Stock**
- warna **In Stock**

Expiry:

- date nikal chuki → **Expired**
- 45 din ke andar → **Expiring Soon**
- warna **Valid**

POS, purchases, returns, adjustments in rules ko live update karte hain.

---

## 15. Persistence

Key:

```text
aether-clinic-demo-v3
```

Save hota hai:

- medicines, sales, patients, appointments, settings, cart, role, etc.

Save nahi hota:

- toast message
- hydrated flag

Agar UI unexpected data dikhaye to **Reset demo** sab se safe option hai.

---

## 16. Important limitations

Yeh clearly demo hai:

- Staff login frontend-only hai; koi backend authentication nahi
- Role switch sirf menu preview hai
- Patient login email match karta hai, password nahi
- Payment processor connected nahi
- WhatsApp API connected nahi
- Screening form doctor clearance nahi
- App close hone ke baad automation jobs nahi chalte
- Images Unsplash URLs se aati hain, internet chahiye

---

## 17. Troubleshooting

| Problem | Solution |
|---|---|
<<<<<<< HEAD
| App nahi chal raha | `npm run install:all` dubara karein, Node version check karein |
| Port busy | Website 5173 aur admin 5174 strict ports hain; pehle purana process band karein |
=======
| `npm run dev` nahi chal raha | `npm install` dubara karein, Node version check karein |
| Port busy | Terminal wali new Local URL kholen |
>>>>>>> b37a489fb99af720043d8cdb5ff73ee142f2bdbe
| Purana data dikh raha hai | Reset demo, ya localStorage key delete karein |
| Page blank | browser refresh; console error check karein |
| Patient login fail | `ayesha.rahman@mail.demo` use karein |
| Booking slot nahi mil raha | doosri date/time try karein; blocked date avoid karein |
| Dashboard numbers expected nahi | POS/booking ke baad refresh nahi, store already update karta hai; Reset demo se original figures aa jati hain |

---

## 18. Developer guidance — naya page kaise add karein

<<<<<<< HEAD
1. Page component banayein (`website/src` ya `admin/src`)
2. Us app ke `src/App.jsx` mein route add karein
3. Agar staff page hai to `admin/src/lib/nav.js` mein sidebar item add karein
=======
1. Page component banayein
2. `src/App.jsx` mein route add karein
3. Agar staff page hai to `src/lib/nav.js` mein sidebar item add karein
>>>>>>> b37a489fb99af720043d8cdb5ff73ee142f2bdbe
4. Data chahiye to `useAppStore` se read/write karein
5. Hardcoded dashboard numbers mat likhein; store se calculate karein

Naya demo field add karte waqt `seed.js` update karein. Agar purana localStorage naya field nahi rakhta, persist key version change karna pad sakta hai, jaise `v3` se `v4`.

---

## 19. Quick start checklist

<<<<<<< HEAD
1. `npm run install:all`
2. `npm run website` aur `npm run admin`
3. `http://localhost:5173/` public site dekhein
4. `/booking` se appointment banayein
5. `/patient-login` se `ayesha.rahman@mail.demo` login karein
6. `http://localhost:5174/login` se `admin@pharmacy.com` / `Admin@12345` login karke staff dashboard kholen
=======
1. `npm install`
2. `npm run dev`
3. `/` public site dekhein
4. `/booking` se appointment banayein
5. `/patient-login` se `ayesha.rahman@mail.demo` login karein
6. `/login` se `admin@pharmacy.com` / `Admin@12345` login karke staff dashboard kholen
>>>>>>> b37a489fb99af720043d8cdb5ff73ee142f2bdbe
7. POS checkout karke stock change dekhein
8. WhatsApp **Send test** aur Automation **Run test** chalayein
9. Refresh karke localStorage persistence check karein
10. **Reset demo** se original data wapas layein

---

## 20. Short summary

Aether ek complete **frontend demo** hai jismein public clinic website aur staff management dashboard dono hain. Saari screens ek shared Zustand store use karti hain, is liye POS, booking, inventory, finance aur dashboard ek dusre se connected hain. Backend, real payments, real WhatsApp, aur real security is project ka hissa nahi hain.
