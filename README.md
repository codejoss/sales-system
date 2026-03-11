# PrintFlow — Sistema de Gestión

Sistema de inventario y punto de venta para talleres de impresión.

## Stack

- **React 18** + **Vite**
- **Tailwind CSS** para estilos
- **shadcn/ui** (Radix UI) para componentes
- **TanStack Query** para fetching y cache
- **Supabase** como base de datos y backend

## Instalación

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
# Edita el archivo .env.local con tus credenciales de Supabase:
# VITE_SUPABASE_URL=https://tu-project.supabase.co
# VITE_SUPABASE_ANON_KEY=tu-anon-key

# 3. Correr en desarrollo
npm run dev

# 4. Build para producción
npm run build
```

## Secciones

| Ruta | Descripción |
|---|---|
| `/` | Dashboard con resumen de pagos y órdenes |
| `/nueva-orden` | Formulario de punto de venta |
| `/ordenes` | Listado y filtros de órdenes |
| `/ordenes/:id` | Detalle y edición de una orden |
| `/clientes` | Registro de clientes |
| `/facturas` | Control de facturas pendientes y emitidas |
| `/catalogo` | Catálogo de productos e inventario |
| `/administracion` | Encargados, categorías, estados, métodos de pago |

## Notas importantes

- El archivo `.env.local` **no debe subirse a git** (está en `.gitignore`)
- La sesión del operador se guarda en `sessionStorage` (se borra al cerrar la pestaña)
- El stock se reduce automáticamente via triggers en Supabase al crear order_items
- Los totales de la orden también se recalculan automáticamente via triggers
