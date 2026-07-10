const express = require('express');
const router = express.Router();
const { readDB } = require('../lib/db');

router.get('/', (req, res) => {
  const db = readDB();
  const { categoria, buscar, orden } = req.query;

  let products = [...db.products];

  if (categoria) {
    products = products.filter(p => p.category === categoria);
  }
  if (buscar) {
    const term = buscar.toLowerCase();
    products = products.filter(p =>
      p.name.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term)
    );
  }
  if (orden === 'precio-asc') products.sort((a, b) => a.price - b.price);
  if (orden === 'precio-desc') products.sort((a, b) => b.price - a.price);
  if (orden === 'nuevo') products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.render('products', {
    title: 'Catálogo de productos',
    products,
    categoria: categoria || '',
    buscar: buscar || '',
    orden: orden || ''
  });
});

router.get('/:slug', (req, res) => {
  const db = readDB();
  const product = db.products.find(p => p.slug === req.params.slug);
  if (!product) {
    return res.status(404).render('404', { title: 'Producto no encontrado' });
  }
  const related = db.products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  res.render('product-detail', { title: product.name, product, related });
});

module.exports = router;
