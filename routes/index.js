const express = require('express');
const router = express.Router();
const { readDB, writeDB, genId } = require('../lib/db');

router.get('/', (req, res) => {
  const db = readDB();
  const featured = db.products.filter(p => p.featured).slice(0, 4);
  const newest = [...db.products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4);

  res.render('home', {
    title: 'Ephyra Tech — Tienda en línea',
    featured,
    newest
  });
});

router.get('/nosotros', (req, res) => {
  res.render('about', { title: 'Nosotros — Misión, Visión y Valores' });
});

router.get('/contacto', (req, res) => {
  res.render('contact', { title: 'Contacto' });
});

router.post('/contacto', (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !message) {
    req.session.flash = { type: 'error', text: 'Por favor completa tu nombre, correo y mensaje.' };
    return res.redirect('/contacto');
  }
  const db = readDB();
  db.messages.push({
    id: genId('m'),
    name, email,
    subject: subject || '(Sin asunto)',
    message,
    createdAt: new Date().toISOString(),
    read: false
  });
  writeDB(db);
  req.session.flash = { type: 'success', text: '¡Gracias! Recibimos tu mensaje y te responderemos pronto.' };
  res.redirect('/contacto');
});

module.exports = router;
