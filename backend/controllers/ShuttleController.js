const shuttleService = require('../services/ShuttleService');

class ShuttleController {
  async createShuttle(req, res, next) {
    try {
      const shuttle = await shuttleService.createShuttle(req.body);

      res.status(201).json({
        message: 'Servis araci kaydedildi',
        data: shuttle
      });
    } catch (error) {
      next(error);
    }
  }

  async getShuttles(req, res, next) {
    try {
      const shuttles = await shuttleService.getShuttles();

      res.json({
        data: shuttles
      });
    } catch (error) {
      next(error);
    }
  }

  async getShuttleById(req, res, next) {
    try {
      const shuttle = await shuttleService.getShuttleById(req.params.id);

      res.json({
        data: shuttle
      });
    } catch (error) {
      next(error);
    }
  }

  async updateShuttle(req, res, next) {
    try {
      const shuttle = await shuttleService.updateShuttle(req.params.id, req.body);

      res.json({
        message: 'Servis araci guncellendi',
        data: shuttle
      });
    } catch (error) {
      next(error);
    }
  }

  async deactivateShuttle(req, res, next) {
    try {
      const shuttle = await shuttleService.deactivateShuttle(req.params.id);

      res.json({
        message: 'Servis araci pasife alindi',
        data: shuttle
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ShuttleController();
