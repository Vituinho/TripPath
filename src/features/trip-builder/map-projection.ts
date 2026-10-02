export function routeProjection(
  stops: { latitude: number; longitude: number }[],
) {
  const lat = stops.map((s) => s.latitude),
    lon = stops.map((s) => s.longitude);
  const latSpan = stops.length ? Math.max(...lat) - Math.min(...lat) : 140;
  const lonSpan = stops.length ? Math.max(...lon) - Math.min(...lon) : 360;
  const south = stops.length
    ? Math.min(...lat) - Math.max(5, latSpan * 0.2)
    : -60;
  const north = stops.length
    ? Math.max(...lat) + Math.max(5, latSpan * 0.2)
    : 80;
  const west = stops.length
    ? Math.min(...lon) - Math.max(8, lonSpan * 0.25)
    : -180;
  const east = stops.length
    ? Math.max(...lon) + Math.max(8, lonSpan * 0.25)
    : 180;
  return {
    x: (lng: number) => 55 + ((lng - west) / (east - west)) * 590,
    y: (latitude: number) => 335 - ((latitude - south) / (north - south)) * 255,
    south,
    north,
    west,
    east,
  };
}
