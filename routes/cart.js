const express = require('express');
const router = express.Router();
const { readDB, writeDB, genId } = require('../lib/db');

function getCartDetails(req, db) {
  const cart = req.session.cart || {};
  const items = Object.entries(cart).map(([productId, entry]) => {
    const product = db.products.find(p => p.id === productId);
    if (!product) return null;
    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      image: product.image,
      price: product.price,
      qty: entry.qty,
      subtotal: product.price * entry.qty
    };
  }).filter(Boolean);

  const total = items.reduce((sum, item) => sum + item.subtotal, 0);
  return { items, total };
}

router.get('/carrito', (req, res) => {
  const db = readDB();
  const { items, total } = getCartDetails(req, db);
  res.render('cart', { title: 'Tu carrito', items, total });
});

router.post('/carrito/agregar/:id', (req, res) => {
  const db = readDB();
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) return res.redirect('/productos');

  const qty = Math.max(1, parseInt(req.body.qty, 10) || 1);
  const cart = req.session.cart;

  if (cart[product.id]) {
    cart[product.id].qty += qty;
  } else {
    cart[product.id] = { qty };
  }

  req.session.flash = { type: 'success', text: `${product.name} se agregó al carrito.` };
  const back = req.get('Referer') || `/productos/${product.slug}`;
  res.redirect(back);
});

router.post('/carrito/actualizar/:id', (req, res) => {
  const cart = req.session.cart;
  const qty = parseInt(req.body.qty, 10);
  if (cart[req.params.id]) {
    if (qty <= 0) {
      delete cart[req.params.id];
    } else {
      cart[req.params.id].qty = qty;
    }
  }
  res.redirect('/carrito');
});

router.post('/carrito/eliminar/:id', (req, res) => {
  delete req.session.cart[req.params.id];
  res.redirect('/carrito');
});

router.get('/checkout', (req, res) => {
  const db = readDB();
  const { items, total } = getCartDetails(req, db);
  if (items.length === 0) {
    req.session.flash = { type: 'error', text: 'Tu carrito está vacío.' };
    return res.redirect('/carrito');
  }
  res.render('checkout', {
    title: 'Finalizar compra',
    items,
    total,
    prefill: { name: req.session.userName || '', email: req.session.userEmail || '' }
  });
});

router.post('/checkout', (req, res) => {
  const db = readDB();
  const { items, total } = getCartDetails(req, db);
  if (items.length === 0) {
    return res.redirect('/carrito');
  }

  const { name, email, phone, address, city, payment } = req.body;
  if (!name || !email || !phone || !address) {
    req.session.flash = { type: 'error', text: 'Completa todos los datos de envío.' };
    return res.redirect('/checkout');
  }

  // Descontar stock
  items.forEach(item => {
    const product = db.products.find(p => p.id === item.id);
    if (product) product.stock = Math.max(0, product.stock - item.qty);
  });

  const order = {
    id: genId('ord'),
    customer: { name, email, phone, address, city: city || '' },
    items,
    total,
    payment: payment || 'Contra entrega',
    status: 'Pendiente',
    createdAt: new Date().toISOString()
  };

  db.orders.push(order);
  writeDB(db);

  req.session.cart = {};
  req.session.lastOrderId = order.id;

  res.redirect(`/pedido/${order.id}`);
});

router.get('/pedido/:id', (req, res) => {
  const db = readDB();
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).render('404', { title: 'Pedido no encontrado' });
  res.render('order-success', { title: 'Pedido confirmado', order });
});

module.exports = router;
