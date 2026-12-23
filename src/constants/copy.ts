export const Copy = {
  appName: 'Traffic Bill',
  appNameKannada: 'ಟ್ರಾಫಿಕ್ ಬಿಲ್',
  city: 'Bengaluru',
  cityKannada: 'ಬೆಂಗಳೂರು',
  worstJunction: 'Your worst junction',
  onboardingSigns: [
    { text: 'Silk Board', kannada: 'ಸಿಲ್ಕ್ ಬೋರ್ಡ್' },
    { text: 'Still Silk Board', kannada: 'ಇನ್ನೂ ಸಿಲ್ಕ್ ಬೋರ್ಡ್' },
    { text: 'Yes, still Silk Board', kannada: 'ಹೌದು, ಇನ್ನೂ ಸಿಲ್ಕ್ ಬೋರ್ಡ್' },
  ],
  due: 'DUE',
  dueKannada: 'ಬಾಕಿ',
  tagline: "Bill Bengaluru's roads for the salary your commute eats.",
  disclaimer: 'Satirical estimate. Not a real government bill.',
  invoiceDisclaimer: 'Satirical estimate based on your rides and the numbers you entered. Not an official bill.',
  privacy:
    'Your salary, rides, and named spots stay on this phone. Location is used only during a ride, including while you use another app, and stops when the ride ends.',
  startRide: 'Start billing',
  shareImage: 'Share image',
  copyCaption: 'Copy caption',
  captionCopied: 'Caption copied. Paste it with the image.',
  shareCardTitle: 'Share your bill',
  stuck: 'Stuck. The meter is running.',
  moving: 'Moving. Meter paused.',
  stuckWord: 'Stuck',
  movingWord: 'Moving',
  waitingWord: 'Finding GPS',
  stuckDetail: 'The meter is running.',
  movingDetail: 'Meter paused.',
  waitingDetail: 'The meter starts with the first fix.',
  endRide: 'Hold to end ride',
  endRideHolding: 'Keep holding',
  stuckNow: 'Stuck right now?',
  resumeRide: 'Ride open. Tap to resume the meter.',
  trackingBackground: 'Meter running. You can switch to Maps.',
  backgroundLimited:
    'Background location is off. Keep Traffic Bill open, or allow location all the time so the meter can run in Maps.',
  locationExplanation:
    'We use your location during a ride to measure time spent stuck. The meter keeps running if you switch to Maps or another app.',
  locationBackgroundExplanation:
    'Allow location all the time so Traffic Bill can keep billing stuck minutes while you use Maps or leave this screen. Tracking stops when you end the ride.',
  keepMeterRunning: 'Keep the meter running in other apps',
  continueWithoutBackground: 'Continue with this app open',
  locationDenied:
    'The bill comes from your actual rides, so the meter needs your location while you ride. Allow it, then try again.',
  defaultCtcBanner: 'Using ₹12 lakh CTC. Tap to change.',
  payUp: 'Pay up. Or fix the roads.',
  billedTo: "The agencies that run Bengaluru's roads",
  owedToYou: 'The roads owe you',
  owedHeadline: ['The roads', 'owe me'],
  rideHeadline: ['This ride', 'cost me'],
  defaultFrom: 'A tired commuter',
  onThisPhone: 'On this phone',
  sampleRanking: 'Sample ranking until you record rides.',
  costBasisLabel: 'Calculate using',
  costBasisHint: 'Petrol uses fuel burned while stuck. Salary uses the time those hours cost.',
  onboarding: [
    'Your commute is costing you salary.',
    'Start a ride when you set off. The meter counts only the minutes you are stuck.',
    "Then we bill it to the agencies that run Bengaluru's roads.",
  ],
  setSalary: 'Set my salary',
  save: 'Save',
  otherRoads: 'Other roads',
  shortStops: 'Short stops',
  nothingLost: 'No time lost so far.',
  lastRide: 'Last ride',
  spotQuestion: 'Where were you stuck',
  spotTapHint: 'Tap a place to change its name.',
  spotRemembered: 'Name it once and we will know it next time.',
  spotSomewhereElse: 'Somewhere else',
  spotName: 'Name of the spot',
  spotSaved: 'Saved. We will know this spot next time.',
  openSettings: 'Open phone settings',
  tryAgain: 'Try again',
  skip: 'Skip',
  next: 'Next',
  emptyHomeTitle: 'What do the roads owe you?',
  emptyHome: 'Start billing when you set off. Every minute you are stuck goes on the bill.',
  emptyHistory: 'Your rides will show up here. Nothing leaves this phone.',
  youStep: 'What your time costs',
  delete: 'Delete',
} as const;

export const DEFAULT_RIDE_CTC = 1_200_000;
export const DEFAULT_FUEL_PRICE = 100;
export const DEFAULT_WORKING_HOURS = 8;
export const DEFAULT_WORKING_DAYS = 250;
export const DEFAULT_RIDES_PER_WEEK = 10;
export const STUCK_SPEED_KMH = 10;
export const STUCK_DISTANCE_M = 15;
export const MAX_GPS_ACCURACY_M = 50;
export const GPS_SAMPLE_MS = 3000;
export const JUNCTION_MATCH_M = 800;

export const COST_BASIS_OPTIONS = [
  { id: 'both', label: 'Both' },
  { id: 'salary', label: 'Salary' },
  { id: 'petrol', label: 'Petrol' },
] as const;

export const VEHICLE_DEFAULTS = {
  two_wheeler: { label: 'Two-wheeler', mileage: 40, idleLitresPerHour: 0.6 },
  car: { label: 'Car', mileage: 14, idleLitresPerHour: 1.0 },
  auto_cab: { label: 'Auto/cab', mileage: 18, idleLitresPerHour: 0.8 },
} as const;
