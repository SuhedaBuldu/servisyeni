const geocodeService = require('../services/GeocodeService');

class GeocodeController {
  async search(req, res, next) {
    try {
      const results = await geocodeService.searchAddress(req.query.address);

      res.json({
        data: results
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new GeocodeController();
