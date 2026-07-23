const shuttleRepository = require('../repositories/ShuttleRepository');
const lineRepository = require('../repositories/LineRepository');
const userRepository = require('../repositories/UserRepository');

class ShuttleService {
  validateCreateData(data) {
    const requiredFields = [
      ['license_plate', 'Plaka zorunludur'],
      ['seat_capacity', 'Koltuk kapasitesi zorunludur'],
      ['current_driver_id', 'Surucu secimi zorunludur'],
      ['line_id', 'Hat secimi zorunludur']
    ];

    requiredFields.forEach(([field, message]) => {
      if (data[field] === undefined || data[field] === null || data[field] === '') {
        const error = new Error(message);
        error.statusCode = 400;
        throw error;
      }
    });

    if (Number(data.seat_capacity) <= 0) {
      const error = new Error('Koltuk kapasitesi 0 dan buyuk olmalidir');
      error.statusCode = 400;
      throw error;
    }
  }

  async validateRelations(data) {
    if (data.current_driver_id) {
      const driver = await userRepository.findById(data.current_driver_id);

      if (!driver || driver.role !== 'Driver') {
        const error = new Error('Surucu bulunamadi');
        error.statusCode = 404;
        throw error;
      }

      if (!driver.is_active) {
        const error = new Error('Aktif surucu secimi zorunludur');
        error.statusCode = 400;
        throw error;
      }
    }

    if (data.line_id) {
      const line = await lineRepository.findById(data.line_id);

      if (!line) {
        const error = new Error('Hat bulunamadi');
        error.statusCode = 404;
        throw error;
      }

      if (!line.is_active) {
        const error = new Error('Aktif hat secimi zorunludur');
        error.statusCode = 400;
        throw error;
      }
    }
  }

  async createShuttle(data) {
    this.validateCreateData(data);
    await this.validateRelations(data);

    return shuttleRepository.create({
      license_plate: data.license_plate,
      seat_capacity: data.seat_capacity,
      vehicle_model: data.vehicle_model,
      current_passenger_count: data.current_passenger_count || 0,
      current_driver_id: data.current_driver_id || null,
      line_id: data.line_id || null,
      is_operational: data.is_operational ?? true
    });
  }

  async getShuttles() {
    return shuttleRepository.findAllWithRelations();
  }

  async getShuttleById(id) {
    const shuttle = await shuttleRepository.findById(id);

    if (!shuttle) {
      const error = new Error('Servis araci bulunamadi');
      error.statusCode = 404;
      throw error;
    }

    return shuttle;
  }

  async updateShuttle(id, data) {
    const shuttle = await this.getShuttleById(id);

    await this.validateRelations(data);

    await shuttle.update({
      license_plate: data.license_plate ?? shuttle.license_plate,
      seat_capacity: data.seat_capacity ?? shuttle.seat_capacity,
      vehicle_model: data.vehicle_model ?? shuttle.vehicle_model,
      current_passenger_count: data.current_passenger_count ?? shuttle.current_passenger_count,
      current_driver_id:
        data.current_driver_id !== undefined ? data.current_driver_id : shuttle.current_driver_id,
      line_id: data.line_id !== undefined ? data.line_id : shuttle.line_id,
      is_operational: data.is_operational ?? shuttle.is_operational
    });

    return shuttle;
  }

  async deactivateShuttle(id) {
    const shuttle = await this.getShuttleById(id);

    shuttle.is_operational = false;
    await shuttle.save();

    return shuttle;
  }
}

module.exports = new ShuttleService();
