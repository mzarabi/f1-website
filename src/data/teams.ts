interface Team {
  color?: string;
  logo?: string;
  photo?: string;
}

const logo = (file: string) => `/assets/logos/${file}.webp`;
const photo = (file: string) => `/assets/teams/${file}.webp`;

/** Keyed by the API's constructorId. */
const teams: Record<string, Team> = {
  alpine: { color: '#00A1E8', logo: logo('alpine'), photo: photo('alpine') },
  aston_martin: {
    color: '#229971',
    logo: logo('aston-martin'),
    photo: photo('aston-martin'),
  },
  audi: { color: '#FF2D00', logo: logo('audi'), photo: photo('audi') },
  cadillac: {
    color: '#AAAAAD',
    logo: logo('cadillac'),
    photo: photo('cadillac'),
  },
  ferrari: { color: '#E80020', logo: logo('ferrari'), photo: photo('ferrari') },
  haas: { color: '#B6BABD', logo: logo('haas'), photo: photo('haas') },
  mclaren: { color: '#FF8000', logo: logo('mclaren'), photo: photo('mclaren') },
  mercedes: {
    color: '#27F4D2',
    logo: logo('mercedes'),
    photo: photo('mercedes'),
  },
  rb: {
    color: '#6692FF',
    logo: logo('racing-bulls'),
    photo: photo('racing-bulls'),
  },
  red_bull: {
    color: '#3671C6',
    logo: logo('red_bull'),
    photo: photo('red-bull'),
  },
  sauber: {
    color: '#52E252',
    logo: '/assets/logos/kick_sauber.png',
    photo: '/assets/teams/sauber.png',
  },
  williams: {
    color: '#1868DB',
    logo: logo('williams'),
    photo: photo('williams'),
  },
};

export const getTeam = (constructorId = ''): Team => teams[constructorId] ?? {};
