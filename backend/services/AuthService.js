const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/UserRepository');
const userService = require('./UserService');

class AuthService {
  signToken(user) {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      const error = new Error('JWT_SECRET ayari eksik');
      error.statusCode = 500;
      throw error;
    }

    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role
      },
      secret,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );
  }

  async login(email, password) {
    if (!email || !password) {
      const error = new Error('E-posta ve sifre zorunludur');
      error.statusCode = 400;
      throw error;
    }

    const user = await userRepository.findByEmail(email);

    if (!user || !user.is_active) {
      const error = new Error('E-posta veya sifre hatali');
      error.statusCode = 401;
      throw error;
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      const error = new Error('Şifre hatalı');
      error.statusCode = 401;
      throw error;
    }

    return {
      token: this.signToken(user),
      user: this.toPublicUser(user)
    };
  }

  async getCurrentUser(userId) {
    const user = await userRepository.findById(userId);

    if (!user || !user.is_active) {
      const error = new Error('Kullanici bulunamadi');
      error.statusCode = 404;
      throw error;
    }

    return this.toPublicUser(user);
  }

  async ensureDefaultAdmin() {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      return null;
    }

    const existingAdmin = await userRepository.findByEmail(email);

    if (existingAdmin) {
      return existingAdmin;
    }

    return userService.createUser({
      email,
      password,
      role: 'Admin',
      full_name: process.env.ADMIN_FULL_NAME || 'Sistem Admini',
      phone_number: process.env.ADMIN_PHONE_NUMBER || null
    });
  }

  toPublicUser(user) {
    return {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      is_active: user.is_active
    };
  }
}

module.exports = new AuthService();
