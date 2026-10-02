export interface MapPoint {
  id: string;
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
  days?: number;
  kind?: "city" | "attraction";
}
export interface RouteGeometry {
  source: "approximate" | "live";
  provider: string;
  coordinates: [number, number][];
}
export interface RouteGeometryProvider {
  geometry(points: MapPoint[]): Promise<RouteGeometry>;
}
export function validCoordinates(point: {
  latitude?: number | null;
  longitude?: number | null;
}): point is { latitude: number; longitude: number } {
  return (
    typeof point.latitude === "number" &&
    Number.isFinite(point.latitude) &&
    Math.abs(point.latitude) <= 90 &&
    typeof point.longitude === "number" &&
    Number.isFinite(point.longitude) &&
    Math.abs(point.longitude) <= 180
  );
}
// Use continuous longitudes across the dateline, instead of drawing a Pacific crossing around the globe.
export function mapCoordinates(points: MapPoint[]): [number, number][] {
  let previous: number | undefined;
  return points.filter(validCoordinates).map((point) => {
    let longitude = point.longitude;
    if (previous !== undefined) {
      while (longitude - previous > 180) longitude -= 360;
      while (longitude - previous < -180) longitude += 360;
    }
    previous = longitude;
    return [point.latitude, longitude];
  });
}
export const geographicGeometry: RouteGeometryProvider = {
  async geometry(points) {
    return {
      source: "approximate",
      provider: "TripPath geographic guide",
      coordinates: mapCoordinates(points),
    };
  },
};
