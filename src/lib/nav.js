export const NAV_GROUPS = [
  {
    label: 'Main',
    items: [
      { to: '/app', label: 'Dashboard' },
      { to: '/app/analytics', label: 'Analytics' },
    ],
  },
  {
    label: 'Pharmacy',
    items: [
      { to: '/app/medicines', label: 'Medicines' },
      { to: '/app/categories', label: 'Categories' },
      { to: '/app/inventory', label: 'Inventory' },
      { to: '/app/stock-adjustments', label: 'Stock Adjustments' },
      { to: '/app/purchases', label: 'Purchases' },
      { to: '/app/suppliers', label: 'Suppliers' },
      { to: '/app/pos', label: 'POS / Sales' },
      { to: '/app/sales-history', label: 'Sales History' },
      { to: '/app/returns', label: 'Returns' },
      { to: '/app/prescriptions', label: 'Prescriptions' },
    ],
  },
  {
    label: 'Clinic',
    items: [
      { to: '/app/patients', label: 'Patients' },
      { to: '/app/appointments', label: 'Appointments' },
      { to: '/app/calendar', label: 'Appointment Calendar' },
      { to: '/app/treatments', label: 'Treatments' },
      { to: '/app/practitioners', label: 'Practitioners' },
      { to: '/app/consultations', label: 'Consultations' },
      { to: '/app/treatment-records', label: 'Treatment Records' },
    ],
  },
  {
    label: 'Automation',
    items: [
      { to: '/app/automation', label: 'Automation Center' },
      { to: '/app/whatsapp', label: 'WhatsApp Notifications' },
      { to: '/app/notifications', label: 'Notification Center' },
      { to: '/app/alerts', label: 'Alert Management' },
    ],
  },
  {
    label: 'Finance',
    items: [
      { to: '/app/expenses', label: 'Expenses' },
      { to: '/app/payments', label: 'Payments' },
      { to: '/app/financial-reports', label: 'Financial Reports' },
    ],
  },
  {
    label: 'Management',
    items: [
      { to: '/app/staff', label: 'Staff' },
      { to: '/app/roles', label: 'User Roles' },
      { to: '/app/reports', label: 'Reports' },
      { to: '/app/settings', label: 'Settings' },
    ],
  },
]
