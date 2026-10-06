import { writeFile } from "node:fs/promises";
import { cities, countries } from "../src/data/seed-catalog";
import overrides from "../src/data/city-image-overrides.json";

const userAgent =
  "TripPath city image catalog resolver/1.0 (Wikimedia Commons metadata; repository tool)";
const maximumDistanceKm = 150;
const apiConcurrency = 4;
const wikimediaHeaders = {
  accept: "application/json",
  "user-agent": userAgent,
};

interface CitySummary {
  type: string;
  title: string;
  description?: string;
  originalimage?: { source: string };
  coordinates?: { lat: number; lon: number };
  content_urls?: { desktop?: { page?: string } };
}

interface ExtMetadata {
  [key: string]: { value?: string } | undefined;
}

interface CommonsFileInfo {
  title: string;
  categories?: Array<{ title: string }>;
  imageinfo?: Array<{
    thumburl?: string;
    descriptionurl?: string;
    extmetadata?: ExtMetadata;
  }>;
}

interface CityImageRecord {
  url: string;
  alt: string;
  attribution: string;
  source: "Wikimedia Commons";
  sourceUrl: string;
  license: string;
  licenseUrl: string;
}

function distanceKm(
  from: { lat: number; lon: number },
  to: { lat: number; lon: number },
) {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(to.lat - from.lat);
  const longitudeDelta = radians(to.lon - from.lon);
  const value =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(from.lat)) *
      Math.cos(radians(to.lat)) *
      Math.sin(longitudeDelta / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function normalizeFilename(value: string) {
  return value.replace(/_/g, " ").normalize("NFC").toLowerCase();
}

async function fetchJson<T>(url: URL): Promise<T> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: wikimediaHeaders,
        signal: AbortSignal.timeout(20_000),
      });
      if (response.status === 429 || response.status === 503) {
        const retryAfter = Number(response.headers.get("retry-after")) || 2 ** attempt;
        await new Promise((resolve) => setTimeout(resolve, retryAfter * 1000));
        continue;
      }
      if (!response.ok) throw new Error(`Wikimedia returned ${response.status} for ${url}`);
      return (await response.json()) as T;
    } catch (error) {
      if (
        attempt === 4 ||
        (error instanceof Error && error.message.includes("returned 4"))
      )
        throw error;
      await new Promise((resolve) => setTimeout(resolve, (attempt + 1) * 1000));
    }
  }
  throw new Error(`Wikimedia rate limit persisted for ${url}`);
}

async function fetchSummary(title: string) {
  const url = new URL(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
  );
  try {
    return await fetchJson<CitySummary>(url);
  } catch (error) {
    if (error instanceof Error && error.message.includes("returned 404"))
      return undefined;
    throw error;
  }
}

async function suggestedTitles(query: string) {
  const url = new URL("https://en.wikipedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "opensearch",
    format: "json",
    limit: "8",
    namespace: "0",
    search: query,
  }).toString();
  const result = await fetchJson<[string, string[]]>(url);
  return result[1] ?? [];
}

async function resolveSummary(city: (typeof cities)[number]) {
  const country = countries.find((row) => row.id === city.countryId);
  if (!country) throw new Error(`City ${city.id} has no country ${city.countryId}`);
  const resolvedCountry = country;

  const candidates = [
    city.name,
    `${city.name}, ${country.name}`,
    `${city.name} (${country.name})`,
  ];
  const countryAliases: Record<string, string[]> = {
    "czech-republic": ["czechia"],
    "united-arab-emirates": ["uae", "emirates"],
  };
  const countryNames = [country.name, ...(countryAliases[country.id] ?? [])].map(
    normalize,
  );
  const cityAliases: Record<string, string[]> = {
    marrakech: ["Marrakesh"],
    "washington-dc": ["Washington, D.C."],
  };
  const cityNames = [city.name, ...(cityAliases[city.id] ?? [])].map(normalize);
  const checked = new Set<string>();
  async function tryTitle(title: string) {
    if (checked.has(title)) return undefined;
    checked.add(title);
    const summary = await fetchSummary(title);
    const pageTitle = normalize(summary?.title ?? "");
    const titleMatchesCity = cityNames.some(
      (name) =>
        pageTitle === name ||
        pageTitle.startsWith(`${name},`) ||
        pageTitle.startsWith(`${name} `),
    );
    if (
      !summary ||
      summary.type !== "standard" ||
      !titleMatchesCity ||
      !summary.originalimage?.source ||
      !summary.content_urls?.desktop?.page ||
      (summary.coordinates
        ? distanceKm(
            { lat: city.latitude, lon: city.longitude },
            { lat: summary.coordinates.lat, lon: summary.coordinates.lon },
          ) > maximumDistanceKm
        : !countryNames.some((name) =>
            normalize(summary.description ?? "").includes(name),
          ))
    )
      return undefined;

    const original = new URL(summary.originalimage.source);
    const isCommonsFile =
      ["upload.wikimedia.org", "thumb.wikimedia.org"].includes(
        original.hostname,
      ) && original.pathname.startsWith("/wikipedia/commons/");
    const parts = original.pathname.split("/");
    const filename = isCommonsFile
      ? decodeURIComponent(
          parts.includes("thumb") ? parts.at(-2)! : parts.at(-1)!,
        )
      : undefined;
    return { city, country: resolvedCountry, summary, filename };
  }

  for (const title of candidates) {
    const result = await tryTitle(title);
    if (result) return result;
  }
  for (const title of await suggestedTitles(`${city.name} ${country.name}`)) {
    const result = await tryTitle(title);
    if (result) return result;
  }

  throw new Error(`No location-verified Wikimedia Commons image found for ${city.name}, ${country.name}`);
}

async function searchCommonsCityImage(
  city: (typeof cities)[number],
  country: (typeof countries)[number],
) {
  const queryTerms: Record<string, string> = {
    valencia: "old town skyline historic center",
    maceio: "urban skyline city center",
    bali: "cultural temple town streets",
    singapore: "urban skyline downtown",
    zanzibar: "Stone Town old town streets",
    cebu: "Cebu City skyline downtown",
    "playa-del-carmen": "Avenida 5 street downtown",
  };
  const query = new URL("https://commons.wikimedia.org/w/api.php");
  query.search = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    generator: "search",
    gsrnamespace: "6",
    gsrsearch: `"${city.name}" ${country.name} ${queryTerms[city.id] ?? "city view skyline"}`,
    gsrlimit: "30",
    iiprop: "url|extmetadata",
    iiurlwidth: "1600",
    prop: "imageinfo|categories",
    cllimit: "max",
  }).toString();
  const result = await fetchJson<{ query?: { pages?: CommonsFileInfo[] } }>(query);
  const cityName = normalize(city.name);
  const countryName = normalize(country.name);
  const candidates = (result.query?.pages ?? [])
    .flatMap((page) => {
      const info = page.imageinfo?.[0];
      const metadata = info?.extmetadata;
      if (!info?.thumburl || !info.descriptionurl || !metadata) return [];
      const description = htmlToText(metadata.ImageDescription?.value);
      const titleAndDescription = normalize(`${page.title} ${description}`);
      if (
        !normalize(page.title).includes(cityName) &&
        !normalize(description).startsWith(cityName)
      )
        return [];
      if (
        /(?:^|[\s_.-])(flag|logo|map|montage|passport|airplane|aircraft|zeppelin)(?:[\s_.-]|$)|coat.?of.?arms|hotel.?room|\.svg$/i.test(
          page.title,
        ) ||
        /montage of|flag of|city map|coat of arms/i.test(description)
      )
        return [];
      const categories = page.categories?.map(({ title }) => normalize(title)) ?? [];
      const countryMatches =
        titleAndDescription.includes(countryName) ||
        categories.some((category) => category.includes(countryName));
      const viewMatches = /skyline|cityscape|city center|city centre|panorama|aerial|old town|historic center|historic centre|downtown|urban view/i.test(
        `${page.title} ${description}`,
      );
      return [{ filename: page.title.replace(/^File:/i, ""), countryMatches, viewMatches }];
    })
    .sort(
      (a, b) =>
        Number(b.countryMatches) - Number(a.countryMatches) ||
        Number(b.viewMatches) - Number(a.viewMatches),
    );

  const best = candidates[0];
  if (!best)
    throw new Error(
      `No captioned Wikimedia Commons photo found for ${city.name}, ${country.name}`,
    );
  if (!best.countryMatches && city.name.length < 8)
    throw new Error(
      `Ambiguous Wikimedia Commons photo for ${city.name}, ${country.name}; no country evidence in photo metadata`,
    );
  return best.filename;
}

function htmlToText(value: string | undefined) {
  return (value ?? "")
    .replace(/<br\s*\/?\s*>/gi, " ")
    .replace(/<\/li\s*>/gi, "; ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&#(\d+);/g, (_, decimal: string) =>
      String.fromCodePoint(Number(decimal)),
    )
    .replace(/&#x([\da-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function createAlt(
  caption: string,
  city: (typeof cities)[number],
  country: (typeof countries)[number],
) {
  const summary = caption
    .replace(/^\d+px provided description:\s*/i, "")
    .replace(/\[\s*\d+\s*\]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const mentionsLocation =
    normalize(summary).includes(normalize(city.name)) &&
    normalize(summary).includes(normalize(country.name));
  const usefulCaption =
    summary.length > 5 &&
    summary.length <= 120 &&
    !/provided description|panorama taken by myself|camera|lens|photograph taken/i.test(
      summary,
    ) &&
    !(mentionsLocation && summary.length < 45);
  return usefulCaption
    ? `${summary} — ${city.name}, ${country.name}`
    : `View of ${city.name}, ${country.name}`;
}

async function mapConcurrent<T, R>(
  items: T[],
  concurrency: number,
  mapper: (item: T) => Promise<R>,
) {
  const results = new Array<R>(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, async () => {
      while (next < items.length) {
        const index = next++;
        results[index] = await mapper(items[index]);
      }
    }),
  );
  return results;
}

async function fetchCommonsMetadata(filenames: string[]) {
  const byFilename = new Map<string, CommonsFileInfo>();
  for (let index = 0; index < filenames.length; index += 50) {
    const batch = filenames.slice(index, index + 50);
    const url = new URL("https://commons.wikimedia.org/w/api.php");
    url.search = new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      iiprop: "url|extmetadata",
      iiurlwidth: "1600",
      prop: "imageinfo",
      titles: batch.map((filename) => `File:${filename}`).join("|"),
    }).toString();
    const result = await fetchJson<{
      query?: { pages?: CommonsFileInfo[] };
    }>(url);
    for (const page of result.query?.pages ?? []) {
      const filename = page.title.replace(/^File:/i, "");
      byFilename.set(normalizeFilename(filename), page);
    }
  }
  return byFilename;
}

async function main() {
  const resolved = await mapConcurrent(cities, apiConcurrency, async (city) => {
    const result = await resolveSummary(city);
    console.info(`${city.id}: verified Wikipedia page ${result.summary.title}`);
    return result;
  });
  const citiesForVerifiedAlternates = new Set([
    "valencia",
    "maceio",
    "bali",
    "singapore",
    "zanzibar",
    "cebu",
    "playa-del-carmen",
  ]);
  const filenames = await mapConcurrent(
    resolved,
    apiConcurrency,
    async ({ city, country, filename }) => {
      const override = overrides[city.id as keyof typeof overrides];
      if (override) {
        console.info(`${city.id}: using reviewed image override ${override}`);
        return override;
      }
      const blockedFile =
        filename === undefined ||
        citiesForVerifiedAlternates.has(city.id) ||
        /(?:^|[\s_.-])(flag|logo|map|montage|passport|airplane|aircraft|zeppelin)(?:[\s_.-]|$)|coat.?of.?arms|hotel.?room|\.svg$/i.test(
          filename,
        );
      if (!blockedFile) return filename;
      const selected = await searchCommonsCityImage(city, country);
      console.info(`${city.id}: selected Commons photo ${selected} using city + country search`);
      return selected;
    },
  );
  const resolvedWithFilenames = resolved.map((row, index) => ({
    ...row,
    filename: filenames[index],
  }));
  const files = await fetchCommonsMetadata([
    ...new Set(filenames),
  ]);
  const manifest: Record<string, CityImageRecord> = {};
  const urlOwners = new Map<string, string>();

  for (const { city, country, summary, filename } of resolvedWithFilenames) {
    const page = files.get(normalizeFilename(filename));
    const info = page?.imageinfo?.[0];
    const metadata = info?.extmetadata;
    if (!info?.thumburl || !info.descriptionurl || !metadata)
      throw new Error(`Missing Commons author/license metadata for ${filename}`);

    const imageUrl = new URL(info.thumburl);
    imageUrl.search = "";
    const url = imageUrl.toString();
    const reusedBy = urlOwners.get(url);
    if (reusedBy)
      throw new Error(`Image URL is reused by ${reusedBy} and ${city.id}: ${url}`);
    urlOwners.set(url, city.id);

    const caption = htmlToText(metadata.ImageDescription?.value);
    const author = htmlToText(metadata.Artist?.value ?? metadata.Credit?.value);
    const license = htmlToText(metadata.LicenseShortName?.value);
    const licenseUrl = htmlToText(metadata.LicenseUrl?.value);
    const attributionOptional = /^(public domain|cc0)/i.test(license);
    if (
      !license ||
      (!author && !attributionOptional) ||
      (!licenseUrl && !attributionOptional)
    )
      throw new Error(`Incomplete image attribution/license metadata for ${filename}`);

    manifest[city.id] = {
      url,
      alt: createAlt(caption, city, country),
      attribution: author,
      source: "Wikimedia Commons",
      sourceUrl: info.descriptionurl,
      license,
      licenseUrl: licenseUrl || "",
    };
    console.info(`${city.id}: ${summary.title} → ${filename} (${license})`);
  }

  const missing = cities.filter((city) => !manifest[city.id]).map((city) => city.id);
  if (missing.length) throw new Error(`Images missing for: ${missing.join(", ")}`);
  await writeFile(
    new URL("../src/data/city-images.json", import.meta.url),
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );
  console.info(`Wrote verified image metadata for ${Object.keys(manifest).length} cities.`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
