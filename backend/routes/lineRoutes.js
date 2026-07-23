const router = require('express').Router();
const lineController = require('../controllers/LineController');
const { authenticate, authorizeRoles } = require('../middlewares/authMiddleware');

router.use(authenticate, authorizeRoles('Admin'));

router.post('/', lineController.createLine);
router.get('/', lineController.getLines);
router.get('/:id', lineController.getLineById);
router.patch('/:id', lineController.updateLine);
router.delete('/:id', lineController.deactivateLine);

module.exports = router;
