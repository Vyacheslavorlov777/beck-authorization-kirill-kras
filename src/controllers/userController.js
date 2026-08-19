const { validationResult } = require('express-validator');
const userModel = require('../models/userModel');

async function getMe(req, res) {
  const user = await userModel.findById(req.userId);
  if (!user) {
    return res.status(404).json({ message: 'Пользователь не найден' });
  }
  res.json({ user });
}

async function updateMe(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name } = req.body;
  const user = await userModel.updateName(req.userId, name);
  if (!user) {
    return res.status(404).json({ message: 'Пользователь не найден' });
  }
  res.json({ user });
}

module.exports = { getMe, updateMe };
