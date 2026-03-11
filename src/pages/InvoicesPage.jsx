import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, Search, ExternalLink } from 'lucide-react'
import { useOrders } from '@/hooks/useData'
import { Input } from '@/components/ui/form-elements'
import { Card, CardContent, Badge } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function InvoicesPage() {
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('pending') // 'pending' | 'all'

  const activeFilters = {
    requires_invoice: true,
    ...(search && { search }),
  }
  const { data: allInvoiceOrders = [], isLoading } = useOrders(activeFilters)

  const pendingOrders = allInvoiceOrders.filter(o => !o.invoice_number)
  const issuedOrders = allInvoiceOrders.filter(o => o.invoice_number)

  const displayOrders = tab === 'pending' ? pendingOrders : issuedOrders

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold flex items-center gap-2">
            <FileText className="w-6 h-6 text-accent" />
            Facturas
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {pendingOrders.length} pendientes · {issuedOrders.length} emitidas
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b">
        {[
          { key: 'pending', label: `Pendientes (${pendingOrders.length})` },
          { key: 'issued', label: `Emitidas (${issuedOrders.length})` },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === t.key
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="relative w-full sm:w-80">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input className="pl-9" placeholder="Buscar folio o cliente…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground text-sm">Cargando…</div>
          ) : displayOrders.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">
              <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">{tab === 'pending' ? 'Sin facturas pendientes ✓' : 'Sin facturas emitidas'}</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Folio orden</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Método pago</TableHead>
                  {tab === 'issued' && <TableHead>No. Factura</TableHead>}
                  <TableHead>Estado pago</TableHead>
                  <TableHead className="w-16" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayOrders.map((order) => (
                  <TableRow key={order.order_id}>
                    <TableCell className="font-mono text-xs font-medium">{order.order_number}</TableCell>
                    <TableCell className="text-sm">{order.customer_name || '—'}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{formatDate(order.ordered_at)}</TableCell>
                    <TableCell className="text-sm font-medium">{formatCurrency(order.total)}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{order.payment_method || '—'}</TableCell>
                    {tab === 'issued' && (
                      <TableCell className="font-mono text-xs">{order.invoice_number}</TableCell>
                    )}
                    <TableCell>
                      {order.is_fully_paid
                        ? <Badge variant="success">Pagado</Badge>
                        : <Badge variant="warning">Pendiente</Badge>
                      }
                    </TableCell>
                    <TableCell>
                      <Button asChild variant="ghost" size="icon" className="h-7 w-7">
                        <Link to={`/ordenes/${order.order_id}`}>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
