export type Vehicle = 'two_wheeler' | 'car' | 'auto_cab';

export type CostBasis = 'petrol' | 'salary' | 'both';

export type Profile = {
  name?: string;
  annualCtc: number;
  vehicle: Vehicle;
  mileageKmPerLitre: number;
  fuelPrice: number;
  workingHoursPerDay: number;
  workingDaysPerYear: number;
  costBasis: CostBasis;
  /** Turns the average ride into a yearly pace. */
  ridesPerWeek: number;
};

/** One place a ride was stuck. */
export type Stop = {
  /** Missing until the spot is recognised or named. */
  name?: string;
  lat?: number;
  lng?: number;
  /** When it began. */
  at?: string;
  stuckSeconds: number;
};

export type Ride = {
  id: string;
  startedAt: string;
  endedAt: string;
  stuckSeconds: number;
  distanceKm: number;
  rupeesLost: number;
  fuelLitres: number;
  /** Every place it was stuck, longest first. Older rides only have the longest one, in the fields below. */
  stops?: Stop[];
  /** The longest stop. */
  junctionName?: string;
  lat?: number;
  lng?: number;
  /** When the longest stop began. */
  slowestAt?: string;
  costBasis?: CostBasis;
};

/** A stuck spot the user has named. */
export type Place = {
  name: string;
  lat: number;
  lng: number;
};

export type GpsSample = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  speedMps: number | null;
  timestamp: number;
};

export type JunctionSeed = {
  name: string;
  /** As written on city signs. */
  kannada: string;
  lat: number;
  lng: number;
  baselineMinutes: number;
};

export type JunctionRank = {
  name: string;
  stuckMinutes: number;
  recordedMinutes: number;
};
