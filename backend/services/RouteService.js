const sequelize = require('../config/database');
const dailyRouteRepository = require('../repositories/DailyRouteRepository');
const lineRepository = require('../repositories/LineRepository');
const { DailyRoute, PassengerProfile, Shuttle, User, Line } = require('../models');
const { fromPoint, distanceInKm } = require('../utils/geo');

class RouteService {
  validStatuses = ['Scheduled', 'InProgress', 'Completed', 'Cancelled'];

  async getRoutes(routeDate, lineId) {
    const date = routeDate || new Date().toISOString().slice(0, 10);
    const routes = await dailyRouteRepository.findByDateAndLine(date, lineId || null);

    return routes.map((route) => this.toResponse(route));
  }

  async getDriverRoutes(driverId, routeDate) {
    const date = routeDate || new Date().toISOString().slice(0, 10);
    const routes = await DailyRoute.findAll({
      where: { route_date: date },
      include: [
        {
          model: PassengerProfile,
          include: [
            {
              model: User,
              attributes: ['id', 'full_name', 'email', 'phone_number']
            },
            {
              model: Line,
              attributes: ['id', 'line_name']
            }
          ]
        },
        {
          model: Shuttle,
          required: true,
          where: { current_driver_id: driverId },
          include: [
            {
              model: User,
              as: 'Driver',
              attributes: ['id', 'full_name', 'phone_number']
            },
            {
              model: Line,
              attributes: ['id', 'line_name']
            }
          ]
        }
      ],
      order: [
        [Shuttle, 'license_plate', 'ASC'],
        ['sequence_number', 'ASC']
      ]
    });

    return routes.map((route) => this.toResponse(route));
  }

  async generateRoutes(data) {
    const lineId = Number(data.line_id);
    const routeDate = data.route_date || new Date().toISOString().slice(0, 10);

    if (!lineId) {
      const error = new Error('line_id zorunludur');
      error.statusCode = 400;
      throw error;
    }

    const line = await lineRepository.findById(lineId);

    if (!line) {
      const error = new Error('Hat bulunamadi');
      error.statusCode = 404;
      throw error;
    }

    const [passengers, shuttles] = await Promise.all([
      this.getActivePassengersForLine(lineId),
      this.getOperationalShuttlesForLine(lineId)
    ]);

    if (!passengers.length) {
      const error = new Error('Bu hatta aktif personel yok');
      error.statusCode = 400;
      throw error;
    }

    if (!shuttles.length) {
      const error = new Error('Bu hatta operasyonel servis araci yok');
      error.statusCode = 400;
      throw error;
    }

    const totalCapacity = shuttles.reduce((sum, shuttle) => sum + shuttle.seat_capacity, 0);

    if (passengers.length > totalCapacity) {
      const error = new Error('Servis kapasitesi bu hattaki personel sayisi icin yetersiz');
      error.statusCode = 400;
      throw error;
    }

    const optimizedPassengers = this.optimizePassengerOrder(passengers, line);
    const assignments = this.assignPassengersToShuttles(optimizedPassengers, shuttles);

    const createdRoutes = await sequelize.transaction(async (transaction) => {
      await dailyRouteRepository.cancelScheduledByDateAndLine(routeDate, lineId, { transaction });

      return DailyRoute.bulkCreate(
        assignments.map((assignment) => ({
          shuttle_id: assignment.shuttle.id,
          passenger_profile_id: assignment.passenger.id,
          sequence_number: assignment.sequenceNumber,
          route_date: routeDate,
          route_status: 'Scheduled'
        })),
        { transaction }
      );
    });

    const routes = await dailyRouteRepository.findByDateAndLine(routeDate, lineId);

    return {
      route_date: routeDate,
      line: {
        id: line.id,
        line_name: line.line_name
      },
      optimization: {
        algorithm: 'nearest_neighbor_haversine',
        start_point: fromPoint(line.start_point),
        end_point: fromPoint(line.end_point),
        passenger_count: passengers.length,
        shuttle_count: shuttles.length,
        total_capacity: totalCapacity
      },
      created_count: createdRoutes.length,
      routes: routes.map((route) => this.toResponse(route))
    };
  }

  getActivePassengersForLine(lineId) {
    return PassengerProfile.findAll({
      where: { assigned_line_id: lineId, is_active: true },
      include: [
        {
          model: User,
          where: { is_active: true },
          attributes: ['id', 'full_name', 'email', 'phone_number']
        }
      ]
    });
  }

  getOperationalShuttlesForLine(lineId) {
    return Shuttle.findAll({
      where: { line_id: lineId, is_operational: true },
      include: [
        {
          model: User,
          as: 'Driver',
          attributes: ['id', 'full_name', 'phone_number']
        }
      ],
      order: [['license_plate', 'ASC']]
    });
  }

  optimizePassengerOrder(passengers, line) {
    const remaining = passengers.map((passenger) => ({
      passenger,
      location: fromPoint(passenger.home_location)
    }));
    const ordered = [];
    let currentLocation = fromPoint(line.start_point) || remaining[0]?.location || null;

    while (remaining.length) {
      let nearestIndex = 0;
      let nearestDistance = Number.POSITIVE_INFINITY;

      remaining.forEach((candidate, index) => {
        const distance = distanceInKm(currentLocation, candidate.location);

        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      });

      const [next] = remaining.splice(nearestIndex, 1);
      ordered.push(next.passenger);
      currentLocation = next.location;
    }

    return ordered;
  }

  assignPassengersToShuttles(passengers, shuttles) {
    const assignments = [];
    let passengerIndex = 0;

    shuttles.forEach((shuttle) => {
      for (let seat = 1; seat <= shuttle.seat_capacity && passengerIndex < passengers.length; seat += 1) {
        assignments.push({
          shuttle,
          passenger: passengers[passengerIndex],
          sequenceNumber: seat
        });
        passengerIndex += 1;
      }
    });

    return assignments;
  }

  toResponse(route) {
    const profile = route.PassengerProfile;
    const user = profile?.User;
    const shuttle = route.Shuttle;

    return {
      id: route.id,
      route_date: route.route_date,
      sequence_number: route.sequence_number,
      route_status: route.route_status,
      passenger: profile
        ? {
            passenger_profile_id: profile.id,
            full_name: user?.full_name,
            phone_number: user?.phone_number,
            home_address: profile.home_address,
            location: fromPoint(profile.home_location),
            line: profile.Line
              ? {
                  id: profile.Line.id,
                  line_name: profile.Line.line_name
                }
              : null
          }
        : null,
      shuttle: shuttle
        ? {
            id: shuttle.id,
            license_plate: shuttle.license_plate,
            seat_capacity: shuttle.seat_capacity,
            driver: shuttle.Driver
              ? {
                  id: shuttle.Driver.id,
                  full_name: shuttle.Driver.full_name,
                  phone_number: shuttle.Driver.phone_number
                }
              : null
          }
        : null
    };
  }

  async updateRouteStatus(routeId, status, options = {}) {
    if (!this.validStatuses.includes(status)) {
      const error = new Error('Gecersiz rota durumu');
      error.statusCode = 400;
      throw error;
    }

    const route = await DailyRoute.findByPk(routeId, {
      include: [
        {
          model: PassengerProfile,
          include: [
            {
              model: User,
              attributes: ['id', 'full_name', 'email', 'phone_number']
            },
            {
              model: Line,
              attributes: ['id', 'line_name']
            }
          ]
        },
        {
          model: Shuttle,
          include: [
            {
              model: User,
              as: 'Driver',
              attributes: ['id', 'full_name', 'phone_number']
            }
          ]
        }
      ]
    });

    if (!route) {
      const error = new Error('Rota kaydi bulunamadi');
      error.statusCode = 404;
      throw error;
    }

    if (options.driverId && route.Shuttle?.current_driver_id !== options.driverId) {
      const error = new Error('Bu rota kaydi size ait degil');
      error.statusCode = 403;
      throw error;
    }

    route.route_status = status;

    if (status === 'Completed') {
      route.actual_pickup_time = route.actual_pickup_time || new Date();
    }

    await route.save();

    return this.toResponse(route);
  }
}

module.exports = new RouteService();
