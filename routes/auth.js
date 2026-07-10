const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { readDB, writeDB, genId } = require('../lib/db');
const { requireCustomer } = require('../middleware/auth');

router.get('/registro', (req, res) => {
  res.render('register', { title: 'Crear cuenta' });
});

router.post('/registro', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    req.session.flash = { type: 'error', text: 'Completa todos los campos.' };
    return res.redirect('/registro');
  }
  const db = readDB();
  const exists = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    req.session.flash = { type: 'error', text: 'Ya existe una cuenta con ese correo.' };
    return res.redirect('/registro');
  }
  const user = {
    id: genId('u'),
    name,
    email,
    passwordHash: bcrypt.hashSync(password, 10),
    createdAt: new Date().toISOString()
  };
  db.users.push(user);
  writeDB(db);

  req.session.userId = user.id;
  req.session.userName = user.name;
  req.session.userEmail = user.email;
  req.session.flash = { type: 'success', text: `¡Bienvenido/a, ${user.name}!` };
  res.redirect('/');
});

router.get('/login', (req, res) => {
  res.render('login', { title: 'Iniciar sesión' });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const db = readDB();
  const user = db.users.find(u => u.email.toLowerCase() === (email || '').toLowerCase());

  if (!user || !bcrypt.compareSync(password || '', user.passwordHash)) {
    req.session.flash = { type: 'error', text: 'Correo o contraseña incorrectos.' };
    return res.redirect('/login');
  }

  req.session.userId = user.id;
  req.session.userName = user.name;
  req.session.userEmail = user.email;
  req.session.flash = { type: 'success', text: `¡Hola de nuevo, ${user.name}!` };
  res.redirect('/');
});

router.get('/logout', (req, res) => {
  req.session.userId = null;
  req.session.userName = null;
  req.session.userEmail = null;
  res.redirect('/');
});

router.get('/mi-cuenta', requireCustomer, (req, res) => {
  const db = readDB();
  const orders = db.orders
    .filter(o => o.customer.email.toLowerCase() === req.session.userEmail.toLowerCase())
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.render('account', { title: 'Mi cuenta', orders });
});

module.exports = router;
