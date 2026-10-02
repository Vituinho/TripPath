import type { ProviderSuite } from "./provider-contracts";
// Bind authenticated SDK adapters here on the server when a provider is selected.
// No flight, hotel, transport or places API is called without an installed adapter.
export const travelProviders: ProviderSuite = {};
