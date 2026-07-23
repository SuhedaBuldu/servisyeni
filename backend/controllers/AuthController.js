const authService = require('../services/AuthService');

class AuthController {
  async login(req, res, next) {
    try {
      const result = await authService.login(req.body.email, req.body.password);

      res.json({
        message: 'Giris basarili',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async me(req, res, next) {
    try {
      const user = await authService.getCurrentUser(req.user.id);

      res.json({
        data: user
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
