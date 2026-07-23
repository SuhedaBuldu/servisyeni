const lineService = require('../services/LineService');

class LineController {
  async createLine(req, res, next) {
    try {
      const line = await lineService.createLine(req.body);

      res.status(201).json({
        message: 'Hat olusturuldu',
        data: line
      });
    } catch (error) {
      next(error);
    }
  }

  async getLines(req, res, next) {
    try {
      const lines = await lineService.getLines();

      res.json({
        data: lines
      });
    } catch (error) {
      next(error);
    }
  }

  async getLineById(req, res, next) {
    try {
      const line = await lineService.getLineById(req.params.id);

      res.json({
        data: line
      });
    } catch (error) {
      next(error);
    }
  }

  async updateLine(req, res, next) {
    try {
      const line = await lineService.updateLine(req.params.id, req.body);

      res.json({
        message: 'Hat guncellendi',
        data: line
      });
    } catch (error) {
      next(error);
    }
  }

  async deactivateLine(req, res, next) {
    try {
      const line = await lineService.deactivateLine(req.params.id);

      res.json({
        message: 'Hat pasife alindi',
        data: line
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new LineController();
