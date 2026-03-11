import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Edit, CheckCircle2, CreditCard } from 'lucide-react'
import { useOrder, useOrderStatuses, usePaymentMethods, useUpdateOrder, useAddAdvance } from '@/hooks/useData'
import { useOperator } from '@/store/operatorContext'
import { Button } from '@/components/ui/button'
import { Input, Label, Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/form-elements'
import { Card, CardContent, CardHeader, CardTitle, Badge, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, Separator } from '@/components/ui/card'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils'
import { toast } from '@/components/ui/toast'

function AdvanceForm({ open, onClose, orderId, paymentMethods, staffId }) {
  const addAdvance = useAddAdvance()
  const [form, setForm] = useState({ amount: '', payment_method_id: '', invoice_number: '', notes: '' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.amount || !form.payment_method_id) {
      toast({ title: 'Completa monto y método', variant: 'destructive' })
      return
    }
    await addAdvance.mutateAsync({
      order_id: orderId,
      staff_id: staffId,
      amount: parseFloat(form.amount),
      payment_method_id: form.payment_method_id,
      invoice_number: form.invoice_number || null,
      notes: form.notes || null,
    })
    setForm({ amount: '', payment_method_id: '', invoice_number: '', notes: '' })
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader><DialogTitle>Registrar anticipo</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Monto *</Label>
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
            <Label>No. Factura <span className="text-xs text-muted-foreground">(opcional)</span></Label>
            <Input placeholder="FAC-0001" value={form.invoice_number} onChange={e => set('invoice_number', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Notas</Label>
            <Input placeholder="Observaciones…" value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} disabled={addAdvance.isPending}>Registrar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function OrderDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { operator } = useOperator()
  const { data: order, isLoading } = useOrder(id)
  const { data: statuses = [] } = useOrderStatuses()
  const { data: paymentMethods = [] } = usePaymentMethods()
  const updateOrder = useUpdateOrder()
  const [showAdvance, setShowAdvance] = useState(false)

  const handleStatusChange = (statusId) => {
    updateOrder.mutate({ id, order_status_id: statusId })
  }

  const handleMarkPaid = () => {
    updateOrder.mutate({ id, is_fully_paid: true })
  }

  const handleInvoiceNumber = (invoice_number) => {
    updateOrder.mutate({ id, invoice_number })
  }

  if (isLoading) return <div className="text-center py-20 text-muted-foreground">Cargando orden…</div>
  if (!order) return <div className="text-center py-20 text-muted-foreground">Orden no encontrada</div>

  const canEdit = !order.is_fully_paid && order.status_name !== 'Entregado / Cerrado' && order.status_name !== 'Cancelado'

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-display text-2xl font-bold font-mono">{order.order_number}</h1>
            <span
              className="text-xs px-2.5 py-1 rounded-full font-medium"
              style={{ backgroundColor: (order.status_color || '#6B7280') + '22', color: order.status_color || '#6B7280' }}
            >
              {order.status_name}
            </span>
            {order.is_fully_paid && <Badge variant="success">✓ Pagado</Badge>}
            {order.requires_invoice && !order.invoice_number && <Badge variant="warning">Factura pendiente</Badge>}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {formatDateTime(order.ordered_at)} · {order.staff_name || 'Sin encargado'}
          </p>
        </div>
        {canEdit && (
          <Button asChild variant="outline" size="sm">
            <Link to={`/ordenes/${id}/editar`}><Edit className="w-3.5 h-3.5 mr-1.5" />Editar</Link>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Basic info */}
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Información del pedido</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                <div>
                  <p className="text-muted-foreground text-xs">Cliente</p>
                  <p className="font-medium">{order.customer_name || '—'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Teléfono</p>
                  <p className="font-medium">{order.customer_phone || '—'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Fecha de entrega</p>
                  <p className="font-medium">{order.delivery_date ? formatDate(order.delivery_date) : '—'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Método de pago</p>
                  <p className="font-medium">{order.payment_method || '—'}</p>
                </div>
              </div>
              {order.design_description && (
                <div>
                  <p className="text-muted-foreground text-xs mb-1">Descripción del diseño</p>
                  <p className="text-sm bg-muted/50 rounded-lg p-3">{order.design_description}</p>
                </div>
              )}
              {order.notes && (
                <div>
                  <p className="text-muted-foreground text-xs mb-1">Notas</p>
                  <p className="text-sm">{order.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Change status */}
          <Card>
            <CardHeader className="pb-3 flex-row items-center justify-between">
              <CardTitle className="text-base">Estado del pedido</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={order.status_id || ''} onValueChange={handleStatusChange}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {statuses.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Items */}
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Conceptos</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {(order.items || []).map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                      <p className="text-sm font-medium">{item.products?.name || item.custom_name || '—'}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.quantity} × {formatCurrency(item.unit_price)}
                        {item.iva_amount > 0 && ` + IVA ${formatCurrency(item.iva_amount)}`}
                      </p>
                    </div>
                    <p className="text-sm font-semibold">{formatCurrency(item.total)}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Advances */}
          <Card>
            <CardHeader className="pb-3 flex-row items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <CreditCard className="w-4 h-4" />Anticipos
              </CardTitle>
              {canEdit && (
                <Button size="sm" variant="outline" onClick={() => setShowAdvance(true)}>
                  <Plus className="w-3.5 h-3.5 mr-1" />Anticipo
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {(!order.advances || order.advances.length === 0) ? (
                <p className="text-sm text-muted-foreground text-center py-4">Sin anticipos</p>
              ) : (
                <div className="space-y-2">
                  {order.advances.map((a) => (
                    <div key={a.advance_id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-100">
                      <div>
                        <p className="text-sm font-medium text-green-800">{formatCurrency(a.amount)}</p>
                        <p className="text-xs text-green-600">{a.payment_method} · {formatDate(a.paid_at)}</p>
                        {a.invoice_number && <p className="text-xs text-green-600 font-mono">{a.invoice_number}</p>}
                      </div>
                      <p className="text-xs text-muted-foreground">{a.staff_name}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right — totals & actions */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Resumen de pago</CardTitle></CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">IVA</span>
                <span>{formatCurrency(order.iva_total)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-base">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
              {order.total_advance_amount > 0 && (
                <>
                  <div className="flex justify-between text-green-700">
                    <span>Anticipos ({order.total_advances})</span>
                    <span>− {formatCurrency(order.total_advance_amount)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold">
                    <span>Saldo pendiente</span>
                    <span className={order.balance <= 0 ? 'text-green-600' : 'text-amber-600'}>
                      {formatCurrency(Math.max(0, order.balance))}
                    </span>
                  </div>
                </>
              )}

              {!order.is_fully_paid && (
                <Button className="w-full mt-2" variant="accent" onClick={handleMarkPaid}>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Marcar como pagado
                </Button>
              )}
              {order.is_fully_paid && (
                <div className="flex items-center justify-center gap-2 py-2 text-green-600 text-sm font-medium">
                  <CheckCircle2 className="w-4 h-4" />Pagado en su totalidad
                </div>
              )}
            </CardContent>
          </Card>

          {/* Invoice */}
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Facturación</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Requiere factura:</span>
                <Badge variant={order.requires_invoice ? 'default' : 'secondary'}>
                  {order.requires_invoice ? 'Sí' : 'No'}
                </Badge>
              </div>
              {order.requires_invoice && (
                <div className="space-y-1.5">
                  <Label className="text-xs">Número de factura</Label>
                  <div className="flex gap-2">
                    <Input
                      className="h-8 text-xs font-mono"
                      placeholder="FAC-0001"
                      defaultValue={order.invoice_number || ''}
                      onBlur={(e) => {
                        if (e.target.value !== (order.invoice_number || '')) {
                          handleInvoiceNumber(e.target.value)
                        }
                      }}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-xs text-muted-foreground space-y-1">
              <p>Creado: {formatDateTime(order.ordered_at)}</p>
              <p>Actualizado: {formatDateTime(order.updated_at)}</p>
              <p>Encargado: {order.staff_name || '—'}</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <AdvanceForm
        open={showAdvance}
        onClose={() => setShowAdvance(false)}
        orderId={id}
        paymentMethods={paymentMethods}
        staffId={operator?.id}
      />
    </div>
  )
}
