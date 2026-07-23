const router = require('express').Router();
const routeController = require('../controllers/RouteController');
const { authenticate, authorizeRoles } = require('../middlewares/authMiddleware');

router.get('/driver/today', authenticate, authorizeRoles('Driver'), routeController.getDriverRoutes);
router.patch('/driver/:id/status', authenticate, authorizeRoles('Driver'), routeController.updateDriverRouteStatus);

router.use(authenticate, authorizeRoles('Admin'));
router.get('/', routeController.getRoutes);
router.post('/generate', routeController.generateRoutes);
router.patch('/:id/status', routeController.updateRouteStatus);

module.exports = router;
