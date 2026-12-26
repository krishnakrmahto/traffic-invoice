// Refreshes src/constants/bengaluru-places.json, the place names the app can recognise offline.
// Run it now and then with: npm run update-places
// Data © OpenStreetMap contributors, under the Open Database License: https://www.openstreetmap.org/copyright

import { readFileSync, writeFileSync } from 'node:fs';

const OUT = new URL('../src/constants/bengaluru-places.json', import.meta.url);
const SERVERS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
/** From Attibele up to the airport, and Kengeri across to Hoskote. */
const BOX = '12.75,77.40,13.28,77.82';
const QUERY = `[out:json][timeout:120];
(
  node["place"~"^(town|suburb|quarter|neighbourhood|locality|village)$"]["name"](${BOX});
  nwr["junction"]["name"](${BOX});
  node["highway"="traffic_signals"]["name"](${BOX});
);
out center tags;`;

const MAX_NAME_LENGTH = 32;
/** The same junction is often drawn once per carriageway, sometimes with another spelling. */
const SAME_JUNCTION_M = 100;
/** The app already has its own name for these. */
const BUILT_IN_M = 350;
/** Two places this far apart that share a name are different places. */
const NAMESAKE_M = 1_500;

function distance(a, b) {
  const toRad = Math.PI / 180;
  const x = (b.lng - a.lng) * toRad * Math.cos(((a.lat + b.lat) / 2) * toRad);
  return 6_371_000 * Math.hypot(x, (b.lat - a.lat) * toRad);
}

async function download() {
  for (const server of SERVERS) {
    const response = await fetch(server, {
      method: 'POST',
      headers: { 'User-Agent': 'traffic-bill-place-list' },
      body: new URLSearchParams({ data: QUERY }),
    }).catch(() => null);
    if (response?.ok) {
      return (await response.json()).elements;
    }
  }
  throw new Error('OpenStreetMap did not answer. Try again in a few minutes.');
}

function builtInJunctions() {
  const source = readFileSync(new URL('../src/lib/junctions.ts', import.meta.url), 'utf8');
  return [...source.matchAll(/lat: ([\d.]+), lng: ([\d.]+), baselineMinutes/g)].map(([, lat, lng]) => ({
    lat: Number(lat),
    lng: Number(lng),
  }));
}

const round = (value) => Math.round(value * 1e5) / 1e5;

function toPlace({ tags, center, lat, lon }) {
  return {
    name: (tags['name:en'] ?? tags.name).trim().replace(/\s+/g, ' '),
    lat: round(center?.lat ?? lat),
    lng: round(center?.lon ?? lon),
    kind: tags.place ? (/^(town|suburb)$/.test(tags.place) ? 'suburb' : 'area') : 'junction',
  };
}

/** Streets, factories and flats are also tagged as junctions, so the name itself has to say it is one. */
const isJunctionName = (name) =>
  /\b(circle|junction|cross|signal|gate|square|underpass|toll|oval|kodi)\b/i.test(name) &&
  !/(road|street)$/i.test(name) &&
  !/^\d+\w* (?:[a-z] )?(?:main|cross)\b/i.test(name);

const usable = ({ name, kind }) =>
  /^[\x20-\x7e]+$/.test(name) &&
  /[a-z]{3}/i.test(name) &&
  name.length <= MAX_NAME_LENGTH &&
  (kind !== 'junction' || isJunctionName(name));

const builtIn = builtInJunctions();
const found = (await download()).map(toPlace).filter(usable);
const kept = [];
for (const place of found) {
  const repeated = kept.some(
    (other) =>
      other.kind === place.kind &&
      (other.name === place.name || place.kind === 'junction') &&
      distance(other, place) < SAME_JUNCTION_M,
  );
  const covered = place.kind === 'junction' && builtIn.some((junction) => distance(junction, place) < BUILT_IN_M);
  if (!repeated && !covered) {
    kept.push(place);
  }
}

// The bill adds up by name, so namesakes across the city get their suburb added. Suburbs keep their own name.
const suburbs = kept.filter((place) => place.kind === 'suburb');
const named = kept.map((place) => {
  const hasNamesake = kept.some((other) => other.name === place.name && distance(other, place) > NAMESAKE_M);
  if (!hasNamesake || place.kind === 'suburb') {
    return place;
  }
  const [suburb] = suburbs
    .filter((other) => other.name !== place.name)
    .sort((a, b) => distance(a, place) - distance(b, place));
  return { ...place, name: `${place.name}, ${suburb.name}` };
});

const rows = (kind) =>
  named
    .filter((place) => place.kind === kind)
    .sort((a, b) => a.name.localeCompare(b.name) || a.lat - b.lat)
    .map(({ name, lat, lng }) => `    ${JSON.stringify([name, lat, lng])}`)
    .join(',\n');

writeFileSync(
  OUT,
  `{
  "credit": "© OpenStreetMap contributors, Open Database License, https://www.openstreetmap.org/copyright",
  "junctions": [
${rows('junction')}
  ],
  "suburbs": [
${rows('suburb')}
  ],
  "areas": [
${rows('area')}
  ]
}
`,
);
for (const kind of ['junction', 'suburb', 'area']) {
  console.log(kind, named.filter((place) => place.kind === kind).length);
}
