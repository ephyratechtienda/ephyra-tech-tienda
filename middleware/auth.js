function requireAdmin(req, res, next) {
  if (req.session && req.session.adminId) {
    return next();
  }
  return res.redirect('/admin/login');
}

function requireCustomer(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }
  req.session.flash = { type: 'error', text: 'Necesitas iniciar sesión para ver esta página.' };
  return res.redirect('/login');
}

module.exports = { requireAdmin, requireCustomer };
