# SwapSure — Trip-Safe Battery Matching

**An explainable battery-to-driver matching prototype for EV swap stations.**

SwapSure helps a station operator choose a battery with enough estimated range for a driver's expected trip. It accounts for trip distance, load, charge level, battery health, and fault status. If the station cannot cover the trip with its available demo inventory, SwapSure explains the issue and presents a suitable alternative when one exists.

> **Prototype notice:** SwapSure uses fictional demo data and illustrative thresholds. It is not connected to Battery Smart systems and is not intended to make real-world battery safety or dispatch decisions.

## The problem

Battery packs can differ in charge, health, and availability. Drivers also have different trip distances and loads. A battery that is suitable for one trip may not have enough estimated usable range for another. If the match is poor, a driver may have to stop before finishing the expected trip. Station operators need to make these decisions quickly and understand why a pack was selected.

The **Right Battery, Right Driver** challenge asks for a system that can make a suitable assignment, keep the swap process moving, explain its decision, and handle the case where no suitable battery is available.

## The solution

SwapSure provides a station-side decision workflow:

1. The operator selects a station and enters the driver's trip distance and load category.
2. SwapSure calculates the trip's required range, including a demo safety reserve.
3. It estimates the usable range of each battery at that station.
4. It excludes batteries that are unavailable, fault-flagged, below configured demo thresholds, or unable to cover the trip.
5. It recommends the eligible battery with the closest sufficient range and explains the result.
6. If no local pack qualifies, it searches the fictional nearby-station inventory and can show a suitable alternative or the estimated wait for a charging pack.
7. Once the operator completes a valid swap, the prototype updates the battery status and records the decision in Swap History.

This gives the operator a quick, traceable recommendation while avoiding a forced assignment when the demo inventory cannot cover the trip.

## How matching works

SwapSure uses deterministic rules so the recommendation can be inspected and explained. The matching decision does not depend on a black-box AI model.

### 1. Calculate the trip requirement

```text
required range = expected trip distance × 1.15
```

The `1.15` factor adds a 15% reserve in the demo calculation.

### 2. Estimate each battery's usable range

```text
estimated usable range = rated range
                         × (state of charge / 100)
                         × (state of health / 100)
                         ÷ load multiplier
```

Demo load multipliers:

| Load category | Multiplier |
| --- | ---: |
| Light | 1.00 |
| Standard | 1.10 |
| Heavy | 1.25 |

### 3. Apply eligibility rules

A battery can be considered only when it:

- Has status **Available**
- Has no active fault flag
- Meets the configured minimum state of charge
- Meets the configured minimum state of health
- Has estimated usable range greater than or equal to the required trip range

The minimum charge and health values are configurable demo settings. They are not official or validated operating thresholds.

### 4. Rank eligible batteries

Among eligible packs, SwapSure prefers the one with the **smallest positive range surplus**. This aims to reserve higher-capacity packs for trips that need them. If two packs have the same surplus, higher health and then fewer charge cycles are used as tie-breakers.

### 5. Explain the result

The recommendation shows the trip requirement, estimated usable range, and remaining margin. It also explains why other packs were filtered out or ranked lower, for example:

- “Estimated range is below the trip requirement.”
- “Battery has an active fault flag.”
- “Battery is currently charging.”
- “Battery is below the configured demo health threshold.”

## Example scenarios

The demo includes fictional stations **KOL-01** and **KOL-02** and batteries with illustrative values.

### Heavy trip with a suitable local match

For a 45 km trip with Heavy load:

```text
required range = 45 × 1.15 = 51.75 km
```

Using the sample battery values, BS-104 has an estimated usable range of about 53.4 km and qualifies. BS-309 also qualifies but has more range surplus, so BS-104 ranks first. A battery with a fault flag is excluded even if its estimated range would otherwise be sufficient.

### Heavy long trip with no suitable local match

For a 75 km trip with Heavy load:

```text
required range = 75 × 1.15 = 86.25 km
```

The demo inventory at KOL-01 has no eligible available pack for this trip. SwapSure leaves the local assignment unmade and shows BS-502 at KOL-02 as a suitable demo alternative. The station distance shown in this scenario is simulated.

## Features

### Dashboard

- Selected station overview
- Available, charging, and fault-flagged demo battery counts
- Recent swap decisions
- Entry point to start a new swap

### New Swap

- Driver ID and trip details
- Load and vehicle category selection
- Battery recommendation with estimated range and margin
- Expandable explanation of the selected pack
- Comparison of rejected or lower-ranked packs
- No-match state with demo alternatives
- Swap completion flow for eligible recommendations

### Battery Inventory

- Search and filter demo batteries
- View station, status, charge, health, rated range, cycle count, and fault flag
- Add or edit fictional battery records
- Update a battery's demo status

### Swap History

- Review completed swaps and no-match decisions
- View the driver, station, trip details, result, and explanation
- Keep a record of the calculation used for each decision

### Demo Simulator

Load preset examples for:

- A heavy trip with a suitable match
- A heavy long trip with no suitable battery at the current station
- A standard trip with multiple suitable batteries

### Settings

- Adjust illustrative minimum charge and health thresholds
- Reset the demo data to its original state

## Technology

- **React** for the user interface
- **TypeScript** for typed application code
- **Vite** for local development and production builds
- **Tailwind CSS or responsive CSS** for layout and styling
- **Browser `localStorage`** for prototype settings, inventory changes, and swap history

The prototype is designed to run locally without an API key or an external service. The matching decision is calculated in the application using the rules described above.

## Run locally

### Requirements

- Node.js
- npm

### Install and start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in your terminal.

### Create a production build

```bash
npm run build
```

If the generated project uses a different package manager, use the equivalent commands for the lockfile included in the repository. Check `package.json` for the available scripts.

## Demo data and persistence

All stations, packs, drivers, distances, battery specifications, and recharge estimates in the prototype are fictional. Changes made to demo inventory, settings, and swap history are stored in the current browser using `localStorage`.

This means demo changes are local to that browser. They are not shared across operators, devices, or stations, and clearing browser storage may remove them. The prototype does not synchronize inventory with an external service.

## Scope and limitations

SwapSure is a hackathon demonstration, not a production allocation or battery-safety system. It does not use live battery telemetry, real route data, weather, vehicle diagnostics, or Battery Smart APIs. Its estimated usable-range formula is simplified and has not been calibrated against real operational data. Demo thresholds and nearby-station information are illustrative.

Any real deployment would require validated battery and vehicle data, approved safety criteria, operational review, access controls, reliable station synchronization, and testing against appropriate real-world conditions.

## Possible next steps

- Integrate authorized, validated battery telemetry and station inventory feeds.
- Calibrate the range estimate using verified battery and vehicle performance data.
- Add route and operating-condition inputs where reliable data is available.
- Add a backend with role-based access and a durable audit trail.
- Synchronize station inventory and availability across locations.
- Evaluate the system with approved operational metrics before considering deployment.

## Project details

- **Project title:** SwapSure — Trip-Safe Battery Matching
- **Challenge:** HackSmart 2.0 — Right Battery, Right Driver
- **Prototype type:** Responsive web application
