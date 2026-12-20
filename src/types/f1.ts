export interface Session {
  date: string;
  time?: string;
}

export interface Circuit {
  circuitId: string;
  circuitName: string;
  Location: { locality: string; country: string };
}

export interface Race extends Session {
  season: string;
  round: string;
  raceName: string;
  Circuit: Circuit;
  FirstPractice?: Session;
  SecondPractice?: Session;
  ThirdPractice?: Session;
  SprintQualifying?: Session;
  Sprint?: Session;
  Qualifying?: Session;
}

export interface Driver {
  driverId: string;
  permanentNumber?: string;
  code?: string;
  givenName: string;
  familyName: string;
  dateOfBirth: string;
  nationality: string;
}

export interface Constructor {
  constructorId: string;
  name: string;
  nationality: string;
}

export interface DriverStanding {
  position?: string;
  points: string;
  wins: string;
  Driver: Driver;
  Constructors: Constructor[];
}

export interface ConstructorStanding {
  position?: string;
  points: string;
  wins: string;
  Constructor: Constructor;
}

export interface Result {
  /** Car number in this race. */
  number?: string;
  position: string;
  status: string;
  points: string;
  grid: string;
  positionText: string;
  Driver: Driver;
  Constructor: Constructor;
  Time?: { time: string };
}

export interface RaceWithResults extends Race {
  Results: Result[];
}

export interface SprintRace extends Race {
  SprintResults: Result[];
}

/** A race weekend with everything that scored points in it. */
export interface Round extends RaceWithResults {
  SprintResults: Result[];
}

export interface QualifyingResult {
  position: string;
  Driver: Driver;
  Constructor: Constructor;
}

export interface QualifyingRace extends Race {
  QualifyingResults: QualifyingResult[];
}
