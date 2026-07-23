const User = require('./User');
const Line = require('./Line');
const PassengerProfile = require('./PassengerProfile');
const Shuttle = require('./Shuttle');
const DailyRoute = require('./DailyRoute');

User.hasOne(PassengerProfile, { foreignKey: 'user_id', onDelete: 'CASCADE' });
PassengerProfile.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Shuttle, { foreignKey: 'current_driver_id', as: 'DrivenShuttles' });
Shuttle.belongsTo(User, { foreignKey: 'current_driver_id', as: 'Driver' });

Line.hasMany(Shuttle, { foreignKey: 'line_id' });
Shuttle.belongsTo(Line, { foreignKey: 'line_id' });

Line.hasMany(PassengerProfile, { foreignKey: 'assigned_line_id' });
PassengerProfile.belongsTo(Line, { foreignKey: 'assigned_line_id' });

Shuttle.hasMany(DailyRoute, { foreignKey: 'shuttle_id', onDelete: 'CASCADE' });
DailyRoute.belongsTo(Shuttle, { foreignKey: 'shuttle_id' });

PassengerProfile.hasMany(DailyRoute, { foreignKey: 'passenger_profile_id', onDelete: 'CASCADE' });
DailyRoute.belongsTo(PassengerProfile, { foreignKey: 'passenger_profile_id' });

module.exports = {
  User,
  Line,
  PassengerProfile,
  Shuttle,
  DailyRoute
};
