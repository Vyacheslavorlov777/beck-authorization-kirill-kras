const { Router } = require('express');
const { body } = require('express-validator');
const requireAuth = require('../middleware/auth');
const userController = require('../controllers/userController');

const router = Router();

router.get('/me', requireAuth, userController.getMe);

router.patch(
  '/me',
  requireAuth,
  [body('name').trim().isLength({ min: 1, max: 255 }).withMessage('Имя не может быть пустым')],
  userController.updateMe
);

module.exports = router;
