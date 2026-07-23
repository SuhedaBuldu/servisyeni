const routeService = require('../services/RouteService');

class RouteController {
  async getRoutes(req, res, next) {
    try {
      const routes = await routeService.getRoutes(req.query.date, req.query.line_id);

      res.json({
        data: routes
      });
    } catch (error) {
      next(error);
    }
  }

  async generateRoutes(req, res, next) {
    try {
      const result = await routeService.generateRoutes(req.body);

      res.status(201).json({
        message: 'Gunluk rota olusturuldu',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async updateRouteStatus(req, res, next) {
    try {
      const route = await routeService.updateRouteStatus(req.params.id, req.body.route_status);

      res.json({
        message: 'Rota durumu guncellendi',
        data: route
      });
    } catch (error) {
      next(error);
    }
  }

  async getDriverRoutes(req, res, next) {
    try {
      const routes = await routeService.getDriverRoutes(req.user.id, req.query.date);

      res.json({
        data: routes
      });
    } catch (error) {
      next(error);
    }
  }

  async updateDriverRouteStatus(req, res, next) {
    try {
      const route = await routeService.updateRouteStatus(req.params.id, req.body.route_status, {
        driverId: req.user.id
      });

      res.json({
        message: 'Rota durumu guncellendi',
        data: route
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new RouteController();
