// Round-trip reference from São Paulo (BRL) and approximate one-way duration (minutes).
export const europeanFlightProfiles: Record<
  string,
  { roundTrip: number; minutes: number }
> = {
  portugal: { roundTrip: 4750, minutes: 600 },
  spain: { roundTrip: 4750, minutes: 660 },
  italy: { roundTrip: 4750, minutes: 710 },
  france: { roundTrip: 4750, minutes: 700 },
  germany: { roundTrip: 4750, minutes: 720 },
  switzerland: { roundTrip: 5350, minutes: 700 },
  netherlands: { roundTrip: 4750, minutes: 730 },
  "united-kingdom": { roundTrip: 5150, minutes: 710 },
  austria: { roundTrip: 4750, minutes: 760 },
  "czech-republic": { roundTrip: 4750, minutes: 770 },
};
