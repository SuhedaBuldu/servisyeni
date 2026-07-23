const router = require('express').Router();
const shuttleController = require('../controllers/ShuttleController');
const { authenticate, authorizeRoles } = require('../middlewares/authMiddleware');

router.use(authenticate, authorizeRoles('Admin'));

router.post('/', shuttleController.createShuttle);
router.get('/', shuttleController.getShuttles);
router.get('/:id', shuttleController.getShuttleById);
router.patch('/:id', shuttleController.updateShuttle);
router.delete('/:id', shuttleController.deactivateShuttle);

module.exports = router;
