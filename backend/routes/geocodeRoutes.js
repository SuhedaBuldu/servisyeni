const router = require('express').Router();
const geocodeController = require('../controllers/GeocodeController');
const { authenticate, authorizeRoles } = require('../middlewares/authMiddleware');

router.use(authenticate, authorizeRoles('Admin'));

router.get('/', geocodeController.search);

module.exports = router;
