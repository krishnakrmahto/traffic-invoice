# Product Spec: Bengaluru Traffic Salary Invoice (Mobile App)

Source: https://easymarkdowneditor.com/s?id=aded2e22f7

Build this as a **mobile app only** (Android first, iOS second). Do not build a website as the product.

Working name: **Traffic Bill**
Tagline: Bill Bengaluru for the salary your commute eats.

This is a satirical civic app. It is not a real invoice, not a government service, and it does not send anything to any authority unless the user shares it themselves.

---

## 1. Goal

A Bengaluru commuter opens the app, enters their home, office, and salary, and gets an official-looking **invoice billed to the city**. The invoice shows:

- hours of life lost to traffic per year
- fuel burned because of traffic
- rupee value of that lost time
- a funny comparison line (for example, "equal to 1.4 Goa trips")

They can also start a **live ride**. While they are stuck, a rupee meter ticks up from GPS speed. After the ride, the app adds that ride to their bill and can place the slowest stretch on a **Worst Junctions** board.

The shareable invoice image is the viral artifact. The live GPS meter is why this is a mobile app.

---

## 2. Who it is for

Bengaluru office commuters, especially IT employees who post on Instagram Stories, X, and LinkedIn. No account is required.

---

## 3. Platform and stack

- **Expo (React Native) + TypeScript**
- Navigation: Expo Router
- Local storage only: `expo-sqlite` or AsyncStorage. No login, no backend for v1.
- Maps and route: `react-native-maps` is optional. Route distance and duration come from the free OSRM public API (`https://router.project-osrm.org`) or, if that fails, from user-entered distance and times.
- Location: `expo-location`
- Share image: `react-native-view-shot` + `expo-sharing`
- Charts: none required
- Minimum: Android 8+, portrait only

If a maps API key would block the build, skip the map and use place-name search plus manual fallback. The invoice must still work offline after the user types distance and times.

---

## 4. Screens

### 4.1 Onboarding (first launch only)

Three short cards:

1. "Your commute is costing you salary."
2. "We turn that into an invoice billed to Bengaluru."
3. "Start a live ride to bill the minutes you are actually stuck."

Button: **Make my bill**. Skip is allowed.

### 4.2 Home

- Primary button: **Generate invoice**
- Secondary button: **Start live ride**
- If past invoices exist, show the latest invoice total and "Share again"
- Small disclaimer: "Satirical estimate. Not a real government bill."

### 4.3 Invoice inputs

Fields:

| Field | Required | Default |
|---|---|---|
| Home | Yes | none |
| Office | Yes | none |
| One-way distance (km) | Yes, if route lookup fails | none |
| Typical one-way time in traffic (minutes) | Yes | none |
| Free-flow one-way time (minutes) | Yes | distance_km / 30 km/h × 60 |
| Commute days per week | Yes | 5 |
| Trips per day | Yes | 2 |
| Annual CTC (₹) | Yes | none |
| Vehicle | Yes | Two-wheeler |
| Mileage (km per litre) | Yes | Two-wheeler 40, Car 14, Auto/cab 18 |
| Fuel price (₹ per litre) | Yes | editable, default 100. User can change it. Do not claim this is today's price. |
| Working hours per day | No | 8 |
| Working days per year | No | 250 |

Place search can be plain text. Do not require Google Places.

Button: **Generate invoice**

### 4.4 Invoice result

Render a full-screen invoice card designed to be screenshotted, plus actions:

- **Share image**
- **Edit inputs**
- **Start live ride**

### 4.5 Live ride

- Big rupee counter
- Status: Moving / Stuck
- Elapsed time, stuck time, distance
- Current speed
- Button: **End ride**
- Keep the screen awake while a ride is active (`expo-keep-awake`)

Foreground location is enough for v1. Ask for permission with a plain explanation: "We use your location only during a ride, to measure time spent stuck."

Do not require background location for v1. If the app is backgrounded, pause tracking and show "Ride paused while the app was in the background."

### 4.6 Ride summary

- Stuck minutes
- ₹ lost on this ride
- Fuel burned while stuck (estimate)
- Slowest point, if GPS points exist: latitude/longitude plus nearest known junction name if within 800 m
- **Add to my invoice**
- **Share ride receipt**

### 4.7 Worst Junctions

A local leaderboard, not a live city-wide feed.

- Seed it with these Bengaluru junctions and coordinates:

| Junction | Lat | Lng |
|---|---|---|
| Silk Board | 12.9172 | 77.6228 |
| Marathahalli Bridge | 12.9562 | 77.7011 |
| Hebbal | 13.0358 | 77.5970 |
| KR Puram | 13.0075 | 77.6959 |
| Tin Factory | 12.9966 | 77.6693 |
| Outer Ring Road, Bellandur | 12.9259 | 77.6762 |
| Sony World Junction | 12.9352 | 77.6245 |
| Goraguntepalya | 13.0284 | 77.5407 |
| Dairy Circle | 12.9386 | 77.6015 |
| Mekhri Circle | 13.0142 | 77.5830 |

- Rank by **stuck minutes recorded on this phone**, plus a small seeded baseline so the board is not empty on first launch.
- Label clearly: **"On this phone"** and **"Sample ranking until you record rides."**
- Do not pretend this is live city data.

### 4.8 History

List of saved invoices and rides. Tap to reopen. Swipe or button to delete.

### 4.9 Settings

- Edit default fuel price, mileage, working days
- Clear all data
- About + disclaimer

---

## 5. Invoice design

Look like a printed government-style tax invoice, but obviously satirical.

Header:

```
TRAFFIC BILL
INVOICE
No. TB-YYYYMMDD-XXXX
Date: <today>
```

Parties:

```
Billed to:    The City of Bengaluru
From:         <optional name, default "A tired commuter">
Route:        <Home> → <Office>
```

Line items:

| Description | Qty | Amount |
|---|---|---|
| Time lost to traffic | <hours> hrs / year | ₹ <time value> |
| Fuel burned in traffic | <litres> L / year | ₹ <fuel cost> |
| Working days lost | <days> days / year | included in time value |

Total due: **₹ <total>**

Footer lines:

- "<hours> hours = <working days> working days of your life, every year."
- Comparison line, pick the largest funny unit that fits:
  - Goa trips, assuming ₹15,000 per trip
  - filter coffee cups, assuming ₹40
  - movie tickets, assuming ₹300
- "Pay up. Or fix the roads."
- Small print: "Satirical estimate based on the numbers you entered. Not an official bill."

Visual style:

- Off-white paper background
- Dark ink text
- Red "DUE" stamp, rotated slightly
- Monospace or typewriter feel for numbers
- App name small at the bottom so shares carry the brand
- 1080 × 1920 export, safe for Instagram Stories

---

## 6. Calculations

Use these formulas exactly. Round money to the nearest rupee. Round hours to 1 decimal.

### 6.1 Hourly value of time

```
hourly_rate = annual_ctc / (working_days_per_year * working_hours_per_day)
```

Default: `annual_ctc / (250 * 8)`

### 6.2 Delay per one-way trip

```
delay_minutes_one_way = max(0, typical_one_way_minutes - free_flow_one_way_minutes)
```

If free-flow time is missing:

```
free_flow_one_way_minutes = (distance_km / 30) * 60
```

### 6.3 Annual delay

```
trips_per_year = commute_days_per_week * 52 * trips_per_day
annual_delay_hours = (delay_minutes_one_way * trips_per_year) / 60
```

### 6.4 Time value

```
time_value_inr = annual_delay_hours * hourly_rate
```

### 6.5 Fuel burned because of traffic

Idle and crawl burn fuel even when distance does not grow. Use a simple idle model:

```
idle_litres_per_hour = 0.6   # two-wheeler
idle_litres_per_hour = 1.0   # car
idle_litres_per_hour = 0.8   # auto or cab

fuel_litres = annual_delay_hours * idle_litres_per_hour
fuel_cost_inr = fuel_litres * fuel_price_per_litre
```

### 6.6 Total

```
total_inr = time_value_inr + fuel_cost_inr
```

### 6.7 Working days lost

```
working_days_lost = annual_delay_hours / working_hours_per_day
```

### 6.8 Live ride meter

Sample GPS about every 3 seconds.

A sample counts as **stuck** when speed is below **10 km/h**. If speed is missing, treat movement under 15 metres since the previous sample as stuck.

```
stuck_seconds += seconds_since_previous_sample   # only while stuck
live_rupees = (stuck_seconds / 3600) * hourly_rate
```

If the user has not entered a salary yet, use ₹12,00,000 CTC as the default and show "Using ₹12 lakh CTC. Tap to change."

Ride fuel:

```
ride_fuel_litres = (stuck_seconds / 3600) * idle_litres_per_hour
```

Ignore GPS samples with accuracy worse than 50 m.

### 6.9 Nearest junction

After a ride, take the GPS point with the longest continuous stuck stretch. If it is within 800 m of a seeded junction, label it with that junction name. Otherwise label it "Unnamed stretch" and store the coordinates.

---

## 7. Data stored on device

```ts
type Profile = {
  name?: string;
  annualCtc: number;
  vehicle: "two_wheeler" | "car" | "auto_cab";
  mileageKmPerLitre: number;
  fuelPrice: number;
  workingHoursPerDay: number;
  workingDaysPerYear: number;
};

type Invoice = {
  id: string;
  createdAt: string;
  home: string;
  office: string;
  distanceKm: number;
  typicalOneWayMinutes: number;
  freeFlowOneWayMinutes: number;
  commuteDaysPerWeek: number;
  tripsPerDay: number;
  annualDelayHours: number;
  timeValueInr: number;
  fuelLitres: number;
  fuelCostInr: number;
  totalInr: number;
};

type Ride = {
  id: string;
  startedAt: string;
  endedAt: string;
  stuckSeconds: number;
  distanceKm: number;
  rupeesLost: number;
  junctionName?: string;
  lat?: number;
  lng?: number;
};
```

Nothing leaves the phone except the image the user chooses to share.

---

## 8. Permissions and privacy

- Location only while using the app, and only during a live ride.
- No contacts, no microphone, no account.
- No analytics in v1.
- Privacy line in Settings: "Your route, salary, and rides stay on this phone."

---

## 9. Copy

Use Indian English. Keep it cheeky, not abusive.

- Generate invoice button: "Bill the city"
- Share text: "Bengaluru traffic billed me ₹{total} this year. Here's the invoice."
- Live ride start: "Start billing"
- Stuck state: "Stuck. The meter is running."
- Moving state: "Moving. Meter paused."

---

## 10. Out of scope for v1

- Sending email to government offices
- Login, payments, ads
- Real city-wide live leaderboard
- Background tracking with the screen locked
- iOS App Store submission polish
- Automatic salary import

---

## 11. Acceptance criteria

The build is done when all of these work on an Android emulator or device:

1. A user can generate an invoice from home, office, times, salary, and vehicle without creating an account.
2. The invoice shows annual hours lost, fuel burned, rupee time value, fuel cost, total, and one comparison line.
3. Changing salary changes the rupee total in the expected direction.
4. If traffic time is less than or equal to free-flow time, delay is 0 and the invoice says "No traffic delay on this route."
5. The invoice can be shared as a 1080×1920 image.
6. A live ride updates the rupee meter while speed is under 10 km/h and pauses it while moving.
7. Ending a ride shows stuck minutes and rupees lost, and can be saved to history.
8. Worst Junctions shows the seeded list and updates from rides recorded on the phone, with the "on this phone" label.
9. Denying location permission does not break invoice generation. It only blocks live rides, with a clear message.
10. The disclaimer that this is satirical and not an official bill appears on the invoice and in Settings.
11. Killing and reopening the app keeps saved invoices and rides.

---

## 12. Build order

1. Expo app shell, navigation, local storage
2. Invoice input + calculation functions + unit tests for the formulas
3. Invoice card UI + image share
4. Live ride GPS meter
5. Ride summary, history, local junction board
6. Onboarding, settings, disclaimer, empty states

Ship Android debug build first. Do not add a backend.
