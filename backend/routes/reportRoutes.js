const router = require('express').Router();
const reportController = require('../controllers/ReportController');
const { authenticate, authorizeRoles } = require('../middlewares/authMiddleware');

router.use(authenticate, authorizeRoles('Admin'));

router.get('/daily-summary', reportController.getDailySummary);

module.exports = router;
