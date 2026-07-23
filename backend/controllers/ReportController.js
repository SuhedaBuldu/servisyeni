const reportService = require('../services/ReportService');

class ReportController {
  async getDailySummary(req, res, next) {
    try {
      const summary = await reportService.getDailySummary(req.query.date);

      res.json({
        data: summary
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ReportController();
