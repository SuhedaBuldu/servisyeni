const router = require('express').Router();
const authController = require('../controllers/AuthController');
const { authenticate } = require('../middlewares/authMiddleware');

router.post('/login', authController.login);
router.get('/me', authenticate, authController.me);

module.exports = router;
