import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2, Search, ChevronDown, CreditCard } from 'lucide-react'
import { useOperator } from '@/store/operatorContext'
import {
  useCustomers, useProducts, useOrderStatuses, usePaymentMethods,
  useCreateOrder, useUpsertCustomer
} from '@/hooks/useData'
import { Button } from '@/components/ui/button'
import { Input, Label, Textarea, Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/form-elements'
import { Card, CardContent, CardHeader, CardTitle, Badge, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/card'
import { Separator } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import { toast } from '@/components/ui/toast'

function ProductSearchDialog({ open, onClose, onSelect }) {
  const [search, setSearch] = useState('')
  const { data: products = [] } = useProducts(search)

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Buscar producto / concepto</DialogTitle>
        </DialogHeader>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Buscar por nombre o SKU…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
        </div>
        <div className="max-h-80 overflow-y-auto space-y-1 scrollbar-thin">
          {products.map((p) => (
            <button
              key={p.id}
              onClick={() => { onSelect(p); onClose() }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-muted/60 text-left transition-colors"
            >
              <div>
                <p className="text-sm font-medium">{p.name}</p>
                <p className="text-xs text-muted-foreground font-mono">{p.sku}</p>
              </div>
              <p className="text-sm font-semibold">{formatCurrency(p.price)}</p>
            </button>
          ))}
          {products.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">Sin resultados</p>
          )}
        </div>
        <div className="border-t pt-3">
          <p className="text-xs text-muted-foreground mb-2">¿No está en el catálogo? Agregar manualmente:</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => { onSelect({ id: null, name: '', price: 0, generates_iva: false, iva_rate: 16 }); onClose() }}
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Concepto manual
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function AdvanceDialog({ open, onClose, onAdd, paymentMethods, staffId }) {
  const [form, setForm] = useState({ amount: '', payment_method_id: '', invoice_number: '', notes: '' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleAdd = () => {
    if (!form.amount || !form.payment_method_id) {
      toast({ title: 'Completa monto y método de pago', variant: 'destructive' })
      return
    }
    onAdd({ ...form, amount: parseFloat(form.amount), staff_id: staffId })
    setForm({ amount: '', payment_method_id: '', invoice_number: '', notes: '' })
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader><DialogTitle>Registrar anticipo</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Monto del anticipo *</Label>
            <Input type="number" min="0" step="0.01" placeholder="0.00"
              value={form.amount} onChange={e => set('amount', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Método de pago *</Label>
            <Select value={form.payment_method_id} onValueChange={v => set('payment_method_id', v)}>
              <SelectTrigger><SelectValue placeholder="Seleccionar…" /></SelectTrigger>
              <SelectContent>
                {paymentMethods.map(pm => <SelectItem key={pm.id} value={pm.id}>{pm.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Número de factura <span className="text-muted-foreground text-xs">(opcional)</span></Label>
            <Input placeholder="FAC-0001" value={form.invoice_number} onChange={e => set('invoice_number', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Notas</Label>
            <Input placeholder="Nota opcional…" value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleAdd}>Registrar anticipo</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function NewOrderPage() {
  const navigate = useNavigate()
  const { operator } = useOperator()
  const { data: customers = [] } = useCustomers()
  const { data: statuses = [] } = useOrderStatuses()
  const { data: paymentMethods = [] } = usePaymentMethods()
  const createOrder = useCreateOrder()
  const upsertCustomer = useUpsertCustomer()

  const [showProductSearch, setShowProductSearch] = useState(false)
  const [showAdvance, setShowAdvance] = useState(false)

  const [form, setForm] = useState({
    customer_id: '',
    customer_name_manual: '',
    order_status_id: '',
    design_description: '',
    delivery_date: '',
    requires_invoice: false,
    invoice_number: '',
    payment_method_id: '',
    notes: '',
  })
  const [items, setItems] = useState([])
  const [advances, setAdvances] = useState([])
  const [requiresInvoice, setRequiresInvoice] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  // Add product to order
  const addItem = (product) => {
    setItems(prev => [...prev, {
      _key: Date.now(),
      product_id: product.id,
      custom_name: product.id ? '' : '',
      name: product.name,
      quantity: 1,
      unit_price: product.price || 0,
      generates_iva: product.generates_iva || false,
      iva_rate: product.iva_rate || 16,
    }])
  }

  const updateItem = (key, field, value) => {
    setItems(prev => prev.map(i => i._key === key ? { ...i, [field]: value } : i))
  }

  const removeItem = (key) => setItems(prev => prev.filter(i => i._key !== key))

  // Totals calculation
  const totals = useMemo(() => {
    return items.reduce((acc, item) => {
      const subtotal = item.quantity * item.unit_price
      const ivaAmount = requiresInvoice && item.generates_iva ? subtotal * (item.iva_rate / 100) : 0
      return {
        subtotal: acc.subtotal + subtotal,
        iva: acc.iva + ivaAmount,
        total: acc.total + subtotal + ivaAmount,
      }
    }, { subtotal: 0, iva: 0, total: 0 })
  }, [items, requiresInvoice])

  const totalAdvances = advances.reduce((s, a) => s + a.amount, 0)
  const balance = totals.total - totalAdvances

  const handleSubmit = async () => {
    if (items.length === 0) {
      toast({ title: 'Agrega al menos un concepto', variant: 'destructive' })
      return
    }

    const orderPayload = {
      staff_id: operator?.id,
      customer_id: form.customer_id || null,
      order_status_id: form.order_status_id || statuses[0]?.id || null,
      design_description: form.design_description || null,
      delivery_date: form.delivery_date || null,
      requires_invoice: requiresInvoice,
      invoice_number: form.invoice_number || null,
      payment_method_id: form.payment_method_id || null,
      notes: form.notes || null,
      subtotal: totals.subtotal,
      iva_total: totals.iva,
      total: totals.total,
    }

    const itemsPayload = items.map(item => ({
      product_id: item.product_id || null,
      custom_name: !item.product_id ? (item.name || 'Concepto') : null,
      quantity: item.quantity,
      unit_price: item.unit_price,
      iva_rate: requiresInvoice && item.generates_iva ? item.iva_rate : 0,
      iva_amount: requiresInvoice && item.generates_iva ? item.quantity * item.unit_price * (item.iva_rate / 100) : 0,
      subtotal: item.quantity * item.unit_price,
      total: item.quantity * item.unit_price + (requiresInvoice && item.generates_iva ? item.quantity * item.unit_price * (item.iva_rate / 100) : 0),
    }))

    try {
      const created = await createOrder.mutateAsync({ order: orderPayload, items: itemsPayload })
      // If advances, insert them with the new order id
      if (advances.length && created?.id) {
        const { supabase } = await import('@/lib/supabase')
        await supabase.from('order_advances').insert(
          advances.map(a => ({ ...a, order_id: created.id }))
        )
      }
      navigate('/ordenes')
    } catch (e) {
      // error handled by hook
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Nueva Orden</h1>
        <p className="text-muted-foreground text-sm mt-1">Completa los datos del pedido</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column — order details */}
        <div className="lg:col-span-2 space-y-4">
          {/* Customer & basic info */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Datos del pedido</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Cliente</Label>
                  <Select value={form.customer_id} onValueChange={v => set('customer_id', v)}>
                    <SelectTrigger><SelectValue placeholder="Seleccionar cliente…" /></SelectTrigger>
                    <SelectContent>
                      {customers.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Estado del pedido</Label>
                  <Select value={form.order_status_id} onValueChange={v => set('order_status_id', v)}>
                    <SelectTrigger><SelectValue placeholder="Estado…" /></SelectTrigger>
                    <SelectContent>
                      {statuses.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Descripción del diseño</Label>
                <Textarea
                  placeholder="Describe el diseño, colores, medidas, observaciones…"
                  value={form.design_description}
                  onChange={e => set('design_description', e.target.value)}
                  className="min-h-[80px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Fecha de entrega <span className="text-muted-foreground text-xs">(opcional)</span></Label>
                  <Input type="date" value={form.delivery_date} onChange={e => set('delivery_date', e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Método de pago</Label>
                  <Select value={form.payment_method_id} onValueChange={v => set('payment_method_id', v)}>
                    <SelectTrigger><SelectValue placeholder="Forma de pago…" /></SelectTrigger>
                    <SelectContent>
                      {paymentMethods.map(pm => <SelectItem key={pm.id} value={pm.id}>{pm.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Invoice toggle */}
              <div className="flex items-center gap-3 p-3 rounded-lg border border-dashed">
                <input
                  type="checkbox"
                  id="req-invoice"
                  checked={requiresInvoice}
                  onChange={e => setRequiresInvoice(e.target.checked)}
                  className="w-4 h-4 accent-primary"
                />
                <label htmlFor="req-invoice" className="text-sm font-medium cursor-pointer flex-1">
                  El cliente requiere factura
                </label>
                {requiresInvoice && (
                  <Input
                    placeholder="No. Factura"
                    className="w-36 h-8 text-xs"
                    value={form.invoice_number}
                    onChange={e => set('invoice_number', e.target.value)}
                  />
                )}
              </div>

              <div className="space-y-1.5">
                <Label>Notas internas</Label>
                <Input placeholder="Notas opcionales…" value={form.notes} onChange={e => set('notes', e.target.value)} />
              </div>
            </CardContent>
          </Card>

          {/* Items */}
          <Card>
            <CardHeader className="pb-3 flex-row items-center justify-between">
              <CardTitle className="text-base">Conceptos</CardTitle>
              <Button size="sm" variant="outline" onClick={() => setShowProductSearch(true)}>
                <Plus className="w-3.5 h-3.5 mr-1.5" />
                Agregar
              </Button>
            </CardHeader>
            <CardContent>
              {items.length === 0 ? (
                <div className="text-center py-10 border-2 border-dashed rounded-xl">
                  <p className="text-sm text-muted-foreground">Sin conceptos. Haz clic en "Agregar" para comenzar.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {/* Header */}
                  <div className="grid grid-cols-12 gap-2 text-xs font-medium text-muted-foreground px-2">
                    <span className="col-span-5">Concepto</span>
                    <span className="col-span-2 text-center">Cant.</span>
                    <span className="col-span-2 text-right">P. Unit.</span>
                    <span className="col-span-2 text-right">Total</span>
                    <span className="col-span-1" />
                  </div>
                  {items.map((item) => (
                    <div key={item._key} className="grid grid-cols-12 gap-2 items-center bg-muted/30 rounded-lg p-2">
                      <div className="col-span-5">
                        <Input
                          className="h-8 text-sm"
                          value={item.name}
                          onChange={e => updateItem(item._key, 'name', e.target.value)}
                          placeholder="Concepto…"
                        />
                        {item.generates_iva && requiresInvoice && (
                          <span className="text-xs text-primary mt-0.5 block">+ IVA {item.iva_rate}%</span>
                        )}
                      </div>
                      <div className="col-span-2">
                        <Input
                          type="number" min="1" className="h-8 text-sm text-center"
                          value={item.quantity}
                          onChange={e => updateItem(item._key, 'quantity', parseInt(e.target.value) || 1)}
                        />
                      </div>
                      <div className="col-span-2">
                        <Input
                          type="number" min="0" step="0.01" className="h-8 text-sm text-right"
                          value={item.unit_price}
                          onChange={e => updateItem(item._key, 'unit_price', parseFloat(e.target.value) || 0)}
                        />
                      </div>
                      <div className="col-span-2 text-right text-sm font-medium">
                        {formatCurrency(item.quantity * item.unit_price)}
                      </div>
                      <div className="col-span-1 flex justify-center">
                        <button onClick={() => removeItem(item._key)} className="p-1 text-muted-foreground hover:text-destructive transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Advances */}
          <Card>
            <CardHeader className="pb-3 flex-row items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-primary" />
                Anticipos
              </CardTitle>
              <Button size="sm" variant="outline" onClick={() => setShowAdvance(true)}>
                <Plus className="w-3.5 h-3.5 mr-1.5" />
                Registrar anticipo
              </Button>
            </CardHeader>
            <CardContent>
              {advances.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">Sin anticipos registrados</p>
              ) : (
                <div className="space-y-2">
                  {advances.map((a, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-100">
                      <div>
                        <p className="text-sm font-medium text-green-800">{formatCurrency(a.amount)}</p>
                        <p className="text-xs text-green-600">{a.notes || 'Anticipo'}</p>
                      </div>
                      <button onClick={() => setAdvances(p => p.filter((_, i) => i !== idx))}
                        className="text-muted-foreground hover:text-destructive transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column — totals */}
        <div className="space-y-4">
          <Card className="sticky top-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Resumen</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">{formatCurrency(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">IVA {requiresInvoice ? '' : '(sin factura)'}</span>
                <span className="font-medium">{formatCurrency(totals.iva)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span>{formatCurrency(totals.total)}</span>
              </div>
              {advances.length > 0 && (
                <>
                  <div className="flex justify-between text-sm text-green-700">
                    <span>Anticipos</span>
                    <span>− {formatCurrency(totalAdvances)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-base font-bold">
                    <span>Saldo pendiente</span>
                    <span className={balance <= 0 ? 'text-green-600' : 'text-amber-600'}>
                      {formatCurrency(Math.max(0, balance))}
                    </span>
                  </div>
                </>
              )}
              {balance <= 0 && advances.length > 0 && (
                <Badge variant="success" className="w-full justify-center">✓ Pagado en su totalidad</Badge>
              )}
              <Button className="w-full mt-4" size="lg" onClick={handleSubmit} disabled={createOrder.isPending}>
                {createOrder.isPending ? 'Guardando…' : 'Crear orden'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <ProductSearchDialog
        open={showProductSearch}
        onClose={() => setShowProductSearch(false)}
        onSelect={addItem}
      />
      <AdvanceDialog
        open={showAdvance}
        onClose={() => setShowAdvance(false)}
        onAdd={(adv) => setAdvances(p => [...p, adv])}
        paymentMethods={paymentMethods}
        staffId={operator?.id}
      />
    </div>
  )
}
