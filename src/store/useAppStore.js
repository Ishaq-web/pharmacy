import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createSeedData } from '@/data/seed'
import { todayISO, uid } from '@/lib/utils'

const seed = createSeedData()

function toastPush(set, message, tone = 'success') {
  set({ toast: { message, tone, id: Date.now() } })
}

function addMinutes(time, minutes) {
  const [h, m] = String(time || '09:00').split(':').map(Number)
  const total = h * 60 + m + Number(minutes || 0)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

export const useAppStore = create(
  persist(
    (set, get) => ({
      ...seed,
      sidebarCollapsed: false,
      toast: null,
      cart: [],
      posCustomerId: seed.patients[0]?.id || '',
      hydrated: false,

      setHydrated: (hydrated) => set({ hydrated }),
      showToast: (message, tone = 'success') => toastPush(set, message, tone),
      clearToast: () => set({ toast: null }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setRole: (currentRole) => {
        set({ currentRole })
        toastPush(set, `Demo role switched to ${currentRole}. This is not real security.`)
      },
      resetDemo: () => {
        set({ ...createSeedData(), cart: [], toast: null, sidebarCollapsed: get().sidebarCollapsed, hydrated: true })
        toastPush(set, 'Demo data reset.')
      },

      addNotification: (payload) =>
        set((s) => ({
          notifications: [
            {
              id: uid('ntf'),
              read: false,
              createdAt: new Date().toISOString(),
              priority: 'Normal',
              ...payload,
            },
            ...s.notifications,
          ],
        })),

      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),
      markAllNotificationsRead: () =>
        set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),

      saveMedicine: (medicine) =>
        set((s) => {
          const exists = s.medicines.some((m) => m.id === medicine.id)
          return {
            medicines: exists
              ? s.medicines.map((m) => (m.id === medicine.id ? { ...m, ...medicine } : m))
              : [{ ...medicine, id: uid('med'), archived: false }, ...s.medicines],
          }
        }),
      archiveMedicine: (id) =>
        set((s) => ({
          medicines: s.medicines.map((m) => (m.id === id ? { ...m, archived: true } : m)),
        })),

      saveCategory: (category) =>
        set((s) => {
          const exists = s.categories.some((c) => c.id === category.id)
          return {
            categories: exists
              ? s.categories.map((c) => (c.id === category.id ? { ...c, ...category } : c))
              : [{ ...category, id: uid('cat'), status: 'Active' }, ...s.categories],
          }
        }),
      deleteCategory: (id) =>
        set((s) => ({
          categories: s.categories.filter((c) => c.id !== id),
        })),

      adjustStock: (medicineId, qty, note) =>
        set((s) => ({
          medicines: s.medicines.map((m) =>
            m.id === medicineId ? { ...m, quantity: Math.max(0, m.quantity + Number(qty)) } : m,
          ),
          stockMovements: [
            { id: uid('mov'), medicineId, type: 'Adjustment', qty: Number(qty), note, date: todayISO() },
            ...s.stockMovements,
          ],
        })),

      saveSupplier: (supplier) =>
        set((s) => {
          const exists = s.suppliers.some((x) => x.id === supplier.id)
          return {
            suppliers: exists
              ? s.suppliers.map((x) => (x.id === supplier.id ? { ...x, ...supplier } : x))
              : [{ ...supplier, id: uid('sup'), outstanding: 0, status: 'Active' }, ...s.suppliers],
          }
        }),

      savePurchase: (purchase) =>
        set((s) => ({
          purchases: [{ ...purchase, id: uid('pur'), poNumber: `PO-${Date.now().toString().slice(-6)}` }, ...s.purchases],
          suppliers: s.suppliers.map((sup) =>
            sup.id === purchase.supplierId ? { ...sup, outstanding: Number(sup.outstanding || 0) + Number(purchase.total || 0) } : sup,
          ),
        })),
      receivePurchase: (id) =>
        set((s) => {
          const purchase = s.purchases.find((p) => p.id === id)
          if (!purchase || purchase.status === 'Received') return s
          const medicines = s.medicines.map((med) => {
            const item = purchase.items.find((i) => i.medicineId === med.id)
            return item ? { ...med, quantity: med.quantity + item.qty } : med
          })
          return {
            medicines,
            purchases: s.purchases.map((p) => (p.id === id ? { ...p, status: 'Received' } : p)),
            stockMovements: [
              ...purchase.items.map((item) => ({
                id: uid('mov'),
                medicineId: item.medicineId,
                type: 'Purchase',
                qty: item.qty,
                note: purchase.poNumber,
                date: todayISO(),
              })),
              ...s.stockMovements,
            ],
          }
        }),

      addToCart: (medicine) =>
        set((s) => {
          const existing = s.cart.find((i) => i.medicineId === medicine.id)
          if (medicine.quantity <= (existing?.qty || 0)) {
            toastPush(set, 'Not enough stock for this medicine.', 'error')
            return s
          }
          return {
            cart: existing
              ? s.cart.map((i) => (i.medicineId === medicine.id ? { ...i, qty: i.qty + 1 } : i))
              : [...s.cart, { medicineId: medicine.id, name: medicine.name, price: medicine.sellingPrice, qty: 1 }],
          }
        }),
      changeCartQty: (medicineId, qty) =>
        set((s) => {
          const medicine = s.medicines.find((m) => m.id === medicineId)
          const nextQty = Math.min(Number(qty), medicine?.quantity || 0)
          return {
            cart: s.cart
              .map((i) => (i.medicineId === medicineId ? { ...i, qty: nextQty } : i))
              .filter((i) => i.qty > 0),
          }
        }),
      removeFromCart: (medicineId) =>
        set((s) => ({ cart: s.cart.filter((i) => i.medicineId !== medicineId) })),
      clearCart: () => set({ cart: [] }),
      setPosCustomer: (posCustomerId) => set({ posCustomerId }),
      checkout: ({ discount, taxRate, paymentMethod, split }) => {
        const s = get()
        if (!s.cart.length) {
          toastPush(set, 'Add at least one medicine to checkout.', 'error')
          return null
        }
        const subtotal = s.cart.reduce((sum, i) => sum + i.price * i.qty, 0)
        const tax = Math.round(subtotal * (Number(taxRate) / 100))
        const total = Math.max(0, subtotal - Number(discount || 0) + tax)
        const sale = {
          id: uid('sale'),
          invoiceNo: `INV-${Date.now().toString().slice(-6)}`,
          patientId: s.posCustomerId,
          items: s.cart,
          subtotal,
          discount: Number(discount || 0),
          tax,
          total,
          paymentMethod,
          split: paymentMethod === 'Split' ? split : null,
          date: todayISO(),
          status: 'Completed',
        }
        set({
          sales: [sale, ...s.sales],
          cart: [],
          medicines: s.medicines.map((med) => {
            const item = s.cart.find((c) => c.medicineId === med.id)
            return item ? { ...med, quantity: Math.max(0, med.quantity - item.qty) } : med
          }),
          stockMovements: [
            ...s.cart.map((item) => ({
              id: uid('mov'),
              medicineId: item.medicineId,
              type: 'Sale',
              qty: -item.qty,
              note: sale.invoiceNo,
              date: todayISO(),
            })),
            ...s.stockMovements,
          ],
        })
        get().addNotification({
          category: 'Orders',
          title: 'Sale completed',
          message: `${sale.invoiceNo} recorded as a simulated payment.`,
        })
        toastPush(set, 'Checkout complete. Payment is simulated demo only.')
        return sale
      },

      saveReturn: (payload) => {
        const s = get()
        const sale = s.sales.find((x) => x.id === payload.saleId)
        set({
          returns: [{ id: uid('ret'), date: todayISO(), status: 'Processed', ...payload }, ...s.returns],
          medicines: sale
            ? s.medicines.map((med) => {
                const item = sale.items.find((i) => i.medicineId === med.id)
                return item ? { ...med, quantity: med.quantity + item.qty } : med
              })
            : s.medicines,
          stockMovements: sale
            ? [
                ...sale.items.map((item) => ({
                  id: uid('mov'),
                  medicineId: item.medicineId,
                  type: 'Return',
                  qty: item.qty,
                  note: payload.reason,
                  date: todayISO(),
                })),
                ...s.stockMovements,
              ]
            : s.stockMovements,
        })
      },

      savePrescription: (rx) =>
        set((s) => {
          const exists = s.prescriptions.some((x) => x.id === rx.id)
          return {
            prescriptions: exists
              ? s.prescriptions.map((x) => (x.id === rx.id ? { ...x, ...rx } : x))
              : [{ ...rx, id: uid('rx'), date: todayISO(), status: 'Pending' }, ...s.prescriptions],
          }
        }),

      savePatient: (patient) => {
        const s = get()
        const exists = s.patients.some((x) => x.id === patient.id)
        const record = exists
          ? { ...s.patients.find((x) => x.id === patient.id), ...patient }
          : { ...patient, id: uid('pat'), registrationDate: todayISO(), status: 'Active' }
        set({
          patients: exists
            ? s.patients.map((x) => (x.id === patient.id ? record : x))
            : [record, ...s.patients],
        })
        return record
      },

      saveTreatment: (treatment) =>
        set((s) => {
          const exists = s.treatments.some((x) => x.id === treatment.id)
          return {
            treatments: exists
              ? s.treatments.map((x) => (x.id === treatment.id ? { ...x, ...treatment } : x))
              : [{ ...treatment, id: uid('trt') }, ...s.treatments],
          }
        }),

      saveAppointment: (appointment) => {
        const s = get()
        const duration = Number(appointment.duration || 30)
        const payload = {
          ...appointment,
          duration,
          endTime: appointment.endTime && appointment.endTime !== appointment.startTime
            ? appointment.endTime
            : addMinutes(appointment.startTime, duration),
        }
        const duplicate = s.appointments.find(
          (a) =>
            a.id !== payload.id &&
            a.practitionerId === payload.practitionerId &&
            a.date === payload.date &&
            a.startTime === payload.startTime &&
            !['Cancelled', 'No Show'].includes(a.status),
        )
        if (duplicate) {
          toastPush(set, 'This practitioner already has a booking in that slot.', 'error')
          return false
        }
        if ((s.blockedDates || []).includes(payload.date)) {
          toastPush(set, 'That date is blocked in the clinic calendar.', 'error')
          return false
        }
        const saved = payload.id
          ? payload
          : { ...payload, id: `apt-${String(s.appointments.length + 1).padStart(3, '0')}` }
        set({
          appointments: payload.id
            ? s.appointments.map((a) => (a.id === payload.id ? { ...a, ...payload } : a))
            : [saved, ...s.appointments],
        })
        get().addNotification({
          category: 'Appointments',
          title: payload.id ? 'Appointment updated' : 'Appointment created',
          message: 'Demo schedule updated.',
        })
        toastPush(set, payload.id ? 'Appointment updated.' : 'Appointment booked.')
        return saved
      },
      updateAppointmentStatus: (id, status) =>
        set((s) => ({
          appointments: s.appointments.map((a) => (a.id === id ? { ...a, status } : a)),
        })),

      saveTreatmentRecord: (record) =>
        set((s) => {
          const exists = s.treatmentRecords.some((x) => x.id === record.id)
          return {
            treatmentRecords: exists
              ? s.treatmentRecords.map((x) => (x.id === record.id ? { ...x, ...record } : x))
              : [{ ...record, id: uid('tr') }, ...s.treatmentRecords],
          }
        }),

      saveConsultation: (consultation) =>
        set((s) => ({
          consultations: consultation.id
            ? s.consultations.map((c) => (c.id === consultation.id ? { ...c, ...consultation } : c))
            : [{ id: uid('con'), date: todayISO(), ...consultation }, ...s.consultations],
        })),

      saveExpense: (expense) =>
        set((s) => ({
          expenses: [{ ...expense, id: uid('exp'), date: expense.date || todayISO() }, ...s.expenses],
        })),

      saveStaff: (member) =>
        set((s) => {
          const exists = s.staff.some((x) => x.id === member.id)
          return {
            staff: exists
              ? s.staff.map((x) => (x.id === member.id ? { ...x, ...member } : x))
              : [{ ...member, id: uid('stf'), status: 'Active' }, ...s.staff],
          }
        }),

      saveRule: (rule) =>
        set((s) => {
          const exists = s.automationRules.some((x) => x.id === rule.id)
          return {
            automationRules: exists
              ? s.automationRules.map((x) => (x.id === rule.id ? { ...x, ...rule } : x))
              : [{ ...rule, id: uid('rule'), status: 'Enabled' }, ...s.automationRules],
          }
        }),
      deleteRule: (id) => set((s) => ({ automationRules: s.automationRules.filter((r) => r.id !== id) })),
      toggleRule: (id) =>
        set((s) => ({
          automationRules: s.automationRules.map((r) =>
            r.id === id ? { ...r, status: r.status === 'Enabled' ? 'Disabled' : 'Enabled' } : r,
          ),
        })),
      runRule: (id) => {
        const rule = get().automationRules.find((r) => r.id === id)
        set((s) => ({
          executionHistory: [
            {
              id: uid('exec'),
              ruleId: id,
              ruleName: rule?.name,
              result: 'Simulated in this browser session only.',
              createdAt: new Date().toISOString(),
            },
            ...(s.executionHistory || []),
          ],
        }))
        get().addNotification({
          category: 'Automation',
          title: `Simulated: ${rule?.name}`,
          message: 'Rule executed in this browser session only. No job runs while the app is closed.',
        })
        toastPush(set, 'Automation simulation completed.')
      },

      saveTemplate: (template) =>
        set((s) => ({
          templates: s.templates.map((t) => (t.id === template.id ? { ...t, ...template } : t)),
        })),
      sendWhatsAppDemo: (payload) =>
        set((s) => ({
          whatsappMessages: [
            {
              id: uid('wa'),
              status: 'Delivered',
              createdAt: new Date().toISOString(),
              simulated: true,
              ...payload,
            },
            ...s.whatsappMessages,
          ],
        })),
      retryWhatsApp: (id) =>
        set((s) => ({
          whatsappMessages: s.whatsappMessages.map((m) => (m.id === id ? { ...m, status: 'Delivered' } : m)),
        })),

      updateSettings: (settings) => set((s) => ({ settings: { ...s.settings, ...settings } })),
      updateNotificationPrefs: (notificationPrefs) =>
        set((s) => ({ notificationPrefs: { ...s.notificationPrefs, ...notificationPrefs } })),
      loginPatient: (email) => {
        const patient = get().patients.find((p) => p.email === email)
        if (!patient) {
          toastPush(set, 'No demo patient found for that email.', 'error')
          return null
        }
        set({ patientSession: patient })
        toastPush(set, 'Demo patient login successful.')
        return patient
      },
      logoutPatient: () => set({ patientSession: null }),
    }),
    {
      name: 'aether-clinic-demo-v3',
      partialize: (state) => {
        const { toast: _toast, hydrated: _hydrated, ...rest } = state
        return rest
      },
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true)
      },
    },
  ),
)
