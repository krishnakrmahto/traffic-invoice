import {
  DEFAULT_RIDE_CTC,
  DEFAULT_WORKING_DAYS,
  DEFAULT_WORKING_HOURS,
  VEHICLE_DEFAULTS,
} from '@/constants/copy';
import type { CostBasis, Profile, Ride, Vehicle } from '@/lib/types';

export function roundRupee(value: number): number {
  return Math.round(value);
}

export function hourlyRate(
  annualCtc: number,
  workingDaysPerYear = DEFAULT_WORKING_DAYS,
  workingHoursPerDay = DEFAULT_WORKING_HOURS,
): number {
  return annualCtc / (workingDaysPerYear * workingHoursPerDay);
}

export function idleLitresPerHour(vehicle: Vehicle): number {
  return VEHICLE_DEFAULTS[vehicle].idleLitresPerHour;
}

export function normalizeCostBasis(value: CostBasis | undefined): CostBasis {
  return value === 'petrol' || value === 'salary' || value === 'both' ? value : 'both';
}

export function includesSalary(basis: CostBasis): boolean {
  return basis !== 'petrol';
}

export function includesPetrol(basis: CostBasis): boolean {
  return basis !== 'salary';
}

export function selectedCostTotal(timeValueInr: number, fuelCostInr: number, basis: CostBasis): number {
  return (includesSalary(basis) ? timeValueInr : 0) + (includesPetrol(basis) ? fuelCostInr : 0);
}

const COMPARISONS = [
  { rupees: 15_000, one: 'Goa trip', many: 'Goa trips' },
  { rupees: 300, one: 'movie ticket', many: 'movie tickets' },
  { rupees: 40, one: 'filter coffee', many: 'filter coffees' },
] as const;

/** Whole things people can picture. Reads after "That is". */
export function comparisonLine(totalInr: number): string {
  const unit = COMPARISONS.find(({ rupees }) => totalInr >= rupees);
  if (!unit) {
    return 'not even a filter coffee';
  }
  const count = Math.round(totalInr / unit.rupees);
  return `about ${count} ${count === 1 ? unit.one : unit.many}`;
}

export function liveRideRupees(stuckSeconds: number, rate: number): number {
  return roundRupee((stuckSeconds / 3600) * rate);
}

export function rideFuelLitres(stuckSeconds: number, vehicle: Vehicle): number {
  return (stuckSeconds / 3600) * idleLitresPerHour(vehicle);
}

export function liveRideCost(
  stuckSeconds: number,
  rate: number,
  vehicle: Vehicle,
  fuelPrice: number,
  basis: CostBasis,
): number {
  const salary = liveRideRupees(stuckSeconds, rate);
  const petrol = roundRupee(rideFuelLitres(stuckSeconds, vehicle) * fuelPrice);
  return selectedCostTotal(salary, petrol, normalizeCostBasis(basis));
}

/** Cost of stuck time for this profile. Uses the default CTC until a salary is saved. */
export function profileRideCost(profile: Profile, stuckSeconds: number): number {
  const ctc = profile.annualCtc > 0 ? profile.annualCtc : DEFAULT_RIDE_CTC;
  const rate = hourlyRate(ctc, profile.workingDaysPerYear, profile.workingHoursPerDay);
  return liveRideCost(stuckSeconds, rate, profile.vehicle, profile.fuelPrice, profile.costBasis);
}

/** The petrol part of profileRideCost. */
export function profileRideFuel(profile: Profile, stuckSeconds: number): number {
  return includesPetrol(profile.costBasis)
    ? roundRupee(rideFuelLitres(stuckSeconds, profile.vehicle) * profile.fuelPrice)
    : 0;
}

/** The petrol part of a recorded ride. Missing when an older ride mixed it with salary. */
export function rideFuelRupees(ride: Ride): number | undefined {
  if (ride.fuelRupees != null) {
    return ride.fuelRupees;
  }
  return ride.costBasis === 'petrol' ? ride.rupeesLost : ride.costBasis === 'salary' ? 0 : undefined;
}
