import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createSeedData } from '@/data/seed'
import { expiryStatus, nextDocumentNumber, todayISO, uid } from '@/lib/utils'

const seed = createSeedData()

function toastPush(set, message, tone = 'success') {
  set({ toast: { message, tone, id: Date.now() } })
}

function addMinutes(time, minutes) {
  const [h, m] = String(time || '09:00').split(':').map(Number)
  const total = h * 60 + m + Number(minutes || 0)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

function notifyStockRisk(get, medicine) {
  if (!medicine || medicine.archived) return
  if (medicine.quantity <= 0) {
    get().addNotification({
      category: 'Inventory',
      title: 'Out of stock',
      message: `${medicine.name} is now out of stock.`,
      priority: 'High',
    })
    return
  }
  if (medicine.quantity <= medicine.minStock) {
    get().addNotification({
      category: 'Inventory',
      title: 'Low stock alert',
      message: `${medicine.name} is at ${medicine.quantity}, below the minimum of ${medicine.minStock}.`,
      priority: 'High',
    })
  }
}

export const useAppStore = create(
  persist(
    (set, get) => ({
      ...seed,
      sidebarCollapsed: false,
      toast: null,
      cart: [],
      posCustomerId: '',
      hydrated: false,
      checkoutLocked: false,

      setHydrated: (hydrated) => set({ hydrated }),
      showToast: (message, tone = 'success') => toastPush(set, message, tone),
      clearToast: () => set({ toast: null }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setRole: (currentRole) => {
        set({ currentRole })
        toastPush(set, `Demo role switched to ${currentRole}. This is not real security.`)
      },
      resetDemo: () => {
        const fresh = createSeedData()
        set({
          ...fresh,
          cart: [],
          toast: null,
          sidebarCollapsed: get().sidebarCollapsed,
          hydrated: true,
          checkoutLocked: false,
          posCustomerId: '',
        })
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

      saveMedicine: (medicine) => {
        const s = get()
        const sku = String(medicine.sku || '').trim()
        const barcode = String(medicine.barcode || '').trim()
        const duplicate = s.medicines.find(
          (m) =>
            m.id !== medicine.id &&
            !m.archived &&
            ((sku && m.sku === sku) || (barcode && m.barcode === barcode)),
        )
        if (duplicate) {
          toastPush(set, `SKU or barcode already belongs to ${duplicate.name}.`, 'error')
          return false
        }
        if (!String(medicine.name || '').trim()) {
          toastPush(set, 'Medicine name is required.', 'error')
          return false
        }
        if (medicine.expiryDate && medicine.manufacturingDate && medicine.expiryDate < medicine.manufacturingDate) {
          toastPush(set, 'Expiry date cannot be earlier than the manufacturing date.', 'error')
          return false
        }
        const record = {
          ...medicine,
          name: String(medicine.name || '').trim(),
          sku,
          barcode,
          purchasePrice: Number(medicine.purchasePrice || 0),
          sellingPrice: Number(medicine.sellingPrice || 0),
          quantity: Math.max(0, Number(medicine.quantity || 0)),
          minStock: Math.max(0, Number(medicine.minStock || 0)),
        }
        if (record.purchasePrice < 0 || record.sellingPrice <= 0) {
          toastPush(set, 'Enter valid purchase and selling prices.', 'error')
          return false
        }
        const previous = s.medicines.find((m) => m.id === record.id)
        const savedId = previous ? previous.id : uid('med')
        const quantityDelta = previous ? record.quantity - previous.quantity : record.quantity
        set((state) => ({
          medicines: previous
            ? state.medicines.map((m) => (m.id === record.id ? { ...m, ...record, id: previous.id } : m))
            : [{ ...record, id: savedId, archived: false }, ...state.medicines],
          stockMovements: quantityDelta
            ? [
                {
                  id: uid('mov'),
                  medicineId: savedId,
                  type: previous ? 'Adjustment' : 'Opening',
                  qty: quantityDelta,
                  note: previous ? 'Quantity corrected from medicine edit' : 'Opening stock',
                  date: todayISO(),
                },
                ...state.stockMovements,
              ]
            : state.stockMovements,
        }))
        notifyStockRisk(get, get().medicines.find((m) => m.id === savedId))
        return true
      },
      archiveMedicine: (id) =>
        set((s) => ({
          medicines: s.medicines.map((m) => (m.id === id ? { ...m, archived: true } : m)),
          cart: s.cart.filter((item) => item.medicineId !== id),
        })),

      saveCategory: (category) => {
        const name = String(category.name || '').trim()
        if (!name) {
          toastPush(set, 'Category name is required.', 'error')
          return false
        }
        const duplicate = get().categories.find(
          (c) => c.id !== category.id && c.name.toLowerCase() === name.toLowerCase(),
        )
        if (duplicate) {
          toastPush(set, 'A category with this name already exists.', 'error')
          return false
        }
        set((s) => {
          const exists = s.categories.some((c) => c.id === category.id)
          const previous = s.categories.find((c) => c.id === category.id)
          return {
            categories: exists
              ? s.categories.map((c) => (c.id === category.id ? { ...c, ...category, name } : c))
              : [{ ...category, name, id: uid('cat'), status: 'Active' }, ...s.categories],
            medicines:
              exists && previous && previous.name !== name
                ? s.medicines.map((m) => (m.category === previous.name ? { ...m, category: name } : m))
                : s.medicines,
          }
        })
        return true
      },
      deleteCategory: (id) => {
        const category = get().categories.find((c) => c.id === id)
        const inUse = get().medicines.some((m) => !m.archived && m.category === category?.name)
        if (inUse) {
          toastPush(set, 'Move or archive medicines in this category before deleting it.', 'error')
          return false
        }
        set((s) => ({
          categories: s.categories.filter((c) => c.id !== id),
        }))
        return true
      },

      adjustStock: (medicineId, qty, note) => {
        const medicine = get().medicines.find((m) => m.id === medicineId)
        const change = Number(qty)
        if (!medicine) {
          toastPush(set, 'Select a medicine to adjust.', 'error')
          return false
        }
        if (!Number.isFinite(change) || change === 0) {
          toastPush(set, 'Enter a non-zero adjustment quantity.', 'error')
          return false
        }
        if (medicine.quantity + change < 0) {
          toastPush(set, 'Adjustment would make stock negative.', 'error')
          return false
        }
        set((s) => ({
          medicines: s.medicines.map((m) =>
            m.id === medicineId ? { ...m, quantity: m.quantity + change } : m,
          ),
          stockMovements: [
            { id: uid('mov'), medicineId, type: 'Adjustment', qty: change, note, date: todayISO() },
            ...s.stockMovements,
          ],
        }))
        notifyStockRisk(get, get().medicines.find((m) => m.id === medicineId))
        return true
      },

      saveSupplier: (supplier) =>
        set((s) => {
          const exists = s.suppliers.some((x) => x.id === supplier.id)
          return {
            suppliers: exists
              ? s.suppliers.map((x) => (x.id === supplier.id ? { ...x, ...supplier } : x))
              : [{ ...supplier, id: uid('sup'), outstanding: 0, status: 'Active' }, ...s.suppliers],
          }
        }),

      savePurchase: (purchase) => {
        if (!purchase.supplierId || !get().suppliers.some((sup) => sup.id === purchase.supplierId) || !purchase.items?.length) {
          toastPush(set, 'Select a supplier and add at least one medicine.', 'error')
          return false
        }
        if (purchase.items.some((item) => Number(item.qty) <= 0)) {
          toastPush(set, 'Purchase quantities must be greater than zero.', 'error')
          return false
        }
        set((s) => ({
          purchases: [
            {
              ...purchase,
              id: uid('pur'),
              poNumber: nextDocumentNumber('PO', s.purchases, 'poNumber'),
              status: purchase.status || 'Ordered',
              date: purchase.date || todayISO(),
            },
            ...s.purchases,
          ],
          suppliers: s.suppliers.map((sup) =>
            sup.id === purchase.supplierId
              ? { ...sup, outstanding: Number(sup.outstanding || 0) + Number(purchase.total || 0) }
              : sup,
          ),
        }))
        return true
      },
      receivePurchase: (id) => {
        const s = get()
        const purchase = s.purchases.find((p) => p.id === id)
        if (!purchase) {
          toastPush(set, 'Purchase order not found.', 'error')
          return false
        }
        if (purchase.status === 'Received') {
          toastPush(set, 'This purchase was already received.', 'error')
          return false
        }
        const medicines = s.medicines.map((med) => {
          const item = purchase.items.find((i) => i.medicineId === med.id)
          if (!item) return med
          return {
            ...med,
            quantity: med.quantity + Number(item.qty || 0),
            purchasePrice: Number(item.cost || med.purchasePrice),
          }
        })
        set({
          medicines,
          purchases: s.purchases.map((p) => (p.id === id ? { ...p, status: 'Received' } : p)),
          stockMovements: [
            ...purchase.items.map((item) => ({
              id: uid('mov'),
              medicineId: item.medicineId,
              type: 'Purchase',
              qty: Number(item.qty || 0),
              note: purchase.poNumber,
              date: todayISO(),
            })),
            ...s.stockMovements,
          ],
        })
        return true
      },

      addToCart: (medicine) =>
        set((s) => {
          const live = s.medicines.find((m) => m.id === medicine.id)
          if (!live || live.archived) {
            toastPush(set, 'This medicine is not available.', 'error')
            return s
          }
          if (expiryStatus(live) === 'Expired') {
            toastPush(set, `${live.name} is expired and cannot be sold.`, 'error')
            return s
          }
          const existing = s.cart.find((i) => i.medicineId === live.id)
          if (live.quantity <= (existing?.qty || 0)) {
            toastPush(set, 'Not enough stock for this medicine.', 'error')
            return s
          }
          return {
            cart: existing
              ? s.cart.map((i) =>
                  i.medicineId === live.id
                    ? { ...i, qty: i.qty + 1, price: live.sellingPrice, cost: live.purchasePrice, name: live.name }
                    : i,
                )
              : [
                  ...s.cart,
                  {
                    medicineId: live.id,
                    name: live.name,
                    price: live.sellingPrice,
                    cost: live.purchasePrice,
                    qty: 1,
                  },
                ],
          }
        }),
      changeCartQty: (medicineId, qty) =>
        set((s) => {
          const medicine = s.medicines.find((m) => m.id === medicineId)
          if (!medicine || medicine.archived) {
            toastPush(set, 'This medicine is not available.', 'error')
            return { cart: s.cart.filter((i) => i.medicineId !== medicineId) }
          }
          if (expiryStatus(medicine) === 'Expired') {
            toastPush(set, `${medicine.name} is expired and cannot be sold.`, 'error')
            return { cart: s.cart.filter((i) => i.medicineId !== medicineId) }
          }
          const requested = Number(qty)
          if (requested > medicine.quantity) {
            toastPush(set, `Only ${medicine.quantity} of ${medicine.name} remain in stock.`, 'error')
          }
          const nextQty = Math.min(Math.max(0, requested || 0), medicine.quantity)
          return {
            cart: s.cart
              .map((i) =>
                i.medicineId === medicineId
                  ? { ...i, qty: nextQty, price: medicine.sellingPrice, cost: medicine.purchasePrice, name: medicine.name }
                  : i,
              )
              .filter((i) => i.qty > 0),
          }
        }),
      removeFromCart: (medicineId) =>
        set((s) => ({ cart: s.cart.filter((i) => i.medicineId !== medicineId) })),
      clearCart: () => set({ cart: [] }),
      setPosCustomer: (posCustomerId) => set({ posCustomerId }),
      checkout: ({ discount, taxRate, paymentMethod, split }) => {
        const s = get()
        if (s.checkoutLocked) {
          toastPush(set, 'Checkout is already in progress.', 'error')
          return null
        }
        if (!s.cart.length) {
          toastPush(set, 'Add at least one medicine to checkout.', 'error')
          return null
        }
        const pricedCart = []
        for (const item of s.cart) {
          const medicine = s.medicines.find((m) => m.id === item.medicineId)
          if (!medicine || medicine.archived) {
            toastPush(set, `${item.name} is no longer available.`, 'error')
            return null
          }
          if (expiryStatus(medicine) === 'Expired') {
            toastPush(set, `${medicine.name} is expired and cannot be sold.`, 'error')
            return null
          }
          if (medicine.quantity < item.qty) {
            toastPush(set, `Only ${medicine.quantity} of ${medicine.name} remain in stock.`, 'error')
            return null
          }
          pricedCart.push({
            medicineId: medicine.id,
            name: medicine.name,
            qty: item.qty,
            price: medicine.sellingPrice,
            cost: medicine.purchasePrice,
          })
        }
        const subtotal = pricedCart.reduce((sum, i) => sum + i.price * i.qty, 0)
        const discountValue = Math.max(0, Number(discount || 0))
        if (discountValue > subtotal) {
          toastPush(set, 'Discount cannot be greater than the subtotal.', 'error')
          return null
        }
        const tax = Math.round((subtotal - discountValue) * (Number(taxRate) / 100))
        const total = Math.max(0, subtotal - discountValue + tax)
        if (paymentMethod === 'Split') {
          const cash = Number(split?.cash || 0)
          const other = Number(split?.other || 0)
          if (Math.round(cash + other) !== Math.round(total) || cash < 0 || other < 0) {
            toastPush(set, 'Split payment must add up to the invoice total.', 'error')
            return null
          }
        }
        set({ checkoutLocked: true })
        const sale = {
          id: uid('sale'),
          invoiceNo: nextDocumentNumber('INV', s.sales, 'invoiceNo'),
          patientId: s.posCustomerId || '',
          items: pricedCart,
          subtotal,
          discount: discountValue,
          tax,
          total,
          paymentMethod,
          split: paymentMethod === 'Split' ? split : null,
          date: todayISO(),
          status: 'Completed',
          stockDeducted: true,
        }
        set({
          sales: [sale, ...s.sales],
          cart: [],
          checkoutLocked: false,
          medicines: s.medicines.map((med) => {
            const item = pricedCart.find((c) => c.medicineId === med.id)
            return item ? { ...med, quantity: med.quantity - item.qty } : med
          }),
          stockMovements: [
            ...pricedCart.map((item) => ({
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
        pricedCart.forEach((item) => {
          notifyStockRisk(get, get().medicines.find((m) => m.id === item.medicineId))
        })
        get().addNotification({
          category: 'Orders',
          title: 'Sale completed',
          message: `${sale.invoiceNo} recorded as a simulated payment.`,
        })
        toastPush(set, `${sale.invoiceNo} completed. Payment is simulated demo only.`)
        return sale
      },

      saveReturn: (payload) => {
        const s = get()
        const sale = s.sales.find((x) => x.id === payload.saleId)
        if (!sale) {
          toastPush(set, 'Select a valid invoice to return.', 'error')
          return false
        }
        if (sale.status === 'Returned' || s.returns.some((r) => r.saleId === sale.id)) {
          toastPush(set, `${sale.invoiceNo} has already been returned.`, 'error')
          return false
        }
        const isSeedSale = /^sale-\d{3}$/.test(sale.id)
        const shouldRestock = sale.stockDeducted === true || (!isSeedSale && sale.stockDeducted !== false)
        if (shouldRestock && sale.items.some((item) => !item.medicineId)) {
          toastPush(set, 'This invoice is missing medicine details, so stock cannot be restored safely.', 'error')
          return false
        }
        set({
          returns: [
            {
              id: uid('ret'),
              date: todayISO(),
              status: 'Processed',
              invoiceNo: sale.invoiceNo,
              amount: Number(payload.amount ?? sale.total ?? 0),
              ...payload,
            },
            ...s.returns,
          ],
          sales: s.sales.map((item) => (item.id === sale.id ? { ...item, status: 'Returned' } : item)),
          medicines: shouldRestock
            ? s.medicines.map((med) => {
                const item = sale.items.find((i) => i.medicineId === med.id)
                return item ? { ...med, quantity: med.quantity + Number(item.qty || 0) } : med
              })
            : s.medicines,
          stockMovements: shouldRestock
            ? [
                ...sale.items.map((item) => ({
                  id: uid('mov'),
                  medicineId: item.medicineId,
                  type: 'Return',
                  qty: Number(item.qty || 0),
                  note: payload.reason,
                  date: todayISO(),
                })),
                ...s.stockMovements,
              ]
            : s.stockMovements,
        })
        get().addNotification({
          category: 'Orders',
          title: 'Return processed',
          message: `${sale.invoiceNo} was returned${shouldRestock ? ' and stock was restored' : ''}.`,
        })
        return true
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

      saveExpense: (expense) => {
        if (!expense.title || Number(expense.amount) <= 0) {
          toastPush(set, 'Enter a valid expense.', 'error')
          return false
        }
        set((s) => ({
          expenses: [{ ...expense, id: uid('exp'), date: expense.date || todayISO() }, ...s.expenses],
        }))
        return true
      },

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
        const { toast: _toast, hydrated: _hydrated, checkoutLocked: _checkoutLocked, ...rest } = state
        return rest
      },
      merge: (persistedState, currentState) => {
        if (!persistedState) return currentState
        return {
          ...currentState,
          ...persistedState,
          settings: { ...currentState.settings, ...(persistedState.settings || {}) },
          notificationPrefs: { ...currentState.notificationPrefs, ...(persistedState.notificationPrefs || {}) },
          cart: persistedState.cart || [],
          sales: (persistedState.sales || currentState.sales).map((sale) =>
            (persistedState.returns || currentState.returns || []).some((item) => item.saleId === sale.id)
              ? { ...sale, status: 'Returned' }
              : sale,
          ),
          checkoutLocked: false,
          hydrated: false,
        }
      },
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true)
      },
    },
  ),
)
