import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Filter, Eye, Edit, ChevronDown } from 'lucide-react'
import { useOrders, useOrderStatuses, useCustomers } from '@/hooks/useData'
import { Button } from '@/components/ui/button'
import { Input, Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/form-elements'
import { Card, CardContent, Badge } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function OrdersPage() {
  const [filters, setFilters] = useState({})
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [invoiceFilter, setInvoiceFilter] = useState('all')
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const activeFilters = {
    ...(search && { search }),
    ...(statusFilter !== 'all' && { statusId: statusFilter }),
    ...(invoiceFilter === 'yes' && { requires_invoice: true }),
    ...(invoiceFilter === 'no' && { requires_invoice: false }),
    ...(paymentFilter === 'paid' && { is_fully_paid: true }),
    ...(paymentFilter === 'pending' && { is_fully_paid: false }),
    ...(dateFrom && { dateFrom }),
    ...(dateTo && { dateTo }),
  }

  const { data: orders = [], isLoading } = useOrders(activeFilters)
  const { data: statuses = [] } = useOrderStatuses()

  const resetFilters = () => {
    setSearch(''); setStatusFilter('all'); setInvoiceFilter('all')
    setPaymentFilter('all'); setDateFrom(''); setDateTo('')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Órdenes</h1>
          <p className="text-muted-foreground text-sm mt-1">{orders.length} órdenes encontradas</p>
        </div>
        <Button asChild>
          <Link to="/nueva-orden">+ Nueva orden</Link>
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Buscar folio o cliente…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger><SelectValue placeholder="Estado" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                {statuses.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={invoiceFilter} onValueChange={setInvoiceFilter}>
              <SelectTrigger><SelectValue placeholder="Factura" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                <SelectItem value="yes">Con factura</SelectItem>
                <SelectItem value="no">Sin factura</SelectItem>
              </SelectContent>
            </Select>
            <Select value={paymentFilter} onValueChange={setPaymentFilter}>
              <SelectTrigger><SelectValue placeholder="Pago" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="paid">Pagadas</SelectItem>
                <SelectItem value="pending">Pendientes</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-3 mt-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Desde:</span>
              <Input type="date" className="h-8 w-40 text-xs" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Hasta:</span>
              <Input type="date" className="h-8 w-40 text-xs" value={dateTo} onChange={e => setDateTo(e.target.value)} />
            </div>
            <Button variant="ghost" size="sm" onClick={resetFilters} className="text-xs text-muted-foreground ml-auto">
              Limpiar filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground text-sm">Cargando órdenes…</div>
          ) : orders.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground text-sm">No se encontraron órdenes</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Folio</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Saldo</TableHead>
                  <TableHead>Factura</TableHead>
                  <TableHead>Encargado</TableHead>
                  <TableHead className="w-24" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => {
                  const canEdit = !order.is_fully_paid && order.status_name !== 'Entregado / Cerrado' && order.status_name !== 'Cancelado'
                  return (
                    <TableRow key={order.order_id}>
                      <TableCell className="font-mono text-xs font-medium">{order.order_number}</TableCell>
                      <TableCell className="text-sm">{order.customer_name || <span className="text-muted-foreground">—</span>}</TableCell>
                      <TableCell>
                        <span
                          className="text-xs px-2 py-1 rounded-full font-medium"
                          style={{ backgroundColor: (order.status_color || '#6B7280') + '22', color: order.status_color || '#6B7280' }}
                        >
                          {order.status_name || '—'}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{formatDate(order.ordered_at)}</TableCell>
                      <TableCell className="text-sm font-medium">{formatCurrency(order.total)}</TableCell>
                      <TableCell>
                        {order.is_fully_paid
                          ? <Badge variant="success">Pagado</Badge>
                          : <span className="text-xs font-medium text-amber-600">{formatCurrency(order.balance)}</span>
                        }
                      </TableCell>
                      <TableCell>
                        {order.invoice_number
                          ? <span className="text-xs font-mono">{order.invoice_number}</span>
                          : order.requires_invoice
                            ? <Badge variant="warning">Pendiente</Badge>
                            : <span className="text-muted-foreground text-xs">—</span>
                        }
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{order.staff_name || '—'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button asChild variant="ghost" size="icon" className="h-7 w-7">
                            <Link to={`/ordenes/${order.order_id}`}><Eye className="w-3.5 h-3.5" /></Link>
                          </Button>
                          {canEdit && (
                            <Button asChild variant="ghost" size="icon" className="h-7 w-7">
                              <Link to={`/ordenes/${order.order_id}/editar`}><Edit className="w-3.5 h-3.5" /></Link>
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
