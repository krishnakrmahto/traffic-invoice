# Product Spec: Traffic Bill (Mobile App)

Status: revised 26 Dec 2026. Live meter only.
This supersedes the original calculator spec (https://easymarkdowneditor.com/s?id=aded2e22f7).

Working name: **Traffic Bill**
Tagline: Bill Bengaluru's roads for the salary your commute eats.

This is a satirical civic app. It is not a real invoice, not a government service, and it does not send anything to any authority unless the user shares it themselves.

---

## 1. Goal

A Bengaluru commuter starts a live meter before they set off. While they are stuck, a rupee meter counts up from GPS speed. Each recorded ride goes onto a bill addressed to the agencies that run Bengaluru's roads. A bill shows:

- Time stuck, and the places where it happened
- Petrol burned while stuck, and what it cost
- The rupee value of the time lost
- A comparison line, for example "about 7 filter coffees"

Bills are built only from rides the phone recorded. There is no calculator, no hypothetical estimate, and no yearly projection.

The shareable image is the viral artifact. The live meter is why this is a mobile app.

---

## 2. Who it is for

Bengaluru office commuters, especially IT employees who post on Instagram Stories, X, and LinkedIn. No account is required.

---

## 3. Platform and stack

- Expo (React Native) + TypeScript
- Navigation: Expo Router
- Local storage only: AsyncStorage. No login, no backend.
- Location: `expo-location` for GPS, `expo-task-manager` for background tracking, `expo-keep-awake` so the screen stays on during a ride
- Android floating bubble: local Expo module `modules/ride-bubble`. Android only.
- Place names: a bundled OpenStreetMap extract in `src/constants/bengaluru-places.json`, refreshed by `scripts/update-places.mjs`. No network needed and no maps API key.
- Share image: `react-native-view-shot` + `expo-sharing`
- Minimum: Android 8+, portrait only

---

## 4. Screens

### 4.1 Onboarding (first launch only)

Three cards. Skip is available on every card.

1. "Your commute is costing you salary."
2. "Start a ride when you set off. The meter counts only the minutes you are stuck." A sped-up demo meter, labelled as an example.
3. "Then we bill it to the agencies that run Bengaluru's roads." An example receipt for Silk Board, 45 minutes, priced by the real meter at the default rate. It shows ₹495, labelled as an example.

Final buttons:

- **Take me to my meter** opens the app with the default rate.
- **Personalise my meter** opens setup first.

### 4.2 Home ("My bill")

Before the first ride:

- Headline: "Ready to bill Bengaluru?"
- Text: start the meter before you set off, then forget about it.
- **Personalise my meter** button, with the note "Your meter uses ₹12 lakh CTC until you set your own."

After the first ride:

- Scene shows the total so far, time stuck over N rides, and the worst junction on the road sign.
- "View invoice" opens the full bill.
- Two tiles: **This week** and **This month**, each with the previous period beside it. Tapping a tile opens that period's bill.
- **Share your bill** (secondary button).
- **Last ride** row, which opens its receipt.

A bottom bar appears only on Home. Idle, it reads "Setting off?" with **Start billing**. While a ride is running, it shows the live amount and state on every tab.

Footer: "Satirical estimate. Not a real government bill."

### 4.3 Live meter

**Permissions.** Foreground location is explained once, with the line "Start it, then put the phone away." After that, starting a ride is one tap while foreground permission remains granted.

- If Android background location is not granted, the app asks "Using Maps too?" with two choices: keep the meter running in other apps, or continue with the app open.
- If location is denied, the app shows "Live ride needs location" with Try again, Open phone settings, and Back home. Bills and history keep working.

**Screen.** The status word sets the colour of the whole screen:

| State | Word | Colour | Meaning |
|---|---|---|---|
| Waiting | Finding GPS | Dark grey | No fix yet. Nothing billed. |
| Moving | Moving | Green | Speed at or above 10 km/h. Nothing billed. |
| Stuck | Stuck | Red | Speed below 10 km/h. Billing. |
| No GPS | No GPS | Dark grey | No reading for 60 seconds. Nothing billed. |
| Paused | Paused | Dark grey | Paused on purpose. Nothing billed. |

Also on screen:

- Large rupee amount with rolling digits
- Stuck time and ride time
- Tracking note: "Meter running. You can switch to Maps." or the background-location warning.
- **Hold to pause** (900 ms hold). Resume is a single tap.
- **Hold to end ride** (900 ms hold) at the bottom.
- A minimise control when the ride continues in the background or is paused.

### 4.4 Ride summary ("Ride over")

The receipt comes first:

- **Lost on this ride**, with the amount.
- One summary line: "26 min stuck, worst at Silk Board. That is about 7 filter coffees."
- Places, each with its time and amount. Stops under 60 seconds appear as "Short stops".
- Rows: Your time, Fuel (only if petrol is billed), Date, Time, Paused (if any), Stuck, Distance.

Zero-cost rides show "Bengaluru behaved today", ₹0, and "Nothing to bill. Frame this one." There is no DUE stamp. Rides with fewer than two GPS readings show "Ride without GPS". They are not billed and cannot be shared.

**Naming a spot.** If the longest unnamed stop lasted 2 minutes or more, the screen asks once: "Where were you stuck around hh:mm?" It offers up to three nearby names and a free-text field. Tapping any other place also opens the question for it. A name applies to this ride and to earlier and later rides at the same spot.

**Actions.** **Share this ride**, **Back to my bill**. A link offers the floating bubble if Android has not been allowed it yet.

### 4.5 Share

One share sheet for bills and rides.

- Preview of the image
- **Shape:** Story (1080 × 1920), Square (1080 × 1080), or Invoice (1080 × 1920, a printed bill)
- **What it shows:** **Amount only** (default) or **Time and places**
- Caption, with a **Copy caption** button. The caption is never copied automatically.
- **Share image** opens the system share sheet.

Amount-only images and captions contain:

- The amount, and a comparison line
- A junction name only if it is one of the well-known seeded junctions. Any other place appears as "Other roads".
- The name entered in Settings, if any, as the "From" line

They do not contain stuck time, fuel, or personal place names.

Time and places are shown only when the user chooses them. The sheet explains why: time and amount together can reveal the user's salary.

### 4.6 My bill (`/bill`)

- Segmented control: **This week**, **This month**, **All rides**. Weeks start on Monday. Months are calendar months.
- A printed invoice showing the number, period, billed-to line, and "From". The total is at the top, with time and fuel listed separately, followed by one line per place.
- Comparison line and the pay-up line.
- Empty periods show "No rides here yet. Nothing to bill, for now."

### 4.7 Worst Junctions

- Lists only places recorded on this phone, ranked by stuck minutes.
- No seeded baseline, no sample minutes, and no "live city data" claim.
- Each row shows the rank, name, total stuck time, a row of brake lights (one light equals N minutes, with a legend), and the number of rides stuck there.
- Without rides: "Nobody to blame yet. The places that hold you up will be ranked here." with a Start billing button.

### 4.8 History

- Rides, newest first. Each shows its title (the longest named place, plus "+ N more" if relevant), the date and time, minutes stuck, and the amount.
- Tap a ride to open its receipt.
- Delete asks for confirmation: "This takes it off your bill and this phone."
- Without rides: "No rides yet", with a Start billing button.

### 4.9 Settings

Settings apply to new rides only. Recorded rides keep the price they were recorded at.

- **My bill:** name on the bill; calculate using Both, Salary, or Petrol; salary in lakhs (emptying the field removes it, and the default ₹12 lakh then applies with a note); working days (when salary is billed)
- **My ride** (when petrol is billed): vehicle (two-wheeler, car, auto/cab); fuel price in ₹ per litre, set by the user. The hint says it is not today's pump price.
- **Live meter** (Android only):
  - In other apps: background location on or off, with a button to allow it
  - Floating bubble: On or Off
  - Bubble time: Stuck, Ride, or Nothing, shown beside the amount
- **Privacy:** "Your salary, rides, and named spots stay on this phone. Location is used only during a ride, including while you use another app, and stops when the ride ends."
- **About:** satirical disclaimer, OpenStreetMap credit
- **Clear all data**, with confirmation

**Setup** (first run, or from Personalise): calculation method, salary (when billed), vehicle (when petrol is billed). Save stays disabled until a salary is entered when one is required. Skip is available.

---

## 5. Bill design

The look is a printed government-style tax invoice, obviously satirical. Two formats share the same design:

- **Bill (`BillCard`):** header, invoice number, period, billed-to, From, total, time and fuel rows, place lines, comparison note, pay-up line, disclaimer.
- **Ride receipt:** "Ride receipt" header, "Lost on this ride" total, summary, place lines, ride details.

Header and fields:

```
TRAFFIC BILL · ಟ್ರಾಫಿಕ್ ಬಿಲ್
INVOICE
No. TB-YYYYMMDD-XXXX       (date of the latest ride, plus part of its id)
Period: <first ride> to <latest ride>
Billed to:  The agencies that run Bengaluru's roads
From:       <name entered in Settings, default "A tired commuter">
```

Visual style:

- Off-white paper with dark ink. Monospace for numbers. Condensed display type for headlines.
- Red DUE stamp, rotated slightly, shown only when money is owed. The stamp also carries "ಬಾಕಿ" (Kannada for "due").
- Yellow total band.
- Traffic scene with brake lights. Lit when stuck or owing, dark otherwise.
- Kannada signage for junction names.
- Share images end with "Traffic Bill · What is your commute costing you?" and the satirical disclaimer.
- Exports: 1080 × 1920 (Story and Invoice), 1080 × 1080 (Square).

---

## 6. Calculations

Round money to the nearest rupee. Use Indian digit grouping. Round stuck time to a readable unit (see 6.9).

### 6.1 Hourly value of time

```
hourly_rate = annual_ctc / (working_days_per_year * working_hours_per_day)
```

Defaults: 250 working days, 8 hours. If no salary is saved, use ₹12,00,000 CTC and show the note.

### 6.2 Idle fuel model

```
idle_litres_per_hour = 0.6   # two-wheeler
idle_litres_per_hour = 1.0   # car
idle_litres_per_hour = 0.8   # auto or cab
```

Fuel price is user-set, defaulting to ₹100 per litre. Mileage is not used. Idle time burns fuel even when the distance does not grow, so mileage does not enter the calculation.

### 6.3 Cost of a stuck period

For `S` stuck seconds:

```
time_value_inr = round(S / 3600 * hourly_rate)
fuel_litres    = S / 3600 * idle_litres_per_hour
fuel_cost_inr  = round(fuel_litres * fuel_price)

ride_total_inr = time_value_inr   if basis = salary
               = fuel_cost_inr    if basis = petrol
               = both             if basis = both
```

### 6.4 Live meter: stuck or moving

A GPS reading is accepted only if its accuracy is 50 m or better. Readings arrive about every 3 seconds.

A reading is **stuck** when:

- speed is below 10 km/h, or
- speed is unavailable and the phone has moved less than 15 m since the previous reading.

Stuck time accumulates between accepted readings. A gap of over 60 seconds adds nothing, because nobody knows what the road did during it.

Billing is per reading. The screen state is separate. It changes only after three readings in a row disagree with the current state, which is about nine seconds. This stops a crawl near the threshold from flipping the screen.

### 6.5 Pauses

- **Hold to pause** from the ride screen stops GPS. The pause time is not billed.
- Pausing from the bubble keeps GPS on so the ride can resume from there. Nothing is billed while paused.
- Five moving readings in a row while paused (about 15 seconds) show "Moving. Resume?" on the bubble. The phone does not resume by itself.
- Ending a paused ride ends it at the moment it was paused.

### 6.6 Places

Stuck time is grouped by place. A stop is a place with at least 60 seconds of stuck time. Shorter stops are billed together as "Short stops".

A place is named in this order:

1. A spot the user has named, within 300 m.
2. A known junction within 800 m, from the built-in list or the OpenStreetMap extract.
3. An area, shown as "Near X", within 1 to 2 km.
4. Otherwise "Unnamed stretch", with coordinates kept.

Map names are never saved. A name the user chose always replaces them.

### 6.7 Splitting a ride between places

A ride's total is shared between its places in proportion to stuck time. Each place gets whole rupees, and the shares always add up to the ride's total. The rounding uses the largest remainder.

### 6.8 Bills

- A bill adds up the recorded rides in the chosen period, at the price each ride was recorded with.
- Rides without GPS are excluded.
- Petrol burned is shown only for rides that billed petrol. "Your time" is the total minus the petrol cost.
- Rides recorded before the petrol split was stored show the total only, with no split.
- Working days lost = total stuck hours / working hours per day.

### 6.9 Time and comparison

Time:

- Under a minute: "under a minute"
- Under an hour: "N min"
- An hour or more: "H h M min"

Comparison: the largest unit that fits, with a rounded count.

| Unit | Rupees |
|---|---|
| Goa trip | 15,000 |
| Movie ticket | 300 |
| Filter coffee | 40 |

Under ₹40: "not even a filter coffee".

### 6.10 Periods

- **This week** runs Monday to Sunday, in the user's local time.
- **This month** runs from the first to the end of the calendar month.
- A ride belongs to the period in which it ended.

---

## 7. Data stored on device

```ts
type Profile = {
  name?: string;
  annualCtc: number;            // 0 means not set; default ₹12 lakh is used
  vehicle: "two_wheeler" | "car" | "auto_cab";
  fuelPrice: number;            // ₹ per litre, user-set
  workingHoursPerDay: number;   // default 8
  workingDaysPerYear: number;   // default 250
  costBasis: "both" | "salary" | "petrol";
  bubbleOn: boolean;            // Android floating bubble
  bubbleTime: "stuck" | "ride" | "none";
};

// One place the ride was stuck.
type Stop = {
  name?: string;                // missing until recognised or named
  lat?: number;
  lng?: number;
  at?: string;                  // when it began
  stuckSeconds: number;
};

type Ride = {
  id: string;
  startedAt: string;
  endedAt: string;
  pausedSeconds?: number;
  stuckSeconds: number;
  distanceKm: number;
  rupeesLost: number;           // the price at the time it was recorded
  fuelLitres: number;
  fuelRupees?: number;          // missing on rides from before this was stored
  noGps?: boolean;              // fewer than two readings; never billed
  costBasis?: "both" | "salary" | "petrol";
  stops?: Stop[];               // every place, longest first
  junctionName?: string;        // the longest stop, kept for older rides
  lat?: number;
  lng?: number;
  slowestAt?: string;
};

// A place the user named.
type Place = { name: string; lat: number; lng: number };
```

Storage keys: `trafficbill.profile`, `trafficbill.rides`, `trafficbill.places`, `trafficbill.onboardingDone`, `trafficbill.activeRide`. The old `trafficbill.invoices` key is removed on Clear all data for users upgrading from the calculator version.

Nothing leaves the phone except the image the user chooses to share.

---

## 8. Permissions and privacy

- **Foreground location:** used only during a ride.
- **Background location:** optional. Allows the meter to run while the user is in Maps or another app. Android shows a notification, "Traffic Bill ride is on", while it runs. Tracking stops when the ride ends.
- **Display over other apps (Android):** only if the bubble is turned on.
- **No** contacts, microphone, account, or analytics.
- Share images and captions are private by default. See 4.5.
- Place names come from the bundled OpenStreetMap extract, so nothing is sent to a map service.

---

## 9. Copy

Indian English. Cheeky, never abusive.

- Start: "Start billing" (button). "Setting off?" (bar prompt).
- Waiting: "Finding GPS". "The meter starts with the first fix."
- Stuck: "Stuck. The meter is running."
- Moving: "Moving. Nothing to bill."
- No GPS: "No GPS". "Nothing is billed until it is back."
- Paused: "Paused. Tap to resume."
- End: "Hold to end ride".
- Pay-up line: "Pay up. Or fix the roads."
- Clear road: "Bengaluru behaved today."
- Share caption, bill: "Bengaluru traffic has cost me ₹{total} {so far | this week | this month}. That is {comparison}. Pay up. Or fix the roads. Satirical estimate. Not a real government bill."
- Share caption, ride: "One ride in Bengaluru traffic cost me ₹{amount}. That is {comparison}. Pay up. Or fix the roads. Satirical estimate. Not a real government bill."
- Share caption, details on: adds "That's {time} stuck over {N} rides."
- Empty history: "Your rides will show up here. Nothing leaves this phone."
- Disclaimer: "Satirical estimate. Not a real government bill."

---

## 10. Out of scope for v1

- Sending email to government offices
- Login, payments, ads
- Calculators, estimates, and yearly projections. Bills use recorded rides only.
- Any city-wide or sample leaderboard. Worst Junctions uses recorded rides only.
- Background tracking with the screen locked on iOS. The iOS build is not polished.
- Automatic salary import
- Streaks, badges, or rankings for getting stuck

---

## 11. Acceptance criteria

The build is done when all of these work on an Android emulator or device:

1. A fresh install goes from onboarding to the meter with no account. Home shows "Ready to bill Bengaluru?".
2. With foreground location already allowed, starting a ride takes one tap.
3. Denying location shows a clear message. Bills and history still work.
4. The meter adds money only while stuck, at the rate from the salary and vehicle settings. Hold to pause stops the meter. Ending a paused ride ends it at pause time.
5. A GPS gap longer than 60 seconds adds nothing, and the screen shows "No GPS".
6. A single reading near 10 km/h does not change the screen state.
7. After a ride ends, the receipt appears first: amount, time, places, and comparison. Naming comes after.
8. A ride with fewer than two GPS readings is saved as "Ride without GPS". It is excluded from bills and cannot be shared.
9. Bill totals equal the sum of their rides. Week, month, and all-rides views are correct. The time and petrol split appears where recorded.
10. Worst Junctions lists only places from recorded rides. With no rides, it shows the empty state.
11. Shares default to amount only. Neither the image nor the caption includes stuck time, fuel, or personal place names until the user chooses "Time and places".
12. Story (1080 × 1920), Square (1080 × 1080), and Invoice (1080 × 1920) exports work.
13. The satirical disclaimer appears on bills, receipts, share images, and in Settings.
14. Clearing the salary in Settings falls back to ₹12 lakh and says so.
15. Killing and reopening the app keeps rides, places, settings, and an active ride.
16. Settings changes apply to new rides only. Recorded rides keep their price.

---

## 12. Delivery order

1. **Done:** app shell, local storage, live meter with GPS and background tracking, ride receipts and naming, bills by period, share sheet with privacy default, Worst Junctions, Android floating bubble.
2. **Next:** field test one real ride on an Android device with Maps open. Check the bubble, background location, GPS drop-outs, and pause and resume from the bubble. A browser cannot test these.
3. Ship an Android debug build first. Do not add a backend.
