import { AlertCircle, FileText, TrendingUp, Clock } from 'lucide-react'
import { useDashboard } from '@/hooks/useData'
import { useOperator } from '@/store/operatorContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/card'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { Link } from 'react-router-dom'

function StatCard({ title, value, subtitle, icon: Icon, color = 'primary' }) {
  const colors = {
    primary: 'bg-primary/10 text-primary',
    warning: 'bg-amber-100 text-amber-600',
    accent: 'bg-accent/10 text-accent',
    green: 'bg-green-100 text-green-600',
  }
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-display font-bold mt-1">{value}</p>
            {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
          </div>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[color]}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const { operator } = useOperator()
  const { data, isLoading } = useDashboard()

  const pendingPayment = data?.pendingPayment || []
  const pendingInvoice = data?.pendingInvoice || []
  const recentOrders = data?.recentOrders || []

  const totalPendingBalance = pendingPayment.reduce((s, o) => s + (o.balance || 0), 0)

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="h-28 bg-muted animate-pulse rounded-xl" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold">
          Bienvenido, {operator?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Resumen del sistema al día de hoy</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Pagos pendientes"
          value={pendingPayment.length}
          subtitle={`${formatCurrency(totalPendingBalance)} por cobrar`}
          icon={AlertCircle}
          color="warning"
        />
        <StatCard
          title="Por facturar"
          value={pendingInvoice.length}
          subtitle="Órdenes sin número de factura"
          icon={FileText}
          color="accent"
        />
        <StatCard
          title="Órdenes recientes"
          value={recentOrders.length}
          subtitle="Últimas 10 órdenes"
          icon={TrendingUp}
          color="green"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending payments */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              Pagos pendientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingPayment.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">¡Todo pagado! 🎉</p>
            ) : (
              <div className="space-y-2">
                {pendingPayment.slice(0, 6).map((order) => (
                  <Link
                    key={order.order_id}
                    to={`/ordenes/${order.order_id}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors group"
                  >
                    <div>
                      <p className="text-sm font-medium font-mono">{order.order_number}</p>
                      <p className="text-xs text-muted-foreground">{order.customer_name || 'Sin cliente'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-destructive">{formatCurrency(order.balance)}</p>
                      <p className="text-xs text-muted-foreground">de {formatCurrency(order.total)}</p>
                    </div>
                  </Link>
                ))}
                {pendingPayment.length > 6 && (
                  <Link to="/ordenes?pago=pendiente" className="block text-xs text-center text-primary py-2 hover:underline">
                    Ver {pendingPayment.length - 6} más
                  </Link>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending invoices */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-accent" />
              Pendientes de facturar
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingInvoice.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">Sin facturas pendientes ✓</p>
            ) : (
              <div className="space-y-2">
                {pendingInvoice.slice(0, 6).map((order) => (
                  <Link
                    key={order.order_id}
                    to={`/ordenes/${order.order_id}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium font-mono">{order.order_number}</p>
                      <p className="text-xs text-muted-foreground">{order.customer_name || 'Sin cliente'}</p>
                    </div>
                    <Badge variant="warning">{order.payment_method || 'Transferencia'}</Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent orders */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              Últimas órdenes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentOrders.map((order) => (
                <Link
                  key={order.order_id}
                  to={`/ordenes/${order.order_id}`}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <span className="font-mono text-sm font-medium w-32 shrink-0">{order.order_number}</span>
                  <span className="text-sm flex-1 truncate">{order.customer_name || '—'}</span>
                  <span
                    className="text-xs px-2 py-1 rounded-full font-medium shrink-0"
                    style={{ backgroundColor: order.status_color + '22', color: order.status_color }}
                  >
                    {order.status_name}
                  </span>
                  <span className="text-sm font-semibold shrink-0">{formatCurrency(order.total)}</span>
                  <span className={`text-xs shrink-0 ${order.is_fully_paid ? 'text-green-600' : 'text-amber-600'}`}>
                    {order.is_fully_paid ? 'Pagado' : 'Pendiente'}
                  </span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
