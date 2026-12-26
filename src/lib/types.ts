export type Vehicle = 'two_wheeler' | 'car' | 'auto_cab';

export type CostBasis = 'petrol' | 'salary' | 'both';

/** Which time the floating bubble shows next to the amount. */
export type BubbleTime = 'stuck' | 'ride' | 'none';

export type Profile = {
  name?: string;
  annualCtc: number;
  vehicle: Vehicle;
  fuelPrice: number;
  workingHoursPerDay: number;
  workingDaysPerYear: number;
  costBasis: CostBasis;
  /** Whether the floating bubble shows during a ride, once Android allows it. */
  bubbleOn: boolean;
  bubbleTime: BubbleTime;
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
  /** Time the user paused on purpose. Missing when they never did. */
  pausedSeconds?: number;
  stuckSeconds: number;
  distanceKm: number;
  rupeesLost: number;
  fuelLitres: number;
  /** The part of rupeesLost that is petrol. Missing on rides from before it was recorded. */
  fuelRupees?: number;
  /** GPS never got going, so there was nothing to measure. Not the same as a clear road. */
  noGps?: boolean;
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
};

export type JunctionRank = {
  name: string;
  stuckMinutes: number;
  rides: number;
};
