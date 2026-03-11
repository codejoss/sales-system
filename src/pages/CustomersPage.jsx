import { useState } from 'react'
import { Search, Plus, Edit, Phone, Mail } from 'lucide-react'
import { useCustomers, useUpsertCustomer } from '@/hooks/useData'
import { Button } from '@/components/ui/button'
import { Input, Label, Textarea } from '@/components/ui/form-elements'
import { Card, CardContent, Badge, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

function CustomerForm({ open, onClose, customer }) {
  const upsert = useUpsertCustomer()
  const [form, setForm] = useState({
    name: customer?.name || '',
    email: customer?.email || '',
    phone: customer?.phone || '',
    rfc: customer?.rfc || '',
    fiscal_name: customer?.fiscal_name || '',
    fiscal_address: customer?.fiscal_address || '',
    notes: customer?.notes || '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.name) return
    await upsert.mutateAsync({ ...(customer?.id ? { id: customer.id } : {}), ...form })
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{customer ? 'Editar cliente' : 'Nuevo cliente'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1 scrollbar-thin">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 space-y-1.5">
              <Label>Nombre *</Label>
              <Input placeholder="Nombre completo o empresa" value={form.name} onChange={e => set('name', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Teléfono</Label>
              <Input placeholder="33 1234 5678" value={form.phone} onChange={e => set('phone', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" placeholder="correo@ejemplo.com" value={form.email} onChange={e => set('email', e.target.value)} />
            </div>
          </div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide pt-2">Datos fiscales (opcional)</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>RFC</Label>
              <Input placeholder="XAXX010101000" value={form.rfc} onChange={e => set('rfc', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Razón social</Label>
              <Input placeholder="Empresa S.A. de C.V." value={form.fiscal_name} onChange={e => set('fiscal_name', e.target.value)} />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Domicilio fiscal</Label>
              <Textarea placeholder="Dirección completa…" className="min-h-[60px]"
                value={form.fiscal_address} onChange={e => set('fiscal_address', e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Notas</Label>
            <Input placeholder="Observaciones…" value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} disabled={upsert.isPending || !form.name}>Guardar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function CustomersPage() {
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const { data: customers = [], isLoading } = useCustomers(search)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Clientes</h1>
          <p className="text-muted-foreground text-sm mt-1">{customers.length} clientes registrados</p>
        </div>
        <Button onClick={() => { setEditing(null); setShowForm(true) }}>
          <Plus className="w-4 h-4 mr-2" />Nuevo cliente
        </Button>
      </div>

      <div className="relative w-full sm:w-80">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input className="pl-9" placeholder="Buscar cliente…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground text-sm">Cargando…</div>
          ) : customers.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground text-sm">No se encontraron clientes</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Teléfono</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>RFC</TableHead>
                  <TableHead>Razón social</TableHead>
                  <TableHead className="w-16" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium text-sm">{c.name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{c.phone || '—'}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{c.email || '—'}</TableCell>
                    <TableCell className="text-xs font-mono">{c.rfc || '—'}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{c.fiscal_name || '—'}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="h-7 w-7"
                        onClick={() => { setEditing(c); setShowForm(true) }}>
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CustomerForm
        open={showForm}
        onClose={() => { setShowForm(false); setEditing(null) }}
        customer={editing}
      />
    </div>
  )
}
