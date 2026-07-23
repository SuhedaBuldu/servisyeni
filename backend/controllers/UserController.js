const userService = require('../services/UserService');

class UserController {
  async getPassengers(req, res, next) {
    try {
      const passengers = await userService.getPassengers();

      res.json({
        data: passengers
      });
    } catch (error) {
      next(error);
    }
  }

  async createPassenger(req, res, next) {
    try {
      const result = await userService.createPassenger(req.body);

      res.status(201).json({
        message: 'Personel harita konumuyla birlikte kaydedildi',
        data: {
          user_id: result.user.id,
          passenger_profile_id: result.profile.id
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async createDriver(req, res, next) {
    try {
      const driver = await userService.createDriver(req.body);

      res.status(201).json({
        message: 'Surucu kaydedildi',
        data: {
          id: driver.id,
          full_name: driver.full_name,
          email: driver.email,
          role: driver.role
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async getDrivers(req, res, next) {
    try {
      const drivers = await userService.getDrivers();

      res.json({
        data: drivers
      });
    } catch (error) {
      next(error);
    }
  }

  async updateDriver(req, res, next) {
    try {
      const driver = await userService.updateDriver(req.params.userId, req.body);

      res.json({
        message: 'Surucu guncellendi',
        data: driver
      });
    } catch (error) {
      next(error);
    }
  }

  async deactivateDriver(req, res, next) {
    try {
      const driver = await userService.deactivateDriver(req.params.userId);

      res.json({
        message: 'Surucu pasife alindi',
        data: driver
      });
    } catch (error) {
      next(error);
    }
  }

  async getPassengerMarkers(req, res, next) {
    try {
      const markers = await userService.getPassengerMarkers();

      res.json({
        data: markers
      });
    } catch (error) {
      next(error);
    }
  }

  async assignPassengerToLine(req, res, next) {
    try {
      const profile = await userService.assignPassengerToLine(
        req.params.profileId,
        req.body.line_id
      );

      res.json({
        message: 'Personel hatta atandi',
        data: {
          passenger_profile_id: profile.id,
          assigned_line_id: profile.assigned_line_id
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async updatePassenger(req, res, next) {
    try {
      const passenger = await userService.updatePassenger(req.params.profileId, req.body);

      res.json({
        message: 'Personel guncellendi',
        data: passenger
      });
    } catch (error) {
      next(error);
    }
  }

  async deactivatePassenger(req, res, next) {
    try {
      const passenger = await userService.deactivatePassenger(req.params.profileId);

      res.json({
        message: 'Personel pasife alindi',
        data: passenger
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UserController();
