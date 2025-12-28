const express = require('express');
const router = express.Router();
const userModel = require('../data/users');

const generateToken = (userId) => {
  return `fake-jwt-token-${userId}-${Date.now()}`;
};

const authenticateToken = (req, res, next) => {
  const header = req.headers["authorization"];
  const token = header && header.split(" ")[1];

  if (!token)
    return res.status(401).json({ success: false, message: "Токен не надано" });

  const user = userModel.verifyToken(token);
  if (!user)
    return res.status(401).json({ success: false, message: "Невірний токен" });

  req.user = user;
  next();
};

// POST /register
router.post('/register', (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password)
    return res.status(400).json({ success: false, message: "Заповніть всі поля" });

  if (userModel.findByEmail(email))
    return res.status(400).json({ success: false, message: "Email вже існує" });

  const newUser = userModel.create({ username, email, password });

  const token = generateToken(newUser.id);
  userModel.saveToken(newUser.id, token);

  res.status(201).json({
    success: true,
    message: "Користувач створений",
    token,
    user: newUser
  });
});

// POST /login
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  const user = userModel.findByEmail(email);
  if (!user || !userModel.checkPassword(user, password))
    return res.status(401).json({ success: false, message: "Невірні дані" });

  const token = generateToken(user.id);
  userModel.saveToken(user.id, token);

  const { password: _, ...clean } = user;

  res.json({
    success: true,
    message: "Успішний вхід",
    token,
    user: clean
  });
});

// GET /profile
router.get('/profile', authenticateToken, (req, res) => {
  res.json({ success: true, user: req.user });
});

// GET /users (admin only)
router.get('/users', authenticateToken, (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ success: false, message: "Недостатньо прав" });

  res.json({
    success: true,
    count: userModel.getAll().length,
    users: userModel.getAll()
  });
});

module.exports = router;
