const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');
const userRepository = require('../repositories/UserRepository');
const { PassengerProfile } = require('../models');
const lineRepository = require('../repositories/LineRepository');
const { toPoint, fromPoint } = require('../utils/geo');

class UserService {
  validatePassengerData(data) {
    const requiredFields = [
      ['full_name', 'Ad soyad zorunludur'],
      ['email', 'E-posta zorunludur'],
      ['password', 'Sifre zorunludur'],
      ['home_address', 'Ev adresi zorunludur'],
      ['latitude', 'Enlem zorunludur'],
      ['longitude', 'Boylam zorunludur'],
      ['assigned_line_id', 'Hat secimi zorunludur']
    ];

    requiredFields.forEach(([field, message]) => {
      if (data[field] === undefined || data[field] === null || data[field] === '') {
        const error = new Error(message);
        error.statusCode = 400;
        throw error;
      }
    });
  }

  validateDriverData(data) {
    const requiredFields = [
      ['full_name', 'Ad soyad zorunludur'],
      ['email', 'E-posta zorunludur'],
      ['password', 'Sifre zorunludur']
    ];

    requiredFields.forEach(([field, message]) => {
      if (data[field] === undefined || data[field] === null || data[field] === '') {
        const error = new Error(message);
        error.statusCode = 400;
        throw error;
      }
    });
  }

  async ensureEmailAvailable(email, currentUserId) {
    if (!email) {
      return;
    }

    const existingUser = await userRepository.findByEmail(email);

    if (existingUser && existingUser.id !== Number(currentUserId)) {
      const error = new Error('Bu e-posta adresi zaten kayitli');
      error.statusCode = 409;
      throw error;
    }
  }

  toPublicUser(user) {
    return {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      phone_number: user.phone_number,
      role: user.role,
      is_active: user.is_active
    };
  }

  async createUser(data, options = {}) {
    const existingUser = await userRepository.findByEmail(data.email);

    if (existingUser) {
      const error = new Error('Bu e-posta adresi zaten kayitli');
      error.statusCode = 409;
      throw error;
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    return userRepository.create(
      {
        email: data.email,
        password_hash: passwordHash,
        role: data.role,
        full_name: data.full_name,
        phone_number: data.phone_number
      },
      options
    );
  }

  async createPassenger(data) {
    this.validatePassengerData(data);

    const line = await lineRepository.findById(data.assigned_line_id);

    if (!line || !line.is_active) {
      const error = new Error('Aktif hat secimi zorunludur');
      error.statusCode = 400;
      throw error;
    }

    return sequelize.transaction(async (transaction) => {
      const user = await this.createUser(
        {
          ...data,
          role: 'Passenger'
        },
        { transaction }
      );

      const profile = await PassengerProfile.create(
        {
          user_id: user.id,
          home_location: toPoint(data.latitude, data.longitude),
          home_address: data.home_address,
          pickup_notes: data.pickup_notes,
          assigned_line_id: data.assigned_line_id || null
        },
        { transaction }
      );

      return { user, profile };
    });
  }

  async createDriver(data) {
    this.validateDriverData(data);

    return this.createUser({
      ...data,
      role: 'Driver'
    });
  }

  async getPassengers() {
    const passengers = await userRepository.findPassengers();

    return passengers.map((user) => {
      const profile = user.PassengerProfile;

      return {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        phone_number: user.phone_number,
        role: user.role,
        is_active: user.is_active,
        passenger_profile: profile
          ? {
              id: profile.id,
              home_address: profile.home_address,
              pickup_notes: profile.pickup_notes,
              location: fromPoint(profile.home_location),
              assigned_line: profile.Line
                ? {
                    id: profile.Line.id,
                    line_name: profile.Line.line_name
                  }
                : null
            }
          : null
      };
    });
  }

  async getDrivers() {
    return userRepository.findDrivers();
  }

  async updateDriver(userId, data) {
    const user = await userRepository.findById(userId);

    if (!user || user.role !== 'Driver') {
      const error = new Error('Surucu bulunamadi');
      error.statusCode = 404;
      throw error;
    }

    await this.ensureEmailAvailable(data.email, user.id);

    const payload = {};

    if (data.email !== undefined) {
      payload.email = data.email;
    }

    if (data.full_name !== undefined) {
      payload.full_name = data.full_name;
    }

    if (data.phone_number !== undefined) {
      payload.phone_number = data.phone_number;
    }

    if (data.password) {
      payload.password_hash = await bcrypt.hash(data.password, 10);
    }

    if (data.is_active !== undefined) {
      payload.is_active = data.is_active;
    }

    await user.update(payload);

    return this.toPublicUser(user);
  }

  async deactivateDriver(userId) {
    const user = await userRepository.findById(userId);

    if (!user || user.role !== 'Driver') {
      const error = new Error('Surucu bulunamadi');
      error.statusCode = 404;
      throw error;
    }

    user.is_active = false;
    await user.save();

    return this.toPublicUser(user);
  }

  async updatePassenger(passengerProfileId, data) {
    const profile = await PassengerProfile.findByPk(passengerProfileId);

    if (!profile) {
      const error = new Error('Personel profili bulunamadi');
      error.statusCode = 404;
      throw error;
    }

    const user = await userRepository.findById(profile.user_id);

    if (!user || user.role !== 'Passenger') {
      const error = new Error('Personel bulunamadi');
      error.statusCode = 404;
      throw error;
    }

    if (data.assigned_line_id) {
      const line = await lineRepository.findById(data.assigned_line_id);

      if (!line) {
        const error = new Error('Hat bulunamadi');
        error.statusCode = 404;
        throw error;
      }
    }

    await this.ensureEmailAvailable(data.email, user.id);

    return sequelize.transaction(async (transaction) => {
      const userPayload = {};

      if (data.email !== undefined) {
        userPayload.email = data.email;
      }

      if (data.full_name !== undefined) {
        userPayload.full_name = data.full_name;
      }

      if (data.phone_number !== undefined) {
        userPayload.phone_number = data.phone_number;
      }

      if (data.password) {
        userPayload.password_hash = await bcrypt.hash(data.password, 10);
      }

      if (data.is_active !== undefined) {
        userPayload.is_active = data.is_active;
      }

      await user.update(userPayload, { transaction });

      const profilePayload = {};

      if (data.home_address !== undefined) {
        profilePayload.home_address = data.home_address;
      }

      if (data.pickup_notes !== undefined) {
        profilePayload.pickup_notes = data.pickup_notes;
      }

      if (data.assigned_line_id !== undefined) {
        profilePayload.assigned_line_id = data.assigned_line_id || null;
      }

      if (data.latitude !== undefined || data.longitude !== undefined) {
        const currentLocation = fromPoint(profile.home_location);
        profilePayload.home_location = toPoint(
          data.latitude ?? currentLocation.latitude,
          data.longitude ?? currentLocation.longitude
        );
      }

      if (data.is_active !== undefined) {
        profilePayload.is_active = data.is_active;
      }

      await profile.update(profilePayload, { transaction });

      return {
        user: this.toPublicUser(user),
        passenger_profile: {
          id: profile.id,
          home_address: profile.home_address,
          pickup_notes: profile.pickup_notes,
          location: fromPoint(profile.home_location),
          assigned_line_id: profile.assigned_line_id,
          is_active: profile.is_active
        }
      };
    });
  }

  async deactivatePassenger(passengerProfileId) {
    return this.updatePassenger(passengerProfileId, { is_active: false });
  }

  async getPassengerMarkers() {
    const passengers = await userRepository.findPassengersForMap();

    return passengers.map((user) => {
      const profile = user.PassengerProfile;

      return {
        user_id: user.id,
        passenger_profile_id: profile.id,
        full_name: user.full_name,
        email: user.email,
        phone_number: user.phone_number,
        home_address: profile.home_address,
        pickup_notes: profile.pickup_notes,
        location: fromPoint(profile.home_location),
        assigned_line: profile.Line
          ? {
              id: profile.Line.id,
              line_name: profile.Line.line_name
            }
          : null
      };
    });
  }

  async assignPassengerToLine(passengerProfileId, lineId) {
    const profile = await PassengerProfile.findByPk(passengerProfileId);

    if (!profile) {
      const error = new Error('Personel profili bulunamadi');
      error.statusCode = 404;
      throw error;
    }

    if (lineId) {
      const line = await lineRepository.findById(lineId);

      if (!line) {
        const error = new Error('Hat bulunamadi');
        error.statusCode = 404;
        throw error;
      }
    }

    profile.assigned_line_id = lineId || null;
    await profile.save();

    return profile;
  }
}

module.exports = new UserService();
