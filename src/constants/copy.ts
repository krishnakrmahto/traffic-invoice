export const Copy = {
  appName: 'Traffic Bill',
  appNameKannada: 'ಟ್ರಾಫಿಕ್ ಬಿಲ್',
  city: 'Bengaluru',
  cityKannada: 'ಬೆಂಗಳೂರು',
  worstJunction: 'Your worst junction',
  viewInvoice: 'View invoice',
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
  shareHook: 'What is your commute costing you?',
  privacy:
    'Your salary, rides, and named spots stay on this phone. Location is used only during a ride, including while you use another app, and stops when the ride ends.',
  startRide: 'Start billing',
  shareImage: 'Share image',
  copyCaption: 'Copy caption',
  captionCopied: 'Caption copied. Paste it with the image.',
  shareCardTitle: 'Share your bill',
  shareRideTitle: 'Share this ride',
  shareDetailsLabel: 'What it shows',
  sharePrivateHint: 'Only the amount and famous junctions. Your salary cannot be worked out from it.',
  shareDetailsHint: 'Adds your stuck time and every place name. Time and amount together can give away your salary.',
  stuck: 'Stuck. The meter is running.',
  moving: 'Moving. Nothing to bill.',
  stuckWord: 'Stuck',
  movingWord: 'Moving',
  waitingWord: 'Finding GPS',
  lostWord: 'No GPS',
  lostDetail: 'Nothing is billed until it is back.',
  pausedWord: 'Paused',
  pausedTracking: 'GPS is off and nothing is billed. If you end the ride now, it ends when you paused.',
  /** Paused from the bubble, which keeps GPS on so it can also resume. */
  pausedKeepingGps: 'GPS stays on so the bubble can resume, but nothing is billed. If you end the ride now, it ends when you paused.',
  stuckDetail: 'The meter is running.',
  movingDetail: 'Nothing to bill.',
  waitingDetail: 'The meter starts with the first fix.',
  pauseRide: 'Hold to pause',
  continueRide: 'Resume ride',
  pausedRide: 'Paused. Tap to resume.',
  endRide: 'Hold to end ride',
  endRideHolding: 'Keep holding',
  settingOff: 'Setting off?',
  resumeRide: 'Ride open. Tap to resume the meter.',
  bubbleLabel: 'Floating bubble',
  bubbleOff:
    'Shows the running total over Maps during a ride. Android will ask you to let Traffic Bill display over other apps.',
  bubbleTurnOn: 'Turn on the bubble',
  bubbleOffer: 'Next ride, show the total over Maps',
  bubbleTimeLabel: 'Next to the amount',
  bubbleTimeHint:
    'The bubble floats over other apps during a ride. Drag it anywhere, or tap it to pause.',
  bubbleStale: 'No GPS',
  bubblePause: 'Pause',
  bubbleResume: 'Resume',
  bubbleOpen: 'Open ride',
  bubbleOpenToResume: 'Open to resume',
  bubbleMovingAgain: 'Moving. Resume?',
  trackingBackground: 'Meter running. You can switch to Maps.',
  backgroundLimited:
    'Background location is off. Keep Traffic Bill open. You can change this in Settings after the ride.',
  locationExplanation:
    'We use your location during a ride to measure time spent stuck. The meter keeps running if you switch to Maps or another app.',
  locationBackgroundExplanation:
    'Allow location all the time so Traffic Bill can keep billing stuck minutes while you use Maps or leave this screen. Tracking stops when you end the ride.',
  backgroundLabel: 'In other apps',
  backgroundOn: 'The meter keeps running while you use Maps or lock the phone.',
  backgroundOff: 'The meter only runs while Traffic Bill is open. Allow location all the time to use Maps during a ride.',
  keepMeterRunning: 'Keep the meter running in other apps',
  continueWithoutBackground: 'Continue with this app open',
  locationDenied:
    'The bill comes from your actual rides, so the meter needs your location while you ride. Allow it, then try again.',
  defaultCtcNote: 'Your meter uses ₹12 lakh CTC until you set your own.',
  payUp: 'Pay up. Or fix the roads.',
  billedTo: "The agencies that run Bengaluru's roads",
  owedToYou: 'The roads owe you',
  owedHeadline: ['The roads', 'owe me'],
  rideHeadline: ['This ride', 'cost me'],
  clearHeadline: ['Bengaluru', 'behaved today'],
  clearRide: 'No traffic',
  clearRideNote: 'Nothing to bill. Frame this one.',
  noGpsRide: 'Ride without GPS',
  noGpsNote: 'GPS never got a fix, so there is nothing to bill.',
  defaultFrom: 'A tired commuter',
  costBasisLabel: 'Calculate using',
  costBasisHint: 'Petrol uses fuel burned while stuck. Salary uses the time those hours cost.',
  onboarding: [
    'Your commute is costing you salary.',
    'Start a ride when you set off. The meter counts only the minutes you are stuck.',
    "Then we bill it to the agencies that run Bengaluru's roads.",
  ],
  personalise: 'Personalise my meter',
  openMeter: 'Take me to my meter',
  onboardingSpedUp: 'Example, sped up',
  onboardingExample: 'Example',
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
  mapCredit: 'Place names © OpenStreetMap contributors',
  openSettings: 'Open phone settings',
  tryAgain: 'Try again',
  skip: 'Skip',
  next: 'Next',
  emptyHomeTitle: 'Ready to bill Bengaluru?',
  emptyHome: 'Start the meter before you set off, then forget about it. It counts every minute you are stuck.',
  emptyJunctions: 'Nobody to blame yet. The places that hold you up will be ranked here.',
  emptyPeriod: 'No rides here yet. Nothing to bill, for now.',
  emptyHistory: 'Your rides will show up here. Nothing leaves this phone.',
  youStep: 'What your time costs',
  delete: 'Delete',
} as const;

export const DEFAULT_RIDE_CTC = 1_200_000;
export const DEFAULT_FUEL_PRICE = 100;
export const DEFAULT_WORKING_HOURS = 8;
export const DEFAULT_WORKING_DAYS = 250;
export const STUCK_SPEED_KMH = 10;
export const STUCK_DISTANCE_M = 15;
export const MAX_GPS_ACCURACY_M = 50;
export const GPS_SAMPLE_MS = 3000;
/** A longer silence is not billed. Matches STALE_AFTER_MS in the bubble. */
export const GPS_LOST_MS = 60_000;
/** About 9 seconds, so a crawl around the limit does not flip the screen back and forth. */
export const STATE_CHANGE_READINGS = 3;
/** About 15 seconds, so one stray reading does not count as setting off. */
export const MOVING_AGAIN_READINGS = 5;
export const JUNCTION_MATCH_M = 800;
/** A spot the user named is always used this close to it. Further out, a nearer junction on the map wins. */
export const OWN_SPOT_M = 300;
export const MAP_JUNCTION_M = 500;
/** Well-known areas are preferred up close, then small layouts, then the well-known area further out. */
export const SUBURB_M = 1_000;
export const LAYOUT_M = 800;
export const SUBURB_FAR_M = 2_000;

export const BUBBLE_TIME_OPTIONS = [
  { id: 'stuck', label: 'Stuck' },
  { id: 'ride', label: 'Ride' },
  { id: 'none', label: 'Nothing' },
] as const;

export const PERIOD_OPTIONS = [
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
  { id: 'all', label: 'All rides' },
] as const;

export const COST_BASIS_OPTIONS = [
  { id: 'both', label: 'Both' },
  { id: 'salary', label: 'Salary' },
  { id: 'petrol', label: 'Petrol' },
] as const;

export const VEHICLE_DEFAULTS = {
  two_wheeler: { label: 'Two-wheeler', idleLitresPerHour: 0.6 },
  car: { label: 'Car', idleLitresPerHour: 1.0 },
  auto_cab: { label: 'Auto/cab', idleLitresPerHour: 0.8 },
} as const;
