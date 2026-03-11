import { useState } from 'react'
import { Settings, Users, Tag, CreditCard, Layers, Edit, Plus, Trash2 } from 'lucide-react'
import {
  useStaff, useUpsertStaff,
  useProductCategories, useUpsertProductCategory,
  useOrderStatuses, useUpsertOrderStatus,
  usePaymentMethods, useUpsertPaymentMethod,
} from '@/hooks/useData'
import { Button } from '@/components/ui/button'
import { Input, Label, Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/form-elements'
import { Card, CardContent, CardHeader, CardTitle, Badge, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/card'

// ── Generic simple form dialog ────────────────────────────────
function SimpleFormDialog({ open, onClose, title, fields, onSave, isPending }) {
  const [form, setForm] = useState(fields.reduce((a, f) => ({ ...a, [f.key]: f.default ?? '' }), {}))
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = () => {
    onSave(form)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          {fields.map(field => (
            <div key={field.key} className="space-y-1.5">
              <Label>{field.label}</Label>
              {field.type === 'select' ? (
                <Select value={form[field.key]} onValueChange={v => set(field.key, v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {field.options.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  type={field.type || 'text'}
                  placeholder={field.placeholder}
                  value={form[field.key]}
                  onChange={e => set(field.key, e.target.value)}
                />
              )}
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} disabled={isPending}>Guardar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Staff section ─────────────────────────────────────────────
function StaffSection() {
  const { data: staff = [] } = useStaff()
  const upsert = useUpsertStaff()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)

  const fields = [
    { key: 'name', label: 'Nombre completo', placeholder: 'Juan Pérez' },
    { key: 'nickname', label: 'Apodo / Nombre corto', placeholder: 'Juanito' },
    { key: 'phone', label: 'Teléfono', placeholder: '33 1234 5678' },
    { key: 'role', label: 'Rol', type: 'select', default: 'operator', options: [
      { value: 'admin', label: 'Administrador' },
      { value: 'operator', label: 'Operador' },
      { value: 'cashier', label: 'Cajero' },
    ]},
  ]

  return (
    <Card>
      <CardHeader className="pb-3 flex-row items-center justify-between">
        <CardTitle className="text-base flex items-center gap-2"><Users className="w-4 h-4" />Encargados</CardTitle>
        <Button size="sm" onClick={() => { setEditing(null); setShowForm(true) }}>
          <Plus className="w-3.5 h-3.5 mr-1.5" />Agregar
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {staff.map(s => (
            <div key={s.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/40">
              <div>
                <p className="text-sm font-medium">{s.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{s.role} {s.nickname && `· "${s.nickname}"`}</p>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7"
                onClick={() => { setEditing(s); setShowForm(true) }}>
                <Edit className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
      <SimpleFormDialog
        open={showForm}
        onClose={() => { setShowForm(false); setEditing(null) }}
        title={editing ? 'Editar encargado' : 'Nuevo encargado'}
        fields={fields.map(f => ({ ...f, default: editing?.[f.key] ?? f.default ?? '' }))}
        onSave={(form) => upsert.mutate({ ...(editing?.id ? { id: editing.id } : {}), ...form })}
        isPending={upsert.isPending}
      />
    </Card>
  )
}

// ── Categories section ────────────────────────────────────────
function CategoriesSection() {
  const { data: categories = [] } = useProductCategories()
  const upsert = useUpsertProductCategory()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)

  return (
    <Card>
      <CardHeader className="pb-3 flex-row items-center justify-between">
        <CardTitle className="text-base flex items-center gap-2"><Tag className="w-4 h-4" />Categorías de productos</CardTitle>
        <Button size="sm" onClick={() => { setEditing(null); setShowForm(true) }}>
          <Plus className="w-3.5 h-3.5 mr-1.5" />Agregar
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {categories.map(c => (
            <div key={c.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/40">
              <div>
                <p className="text-sm font-medium">{c.name}</p>
                {c.description && <p className="text-xs text-muted-foreground">{c.description}</p>}
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7"
                onClick={() => { setEditing(c); setShowForm(true) }}>
                <Edit className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
      <SimpleFormDialog
        open={showForm}
        onClose={() => { setShowForm(false); setEditing(null) }}
        title={editing ? 'Editar categoría' : 'Nueva categoría'}
        fields={[
          { key: 'name', label: 'Nombre', placeholder: 'Films', default: editing?.name || '' },
          { key: 'description', label: 'Descripción', placeholder: 'Descripción opcional', default: editing?.description || '' },
        ]}
        onSave={(form) => upsert.mutate({ ...(editing?.id ? { id: editing.id } : {}), ...form })}
        isPending={upsert.isPending}
      />
    </Card>
  )
}

// ── Order statuses section ────────────────────────────────────
function OrderStatusesSection() {
  const { data: statuses = [] } = useOrderStatuses()
  const upsert = useUpsertOrderStatus()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)

  return (
    <Card>
      <CardHeader className="pb-3 flex-row items-center justify-between">
        <CardTitle className="text-base flex items-center gap-2"><Layers className="w-4 h-4" />Estados de orden</CardTitle>
        <Button size="sm" onClick={() => { setEditing(null); setShowForm(true) }}>
          <Plus className="w-3.5 h-3.5 mr-1.5" />Agregar
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {statuses.map(s => (
            <div key={s.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/40">
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: s.color || '#6B7280' }} />
                <div>
                  <p className="text-sm font-medium">{s.name}</p>
                  {s.description && <p className="text-xs text-muted-foreground">{s.description}</p>}
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7"
                onClick={() => { setEditing(s); setShowForm(true) }}>
                <Edit className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
      <SimpleFormDialog
        open={showForm}
        onClose={() => { setShowForm(false); setEditing(null) }}
        title={editing ? 'Editar estado' : 'Nuevo estado'}
        fields={[
          { key: 'name', label: 'Nombre del estado', placeholder: 'En proceso', default: editing?.name || '' },
          { key: 'color', label: 'Color (hex)', placeholder: '#3B82F6', default: editing?.color || '' },
          { key: 'sort_order', label: 'Orden de aparición', placeholder: '1', default: editing?.sort_order || '' },
          { key: 'description', label: 'Descripción', placeholder: 'Descripción opcional', default: editing?.description || '' },
        ]}
        onSave={(form) => upsert.mutate({
          ...(editing?.id ? { id: editing.id } : {}),
          ...form,
          sort_order: parseInt(form.sort_order) || 0,
        })}
        isPending={upsert.isPending}
      />
    </Card>
  )
}

// ── Payment methods section ───────────────────────────────────
function PaymentMethodsSection() {
  const { data: methods = [] } = usePaymentMethods()
  const upsert = useUpsertPaymentMethod()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)

  return (
    <Card>
      <CardHeader className="pb-3 flex-row items-center justify-between">
        <CardTitle className="text-base flex items-center gap-2"><CreditCard className="w-4 h-4" />Métodos de pago</CardTitle>
        <Button size="sm" onClick={() => { setEditing(null); setShowForm(true) }}>
          <Plus className="w-3.5 h-3.5 mr-1.5" />Agregar
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {methods.map(m => (
            <div key={m.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/40">
              <div>
                <p className="text-sm font-medium">{m.name}</p>
                {m.description && <p className="text-xs text-muted-foreground">{m.description}</p>}
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7"
                onClick={() => { setEditing(m); setShowForm(true) }}>
                <Edit className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
      <SimpleFormDialog
        open={showForm}
        onClose={() => { setShowForm(false); setEditing(null) }}
        title={editing ? 'Editar método de pago' : 'Nuevo método de pago'}
        fields={[
          { key: 'name', label: 'Nombre', placeholder: 'Tarjeta crédito', default: editing?.name || '' },
          { key: 'description', label: 'Descripción', placeholder: 'Descripción opcional', default: editing?.description || '' },
        ]}
        onSave={(form) => upsert.mutate({ ...(editing?.id ? { id: editing.id } : {}), ...form })}
        isPending={upsert.isPending}
      />
    </Card>
  )
}

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold flex items-center gap-2">
          <Settings className="w-6 h-6" />Administración
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Gestiona catálogos, encargados y configuración del sistema</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StaffSection />
        <CategoriesSection />
        <OrderStatusesSection />
        <PaymentMethodsSection />
      </div>
    </div>
  )
}
