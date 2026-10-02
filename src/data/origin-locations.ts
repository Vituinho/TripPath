export const originLocations: Record<
  string,
  {
    cityId: string;
    countryId: string;
    latitude: number;
    longitude: number;
    surcharge: number;
  }
> = {
  "São Paulo": {
    cityId: "sao-paulo",
    countryId: "brazil",
    latitude: -23.5505,
    longitude: -46.6333,
    surcharge: 1,
  },
  "Rio de Janeiro": {
    cityId: "rio-de-janeiro",
    countryId: "brazil",
    latitude: -22.9068,
    longitude: -43.1729,
    surcharge: 1.08,
  },
  Brasília: {
    cityId: "brasilia",
    countryId: "brazil",
    latitude: -15.7939,
    longitude: -47.8828,
    surcharge: 1.13,
  },
  Lisbon: {
    cityId: "lisbon",
    countryId: "portugal",
    latitude: 38.7223,
    longitude: -9.1393,
    surcharge: 1,
  },
  London: {
    cityId: "london",
    countryId: "united-kingdom",
    latitude: 51.5074,
    longitude: -0.1278,
    surcharge: 1,
  },
};
