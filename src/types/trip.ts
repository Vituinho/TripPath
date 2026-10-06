import type { PriceLevel, RegionId } from "./catalog";
import type { QuoteProvenance } from "@/services/provider-contracts";
export const styles = ["Budget", "Comfort", "Premium"] as const;
export type TravelStyle = (typeof styles)[number];
export const interests = [
  "nature",
  "history",
  "food",
  "beaches",
  "nightlife",
  "shopping",
  "architecture",
  "museums",
  "adventure",
  "mountains",
  "culture",
  "road-trip",
  "relaxation",
] as const;
export type Interest = (typeof interests)[number];
export type TransportMode = "Train" | "Flight" | "Bus";
export interface Country {
  id: string;
  name: string;
  flag: string;
  description: string;
  image: string;
  region: string;
  regionId: RegionId;
  currency: string;
}
export interface DailyRates {
  accommodation: number;
  food: number;
  transport: number;
}
export interface City {
  id: string;
  countryId: string;
  slug: string;
  regionId: RegionId;
  currency: string;
  priceLevel: PriceLevel;
  name: string;
  description: string;
  image: string;
  imageAlt: string;
  imageAttribution: string;
  imageSource: string;
  imageSourceUrl: string;
  imageLicense: string;
  imageLicenseUrl: string;
  imageFocalPoint: string;
  recommendedDays: number;
  recommendedDaysMax: number;
  attractionsAverage: number;
  miscellaneousDaily: number;
  regionalTransportDaily: number;
  tags: Interest[];
  latitude: number;
  longitude: number;
  rates: Record<TravelStyle, DailyRates>;
}
export interface Attraction {
  id: string;
  cityId: string;
  name: string;
  description: string;
  image: string;
  durationMinutes: number;
  cost: number;
  localTransport: number;
  category: Interest;
  rating: number;
  latitude?: number | null;
  longitude?: number | null;
}
export interface TripDestination {
  cityId: string;
  days: number;
  style: TravelStyle;
  attractionIds: string[];
}
export interface Trip {
  id: string;
  name: string;
  origin: string;
  startDate: string;
  endDate?: string;
  travelers: number;
  budget: number;
  style: TravelStyle;
  pace: "Relaxed" | "Balanced" | "Fast";
  interests: Interest[];
  destinations: TripDestination[];
  transportPreferences: Record<string, TransportMode>;
  updatedAt: string;
  createdAt?: string;
  costSnapshot?: TripCost;
  currency?: "BRL";
  status: "Draft";
}
export interface TransportOption {
  mode: TransportMode;
  cost: number;
  minutes: number;
}
export interface TransportSegment extends TransportOption {
  from: string;
  to: string;
  key: string;
  options: TransportOption[];
}
export interface CostBreakdown {
  flights: number;
  accommodation: number;
  intercityTransport: number;
  localTransport: number;
  food: number;
  attractions: number;
  insurance: number;
  miscellaneous: number;
}
export interface TripCost {
  total: number;
  remaining: number;
  days: number;
  nights: number;
  breakdown: CostBreakdown;
  segments: TransportSegment[];
  sourceInfo?: Record<keyof CostBreakdown, QuoteProvenance[]>;
}
