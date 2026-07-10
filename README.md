# Ephyra Tech — Tienda en línea (E-commerce) en Node.js

Tienda en línea completa hecha con **Node.js + Express + EJS**, sin base de datos externa
(usa un archivo `data/db.json` como almacenamiento, así que no necesitas instalar MySQL/Mongo
para probarla).

## 🚀 Cómo correrla

Necesitas tener [Node.js](https://nodejs.org) instalado (v18 o superior recomendado).

```bash
cd tienda-online
npm install
npm start
```

Abre tu navegador en **http://localhost:3000**

## 🔑 Acceso al panel de administración

Al iniciar el servidor por primera vez se crea automáticamente una cuenta de administrador:

- URL: **http://localhost:3000/admin/login**
- Correo: `admin@ephyratech.com`
- Contraseña: `admin123`

Puedes cambiar el correo y la contraseña desde **"Mi perfil"** dentro del panel una vez que
inicies sesión. También puedes editar `lib/db.js` (constantes `DEFAULT_ADMIN_EMAIL` /
`DEFAULT_ADMIN_PASSWORD`) antes del primer arranque.

## ✨ Qué incluye

**Tienda pública**
- Página de inicio con productos destacados y novedades
- Catálogo con búsqueda, filtro por categoría y orden por precio
- Página de detalle de producto con productos relacionados
- Carrito de compras (agregar, actualizar cantidad, eliminar)
- Checkout con datos de envío y confirmación de pedido
- Registro / inicio de sesión de clientes y sección "Mi cuenta" con historial de pedidos
- Página "Nosotros" con **Misión, Visión y Valores**
- Página de contacto (los mensajes llegan al panel de administración)
- **Botones flotantes de redes sociales** (WhatsApp, Facebook, Instagram, Twitter/X) en todas las páginas
- Diseño responsivo con identidad visual propia (tipografía Fraunces + Inter, tarjetas estilo "ticket")

**Panel de administración** (`/admin`)
- Dashboard con estadísticas: ventas totales, pedidos, productos con poco stock, pedidos recientes
- CRUD completo de productos (crear, editar, eliminar, marcar como destacado)
- Gestión de categorías
- Gestión de pedidos con cambio de estado (Pendiente / Enviado / Entregado / Cancelado)
- Bandeja de mensajes de contacto
- Perfil de administrador con cambio de contraseña

## 📁 Estructura del proyecto

```
tienda-online/
├── server.js              # Punto de entrada, configuración de Express
├── data/db.json           # "Base de datos" en JSON (productos, pedidos, usuarios, etc.)
├── lib/db.js               # Lectura/escritura de la base de datos + siembra del admin
├── middleware/auth.js      # Protección de rutas de cliente y admin
├── routes/                 # index, products, cart, auth, admin
├── views/                  # Plantillas EJS del sitio público
├── views/admin/            # Plantillas EJS del panel de administración
└── public/                 # CSS y JS del sitio
```

## 🛠️ Personalización rápida

- **Productos de ejemplo:** edita `data/db.json` o mejor, usa el panel de administración.
- **Redes sociales:** cambia los enlaces en `views/partials/bottom.ejs` (busca `social-float`).
- **Colores / tipografía:** variables CSS al inicio de `public/css/style.css` (`:root { ... }`).
- **Costo de envío / envío gratis:** en `views/cart.ejs` y `views/checkout.ejs` (actualmente gratis desde $799).

## ⚠️ Notas importantes

- Este proyecto usa un archivo JSON como base de datos para que puedas probarlo sin configurar
  nada más. Para producción real con muchos usuarios simultáneos, te recomendaría migrar a
  PostgreSQL/MongoDB.
- Las contraseñas se guardan con hash `bcrypt`, nunca en texto plano.
- Las imágenes de producto usan URLs (por defecto de Unsplash); desde el panel puedes pegar
  la URL de cualquier imagen que quieras usar.
