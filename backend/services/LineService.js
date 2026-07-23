const lineRepository = require('../repositories/LineRepository');
const { toPoint, fromPoint } = require('../utils/geo');

class LineService {
  validateCreateData(data) {
    const requiredFields = [
      ['line_name', 'Hat adi zorunludur'],
      ['start_latitude', 'Baslangic enlemi zorunludur'],
      ['start_longitude', 'Baslangic boylami zorunludur'],
      ['end_latitude', 'Bitis enlemi zorunludur'],
      ['end_longitude', 'Bitis boylami zorunludur'],
      ['estimated_duration_minutes', 'Tahmini sure zorunludur']
    ];

    requiredFields.forEach(([field, message]) => {
      if (data[field] === undefined || data[field] === null || data[field] === '') {
        const error = new Error(message);
        error.statusCode = 400;
        throw error;
      }
    });

    if (Number(data.estimated_duration_minutes) <= 0) {
      const error = new Error('Tahmini sure 0 dan buyuk olmalidir');
      error.statusCode = 400;
      throw error;
    }
  }

  toResponse(line) {
    return {
      id: line.id,
      line_name: line.line_name,
      description: line.description,
      start_point: fromPoint(line.start_point),
      end_point: fromPoint(line.end_point),
      estimated_duration_minutes: line.estimated_duration_minutes,
      is_active: line.is_active
    };
  }

  toPersistence(data) {
    const payload = {};

    if (data.line_name !== undefined) {
      payload.line_name = data.line_name;
    }

    if (data.description !== undefined) {
      payload.description = data.description;
    }

    if (data.start_latitude !== undefined || data.start_longitude !== undefined) {
      payload.start_point =
        data.start_latitude != null && data.start_longitude != null
          ? toPoint(data.start_latitude, data.start_longitude)
          : null;
    }

    if (data.end_latitude !== undefined || data.end_longitude !== undefined) {
      payload.end_point =
        data.end_latitude != null && data.end_longitude != null
          ? toPoint(data.end_latitude, data.end_longitude)
          : null;
    }

    if (data.estimated_duration_minutes !== undefined) {
      payload.estimated_duration_minutes = data.estimated_duration_minutes;
    }

    if (data.is_active !== undefined) {
      payload.is_active = data.is_active;
    }

    return payload;
  }

  async createLine(data) {
    this.validateCreateData(data);

    const line = await lineRepository.create({
      line_name: data.line_name,
      description: data.description,
      start_point:
        data.start_latitude != null && data.start_longitude != null
          ? toPoint(data.start_latitude, data.start_longitude)
          : null,
      end_point:
        data.end_latitude != null && data.end_longitude != null
          ? toPoint(data.end_latitude, data.end_longitude)
          : null,
      estimated_duration_minutes: data.estimated_duration_minutes,
      is_active: data.is_active ?? true
    });

    return this.toResponse(line);
  }

  async getLines() {
    const lines = await lineRepository.findAllWithRelations();

    return lines.map((line) => ({
      id: line.id,
      line_name: line.line_name,
      description: line.description,
      start_point: fromPoint(line.start_point),
      end_point: fromPoint(line.end_point),
      estimated_duration_minutes: line.estimated_duration_minutes,
      is_active: line.is_active,
      shuttles: line.Shuttles || [],
      passenger_count: line.PassengerProfiles ? line.PassengerProfiles.length : 0
    }));
  }

  async getLineById(id) {
    const line = await lineRepository.findById(id);

    if (!line) {
      const error = new Error('Hat bulunamadi');
      error.statusCode = 404;
      throw error;
    }

    return this.toResponse(line);
  }

  async updateLine(id, data) {
    const line = await lineRepository.findById(id);

    if (!line) {
      const error = new Error('Hat bulunamadi');
      error.statusCode = 404;
      throw error;
    }

    await line.update(this.toPersistence(data));

    return this.toResponse(line);
  }

  async deactivateLine(id) {
    const line = await lineRepository.findById(id);

    if (!line) {
      const error = new Error('Hat bulunamadi');
      error.statusCode = 404;
      throw error;
    }

    line.is_active = false;
    await line.save();

    return this.toResponse(line);
  }
}

module.exports = new LineService();
