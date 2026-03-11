import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { toast } from '@/components/ui/toast'

// ── Generic helpers ───────────────────────────────────────────
function useSupabaseQuery(key, queryFn, options = {}) {
  return useQuery({ queryKey: key, queryFn, ...options })
}

// ── Staff ─────────────────────────────────────────────────────
export function useStaff() {
  return useSupabaseQuery(['staff'], async () => {
    const { data, error } = await supabase
      .from('staff')
      .select('*')
      .eq('is_active', true)
      .order('name')
    if (error) throw error
    return data
  })
}

export function useUpsertStaff() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values) => {
      const { error } = values.id
        ? await supabase.from('staff').update(values).eq('id', values.id)
        : await supabase.from('staff').insert(values)
      if (error) throw error
    },
    onSuccess: () => { qc.invalidateQueries(['staff']); toast({ title: 'Encargado guardado' }) },
    onError: (e) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  })
}

// ── Customers ─────────────────────────────────────────────────
export function useCustomers(search = '') {
  return useSupabaseQuery(['customers', search], async () => {
    let q = supabase.from('customers').select('*').eq('is_active', true).order('name')
    if (search) q = q.ilike('name', `%${search}%`)
    const { data, error } = await q
    if (error) throw error
    return data
  })
}

export function useUpsertCustomer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values) => {
      const { data, error } = values.id
        ? await supabase.from('customers').update(values).eq('id', values.id).select().single()
        : await supabase.from('customers').insert(values).select().single()
      if (error) throw error
      return data
    },
    onSuccess: () => { qc.invalidateQueries(['customers']); toast({ title: 'Cliente guardado' }) },
    onError: (e) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  })
}

// ── Product Categories ────────────────────────────────────────
export function useProductCategories() {
  return useSupabaseQuery(['product_categories'], async () => {
    const { data, error } = await supabase.from('product_categories').select('*').order('name')
    if (error) throw error
    return data
  })
}

export function useUpsertProductCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values) => {
      const { error } = values.id
        ? await supabase.from('product_categories').update(values).eq('id', values.id)
        : await supabase.from('product_categories').insert(values)
      if (error) throw error
    },
    onSuccess: () => { qc.invalidateQueries(['product_categories']); toast({ title: 'Categoría guardada' }) },
    onError: (e) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  })
}

// ── Products ──────────────────────────────────────────────────
export function useProducts(search = '') {
  return useSupabaseQuery(['products', search], async () => {
    let q = supabase
      .from('products')
      .select('*, product_categories(name), product_stock(*)')
      .eq('is_active', true)
      .order('name')
    if (search) q = q.or(`name.ilike.%${search}%,sku.ilike.%${search}%`)
    const { data, error } = await q
    if (error) throw error
    return data
  })
}

export function useUpsertProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values) => {
      const { error } = values.id
        ? await supabase.from('products').update(values).eq('id', values.id)
        : await supabase.from('products').insert(values)
      if (error) throw error
    },
    onSuccess: () => { qc.invalidateQueries(['products']); toast({ title: 'Producto guardado' }) },
    onError: (e) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  })
}

// ── Stock ─────────────────────────────────────────────────────
export function useStockStatus() {
  return useSupabaseQuery(['stock_status'], async () => {
    const { data, error } = await supabase.from('vw_stock_status').select('*')
    if (error) throw error
    return data
  })
}

export function useAddInventoryMovement() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values) => {
      const { error } = await supabase.from('inventory_movements').insert(values)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries(['stock_status'])
      qc.invalidateQueries(['inventory_movements'])
      toast({ title: 'Movimiento de inventario registrado' })
    },
    onError: (e) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  })
}

export function useInventoryMovements(productId) {
  return useSupabaseQuery(['inventory_movements', productId], async () => {
    let q = supabase.from('vw_inventory_movements').select('*')
    if (productId) q = q.eq('product_id', productId)
    const { data, error } = await q.limit(100)
    if (error) throw error
    return data
  })
}

// ── Order Statuses ────────────────────────────────────────────
export function useOrderStatuses() {
  return useSupabaseQuery(['order_statuses'], async () => {
    const { data, error } = await supabase
      .from('order_statuses')
      .select('*')
      .eq('is_active', true)
      .order('sort_order')
    if (error) throw error
    return data
  })
}

export function useUpsertOrderStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values) => {
      const { error } = values.id
        ? await supabase.from('order_statuses').update(values).eq('id', values.id)
        : await supabase.from('order_statuses').insert(values)
      if (error) throw error
    },
    onSuccess: () => { qc.invalidateQueries(['order_statuses']); toast({ title: 'Estado guardado' }) },
    onError: (e) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  })
}

// ── Payment Methods ───────────────────────────────────────────
export function usePaymentMethods() {
  return useSupabaseQuery(['payment_methods'], async () => {
    const { data, error } = await supabase
      .from('payment_methods')
      .select('*')
      .eq('is_active', true)
      .order('name')
    if (error) throw error
    return data
  })
}

export function useUpsertPaymentMethod() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values) => {
      const { error } = values.id
        ? await supabase.from('payment_methods').update(values).eq('id', values.id)
        : await supabase.from('payment_methods').insert(values)
      if (error) throw error
    },
    onSuccess: () => { qc.invalidateQueries(['payment_methods']); toast({ title: 'Método de pago guardado' }) },
    onError: (e) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  })
}

// ── Orders ────────────────────────────────────────────────────
export function useOrders(filters = {}) {
  return useSupabaseQuery(['orders', filters], async () => {
    let q = supabase.from('vw_order_summary').select('*')
    if (filters.customerId) q = q.eq('customer_id', filters.customerId)
    if (filters.statusId) q = q.eq('status_id', filters.statusId)
    if (filters.requires_invoice !== undefined) q = q.eq('requires_invoice', filters.requires_invoice)
    if (filters.is_fully_paid !== undefined) q = q.eq('is_fully_paid', filters.is_fully_paid)
    if (filters.dateFrom) q = q.gte('ordered_at', filters.dateFrom)
    if (filters.dateTo) q = q.lte('ordered_at', filters.dateTo)
    if (filters.search) q = q.or(`order_number.ilike.%${filters.search}%,customer_name.ilike.%${filters.search}%`)
    const { data, error } = await q.order('ordered_at', { ascending: false })
    if (error) throw error
    return data
  })
}

export function useOrder(id) {
  return useSupabaseQuery(['order', id], async () => {
    const [summaryRes, itemsRes, advancesRes] = await Promise.all([
      supabase.from('vw_order_summary').select('*').eq('order_id', id).single(),
      supabase.from('order_items').select('*, products(name, sku)').eq('order_id', id),
      supabase.from('vw_order_advances_detail').select('*').eq('order_number', '').or(`order_id.eq.${id}`),
    ])
    if (summaryRes.error) throw summaryRes.error
    return {
      ...summaryRes.data,
      items: itemsRes.data || [],
      advances: advancesRes.data || [],
    }
  }, { enabled: !!id })
}

export function useCreateOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ order, items }) => {
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert(order)
        .select()
        .single()
      if (orderError) throw orderError
      if (items?.length) {
        const { error: itemsError } = await supabase
          .from('order_items')
          .insert(items.map((i) => ({ ...i, order_id: orderData.id })))
        if (itemsError) throw itemsError
      }
      return orderData
    },
    onSuccess: () => {
      qc.invalidateQueries(['orders'])
      qc.invalidateQueries(['stock_status'])
      toast({ title: 'Orden creada exitosamente' })
    },
    onError: (e) => toast({ title: 'Error al crear orden', description: e.message, variant: 'destructive' }),
  })
}

export function useUpdateOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...values }) => {
      const { error } = await supabase.from('orders').update(values).eq('id', id)
      if (error) throw error
    },
    onSuccess: (_, { id }) => {
      qc.invalidateQueries(['orders'])
      qc.invalidateQueries(['order', id])
      toast({ title: 'Orden actualizada' })
    },
    onError: (e) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  })
}

export function useAddAdvance() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values) => {
      const { error } = await supabase.from('order_advances').insert(values)
      if (error) throw error
    },
    onSuccess: (_, { order_id }) => {
      qc.invalidateQueries(['orders'])
      qc.invalidateQueries(['order', order_id])
      toast({ title: 'Anticipo registrado' })
    },
    onError: (e) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  })
}

// ── Dashboard ─────────────────────────────────────────────────
export function useDashboard() {
  return useSupabaseQuery(['dashboard'], async () => {
    const [pendingPayment, pendingInvoice, recentOrders] = await Promise.all([
      supabase
        .from('vw_order_summary')
        .select('order_id, order_number, customer_name, balance, total')
        .eq('is_fully_paid', false)
        .neq('status_name', 'Entregado / Cerrado')
        .order('ordered_at', { ascending: false }),
      supabase
        .from('vw_order_summary')
        .select('order_id, order_number, customer_name, total, payment_method')
        .eq('requires_invoice', true)
        .is('invoice_number', null)
        .neq('status_name', 'Cancelado'),
      supabase
        .from('vw_order_summary')
        .select('*')
        .order('ordered_at', { ascending: false })
        .limit(10),
    ])
    return {
      pendingPayment: pendingPayment.data || [],
      pendingInvoice: pendingInvoice.data || [],
      recentOrders: recentOrders.data || [],
    }
  })
}
