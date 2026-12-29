import { addDays } from '@/lib/utils'

const medicineCatalog = [
  ['Panadol Extra', 'Paracetamol + Caffeine', 'GSK', 'Analgesics', '500mg', 'Tablet'],
  ['Augmentin 625mg', 'Amoxicillin + Clavulanate', 'GSK', 'Antibiotics', '625mg', 'Tablet'],
  ['Risek 20mg', 'Omeprazole', 'Getz Pharma', 'Gastrointestinal', '20mg', 'Capsule'],
  ['Brufen 400mg', 'Ibuprofen', 'Abbott', 'Analgesics', '400mg', 'Tablet'],
  ['Flagyl 400mg', 'Metronidazole', 'Sanofi', 'Antibiotics', '400mg', 'Tablet'],
  ['Ventolin Inhaler', 'Salbutamol', 'GSK', 'Respiratory', '100mcg', 'Inhaler'],
  ['Glucophage 500mg', 'Metformin', 'Merck', 'Diabetes', '500mg', 'Tablet'],
  ['Concor 5mg', 'Bisoprolol', 'Merck', 'Cardiac', '5mg', 'Tablet'],
  ['Lipitor 20mg', 'Atorvastatin', 'Pfizer', 'Cardiac', '20mg', 'Tablet'],
  ['Zyrtec 10mg', 'Cetirizine', 'GSK', 'Allergy', '10mg', 'Tablet'],
  ['Arinac Forte', 'Ibuprofen + Pseudoephedrine', 'Abbott', 'Respiratory', '400mg', 'Tablet'],
  ['Disprin', 'Aspirin', 'Reckitt', 'Analgesics', '300mg', 'Tablet'],
  ['Calpol Syrup', 'Paracetamol', 'GSK', 'Pediatrics', '120mg/5ml', 'Syrup'],
  ['Amoxil 500mg', 'Amoxicillin', 'GSK', 'Antibiotics', '500mg', 'Capsule'],
  ['Nexum 40mg', 'Esomeprazole', 'Getz Pharma', 'Gastrointestinal', '40mg', 'Capsule'],
  ['Motilium 10mg', 'Domperidone', 'Janssen', 'Gastrointestinal', '10mg', 'Tablet'],
  ['Gravinate', 'Dimenhydrinate', 'Searle', 'Gastrointestinal', '50mg', 'Tablet'],
  ['Softin 10mg', 'Loratadine', 'Barrett Hodgson', 'Allergy', '10mg', 'Tablet'],
  ['Hydryllin Syrup', 'Aminophylline', 'Searle', 'Respiratory', '120ml', 'Syrup'],
  ['Surbex Z', 'Multivitamin + Zinc', 'Abbott', 'Vitamins', '—', 'Tablet'],
  ['CAC 1000 Plus', 'Calcium + Vitamin C', 'GSK', 'Vitamins', '—', 'Effervescent'],
  ['Fefol Vit', 'Iron + Folic Acid', 'GSK', 'Vitamins', '—', 'Capsule'],
  ['Neurobion', 'Vitamin B Complex', 'Merck', 'Vitamins', '—', 'Tablet'],
  ['Insulin Mixtard', 'Insulin Human', 'Novo Nordisk', 'Diabetes', '100IU', 'Vial'],
  ['Diamicron MR', 'Gliclazide', 'Servier', 'Diabetes', '60mg', 'Tablet'],
  ['Amaryl 2mg', 'Glimepiride', 'Sanofi', 'Diabetes', '2mg', 'Tablet'],
  ['Tenormin 50mg', 'Atenolol', 'AstraZeneca', 'Cardiac', '50mg', 'Tablet'],
  ['Norvasc 5mg', 'Amlodipine', 'Pfizer', 'Cardiac', '5mg', 'Tablet'],
  ['Cozaar 50mg', 'Losartan', 'MSD', 'Cardiac', '50mg', 'Tablet'],
  ['Lasix 40mg', 'Furosemide', 'Sanofi', 'Cardiac', '40mg', 'Tablet'],
  ['Entamizole', 'Diloxanide + Metronidazole', 'Searle', 'Gastrointestinal', '—', 'Tablet'],
  ['Imodium', 'Loperamide', 'Janssen', 'Gastrointestinal', '2mg', 'Capsule'],
  ['Buscopan', 'Hyoscine', 'Sanofi', 'Gastrointestinal', '10mg', 'Tablet'],
  ['Ponstan 500mg', 'Mefenamic Acid', 'Pfizer', 'Analgesics', '500mg', 'Tablet'],
  ['Tramal 50mg', 'Tramadol', 'Searle', 'Analgesics', '50mg', 'Capsule'],
  ['Klaricid 500mg', 'Clarithromycin', 'Abbott', 'Antibiotics', '500mg', 'Tablet'],
  ['Cefspan 400mg', 'Cefixime', 'GSK', 'Antibiotics', '400mg', 'Capsule'],
  ['Cravit 500mg', 'Levofloxacin', 'Sanofi', 'Antibiotics', '500mg', 'Tablet'],
  ['Diflucan 150mg', 'Fluconazole', 'Pfizer', 'Antifungal', '150mg', 'Capsule'],
  ['Canesten Cream', 'Clotrimazole', 'Bayer', 'Dermatology', '1%', 'Cream'],
  ['Betnovate N', 'Betamethasone', 'GSK', 'Dermatology', '0.1%', 'Cream'],
  ['Fucidin Cream', 'Fusidic Acid', 'Leo', 'Dermatology', '2%', 'Cream'],
  ['Polyfax Skin', 'Polymyxin + Bacitracin', 'GSK', 'Dermatology', '—', 'Ointment'],
  ['Tears Naturale', 'Hypromellose', 'Alcon', 'Ophthalmology', '0.3%', 'Drops'],
  ['Tobradex', 'Tobramycin + Dexamethasone', 'Alcon', 'Ophthalmology', '—', 'Drops'],
  ['Otrivin Spray', 'Xylometazoline', 'GSK', 'ENT', '0.1%', 'Spray'],
  ['Avil 25mg', 'Pheniramine', 'Sanofi', 'Allergy', '25mg', 'Tablet'],
  ['Qarshi Johar Joshanda', 'Herbal Blend', 'Qarshi', 'Herbal', '—', 'Sachet'],
  ['Ensure Vanilla', 'Nutritional Supplement', 'Abbott', 'Nutrition', '400g', 'Powder'],
  ['Pediasure Vanilla', 'Pediatric Nutrition', 'Abbott', 'Nutrition', '400g', 'Powder'],
]

const patientNames = [
  'Ayesha Rahman', 'Hassan Malik', 'Fatima Noor', 'Omar Siddiqui', 'Zainab Qureshi',
  'Bilal Ahmed', 'Maryam Iqbal', 'Danish Raza', 'Hira Shah', 'Usman Tariq',
  'Sana Javed', 'Ali Raza', 'Mehwish Khan', 'Fahad Iqbal', 'Nimra Aslam',
  'Hamza Sheikh', 'Iqra Yousaf', 'Saad Mahmood', 'Laiba Akram', 'Taha Nadeem',
  'Rabia Anwar', 'Shahzaib Ali', 'Mahnoor Asif', 'Arham Jutt', 'Eman Zahra',
  'Waleed Anjum', 'Dua Fatima', 'Zohaib Awan', 'Kiran Batool', 'Moiz Khalid',
  'Hania Saeed', 'Rayyan Ahmed', 'Areeba Naveed', 'Shayan Mirza', 'Alina Bukhari',
  'Huzaifa Latif', 'Minahil Aftab', 'Ibrahim Cheema', 'Noor Ul Ain', 'Azlan Farooq',
  'Minal Hussain', 'Rohaan Khalil', 'Eshaal Rauf', 'Hashir Mehmood', 'Syeda Amal',
  'Zayan Qadir', 'Rida Kamal', 'Ayan Shabbir', 'Mishkat Ali', 'Sameer Haider',
  'Amina Sohail', 'Yusuf Bhatti', 'Hafsa Waqar', 'Rehan Aslam', 'Laiba Noor',
  'Mustafa Javed', 'Areej Imran', 'Saif Ullah', 'Zimal Shah', 'Iman Tariq',
]

const cities = ['Lahore', 'Karachi', 'Islamabad', 'Faisalabad', 'Multan', 'Rawalpindi']

function phone(i) {
  return `03${String(10 + (i % 40)).padStart(2, '0')}-${String(1000000 + i * 137).slice(0, 7)}`
}

export function createSeedData() {
  const categories = [
    'Analgesics', 'Antibiotics', 'Gastrointestinal', 'Respiratory', 'Diabetes', 'Cardiac',
    'Allergy', 'Vitamins', 'Dermatology', 'Pediatrics', 'Ophthalmology', 'Nutrition',
  ].map((name, i) => ({
    id: `cat-${i + 1}`,
    name,
    description: `${name} formulary for retail and clinic dispensing.`,
    status: 'Active',
  }))

  const extraCategories = [
    { id: 'cat-13', name: 'Antifungal', description: 'Antifungal treatments.', status: 'Active' },
    { id: 'cat-14', name: 'ENT', description: 'Ear, nose and throat care.', status: 'Active' },
    { id: 'cat-15', name: 'Herbal', description: 'Herbal and traditional remedies.', status: 'Active' },
  ]

  const allCategories = [...categories, ...extraCategories.filter((c) => !categories.find((x) => x.name === c.name))]

  const medicines = medicineCatalog.map((item, i) => {
    const qty = [4, 8, 0, 18, 42, 76, 120, 9][i % 8]
    return {
      id: `med-${i + 1}`,
      name: item[0],
      genericName: item[1],
      brand: item[2],
      sku: `SKU-${1000 + i}`,
      barcode: `8964${String(10000000 + i * 17).slice(0, 8)}`,
      category: item[3],
      manufacturer: item[2],
      strength: item[4],
      dosageForm: item[5],
      purchasePrice: 80 + (i % 12) * 35,
      sellingPrice: 140 + (i % 12) * 55,
      quantity: qty,
      minStock: 12,
      batchNumber: `BTH-26${String(i + 1).padStart(3, '0')}`,
      manufacturingDate: addDays('2025-06-01', i),
      expiryDate: i % 9 === 0 ? addDays(new Date(), -10) : i % 7 === 0 ? addDays(new Date(), 20) : addDays('2027-03-01', i * 8),
      prescriptionRequired: ['Antibiotics', 'Cardiac', 'Diabetes'].includes(item[3]),
      archived: false,
      image: `https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=60`,
    }
  })

  const suppliers = [
    ['Getz Distribution', 'Imran Shah', '042-35789012', 'Lahore'],
    ['GSK Pakistan', 'Nadia Aftab', '021-34561100', 'Karachi'],
    ['Abbott Logistics', 'Farhan Qureshi', '042-111222333', 'Lahore'],
    ['Searle Company', 'Hina Rauf', '021-111732753', 'Karachi'],
    ['Highnoon Laboratories', 'Asad Mehmood', '042-35170001', 'Lahore'],
    ['CCL Pharmaceuticals', 'Saima Khalid', '042-35960940', 'Lahore'],
    ['Martin Dow Marker', 'Omar Farooq', '021-111000111', 'Karachi'],
    ['Hilton Pharma', 'Rabia Saleem', '021-35064401', 'Karachi'],
  ].map((s, i) => ({
    id: `sup-${i + 1}`,
    name: s[0],
    contact: s[1],
    phone: s[2],
    email: `${s[0].split(' ')[0].toLowerCase()}@supplier.demo`,
    city: s[3],
    outstanding: [0, 18500, 42000, 7600, 0, 22100, 9800, 15400][i],
    status: 'Active',
  }))

  const patients = patientNames.map((name, i) => ({
    id: `pat-${String(i + 1).padStart(3, '0')}`,
    fullName: name,
    phone: phone(i),
    whatsapp: phone(i + 3),
    email: `${name.toLowerCase().replaceAll(' ', '.')}@mail.demo`,
    dob: `${1984 + (i % 28)}-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 27) + 1).padStart(2, '0')}`,
    address: `${12 + i} ${['Gulberg', 'DHA', 'Johar Town', 'Bahria Town'][i % 4]}, ${cities[i % cities.length]}`,
    registrationDate: addDays('2025-11-01', i),
    status: i % 11 === 0 ? 'Inactive' : 'Active',
  }))

  const practitioners = [
    { id: 'prc-1', name: 'Dr. Hira Aslam', role: 'Aesthetic Physician', qualifications: 'MBBS, FCPS Dermatology', specialization: 'Microneedling & Skin Rejuvenation', availability: 'Mon-Sat', hours: '10:00-18:00', leave: '02 Jan 2027' },
    { id: 'prc-2', name: 'Dr. Sameer Qureshi', role: 'Consultant Dermatologist', qualifications: 'MBBS, MCPS', specialization: 'Clinical Dermatology', availability: 'Tue-Sun', hours: '12:00-20:00', leave: 'None' },
    { id: 'prc-3', name: 'Dr. Mehreen Shah', role: 'Aesthetic Practitioner', qualifications: 'MBBS, Aesthetic Medicine Cert.', specialization: 'Skin Consultation', availability: 'Mon-Fri', hours: '09:00-16:00', leave: '15 Jan 2027' },
    { id: 'prc-4', name: 'Pharm. Adeel Hussain', role: 'Clinical Pharmacist', qualifications: 'Pharm-D', specialization: 'Prescription Review', availability: 'Daily', hours: '09:00-21:00', leave: 'None' },
  ]

  const treatments = [
    { id: 'trt-1', name: 'Microneedling', description: 'Collagen induction therapy for texture, scars and glow.', duration: 60, price: 18000, prep: 'Avoid retinoids for 5 days. Arrive with clean skin.', aftercare: 'Use gentle cleanser and SPF 50 for 7 days.', availability: 'Available', practitionerId: 'prc-1', image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=70' },
    { id: 'trt-2', name: 'Skin consultation', description: 'Detailed dermatology consult with a personalized plan.', duration: 30, price: 4000, prep: 'Bring current skincare products and medication list.', aftercare: 'Follow the prescribed regimen.', availability: 'Available', practitionerId: 'prc-2', image: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=1200&q=70' },
    { id: 'trt-3', name: 'Skin rejuvenation', description: 'Clinic protocol for tone, hydration and luminosity.', duration: 45, price: 14000, prep: 'No waxing 48 hours prior.', aftercare: 'Avoid heat and active acids for 72 hours.', availability: 'Available', practitionerId: 'prc-1', image: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1200&q=70' },
    { id: 'trt-4', name: 'Skincare consultation', description: 'Routine design for sensitive, acne-prone or pigmented skin.', duration: 25, price: 3500, prep: 'Stop active acids 24 hours before.', aftercare: 'Introduce one new product at a time.', availability: 'Available', practitionerId: 'prc-3', image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1200&q=70' },
    { id: 'trt-5', name: 'Custom treatments', description: 'Tailored aesthetic plan combining clinic therapies.', duration: 50, price: 16000, prep: 'Consultation required before booking.', aftercare: 'Personalized aftercare sheet provided.', availability: 'Limited', practitionerId: 'prc-3', image: 'https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?auto=format&fit=crop&w=1200&q=70' },
  ]

  const appointmentStatuses = ['Pending', 'Confirmed', 'Checked In', 'In Consultation', 'In Progress', 'Completed', 'Cancelled', 'No Show', 'Rescheduled']
  const appointments = Array.from({ length: 30 }, (_, i) => {
    const treatment = treatments[i % treatments.length]
    const startHour = 10 + (i % 7)
    return {
      id: `apt-${String(i + 1).padStart(3, '0')}`,
      patientId: patients[i % patients.length].id,
      treatmentId: treatment.id,
      practitionerId: treatment.practitionerId,
      date: addDays(new Date(), (i % 14) - 4),
      startTime: `${String(startHour).padStart(2, '0')}:00`,
      endTime: `${String(startHour).padStart(2, '0')}:${treatment.duration === 30 ? '30' : '00'}`,
      duration: treatment.duration,
      price: treatment.price,
      paymentStatus: i % 3 === 0 ? 'Paid' : i % 3 === 1 ? 'Partial' : 'Unpaid',
      source: i % 2 === 0 ? 'Front Desk' : 'Website',
      status: appointmentStatuses[i % appointmentStatuses.length],
    }
  })

  const sales = Array.from({ length: 25 }, (_, i) => {
    const med = medicines[i % medicines.length]
    const qty = 1 + (i % 3)
    return {
      id: `sale-${String(i + 1).padStart(3, '0')}`,
      invoiceNo: `INV-26${String(i + 1).padStart(3, '0')}`,
      patientId: patients[i % patients.length].id,
      items: [{ medicineId: med.id, name: med.name, qty, price: med.sellingPrice }],
      subtotal: med.sellingPrice * qty,
      discount: i % 4 === 0 ? 100 : 0,
      tax: Math.round(med.sellingPrice * qty * 0.05),
      total: med.sellingPrice * qty - (i % 4 === 0 ? 100 : 0) + Math.round(med.sellingPrice * qty * 0.05),
      paymentMethod: ['Cash', 'Card', 'Digital'][i % 3],
      date: addDays(new Date(), -(i % 20)),
      status: i === 2 ? 'Returned' : 'Completed',
      stockDeducted: false,
    }
  })

  const purchases = Array.from({ length: 12 }, (_, i) => {
    const med = medicines[i]
    const qty = 20 + i * 2
    return {
      id: `pur-${String(i + 1).padStart(3, '0')}`,
      poNumber: `PO-26${String(i + 1).padStart(3, '0')}`,
      supplierId: suppliers[i % suppliers.length].id,
      items: [{ medicineId: med.id, name: med.name, qty, cost: med.purchasePrice }],
      subtotal: med.purchasePrice * qty,
      discount: i % 2 === 0 ? 500 : 0,
      tax: Math.round(med.purchasePrice * qty * 0.02),
      total: med.purchasePrice * qty - (i % 2 === 0 ? 500 : 0) + Math.round(med.purchasePrice * qty * 0.02),
      status: i % 3 === 0 ? 'Received' : 'Ordered',
      date: addDays(new Date(), -(i + 2)),
    }
  })

  const prescriptions = Array.from({ length: 10 }, (_, i) => ({
    id: `rx-${String(i + 1).padStart(3, '0')}`,
    patientId: patients[i].id,
    doctor: practitioners[i % 3].name,
    medicines: [medicines[i].name, medicines[i + 4].name],
    notes: 'Review dosage and counsel patient on adherence.',
    status: ['Pending', 'Approved', 'Rejected', 'Dispensed'][i % 4],
    date: addDays(new Date(), -i),
    fileName: `prescription-${i + 1}.pdf`,
  }))

  const treatmentRecords = Array.from({ length: 15 }, (_, i) => ({
    id: `tr-${String(i + 1).padStart(3, '0')}`,
    patientId: patients[i + 5].id,
    practitionerId: practitioners[i % 3].id,
    treatmentId: treatments[i % treatments.length].id,
    date: addDays(new Date(), -(i + 1)),
    notes: 'Procedure completed with standard protocol and photographic review.',
    productsUsed: 'Clinic serum, sterile cartridge, calming mask',
    response: i % 2 === 0 ? 'Mild redness, settled within 2 hours' : 'Comfortable, no adverse reaction',
    aftercare: treatments[i % treatments.length].aftercare,
    followUpDate: addDays(new Date(), 14 - i),
  }))

  const expenses = Array.from({ length: 20 }, (_, i) => ({
    id: `exp-${String(i + 1).padStart(3, '0')}`,
    title: ['Clinic rent', 'Staff salaries', 'Electricity', 'Marketing', 'Consumables'][i % 5],
    category: ['Operations', 'Payroll', 'Utilities', 'Marketing', 'Clinic'][i % 5],
    amount: 1200 + i * 180,
    date: addDays(new Date(), -(i + 1)),
    status: i % 4 === 0 ? 'Pending' : 'Paid',
  }))

  const notifications = Array.from({ length: 30 }, (_, i) => ({
    id: `ntf-${String(i + 1).padStart(3, '0')}`,
    category: ['Inventory', 'Expiry', 'Appointments', 'Prescriptions', 'Payments', 'Orders', 'System', 'Automation'][i % 8],
    title: ['Low stock alert', 'Expiry approaching', 'Appointment confirmed', 'Prescription pending', 'Payment received', 'Order ready', 'System backup', 'Rule executed'][i % 8],
    message: 'Demo notification generated from clinic activity.',
    priority: i % 5 === 0 ? 'High' : 'Normal',
    read: i % 3 === 0,
    createdAt: new Date(Date.now() - i * 3600_000).toISOString(),
  }))

  const whatsappMessages = Array.from({ length: 20 }, (_, i) => ({
    id: `wa-${String(i + 1).padStart(3, '0')}`,
    patientId: patients[i].id,
    category: i < 10 ? 'Appointments' : 'Pharmacy',
    template: i < 10 ? 'Booking confirmation' : 'Order confirmation',
    body: `Hello ${patients[i].fullName}, this is a simulated demo WhatsApp notification.`,
    status: ['Sent', 'Delivered', 'Read', 'Failed', 'Pending'][i % 5],
    createdAt: new Date(Date.now() - i * 5400_000).toISOString(),
    simulated: true,
  }))

  const automationRules = [
    { id: 'rule-1', name: 'Low stock watch', trigger: 'Medicine stock below minimum', conditions: 'Quantity <= minimum stock', action: 'Create alert and purchase suggestion', channel: 'In-app', status: 'Enabled' },
    { id: 'rule-2', name: 'Expiry watch', trigger: 'Medicine expiring in 45 days', conditions: 'Expiry date approaching', action: 'Create expiry alert', channel: 'In-app', status: 'Enabled' },
    { id: 'rule-3', name: 'Out of stock', trigger: 'Quantity reaches zero', conditions: 'Quantity = 0', action: 'Notify inventory manager', channel: 'In-app', status: 'Enabled' },
    { id: 'rule-4', name: 'Booking confirmation', trigger: 'Appointment created', conditions: 'Status is Confirmed', action: 'Show confirmation and schedule reminder', channel: 'WhatsApp demo', status: 'Enabled' },
    { id: 'rule-5', name: '24-hour reminder', trigger: 'Appointment in 24 hours', conditions: 'Status is Confirmed', action: 'Queue reminder', channel: 'WhatsApp demo', status: 'Enabled' },
    { id: 'rule-6', name: '2-hour reminder', trigger: 'Appointment in 2 hours', conditions: 'Status is Confirmed', action: 'Queue reminder', channel: 'WhatsApp demo', status: 'Disabled' },
    { id: 'rule-7', name: 'Order confirmation', trigger: 'POS checkout completed', conditions: 'Sale completed', action: 'Send order confirmation', channel: 'WhatsApp demo', status: 'Enabled' },
    { id: 'rule-8', name: 'Prescription received', trigger: 'Prescription uploaded', conditions: 'Status Pending', action: 'Notify pharmacist', channel: 'In-app', status: 'Enabled' },
    { id: 'rule-9', name: 'Daily sales summary', trigger: 'End of day', conditions: 'Demo session active', action: 'Create finance notification', channel: 'In-app', status: 'Enabled' },
    { id: 'rule-10', name: 'Outstanding payment', trigger: 'Invoice unpaid', conditions: 'Payment status Unpaid', action: 'Queue payment reminder', channel: 'WhatsApp demo', status: 'Enabled' },
  ]

  const staff = [
    ...practitioners.map((p) => ({ id: p.id, name: p.name, role: p.role, department: 'Clinic', phone: phone(20), status: 'Active' })),
    { id: 'stf-5', name: 'Saira Younas', role: 'Receptionist', department: 'Front Desk', phone: phone(21), status: 'Active' },
    { id: 'stf-6', name: 'Kamran Javed', role: 'Inventory Manager', department: 'Pharmacy', phone: phone(22), status: 'Active' },
    { id: 'stf-7', name: 'Nida Awan', role: 'Cashier', department: 'Pharmacy', phone: phone(23), status: 'Active' },
  ]

  const templates = [
    { id: 'tpl-1', name: 'Booking confirmation', category: 'Appointments', enabled: true, body: 'Hello {{patient_name}},\n\nYour appointment has been confirmed.\n\nTreatment: {{service_name}}\nDate: {{appointment_date}}\nTime: {{appointment_time}}\nPractitioner: {{practitioner_name}}\n\nThank you for choosing us!' },
    { id: 'tpl-2', name: '24-hour reminder', category: 'Appointments', enabled: true, body: 'Hello {{patient_name}}, this is a reminder for your {{service_name}} appointment tomorrow at {{appointment_time}}.' },
    { id: 'tpl-3', name: '2-hour reminder', category: 'Appointments', enabled: true, body: 'Hello {{patient_name}}, your {{service_name}} appointment with {{practitioner_name}} starts in 2 hours at {{appointment_time}}.' },
    { id: 'tpl-4', name: 'Cancellation', category: 'Appointments', enabled: true, body: 'Hello {{patient_name}}, your {{service_name}} appointment on {{appointment_date}} has been cancelled. Reply if you would like to rebook.' },
    { id: 'tpl-5', name: 'Rescheduling', category: 'Appointments', enabled: true, body: 'Hello {{patient_name}}, your appointment has been moved to {{appointment_date}} at {{appointment_time}} with {{practitioner_name}}.' },
    { id: 'tpl-6', name: 'Treatment completion', category: 'Appointments', enabled: true, body: 'Hello {{patient_name}}, thank you for visiting Aether. Your {{service_name}} session is complete. Please follow the aftercare notes shared by your practitioner.' },
    { id: 'tpl-7', name: 'Follow-up reminder', category: 'Appointments', enabled: true, body: 'Hello {{patient_name}}, it is time for your {{service_name}} follow-up. Please book a convenient slot.' },
    { id: 'tpl-8', name: 'Order confirmation', category: 'Pharmacy', enabled: true, body: 'Hello {{patient_name}}, your pharmacy order {{invoice_no}} has been confirmed. Total: {{total}}.' },
    { id: 'tpl-9', name: 'Order ready', category: 'Pharmacy', enabled: true, body: 'Hello {{patient_name}}, order {{invoice_no}} is ready for collection at Aether Pharmacy.' },
    { id: 'tpl-10', name: 'Order dispatched', category: 'Pharmacy', enabled: true, body: 'Hello {{patient_name}}, order {{invoice_no}} has been dispatched.' },
    { id: 'tpl-11', name: 'Order delivered', category: 'Pharmacy', enabled: true, body: 'Hello {{patient_name}}, order {{invoice_no}} has been delivered. Thank you.' },
    { id: 'tpl-12', name: 'Payment confirmation', category: 'Pharmacy', enabled: true, body: 'Hello {{patient_name}}, we received your simulated payment of {{total}} for {{invoice_no}}.' },
    { id: 'tpl-13', name: 'Prescription received', category: 'Pharmacy', enabled: true, body: 'Hello {{patient_name}}, we received your prescription and a pharmacist will review it shortly.' },
    { id: 'tpl-14', name: 'Prescription status update', category: 'Pharmacy', enabled: true, body: 'Hello {{patient_name}}, your prescription status is now {{status}}.' },
  ]

  return {
    categories: allCategories,
    medicines,
    suppliers,
    patients,
    practitioners,
    treatments,
    appointments,
    sales,
    purchases,
    prescriptions,
    treatmentRecords,
    expenses,
    notifications,
    whatsappMessages,
    automationRules,
    staff,
    templates,
    stockMovements: sales.slice(0, 8).map((sale, i) => ({
      id: `mov-${i + 1}`,
      medicineId: sale.items[0].medicineId,
      type: 'Sale',
      qty: -sale.items[0].qty,
      note: sale.invoiceNo,
      date: sale.date,
    })),
    returns: [
      { id: 'ret-1', saleId: 'sale-003', reason: 'Damaged pack', amount: 420, date: addDays(new Date(), -2), status: 'Processed' },
    ],
    consultations: appointments.slice(0, 8).map((apt, i) => ({
      id: `con-${i + 1}`,
      appointmentId: apt.id,
      patientId: apt.patientId,
      notes: 'Skin barrier assessment completed.',
      flags: i % 3 === 0 ? ['Recent retinoid use'] : [],
      status: 'Reviewed',
    })),
    settings: {
      pharmacyName: 'Aether Clinic & Pharmacy',
      phone: '042-111-238-437',
      email: 'hello@aetherclinic.demo',
      address: '18-C MM Alam Road, Gulberg III, Lahore',
      currency: 'PKR',
      taxRate: 5,
      openingHours: '09:00 - 21:00',
      receiptFooter: 'Thank you for choosing Aether. Demo receipt only.',
      theme: 'Light',
    },
    blockedDates: [addDays(new Date(), 9)],
    currentRole: 'Admin',
    patientSession: null,
    executionHistory: [
      { id: 'exec-1', ruleId: 'rule-1', ruleName: 'Low stock watch', result: 'Created inventory alert', createdAt: new Date(Date.now() - 7200_000).toISOString() },
      { id: 'exec-2', ruleId: 'rule-4', ruleName: 'Booking confirmation', result: 'Queued simulated WhatsApp confirmation', createdAt: new Date(Date.now() - 3600_000).toISOString() },
    ],
    purchaseSuggestions: medicines.filter((m) => m.quantity <= m.minStock).slice(0, 8).map((m) => ({
      id: `sug-${m.id}`,
      medicineId: m.id,
      name: m.name,
      suggestedQty: m.minStock * 2,
      reason: m.quantity === 0 ? 'Out of stock' : 'Below minimum',
    })),
    notificationPrefs: {
      inventory: true,
      appointments: true,
      pharmacy: true,
      finance: true,
      whatsapp: true,
    },
  }
}