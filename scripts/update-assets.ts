/**
 * Downloads a season's driver, team and circuit images from Formula1.com.
 *
 *   bun run assets 2027 [--dry-run]
 *
 * Images with no replacement are never deleted.
 */
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const ASSETS = join(ROOT, 'public/assets');
const PHOTOS_FILE = join(ROOT, 'src/data/driverPhotos.ts');
const SITE = 'https://www.formula1.com/en';
const MEDIA = 'https://media.formula1.com/image/upload';
const API = 'https://api.jolpi.ca/ergast/f1';

/** Formula1.com's team name to the file names used in src/data/teams.ts. */
const TEAMS: Record<string, { car: string; logo: string }> = {
  alpine: { car: 'alpine', logo: 'alpine' },
  astonmartin: { car: 'aston-martin', logo: 'aston-martin' },
  audi: { car: 'audi', logo: 'audi' },
  cadillac: { car: 'cadillac', logo: 'cadillac' },
  ferrari: { car: 'ferrari', logo: 'ferrari' },
  haasf1team: { car: 'haas', logo: 'haas' },
  mclaren: { car: 'mclaren', logo: 'mclaren' },
  mercedes: { car: 'mercedes', logo: 'mercedes' },
  racingbulls: { car: 'racing-bulls', logo: 'racing-bulls' },
  redbullracing: { car: 'red-bull', logo: 'red_bull' },
  williams: { car: 'williams', logo: 'williams' },
};

/** Formula1.com's track name to the API's circuitId. */
const CIRCUITS: Record<string, string> = {
  austin: 'americas',
  baku: 'baku',
  catalunya: 'catalunya',
  hungaroring: 'hungaroring',
  imola: 'imola',
  interlagos: 'interlagos',
  jeddah: 'jeddah',
  kualalumpur: 'sepang',
  lasvegas: 'vegas',
  lusail: 'losail',
  madring: 'madring',
  melbourne: 'albert_park',
  mexicocity: 'rodriguez',
  miami: 'miami',
  montecarlo: 'monaco',
  montreal: 'villeneuve',
  monza: 'monza',
  sakhir: 'bahrain',
  shanghai: 'shanghai',
  silverstone: 'silverstone',
  singapore: 'marina_bay',
  spafrancorchamps: 'spa',
  spielberg: 'red_bull_ring',
  suzuka: 'suzuka',
  yasmarinacircuit: 'yas_marina',
  zandvoort: 'zandvoort',
};

interface ApiDriver {
  driverId: string;
  givenName: string;
  familyName: string;
}

const letters = (name: string) =>
  name
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z]/g, '')
    .slice(0, 3);

/** Formula1.com's driver code without its number, e.g. "andant". */
export const driverCode = ({ givenName, familyName }: ApiDriver) =>
  letters(givenName) + letters(familyName);

const getText = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} from ${url}`);
  return response.text();
};

/** Every image path on a page that matches, without repeats. */
const find = (html: string, pattern: RegExp) => [
  ...new Map([...html.matchAll(pattern)].map((m) => [m[0], m])).values(),
];

interface Download {
  /** Where it goes, relative to public/assets. */
  file: string;
  url: string;
}

const update = async (year: string, dryRun: boolean) => {
  const unknown: string[] = [];
  const downloads: Download[] = [];
  const add = (file: string, path: string, transform: string) =>
    downloads.push({
      file,
      url: `${MEDIA}/${transform}/q_auto/v1740000001/${path}.webp`,
    });

  const drivers: ApiDriver[] = JSON.parse(
    await getText(`${API}/${year}/drivers/?limit=100`)
  ).MRData.DriverTable.Drivers;
  let photos = readFileSync(PHOTOS_FILE, 'utf8');
  const newPhotos: string[] = [];

  const driverPaths = find(
    await getText(`${SITE}/drivers`),
    new RegExp(
      `common/f1/${year}/\\w+/(\\w{6})\\d\\d/${year}\\w+?right(?![a-z])`,
      'g'
    )
  );
  for (const [path, code] of driverPaths) {
    const matches = drivers.filter((d) => driverCode(d) === code);
    if (matches.length !== 1) {
      unknown.push(`driver ${code} (${matches.length} matches in the API)`);
      continue;
    }
    const id = matches[0].driverId;
    const entry = new RegExp(
      `\\n  ${id}: '/assets/drivers/([\\w-]+)\\.(\\w+)',`
    );
    const current = entry.exec(photos);
    const name = `${current?.[1] ?? id}.webp`;
    add(`drivers/${name}`, path, 'c_fill,w_720');
    const line = `\n  ${id}: '/assets/drivers/${name}',`;
    if (current) photos = photos.replace(entry, line);
    else newPhotos.push(line);
  }
  photos = photos.replace('\n};', `${newPhotos.join('')}\n};`);

  const teamPaths = find(
    await getText(`${SITE}/teams`),
    new RegExp(
      `common/f1/${year}/(\\w+)/${year}\\w+?(carright|logowhite)(?![a-z])`,
      'g'
    )
  );
  for (const [path, slug, kind] of teamPaths) {
    const team = TEAMS[slug];
    if (!team) unknown.push(`team ${slug}`);
    else if (kind === 'carright')
      add(`teams/${team.car}.webp`, path, 'c_fit,w_1000');
    else add(`logos/${team.logo}.webp`, path, 'c_fit,w_128');
  }

  const racePages = find(
    await getText(`${SITE}/racing/${year}`),
    new RegExp(`/en/racing/${year}/([a-z0-9-]+)`, 'g')
  );
  const tracks = new Set<string>();
  for (const [, slug] of racePages) {
    if (slug.startsWith('pre-season')) continue;
    const html = await getText(`${SITE}/racing/${year}/${slug}`);
    const track = new RegExp(`${year}track([a-z]+?)detailed`).exec(html)?.[1];
    if (!track) unknown.push(`no map on the ${slug} page`);
    else if (!CIRCUITS[track]) unknown.push(`circuit ${track}`);
    else tracks.add(track);
  }
  for (const track of tracks) {
    const path = `common/f1/${year}/track/${year}track${track}`;
    const id = CIRCUITS[track];
    add(`circuits/${id}.webp`, `${path}detailed`, 'c_fit,w_1000');
    add(`circuits/${id}-outline.webp`, `${path}whiteoutline`, 'c_fit,w_600');
  }

  // A changed page layout would otherwise look like a successful empty run.
  for (const folder of ['drivers', 'teams', 'circuits']) {
    if (!downloads.some((d) => d.file.startsWith(folder))) {
      throw new Error(
        `Found no ${folder} images for ${year}. Nothing changed.`
      );
    }
  }

  // Fetch everything before writing anything.
  const images = await Promise.all(
    downloads.map(async ({ file, url }) => {
      const response = await fetch(url);
      const type = response.headers.get('content-type');
      if (!response.ok || type !== 'image/webp') {
        unknown.push(`${file}: ${response.status} from ${url}`);
        return null;
      }
      return { file, data: Buffer.from(await response.arrayBuffer()) };
    })
  );
  if (images.includes(null)) {
    throw new Error(`Some downloads failed:\n${unknown.join('\n')}`);
  }

  const counts = { added: [] as string[], replaced: [] as string[], same: 0 };
  for (const { file, data } of images.filter((image) => image !== null)) {
    const target = join(ASSETS, file);
    if (!existsSync(target)) counts.added.push(file);
    else if (!readFileSync(target).equals(data)) counts.replaced.push(file);
    else {
      counts.same++;
      continue;
    }
    if (!dryRun) {
      mkdirSync(join(target, '..'), { recursive: true });
      writeFileSync(target, data);
    }
  }

  if (!dryRun) {
    writeFileSync(PHOTOS_FILE, photos);
    // Drop an older file only where its replacement now has another extension.
    for (const name of readdirSync(join(ASSETS, 'drivers'))) {
      const stem = name.replace(/\.\w+$/, '');
      if (!photos.includes(`/${name}'`) && photos.includes(`/${stem}.webp'`)) {
        rmSync(join(ASSETS, 'drivers', name));
      }
    }
  }

  const list = (label: string, items: string[]) =>
    console.log(`${label}: ${items.length}`, items.length ? items : '');
  list(dryRun ? 'Would add' : 'Added', counts.added);
  list(dryRun ? 'Would replace' : 'Replaced', counts.replaced);
  console.log(`Unchanged: ${counts.same}`);
  list(
    'Drivers with no photo on Formula1.com (kept as they were)',
    drivers
      .filter((d) => !driverPaths.some(([, code]) => code === driverCode(d)))
      .map((d) => d.driverId)
  );
  list('Needs attention', unknown);
};

if (import.meta.main) {
  const year = process.argv.find((arg) => /^20\d\d$/.test(arg));
  if (!year) {
    console.error('Usage: bun run assets <year> [--dry-run]');
    process.exit(1);
  }
  await update(year, process.argv.includes('--dry-run'));
}
