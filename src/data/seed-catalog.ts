import type {
  Attraction,
  City,
  Country,
  Interest,
  TransportOption,
} from "@/types/trip";
import { globalCatalog, worldCountries } from "./global";
import { flightProfiles as worldFlights } from "./global/countries";
import { europeanFlightProfiles } from "./europe-flight-profiles";
import { calculateTrip } from "@/features/budget/cost-engine";
import { classifyPrice } from "@/features/budget/price-levels";
import { createMockTravelProvider } from "@/services/travel-provider";
import { globalRouteTemplates, globalTransport } from "./global/routes";
import type { Trip } from "@/types/trip";
import cityImages from "./city-images.json";

export const photo = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=85`;
const photos = {
  spain: photo("photo-1543783207-ec64e4d95325"),
  italy: photo("photo-1515542622106-78bda8ba0e5b"),
  portugal: photo("photo-1555881400-74d7acaacd8b"),
  france: photo("photo-1502602898657-3e91760cbb34"),
  germany: photo("photo-1467269204594-9661b134dd2b"),
  switzerland: photo("photo-1531366936337-7c912a4589a7"),
  netherlands: photo("photo-1534351590666-13e3e96b5017"),
  "united-kingdom": photo("photo-1513635269975-59663e0ac1ad"),
  austria: photo("photo-1516550893923-42d28e5677af"),
  "czech-republic": photo("photo-1519677100203-a0e668c92439"),
};
const countryRows = [
  [
    "spain",
    "Spain",
    "🇪🇸",
    "Late dinners, sunlit plazas, and a little more life in every day.",
  ],
  [
    "italy",
    "Italy",
    "🇮🇹",
    "Follow ancient streets from Rome to the canals of Venice, one espresso at a time.",
  ],
  [
    "portugal",
    "Portugal",
    "🇵🇹",
    "Atlantic light, tiled streets, and long lunches by the water.",
  ],
  [
    "france",
    "France",
    "🇫🇷",
    "From Parisian cafés to the Riviera, make room for the beautiful everyday.",
  ],
  [
    "germany",
    "Germany",
    "🇩🇪",
    "Creative cities, Bavarian traditions, and remarkably easy rail journeys.",
  ],
  [
    "switzerland",
    "Switzerland",
    "🇨🇭",
    "Lakeside mornings and Alpine trails connected by scenic trains.",
  ],
  [
    "netherlands",
    "Netherlands",
    "🇳🇱",
    "Canal-side cafés, world-class art, and cities best seen on two wheels.",
  ],
  [
    "united-kingdom",
    "United Kingdom",
    "🇬🇧",
    "Historic neighborhoods, lively markets, and new discoveries around every corner.",
  ],
  [
    "austria",
    "Austria",
    "🇦🇹",
    "Grand architecture, mountain air, and the perfect slice of cake.",
  ],
  [
    "czech-republic",
    "Czech Republic",
    "🇨🇿",
    "Fairytale streets, riverside walks, and welcoming neighborhood kitchens.",
  ],
] as const;
const europeanCountries: Country[] = countryRows.map(
  ([id, name, flag, description]) => ({
    id,
    name,
    flag,
    description,
    image: photos[id],
    region: "Europe",
    regionId: "europe",
    currency:
      id === "switzerland"
        ? "CHF"
        : id === "united-kingdom"
          ? "GBP"
          : id === "czech-republic"
            ? "CZK"
            : "EUR",
  }),
);

type CityRow = [
  string,
  string,
  string,
  number,
  number,
  number,
  number,
  Interest[],
  string,
];
const cityRows: CityRow[] = [
  [
    "madrid",
    "spain",
    "Madrid",
    3,
    40.4168,
    -3.7038,
    1,
    ["history", "food", "museums"],
    "Golden-hour plazas, tapas bars, and art that stays with you.",
  ],
  [
    "barcelona",
    "spain",
    "Barcelona",
    3,
    41.3851,
    2.1734,
    1.14,
    ["architecture", "beaches", "food"],
    "Gaudí's imagination meets Mediterranean days and neighborhood tapas.",
  ],
  [
    "seville",
    "spain",
    "Seville",
    2,
    37.3891,
    -5.9845,
    0.85,
    ["history", "architecture", "food"],
    "Orange-tree courtyards and flamenco after sundown.",
  ],
  [
    "valencia",
    "spain",
    "Valencia",
    2,
    39.4699,
    -0.3763,
    0.88,
    ["beaches", "food", "architecture"],
    "The home of paella, futuristic architecture, and a relaxed coast.",
  ],
  [
    "malaga",
    "spain",
    "Málaga",
    2,
    36.7213,
    -4.4214,
    0.84,
    ["beaches", "museums", "nightlife"],
    "Picasso's hometown with a sunny, seaside rhythm.",
  ],
  [
    "granada",
    "spain",
    "Granada",
    2,
    37.1773,
    -3.5986,
    0.78,
    ["history", "architecture", "nature"],
    "The Alhambra above winding streets and mountain views.",
  ],
  [
    "rome",
    "italy",
    "Rome",
    3,
    41.9028,
    12.4964,
    1.13,
    ["history", "food", "architecture"],
    "Ancient wonders, tiny trattorias, and life in the piazza.",
  ],
  [
    "florence",
    "italy",
    "Florence",
    2,
    43.7696,
    11.2558,
    1.07,
    ["museums", "architecture", "food"],
    "Renaissance masterpieces and Tuscan flavors on foot.",
  ],
  [
    "venice",
    "italy",
    "Venice",
    2,
    45.4408,
    12.3155,
    1.3,
    ["architecture", "history", "food"],
    "Get happily lost between quiet canals and little bridges.",
  ],
  [
    "milan",
    "italy",
    "Milan",
    2,
    45.4642,
    9.19,
    1.18,
    ["shopping", "architecture", "nightlife"],
    "Design-forward neighborhoods around an extraordinary cathedral.",
  ],
  [
    "zurich",
    "switzerland",
    "Zurich",
    2,
    47.3769,
    8.5417,
    1.85,
    ["nature", "shopping", "food"],
    "A lake, a walkable old town, and a gateway to the Alps.",
  ],
  [
    "lucerne",
    "switzerland",
    "Lucerne",
    2,
    47.0502,
    8.3093,
    1.7,
    ["nature", "history", "adventure"],
    "Wooden bridges, still water, and mountains on the horizon.",
  ],
  [
    "interlaken",
    "switzerland",
    "Interlaken",
    3,
    46.6863,
    7.8632,
    1.8,
    ["nature", "adventure"],
    "An Alpine basecamp between two impossibly blue lakes.",
  ],
  [
    "munich",
    "germany",
    "Munich",
    2,
    48.1351,
    11.582,
    1.12,
    ["history", "food", "nature"],
    "Bavarian beer gardens and green spaces in a gracious city.",
  ],
  [
    "berlin",
    "germany",
    "Berlin",
    3,
    52.52,
    13.405,
    1.03,
    ["history", "museums", "nightlife"],
    "History, independent art, and neighborhoods full of possibility.",
  ],
  [
    "lisbon",
    "portugal",
    "Lisbon",
    3,
    38.7223,
    -9.1393,
    0.85,
    ["food", "history", "architecture"],
    "Pastel façades, vintage trams, and viewpoints over the Tagus.",
  ],
  [
    "porto",
    "portugal",
    "Porto",
    2,
    41.1579,
    -8.6291,
    0.76,
    ["food", "history", "architecture"],
    "Riverside wanderings and a taste of Portugal's generous north.",
  ],
  [
    "paris",
    "france",
    "Paris",
    3,
    48.8566,
    2.3522,
    1.5,
    ["museums", "food", "architecture"],
    "A city of small rituals, magnificent art, and long café mornings.",
  ],
  [
    "nice",
    "france",
    "Nice",
    2,
    43.7102,
    7.262,
    1.23,
    ["beaches", "food", "nature"],
    "Riviera blues, pebbled beaches, and a colorful old town.",
  ],
  [
    "amsterdam",
    "netherlands",
    "Amsterdam",
    3,
    52.3676,
    4.9041,
    1.35,
    ["museums", "architecture", "nightlife"],
    "Art-filled days and golden evening reflections on the canals.",
  ],
  [
    "london",
    "united-kingdom",
    "London",
    3,
    51.5074,
    -0.1278,
    1.65,
    ["museums", "shopping", "history"],
    "Markets, museums, and a whole world of food in one city.",
  ],
  [
    "vienna",
    "austria",
    "Vienna",
    2,
    48.2082,
    16.3738,
    1.2,
    ["architecture", "museums", "food"],
    "Imperial streets and coffeehouses that invite you to stay.",
  ],
  [
    "prague",
    "czech-republic",
    "Prague",
    2,
    50.0755,
    14.4378,
    0.83,
    ["history", "architecture", "nightlife"],
    "Medieval lanes and the quiet magic of the Vltava.",
  ],
];
const europeanCities: City[] = cityRows.map(
  ([
    id,
    countryId,
    name,
    recommendedDays,
    latitude,
    longitude,
    factor,
    tags,
    description,
  ]) => ({
    id,
    countryId,
    slug: id,
    regionId: "europe",
    currency:
      countryId === "switzerland"
        ? "CHF"
        : countryId === "united-kingdom"
          ? "GBP"
          : countryId === "czech-republic"
            ? "CZK"
            : "EUR",
    priceLevel: "MEDIUM",
    name,
    recommendedDays,
    recommendedDaysMax: recommendedDays + 2,
    attractionsAverage: Math.round(65 * factor),
    miscellaneousDaily: 30,
    regionalTransportDaily: Math.round(20 * factor),
    latitude,
    longitude,
    tags,
    description,
    image:
      id === "barcelona"
        ? photo("photo-1539037116277-4db20889f2d4")
        : id === "venice"
          ? photo("photo-1514890547357-a9ee288728e0")
          : photos[countryId as keyof typeof photos],
    imageAlt: `View of ${name}, ${countryId}`,
    imageAttribution: "",
    imageSource: "",
    imageSourceUrl: "",
    imageLicense: "",
    imageLicenseUrl: "",
    imageFocalPoint: "50% 50%",
    rates: {
      Budget: {
        accommodation: Math.round(230 * factor),
        food: Math.round(105 * factor),
        transport: Math.round(25 * factor),
      },
      Comfort: {
        accommodation: Math.round(440 * factor),
        food: Math.round(175 * factor),
        transport: Math.round(45 * factor),
      },
      Premium: {
        accommodation: Math.round(980 * factor),
        food: Math.round(310 * factor),
        transport: Math.round(95 * factor),
      },
    },
  }),
);
type Landmark = [string, Interest, number, number, string];
const landmarks: Record<string, Landmark[]> = {
  madrid: [
    [
      "Prado Museum",
      "museums",
      100,
      150,
      "Spanish masters in an extraordinary art collection.",
    ],
    ["Retiro Park", "nature", 0, 90, "A green escape with a lakeside stroll."],
    [
      "Royal Palace",
      "history",
      110,
      120,
      "Grand halls in the heart of the capital.",
    ],
  ],
  barcelona: [
    [
      "Sagrada Família",
      "architecture",
      210,
      120,
      "Gaudí's spectacular, light-filled basilica.",
    ],
    [
      "Park Güell",
      "nature",
      110,
      120,
      "Mosaic paths and panoramic city views.",
    ],
    [
      "Gothic Quarter",
      "history",
      0,
      90,
      "Follow narrow medieval streets and hidden squares.",
    ],
    ["Barceloneta Beach", "beaches", 0, 120, "Slow down by the Mediterranean."],
    [
      "Casa Batlló",
      "architecture",
      240,
      90,
      "A remarkable house inspired by the natural world.",
    ],
    [
      "Barça Museum",
      "museums",
      180,
      90,
      "Explore the club's story and football heritage.",
    ],
  ],
  seville: [
    [
      "Real Alcázar",
      "history",
      105,
      150,
      "Palace gardens and intricate Mudéjar details.",
    ],
    [
      "Plaza de España",
      "architecture",
      0,
      90,
      "Walk the tiled bridges of a magnificent plaza.",
    ],
    [
      "Seville Cathedral",
      "history",
      90,
      120,
      "A vast cathedral and views from the Giralda.",
    ],
  ],
  valencia: [
    [
      "Oceanogràfic",
      "nature",
      230,
      180,
      "Discover marine habitats at the City of Arts.",
    ],
    [
      "Central Market",
      "food",
      0,
      90,
      "Fresh produce beneath a beautiful market roof.",
    ],
    [
      "Malvarrosa Beach",
      "beaches",
      0,
      120,
      "A wide beach for a relaxed afternoon.",
    ],
  ],
  malaga: [
    [
      "Picasso Museum",
      "museums",
      80,
      120,
      "Discover Picasso in the city of his birth.",
    ],
    [
      "Alcazaba",
      "history",
      35,
      90,
      "A hillside fortress overlooking the harbor.",
    ],
    ["La Malagueta", "beaches", 0, 120, "A beach break close to the city."],
  ],
  granada: [
    ["Alhambra", "history", 140, 180, "Palaces and gardens above Granada."],
    [
      "Albaicín",
      "architecture",
      0,
      120,
      "Whitewashed streets with extraordinary views.",
    ],
    [
      "Generalife Gardens",
      "nature",
      65,
      90,
      "Quiet courtyards and historic water gardens.",
    ],
  ],
  rome: [
    [
      "Colosseum & Forum",
      "history",
      160,
      180,
      "Walk through the heart of ancient Rome.",
    ],
    [
      "Vatican Museums",
      "museums",
      210,
      180,
      "Centuries of art and the Sistine Chapel.",
    ],
    [
      "Trevi Fountain",
      "architecture",
      0,
      60,
      "A beautiful pause in the historic center.",
    ],
  ],
  florence: [
    [
      "Uffizi Gallery",
      "museums",
      160,
      180,
      "Renaissance masterpieces above the Arno.",
    ],
    [
      "Duomo",
      "architecture",
      180,
      120,
      "A remarkable dome and unforgettable skyline.",
    ],
    [
      "Ponte Vecchio",
      "history",
      0,
      60,
      "A historic bridge full of little details.",
    ],
  ],
  venice: [
    [
      "Doge's Palace",
      "history",
      190,
      120,
      "Explore the palace of the Venetian republic.",
    ],
    [
      "St. Mark's Basilica",
      "architecture",
      70,
      90,
      "Golden mosaics in an iconic basilica.",
    ],
    [
      "Rialto & canals",
      "architecture",
      0,
      120,
      "A slow walk through the city's waterways.",
    ],
  ],
  milan: [
    [
      "Duomo terraces",
      "architecture",
      150,
      120,
      "Climb above the city among marble spires.",
    ],
    [
      "Brera Gallery",
      "museums",
      100,
      120,
      "Italian paintings in an elegant neighborhood.",
    ],
    ["Navigli", "food", 0, 90, "Canal-side walks and aperitivo hour."],
  ],
  zurich: [
    [
      "Kunsthaus",
      "museums",
      160,
      150,
      "Swiss and international art in a spacious museum.",
    ],
    [
      "Lake Zurich",
      "nature",
      0,
      120,
      "Stroll the promenade and enjoy the water.",
    ],
    [
      "Uetliberg",
      "adventure",
      95,
      180,
      "A hilltop hike with city and Alpine views.",
    ],
  ],
  lucerne: [
    [
      "Mount Pilatus",
      "adventure",
      480,
      240,
      "A memorable mountain excursion above the lake.",
    ],
    ["Chapel Bridge", "history", 0, 60, "Lucerne's landmark wooden bridge."],
    ["Lake cruise", "nature", 190, 120, "See the mountains from the water."],
  ],
  interlaken: [
    ["Harder Kulm", "nature", 240, 180, "A viewpoint above two blue lakes."],
    [
      "Lake Brienz",
      "nature",
      0,
      180,
      "Follow the shoreline into a peaceful afternoon.",
    ],
    [
      "Jungfrau excursion",
      "adventure",
      1250,
      360,
      "A full-day Alpine railway experience.",
    ],
  ],
  munich: [
    [
      "Residenz",
      "history",
      100,
      150,
      "Courtyards and grand Bavarian interiors.",
    ],
    [
      "English Garden",
      "nature",
      0,
      120,
      "A sprawling park with riverside paths.",
    ],
    [
      "Deutsches Museum",
      "museums",
      100,
      180,
      "A hands-on journey through science and technology.",
    ],
  ],
  berlin: [
    [
      "Museum Island",
      "museums",
      150,
      180,
      "Art and history on the River Spree.",
    ],
    [
      "Brandenburg Gate",
      "history",
      0,
      60,
      "An essential stop in the city's history.",
    ],
    [
      "East Side Gallery",
      "history",
      0,
      90,
      "Public art on a surviving stretch of the Wall.",
    ],
  ],
  lisbon: [
    [
      "Jerónimos Monastery",
      "history",
      110,
      120,
      "Intricate stonework and maritime history.",
    ],
    [
      "Alfama",
      "architecture",
      0,
      120,
      "Wander old lanes to a river viewpoint.",
    ],
    [
      "Oceanário",
      "nature",
      155,
      180,
      "Marine life in a striking waterfront aquarium.",
    ],
  ],
  porto: [
    [
      "Livraria Lello",
      "architecture",
      65,
      60,
      "A historic bookshop with a beautiful staircase.",
    ],
    [
      "Port cellar visit",
      "food",
      130,
      120,
      "Learn about port on the Gaia riverbank.",
    ],
    [
      "Ribeira",
      "history",
      0,
      90,
      "Colorful waterfront houses and river views.",
    ],
  ],
  paris: [
    [
      "Louvre",
      "museums",
      200,
      240,
      "A generous morning with world-famous art.",
    ],
    [
      "Eiffel Tower",
      "architecture",
      225,
      120,
      "A classic view over the rooftops of Paris.",
    ],
    ["Montmartre", "history", 0, 120, "Hilltop lanes and neighborhood cafés."],
  ],
  nice: [
    [
      "Matisse Museum",
      "museums",
      75,
      120,
      "Color and form in a quiet hillside museum.",
    ],
    [
      "Promenade des Anglais",
      "beaches",
      0,
      120,
      "Walk beside the blue of the Mediterranean.",
    ],
    [
      "Cours Saleya",
      "food",
      0,
      90,
      "Flowers, market stalls, and local flavors.",
    ],
  ],
  amsterdam: [
    [
      "Rijksmuseum",
      "museums",
      160,
      180,
      "Dutch masterpieces and centuries of stories.",
    ],
    [
      "Canal cruise",
      "architecture",
      135,
      90,
      "See the city from its historic canals.",
    ],
    [
      "Vondelpark",
      "nature",
      0,
      120,
      "A relaxed afternoon in a beloved city park.",
    ],
  ],
  london: [
    [
      "British Museum",
      "museums",
      0,
      180,
      "A vast collection of world history.",
    ],
    [
      "Tower of London",
      "history",
      240,
      180,
      "A fortress, royal stories, and the Crown Jewels.",
    ],
    [
      "Borough Market",
      "food",
      0,
      90,
      "Taste your way through a lively food market.",
    ],
  ],
  vienna: [
    [
      "Schönbrunn Palace",
      "history",
      220,
      180,
      "Imperial rooms and landscaped gardens.",
    ],
    [
      "Belvedere",
      "museums",
      150,
      120,
      "Art and architecture in a beautiful palace.",
    ],
    [
      "Naschmarkt",
      "food",
      0,
      90,
      "A long-established market with global flavors.",
    ],
  ],
  prague: [
    ["Prague Castle", "history", 140, 180, "A hilltop complex above the city."],
    [
      "Charles Bridge",
      "architecture",
      0,
      60,
      "Early-morning views over the Vltava.",
    ],
    [
      "Old Town Square",
      "history",
      0,
      90,
      "Historic façades and the astronomical clock.",
    ],
  ],
};
const europeanAttractions: Attraction[] = europeanCities.flatMap((city) =>
  landmarks[city.id].map(
    ([name, category, cost, durationMinutes, description], index) => ({
      id: `${city.id}-${index}`,
      cityId: city.id,
      name,
      category,
      cost,
      durationMinutes,
      description,
      localTransport: cost === 0 ? 12 : 8,
      image: city.image,
      rating: 4.6 + (index % 3) / 10,
    }),
  ),
);
export const countries: Country[] = [...europeanCountries, ...worldCountries];
const global = globalCatalog(europeanCountries);
const rawCities: City[] = [...europeanCities, ...global.cities].map((city) => {
  const image = cityImages[city.id as keyof typeof cityImages];
  if (!image)
    throw new Error(`Missing verified destination image for ${city.name}`);
  return {
    ...city,
    image: image.url,
    imageAlt: image.alt,
    imageAttribution: image.attribution,
    imageSource: image.source,
    imageSourceUrl: image.sourceUrl,
    imageLicense: image.license,
    imageLicenseUrl: image.licenseUrl,
    imageFocalPoint: "50% 50%",
  };
});
export const attractions: Attraction[] = [
  ...europeanAttractions,
  ...global.attractions,
].map((attraction) => ({
  ...attraction,
  image: rawCities.find((city) => city.id === attraction.cityId)!.image,
}));
export const flightProfiles = { ...europeanFlightProfiles, ...worldFlights };
const referenceCatalog = {
  cities: Object.fromEntries(rawCities.map((c) => [c.id, c])),
  attractions: Object.fromEntries(attractions.map((a) => [a.id, a])),
};
const referenceProvider = createMockTravelProvider(
  referenceCatalog.cities,
  flightProfiles,
);
// Stored category is a seven-day Budget trip from São Paulo for one traveler.
// Discovery recomputes it for the user's actual preferences.
export const cities: City[] = rawCities.map((city) => {
  const trip: Trip = {
    id: "reference",
    name: city.name,
    origin: "São Paulo",
    startDate: "",
    travelers: 1,
    budget: 0,
    style: "Budget",
    pace: "Balanced",
    interests: [],
    transportPreferences: {},
    updatedAt: "",
    status: "Draft",
    destinations: [
      { cityId: city.id, days: 7, style: "Budget", attractionIds: [] },
    ],
  };
  return {
    ...city,
    priceLevel: classifyPrice(
      calculateTrip(trip, referenceProvider, {
        catalog: referenceCatalog,
        includeEstimationAllowances: true,
      }).total,
    ),
  };
});
export const cityById = Object.fromEntries(
  cities.map((city) => [city.id, city]),
) as Record<string, City>;
export const countryById = Object.fromEntries(
  countries.map((country) => [country.id, country]),
) as Record<string, Country>;
export const attractionById = Object.fromEntries(
  attractions.map((attraction) => [attraction.id, attraction]),
) as Record<string, Attraction>;
export const cityAttractions = (id: string) =>
  attractions.filter((attraction) => attraction.cityId === id);

export const seededRoutes: Record<string, TransportOption[]> = {
  ...globalTransport,
  "madrid:barcelona": [
    { mode: "Train", cost: 280, minutes: 165 },
    { mode: "Bus", cost: 140, minutes: 465 },
  ],
  "barcelona:valencia": [
    { mode: "Train", cost: 185, minutes: 180 },
    { mode: "Bus", cost: 100, minutes: 255 },
  ],
  "madrid:seville": [
    { mode: "Train", cost: 240, minutes: 160 },
    { mode: "Bus", cost: 110, minutes: 375 },
  ],
  "seville:malaga": [
    { mode: "Train", cost: 150, minutes: 120 },
    { mode: "Bus", cost: 85, minutes: 165 },
  ],
  "malaga:granada": [
    { mode: "Bus", cost: 70, minutes: 105 },
    { mode: "Train", cost: 105, minutes: 90 },
  ],
  "barcelona:zurich": [
    { mode: "Flight", cost: 620, minutes: 120 },
    { mode: "Bus", cost: 360, minutes: 1020 },
  ],
  "zurich:lucerne": [
    { mode: "Train", cost: 180, minutes: 50 },
    { mode: "Bus", cost: 95, minutes: 80 },
  ],
  "lucerne:venice": [
    { mode: "Train", cost: 420, minutes: 300 },
    { mode: "Bus", cost: 240, minutes: 460 },
  ],
  "lucerne:interlaken": [
    { mode: "Train", cost: 190, minutes: 110 },
    { mode: "Bus", cost: 130, minutes: 160 },
  ],
  "venice:florence": [
    { mode: "Train", cost: 210, minutes: 135 },
    { mode: "Bus", cost: 95, minutes: 240 },
  ],
  "florence:rome": [
    { mode: "Train", cost: 190, minutes: 95 },
    { mode: "Bus", cost: 85, minutes: 210 },
  ],
  "venice:milan": [
    { mode: "Train", cost: 220, minutes: 150 },
    { mode: "Bus", cost: 110, minutes: 240 },
  ],
  "lisbon:porto": [
    { mode: "Train", cost: 160, minutes: 170 },
    { mode: "Bus", cost: 85, minutes: 200 },
  ],
  "porto:madrid": [
    { mode: "Flight", cost: 410, minutes: 75 },
    { mode: "Bus", cost: 210, minutes: 480 },
  ],
  "paris:nice": [
    { mode: "Train", cost: 450, minutes: 350 },
    { mode: "Flight", cost: 520, minutes: 95 },
    { mode: "Bus", cost: 220, minutes: 780 },
  ],
  "munich:berlin": [
    { mode: "Train", cost: 330, minutes: 240 },
    { mode: "Bus", cost: 170, minutes: 480 },
  ],
};
export const origins: Record<string, { outbound: number; inbound: number }> = {
  "São Paulo": { outbound: 2450, inbound: 2300 },
  "Rio de Janeiro": { outbound: 2650, inbound: 2500 },
  Brasília: { outbound: 2800, inbound: 2700 },
  Lisbon: { outbound: 420, inbound: 390 },
  London: { outbound: 480, inbound: 440 },
};
export const routeTemplates = [
  ...globalRouteTemplates,
  {
    id: "spanish-sun",
    name: "A little Spanish sunshine",
    cityIds: ["madrid", "barcelona", "valencia"],
    tags: ["food", "beaches", "architecture"] as Interest[],
    label: "THE MEDITERRANEAN EDIT",
  },
  {
    id: "portugal-spain",
    name: "Two countries, one great story",
    cityIds: ["lisbon", "porto", "madrid", "barcelona"],
    tags: ["food", "history"] as Interest[],
    label: "CROSS A BORDER",
  },
  {
    id: "italian-days",
    name: "The art of Italian living",
    cityIds: ["rome", "florence", "venice", "milan"],
    tags: ["museums", "history", "food"] as Interest[],
    label: "LA DOLCE VITA",
  },
  {
    id: "alpine-escape",
    name: "Take the scenic route",
    cityIds: ["zurich", "lucerne", "interlaken"],
    tags: ["nature", "adventure"] as Interest[],
    label: "A BREATH OF FRESH AIR",
  },
  {
    id: "europe-adventure",
    name: "From tapas to the Alps",
    cityIds: [
      "madrid",
      "barcelona",
      "zurich",
      "lucerne",
      "venice",
      "florence",
      "rome",
    ],
    tags: ["nature", "architecture", "food"] as Interest[],
    label: "THREE COUNTRIES. YOUR PATH.",
  },
  {
    id: "iberian-budget",
    name: "More memories, less spend",
    cityIds: ["lisbon", "porto", "seville"],
    tags: ["food", "history", "architecture"] as Interest[],
    label: "BIG DAYS, SMALL BUDGET",
  },
  {
    id: "city-stories",
    name: "A tale of three cities",
    cityIds: ["prague", "vienna", "munich"],
    tags: ["history", "museums", "architecture"] as Interest[],
    label: "THE CITY COLLECTION",
  },
];
