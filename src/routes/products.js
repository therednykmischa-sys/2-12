const express = require('express');
const router = express.Router();
const productModel = require('../data/products');
const userModel = require('../data/users');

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

// GET all products
router.get('/', (req, res) => {
  const result = productModel.getAll(req.query);
  res.json({
    success: true,
    ...result,
    data: result.products
  });
});

// GET one product
router.get('/:id', (req, res) => {
  const product = productModel.findById(req.params.id);
  if (!product)
    return res.status(404).json({ success: false, message: "Не знайдено" });

  res.json({ success: true, data: product });
});

// POST create
router.post('/', authenticateToken, (req, res) => {
  const { name, description, price, category, quantity } = req.body;

  if (!name || !description || !price || !category)
    return res.status(400).json({ success: false, message: "Заповніть всі поля" });

  const product = productModel.create({
    name,
    description,
    price: parseFloat(price),
    category,
    quantity: quantity ? parseInt(quantity) : 0,
    inStock: quantity > 0,
    createdBy: req.user.id
  });

  res.status(201).json({
    success: true,
    message: "Створено",
    data: product
  });
});

// PUT update
router.put('/:id', authenticateToken, (req, res) => {
  const product = productModel.findById(req.params.id);

  if (!product)
    return res.status(404).json({ success: false, message: "Не знайдено" });

  if (product.createdBy !== req.user.id && req.user.role !== "admin")
    return res.status(403).json({ success: false, message: "Недостатньо прав" });

  const updated = productModel.update(req.params.id, req.body);

  res.json({ success: true, message: "Оновлено", data: updated });
});

// DELETE
router.delete('/:id', authenticateToken, (req, res) => {
  const product = productModel.findById(req.params.id);

  if (!product)
    return res.status(404).json({ success: false, message: "Не знайдено" });

  if (product.createdBy !== req.user.id && req.user.role !== "admin")
    return res.status(403).json({ success: false, message: "Недостатньо прав" });

  productModel.delete(req.params.id);

  res.json({ success: true, message: "Видалено" });
});

// GET my products
router.get('/user/my-products', authenticateToken, (req, res) => {
  const items = productModel.getByUser(req.user.id);

  res.json({
    success: true,
    count: items.length,
    data: items
  });
});

module.exports = router;
