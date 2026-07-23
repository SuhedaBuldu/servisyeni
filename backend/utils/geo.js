function toPoint(latitude, longitude) {
  const lat = Number(latitude);
  const lng = Number(longitude);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    const error = new Error('Gecerli latitude ve longitude degerleri gereklidir');
    error.statusCode = 400;
    throw error;
  }

  return {
    type: 'Point',
    coordinates: [lng, lat]
  };
}

function fromPoint(point) {
  if (!point || !Array.isArray(point.coordinates)) {
    return null;
  }

  const [longitude, latitude] = point.coordinates;
  return { latitude, longitude };
}

function distanceInKm(pointA, pointB) {
  if (!pointA || !pointB) {
    return Number.POSITIVE_INFINITY;
  }

  const earthRadiusKm = 6371;
  const lat1 = toRadians(Number(pointA.latitude));
  const lat2 = toRadians(Number(pointB.latitude));
  const deltaLat = toRadians(Number(pointB.latitude) - Number(pointA.latitude));
  const deltaLng = toRadians(Number(pointB.longitude) - Number(pointA.longitude));

  const haversine =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) ** 2;
  const centralAngle = 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));

  return earthRadiusKm * centralAngle;
}

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

module.exports = {
  toPoint,
  fromPoint,
  distanceInKm
};
