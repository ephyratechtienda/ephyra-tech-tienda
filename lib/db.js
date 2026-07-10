const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, '..', 'data', 'db.json');

function readDB() {
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

function writeDB(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

function genId(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

// Credenciales por defecto del panel de administración.
// Cámbialas después de tu primer inicio de sesión desde /admin/perfil (o edita data/db.json).
const DEFAULT_ADMIN_EMAIL = 'admin@ephyratech.com';
const DEFAULT_ADMIN_PASSWORD = 'admin123';

function seedAdmin() {
  const db = readDB();
  if (!db.admins || db.admins.length === 0) {
    const passwordHash = bcrypt.hashSync(DEFAULT_ADMIN_PASSWORD, 10);
    db.admins = [
      {
        id: genId('a'),
        name: 'Administrador',
        email: DEFAULT_ADMIN_EMAIL,
        passwordHash
      }
    ];
    writeDB(db);
    console.log('----------------------------------------------------');
    console.log('Cuenta de administrador creada automáticamente:');
    console.log(`  Correo:    ${DEFAULT_ADMIN_EMAIL}`);
    console.log(`  Password:  ${DEFAULT_ADMIN_PASSWORD}`);
    console.log('  Cámbiala después de iniciar sesión en /admin');
    console.log('----------------------------------------------------');
  }
}

module.exports = { readDB, writeDB, genId, seedAdmin };
