const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const store = require('../../bd/jsonStore');
const { JWT_SECRET } = require('../middleware/auth');

async function register(req, res) {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'username y password son requeridos' });
    }
    if (store.getUserByUsername(username)) {
      return res.status(409).json({ success: false, error: 'Usuario ya existe' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = store.createUser({ username, passwordHash, role: 'user' });
    return res.status(201).json({ success: true, message: 'Usuario registrado', data: { id: user.id, username: user.username } });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Error al registrar' });
  }
}

async function login(req, res) {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'username y password son requeridos' });
    }
    const user = store.getUserByUsername(username);
    if (!user) return res.status(401).json({ success: false, error: 'Credenciales inválidas' });
    const ok = await bcrypt.compare(password, user.passwordHash || '');
    if (!ok) return res.status(401).json({ success: false, error: 'Credenciales inválidas' });
    const token = jwt.sign({ sub: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '2h' });
    return res.json({ success: true, message: 'Login exitoso', data: { token } });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Error al iniciar sesión' });
  }
}

module.exports = { register, login };
