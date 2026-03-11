import { useState } from 'react'
import { Search, Package, Plus, Edit } from 'lucide-react'
import { useProducts, useProductCategories, useUpsertProduct, useStockStatus, useAddInventoryMovement } from '@/hooks/useData'
import { useOperator } from '@/store/operatorContext'
import { Button } from '@/components/ui/button'
import { Input, Label, Textarea, Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/form-elements'
import { Card, CardContent, CardHeader, CardTitle, Badge, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, Separator } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'

function ProductForm({ open, onClose, product, categories }) {
  const upsert = useUpsertProduct()
  const [form, setForm] = useState({
    name: product?.name || '',
    sku: product?.sku || '',
    description: product?.description || '',
    category_id: product?.category_id || '',
    price: product?.price || '',
    generates_iva: product?.generates_iva ?? false,
    iva_rate: product?.iva_rate || 16,
    track_stock: product?.track_stock ?? false,
    track_remaining: product?.track_remaining ?? false,
    remaining_unit: product?.remaining_unit || '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.name || !form.sku || !form.price) return
    await upsert.mutateAsync({
      ...(product?.id ? { id: product.id } : {}),
      ...form,
      price: parseFloat(form.price),
      iva_rate: parseFloat(form.iva_rate),
      category_id: form.category_id || null,
    })
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>{product ? 'Editar producto' : 'Nuevo producto'}</DialogTitle></DialogHeader>
        <div className="space-y-3 max-h-[65vh] overflow-y-auto pr-1 scrollbar-thin">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 space-y-1.5">
              <Label>Nombre *</Label>
              <Input placeholder="Nombre del producto" value={form.name} onChange={e => set('name', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>SKU / Código *</Label>
              <Input placeholder="FILM-001" value={form.sku} onChange={e => set('sku', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Precio *</Label>
              <Input type="number" min="0" step="0.01" placeholder="0.00" value={form.price} onChange={e => set('price', e.target.value)} />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Categoría</Label>
              <Select value={form.category_id} onValueChange={v => set('category_id', v)}>
                <SelectTrigger><SelectValue placeholder="Sin categoría" /></SelectTrigger>
                <SelectContent>
                  {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Descripción</Label>
              <Textarea className="min-h-[60px]" placeholder="Descripción opcional…" value={form.description} onChange={e => set('description', e.target.value)} />
            </div>
          </div>

          <Separator />
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Facturación</p>
          <div className="flex items-center gap-3">
            <input type="checkbox" id="gen-iva" checked={form.generates_iva}
              onChange={e => set('generates_iva', e.target.checked)} className="w-4 h-4 accent-primary" />
            <label htmlFor="gen-iva" className="text-sm cursor-pointer">Genera IVA cuando se factura</label>
            {form.generates_iva && (
              <div className="flex items-center gap-1.5 ml-auto">
                <Label className="text-xs">%</Label>
                <Input type="number" className="w-20 h-7 text-xs" value={form.iva_rate} onChange={e => set('iva_rate', e.target.value)} />
              </div>
            )}
          </div>

          <Separator />
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Control de inventario</p>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <input type="checkbox" id="track-stock" checked={form.track_stock}
                onChange={e => set('track_stock', e.target.checked)} className="w-4 h-4 accent-primary" />
              <label htmlFor="track-stock" className="text-sm cursor-pointer">Llevar control de stock (unidades)</label>
            </div>
            {form.track_stock && (
              <div className="flex items-center gap-3 ml-7">
                <input type="checkbox" id="track-rem" checked={form.track_remaining}
                  onChange={e => set('track_remaining', e.target.checked)} className="w-4 h-4 accent-primary" />
                <label htmlFor="track-rem" className="text-sm cursor-pointer">También rastrear cantidad restante</label>
                {form.track_remaining && (
                  <Input className="h-7 text-xs w-24 ml-auto" placeholder="metros, L…"
                    value={form.remaining_unit} onChange={e => set('remaining_unit', e.target.value)} />
                )}
              </div>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} disabled={upsert.isPending || !form.name || !form.sku}>Guardar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function StockDialog({ open, onClose, product, staffId }) {
  const addMovement = useAddInventoryMovement()
  const [type, setType] = useState('entry')
  const [qty, setQty] = useState('')
  const [remaining, setRemaining] = useState('')
  const [notes, setNotes] = useState('')

  const handleSave = async () => {
    if (!qty) return
    const qtyNum = parseInt(qty)
    await addMovement.mutateAsync({
      product_id: product.id,
      staff_id: staffId,
      movement_type: type,
      quantity_change: type === 'loss' ? -Math.abs(qtyNum) : qtyNum,
      remaining_change: remaining ? (type === 'loss' ? -parseFloat(remaining) : parseFloat(remaining)) : null,
      notes: notes || null,
    })
    setQty(''); setRemaining(''); setNotes(''); onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader><DialogTitle>Ajuste de inventario — {product?.name}</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Tipo de movimiento</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="entry">Entrada (restock)</SelectItem>
                <SelectItem value="adjustment">Ajuste manual</SelectItem>
                <SelectItem value="loss">Merma / pérdida</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Cantidad (unidades)</Label>
            <Input type="number" min="1" placeholder="0" value={qty} onChange={e => setQty(e.target.value)} />
          </div>
          {product?.track_remaining && (
            <div className="space-y-1.5">
              <Label>Cantidad en {product.remaining_unit || 'unidades restantes'}</Label>
              <Input type="number" step="0.01" placeholder="0.00" value={remaining} onChange={e => setRemaining(e.target.value)} />
            </div>
          )}
          <div className="space-y-1.5">
            <Label>Notas</Label>
            <Input placeholder="Proveedor, motivo…" value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} disabled={addMovement.isPending || !qty}>Registrar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function CatalogPage() {
  const { operator } = useOperator()
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [stockProduct, setStockProduct] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const { data: products = [], isLoading } = useProducts(search)
  const { data: categories = [] } = useProductCategories()
  const { data: stockStatus = [] } = useStockStatus()

  const stockMap = Object.fromEntries((stockStatus || []).map(s => [s.product_id, s]))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Catálogo</h1>
          <p className="text-muted-foreground text-sm mt-1">{products.length} productos</p>
        </div>
        <Button onClick={() => { setEditing(null); setShowForm(true) }}>
          <Plus className="w-4 h-4 mr-2" />Nuevo producto
        </Button>
      </div>

      <div className="relative w-full sm:w-80">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input className="pl-9" placeholder="Nombre o SKU…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-36 bg-muted animate-pulse rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product) => {
            const stock = stockMap[product.id]
            return (
              <Card key={product.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Package className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7"
                        onClick={() => { setEditing(product); setShowForm(true) }}>
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                  <h3 className="font-medium text-sm leading-tight">{product.name}</h3>
                  <p className="text-xs text-muted-foreground font-mono mt-0.5">{product.sku}</p>
                  <div className="flex items-center justify-between mt-3">
                    <p className="text-base font-bold text-primary">{formatCurrency(product.price)}</p>
                    <div className="flex gap-1 flex-wrap justify-end">
                      {product.generates_iva && <Badge variant="outline" className="text-xs">IVA</Badge>}
                      {product.track_stock && (
                        <Badge variant={stock?.is_low_stock ? 'warning' : 'secondary'} className="text-xs">
                          Stock: {stock?.quantity ?? 0}
                          {product.track_remaining && stock?.remaining_amount != null &&
                            ` · ${stock.remaining_amount} ${product.remaining_unit}`}
                        </Badge>
                      )}
                    </div>
                  </div>
                  {product.track_stock && (
                    <Button size="sm" variant="outline" className="w-full mt-3 h-7 text-xs"
                      onClick={() => setStockProduct(product)}>
                      Ajustar inventario
                    </Button>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <ProductForm
        open={showForm}
        onClose={() => { setShowForm(false); setEditing(null) }}
        product={editing}
        categories={categories}
      />
      {stockProduct && (
        <StockDialog
          open={!!stockProduct}
          onClose={() => setStockProduct(null)}
          product={stockProduct}
          staffId={operator?.id}
        />
      )}
    </div>
  )
}
