const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { readDB, writeDB, genId } = require('../lib/db');
const { requireAdmin } = require('../middleware/auth');

function slugify(text) {
  return text
    .toString()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

// ---------- LOGIN ----------
router.get('/login', (req, res) => {
  if (req.session.adminId) return res.redirect('/admin');
  res.render('admin/login', { title: 'Acceso administrador', layout: false });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const db = readDB();
  const admin = db.admins.find(a => a.email.toLowerCase() === (email || '').toLowerCase());

  if (!admin || !bcrypt.compareSync(password || '', admin.passwordHash)) {
    req.session.flash = { type: 'error', text: 'Credenciales incorrectas.' };
    return res.redirect('/admin/login');
  }

  req.session.adminId = admin.id;
  req.session.adminName = admin.name;
  res.redirect('/admin');
});

router.get('/logout', (req, res) => {
  req.session.adminId = null;
  req.session.adminName = null;
  res.redirect('/admin/login');
});

// A partir de aquí, todo requiere sesión de administrador
router.use(requireAdmin);

// ---------- DASHBOARD ----------
router.get('/', (req, res) => {
  const db = readDB();
  const totalVentas = db.orders.reduce((sum, o) => sum + o.total, 0);
  const totalPedidos = db.orders.length;
  const totalProductos = db.products.length;
  const bajoStock = db.products.filter(p => p.stock <= 5);
  const pendientes = db.orders.filter(o => o.status === 'Pendiente').length;
  const mensajesSinLeer = db.messages.filter(m => !m.read).length;

  const recentOrders = [...db.orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6);

  res.render('admin/dashboard', {
    title: 'Panel de administración',
    totalVentas, totalPedidos, totalProductos, bajoStock, pendientes,
    mensajesSinLeer, recentOrders
  });
});

// ---------- PRODUCTOS ----------
router.get('/productos', (req, res) => {
  const db = readDB();
  const { buscar } = req.query;
  let products = [...db.products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (buscar) {
    const term = buscar.toLowerCase();
    products = products.filter(p => p.name.toLowerCase().includes(term));
  }
  res.render('admin/products', { title: 'Productos', products, buscar: buscar || '' });
});

router.get('/productos/nuevo', (req, res) => {
  const db = readDB();
  res.render('admin/product-form', {
    title: 'Nuevo producto',
    product: null,
    categories: db.categories
  });
});

router.post('/productos/nuevo', (req, res) => {
  const db = readDB();
  const { name, category, price, stock, image, description, featured } = req.body;

  if (!name || !category || !price) {
    req.session.flash = { type: 'error', text: 'Nombre, categoría y precio son obligatorios.' };
    return res.redirect('/admin/productos/nuevo');
  }

  const product = {
    id: genId('p'),
    name,
    slug: slugify(name) + '-' + Math.random().toString(36).slice(2, 6),
    category,
    price: parseFloat(price) || 0,
    stock: parseInt(stock, 10) || 0,
    image: image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600',
    description: description || '',
    featured: featured === 'on',
    createdAt: new Date().toISOString()
  };

  db.products.push(product);
  writeDB(db);
  req.session.flash = { type: 'success', text: `Producto "${product.name}" creado.` };
  res.redirect('/admin/productos');
});

router.get('/productos/:id/editar', (req, res) => {
  const db = readDB();
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) return res.redirect('/admin/productos');
  res.render('admin/product-form', { title: 'Editar producto', product, categories: db.categories });
});

router.post('/productos/:id/editar', (req, res) => {
  const db = readDB();
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) return res.redirect('/admin/productos');

  const { name, category, price, stock, image, description, featured } = req.body;
  product.name = name || product.name;
  product.category = category || product.category;
  product.price = parseFloat(price) || product.price;
  product.stock = parseInt(stock, 10) || 0;
  product.image = image || product.image;
  product.description = description || '';
  product.featured = featured === 'on';

  writeDB(db);
  req.session.flash = { type: 'success', text: `Producto "${product.name}" actualizado.` };
  res.redirect('/admin/productos');
});

router.post('/productos/:id/eliminar', (req, res) => {
  const db = readDB();
  db.products = db.products.filter(p => p.id !== req.params.id);
  writeDB(db);
  req.session.flash = { type: 'success', text: 'Producto eliminado.' };
  res.redirect('/admin/productos');
});

// ---------- CATEGORÍAS ----------
router.get('/categorias', (req, res) => {
  const db = readDB();
  const counts = db.categories.map(cat => ({
    name: cat,
    count: db.products.filter(p => p.category === cat).length
  }));
  res.render('admin/categories', { title: 'Categorías', categories: counts });
});

router.post('/categorias/nueva', (req, res) => {
  const db = readDB();
  const { name } = req.body;
  if (name && !db.categories.includes(name)) {
    db.categories.push(name);
    writeDB(db);
    req.session.flash = { type: 'success', text: `Categoría "${name}" agregada.` };
  }
  res.redirect('/admin/categorias');
});

router.post('/categorias/:name/eliminar', (req, res) => {
  const db = readDB();
  const enUso = db.products.some(p => p.category === req.params.name);
  if (enUso) {
    req.session.flash = { type: 'error', text: 'No puedes eliminar una categoría con productos asignados.' };
    return res.redirect('/admin/categorias');
  }
  db.categories = db.categories.filter(c => c !== req.params.name);
  writeDB(db);
  req.session.flash = { type: 'success', text: 'Categoría eliminada.' };
  res.redirect('/admin/categorias');
});

// ---------- PEDIDOS ----------
router.get('/pedidos', (req, res) => {
  const db = readDB();
  const { estado } = req.query;
  let orders = [...db.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (estado) orders = orders.filter(o => o.status === estado);
  res.render('admin/orders', { title: 'Pedidos', orders, estado: estado || '' });
});

router.get('/pedidos/:id', (req, res) => {
  const db = readDB();
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) return res.redirect('/admin/pedidos');
  res.render('admin/order-detail', { title: 'Detalle del pedido', order });
});

router.post('/pedidos/:id/estado', (req, res) => {
  const db = readDB();
  const order = db.orders.find(o => o.id === req.params.id);
  if (order) {
    order.status = req.body.status;
    writeDB(db);
    req.session.flash = { type: 'success', text: 'Estado del pedido actualizado.' };
  }
  res.redirect(`/admin/pedidos/${req.params.id}`);
});

// ---------- MENSAJES DE CONTACTO ----------
router.get('/mensajes', (req, res) => {
  const db = readDB();
  const messages = [...db.messages].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  messages.forEach(m => { m.read = true; });
  writeDB(db);
  res.render('admin/messages', { title: 'Mensajes de contacto', messages });
});

// ---------- PERFIL / CONTRASEÑA ----------
router.get('/perfil', (req, res) => {
  const db = readDB();
  const admin = db.admins.find(a => a.id === req.session.adminId);
  res.render('admin/profile', { title: 'Mi perfil', admin });
});

router.post('/perfil', (req, res) => {
  const db = readDB();
  const admin = db.admins.find(a => a.id === req.session.adminId);
  const { name, email, password } = req.body;

  admin.name = name || admin.name;
  admin.email = email || admin.email;
  if (password && password.trim().length >= 4) {
    admin.passwordHash = bcrypt.hashSync(password, 10);
  }
  writeDB(db);
  req.session.adminName = admin.name;
  req.session.flash = { type: 'success', text: 'Perfil actualizado correctamente.' };
  res.redirect('/admin/perfil');
});

module.exports = router;
