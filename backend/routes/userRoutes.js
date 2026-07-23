const router = require('express').Router();
const userController = require('../controllers/UserController');
const { authenticate, authorizeRoles } = require('../middlewares/authMiddleware');

router.use(authenticate, authorizeRoles('Admin'));

router.get('/passengers', userController.getPassengers);
router.post('/passengers', userController.createPassenger);
router.get('/drivers', userController.getDrivers);
router.post('/drivers', userController.createDriver);
router.get('/passengers/markers', userController.getPassengerMarkers);
router.patch('/passengers/:profileId/line', userController.assignPassengerToLine);
router.patch('/passengers/:profileId', userController.updatePassenger);
router.delete('/passengers/:profileId', userController.deactivatePassenger);
router.patch('/drivers/:userId', userController.updateDriver);
router.delete('/drivers/:userId', userController.deactivateDriver);

module.exports = router;
