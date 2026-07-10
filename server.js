const express = require('express');
const session = require('express-session');
const path = require('path');
const { readDB, seedAdmin } = require('./lib/db');

seedAdmin();

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'clave_secreta_local_de_desarrollo',
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 } // 7 días
}));

// Locals disponibles en todas las vistas: carrito, usuario, categorías, mensajes flash
app.use((req, res, next) => {
  if (!req.session.cart) req.session.cart = {};

  const cart = req.session.cart;
  const cartCount = Object.values(cart).reduce((sum, item) => sum + item.qty, 0);

  const db = readDB();

  res.locals.cartCount = cartCount;
  res.locals.categories = db.categories;
  res.locals.customer = req.session.userName ? { name: req.session.userName, email: req.session.userEmail } : null;
  res.locals.adminName = req.session.adminName || null;
  res.locals.flash = req.session.flash || null;
  res.locals.currentPath = req.path;
  delete req.session.flash;

  next();
});

app.use('/', require('./routes/index'));
app.use('/', require('./routes/auth'));
app.use('/productos', require('./routes/products'));
app.use('/', require('./routes/cart'));
app.use('/admin', require('./routes/admin'));

app.use((req, res) => {
  res.status(404).render('404', { title: 'Página no encontrada' });
});

app.listen(PORT, () => {
  console.log(`Ephyra Tech corriendo en http://localhost:${PORT}`);
});
