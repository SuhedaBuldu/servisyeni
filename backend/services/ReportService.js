const { DailyRoute, PassengerProfile, Shuttle, User, Line } = require('../models');

class ReportService {
  async getDailySummary(routeDate) {
    const date = routeDate || new Date().toISOString().slice(0, 10);
    const routes = await DailyRoute.findAll({
      where: { route_date: date },
      include: [
        {
          model: PassengerProfile,
          include: [
            {
              model: Line,
              attributes: ['id', 'line_name']
            },
            {
              model: User,
              attributes: ['id', 'full_name']
            }
          ]
        },
        {
          model: Shuttle,
          include: [
            {
              model: User,
              as: 'Driver',
              attributes: ['id', 'full_name']
            },
            {
              model: Line,
              attributes: ['id', 'line_name']
            }
          ]
        }
      ]
    });

    const status_counts = {
      Scheduled: 0,
      InProgress: 0,
      Completed: 0,
      Cancelled: 0
    };
    const byLine = new Map();
    const byDriver = new Map();

    routes.forEach((route) => {
      status_counts[route.route_status] = (status_counts[route.route_status] || 0) + 1;

      const line = route.PassengerProfile?.Line || route.Shuttle?.Line;
      const driver = route.Shuttle?.Driver;

      this.incrementGroup(byLine, line?.id || 'unassigned', line?.line_name || 'Hatsiz', route.route_status);
      this.incrementGroup(byDriver, driver?.id || 'unassigned', driver?.full_name || 'Surucusuz', route.route_status);
    });

    return {
      date,
      totals: {
        total_routes: routes.length,
        scheduled: status_counts.Scheduled,
        in_progress: status_counts.InProgress,
        completed: status_counts.Completed,
        cancelled: status_counts.Cancelled
      },
      by_line: Array.from(byLine.values()),
      by_driver: Array.from(byDriver.values())
    };
  }

  incrementGroup(map, id, name, status) {
    if (!map.has(id)) {
      map.set(id, {
        id,
        name,
        total_routes: 0,
        scheduled: 0,
        in_progress: 0,
        completed: 0,
        cancelled: 0
      });
    }

    const group = map.get(id);
    group.total_routes += 1;

    if (status === 'Scheduled') {
      group.scheduled += 1;
    } else if (status === 'InProgress') {
      group.in_progress += 1;
    } else if (status === 'Completed') {
      group.completed += 1;
    } else if (status === 'Cancelled') {
      group.cancelled += 1;
    }
  }
}

module.exports = new ReportService();
