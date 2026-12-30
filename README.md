# 🔋 SwapSure – Trip-Safe Battery Matching

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Hackathon](https://img.shields.io/badge/HackSmart-2.0-orange?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Prototype-success?style=for-the-badge)

> **Right Battery. Right Driver. Smarter Journeys.**

An intelligent, explainable and trip-aware battery allocation platform designed to improve battery swapping decisions for electric vehicle (EV) swap stations.

---

## 📌 Project Overview

**SwapSure** is a responsive web application that helps EV battery swapping station operators recommend the most suitable battery for a driver's upcoming journey.

Instead of assigning batteries solely based on their charge percentage or availability, SwapSure considers multiple operational parameters, including expected trip distance, vehicle load, battery health, state of charge, rated range, charging cycles and fault status.

The platform uses a deterministic, explainable battery matching algorithm to identify eligible battery packs, rank them according to trip requirements and recommend the most efficient available option.

When no suitable battery is available at the selected station, SwapSure avoids forcing an unsuitable assignment and provides alternative recommendations based on simulated nearby-station inventory or charging availability.

The project was developed for the **HackSmart 2.0 – Right Battery, Right Driver** challenge.

---

## 🏆 Hackathon Details

| Category | Details |
|---|---|
| Project Name | SwapSure |
| Hackathon | HackSmart 2.0 |
| Challenge | Right Battery, Right Driver |
| Domain | Electric Mobility & Sustainable Transportation |
| Project Type | Responsive Web Application |
| Core Technology | Rule-Based Decision Engine |
| Target Users | EV Battery Swap Station Operators |
| Development Status | Functional Prototype |

---

## 🚨 Problem Statement

Electric vehicle battery swapping stations serve drivers with different travel requirements, vehicle categories and operational loads.

However, batteries available at a station may differ significantly in terms of:

- State of Charge (SoC).
- State of Health (SoH).
- Estimated usable range.
- Battery degradation.
- Charging cycles.
- Operational availability.
- Fault status.

Assigning a battery without considering these factors may result in insufficient range, interrupted journeys, inefficient inventory utilization, unnecessary battery swaps and reduced driver satisfaction.

Additionally, assigning the highest-capacity battery to every driver may leave insufficient resources for drivers with longer or more demanding trips.

Station operators therefore need a fast, transparent and trip-aware battery allocation system that recommends suitable batteries while efficiently utilizing available inventory.

---

## 💡 Proposed Solution

SwapSure introduces an explainable battery allocation system that evaluates driver requirements against available battery specifications.

The platform aims to:

- Recommend batteries with sufficient estimated range.
- Account for vehicle load and battery degradation.
- Exclude fault-flagged and unavailable batteries.
- Preserve higher-capacity batteries for more demanding journeys.
- Explain why a battery was selected or rejected.
- Provide alternative options when no local battery qualifies.
- Maintain traceable records of battery allocation decisions.
- Simplify station-level inventory management.

Unlike a black-box recommendation system, SwapSure uses transparent mathematical calculations and configurable eligibility rules, allowing operators to understand the reasoning behind every recommendation.

---

## ✨ Key Features

### 📊 1. Station Management Dashboard

A centralized dashboard providing an overview of the selected battery swapping station.

- Station selection and switching.
- Total battery inventory overview.
- Available battery count.
- Charging battery count.
- Fault-flagged battery count.
- Recent swap decisions.
- Quick access to battery inventory.
- Quick access to swap history.
- One-click access to new battery swap requests.
- Preconfigured demonstration scenarios.

### 🔄 2. Intelligent Battery Matching

The core functionality of SwapSure recommends a suitable battery based on the driver's expected journey.

The matching engine considers:

- Driver ID.
- Expected trip distance.
- Vehicle category.
- Vehicle load category.
- Battery rated range.
- State of Charge (SoC).
- State of Health (SoH).
- Charging cycle count.
- Battery availability.
- Active fault flags.
- Configurable eligibility thresholds.

Every available battery is evaluated before a recommendation is generated.

### 🛡️ 3. Trip-Aware Eligibility System

SwapSure incorporates multiple eligibility checks into its recommendation process.

A battery must:

- Be marked as Available.
- Have no active fault flags.
- Meet the minimum charge threshold.
- Meet the minimum health threshold.
- Provide sufficient estimated usable range.
- Cover the expected trip distance, including the configured demo reserve.

Batteries that fail any eligibility check are excluded from the recommendation.

### ⚡ 4. Dynamic Range Estimation

Instead of relying exclusively on the manufacturer's rated battery range, SwapSure estimates usable range by considering battery condition and vehicle load.

The estimation accounts for:

- Rated battery range.
- Remaining battery charge.
- Battery health and degradation.
- Light, Standard or Heavy load conditions.

This provides a more contextual demonstration of battery range estimation than using charge percentage alone.

### 🎯 5. Best-Fit Battery Allocation

SwapSure does not automatically recommend the battery with the highest charge or maximum range.

Instead, it selects the eligible battery with the smallest sufficient range surplus.

This approach aims to:

- Reduce unnecessary allocation of high-capacity batteries.
- Preserve higher-range batteries for longer journeys.
- Improve battery inventory utilization.
- Match available resources with individual trip requirements.

When batteries have identical range surpluses, the algorithm prioritizes higher battery health, followed by fewer charging cycles.

### 🧠 6. Explainable Recommendation Engine

Every battery recommendation is accompanied by a detailed explanation.

Operators can inspect:

- Required trip range.
- Estimated usable battery range.
- Remaining range margin.
- Battery eligibility checks.
- Battery ranking.
- Reasons for selecting the recommended battery.
- Reasons for rejecting other batteries.
- Reasons why other eligible batteries ranked lower.

This improves transparency and makes allocation decisions easier to understand and review.

### 🚫 7. No-Match Detection

When no battery satisfies the trip requirements, SwapSure displays a no-match result rather than recommending an unsuitable local battery.

Possible reasons include:

- Insufficient estimated range.
- Low battery charge.
- Poor battery health.
- Active fault flags.
- Batteries currently charging.
- Batteries currently in use.
- Lack of eligible inventory.

The system explains the result and searches for suitable demo alternatives.

### 📍 8. Nearby Station Recommendations

If no suitable battery is available at the current station, SwapSure evaluates the fictional inventory of nearby stations.

The alternative recommendation may include:

- Nearby station name.
- Station ID.
- Simulated distance from the current station.
- Recommended battery ID.
- Estimated usable range.
- Alternative battery suitability.

This demonstrates how a connected station network could assist drivers when local inventory cannot meet their requirements.

### ⏳ 9. Charging Alternatives

When appropriate, SwapSure can identify charging batteries that may become suitable after charging.

The system can display illustrative charging wait estimates, helping demonstrate alternative allocation strategies without forcing an immediate unsuitable swap.

### 🔋 10. Battery Inventory Management

A dedicated inventory management workspace allows station operators to inspect and modify demo battery records.

Battery information includes:

| Parameter | Description |
|---|---|
| Battery ID | Unique battery identifier |
| Station ID | Associated swapping station |
| Rated Range | Nominal battery range in kilometres |
| State of Charge | Remaining battery charge percentage |
| State of Health | Battery condition percentage |
| Charge Cycles | Recorded charging cycle count |
| Status | Current operational availability |
| Fault Flag | Indicates a recorded battery fault |
| Estimated Range | Calculated load-adjusted usable range |

Inventory management capabilities include:

- Search battery records.
- Filter available inventory.
- Add new demo batteries.
- Edit existing battery specifications.
- Update battery availability.
- Modify battery health and charge values.
- Manage fault flags.
- Inspect trip-adjusted range estimates.

### 📜 11. Swap History & Decision Tracking

SwapSure maintains a history of completed swaps and no-match decisions.

Each record can contain:

- Unique swap ID.
- Date and timestamp.
- Driver ID.
- Station details.
- Vehicle category.
- Expected trip distance.
- Load category.
- Required trip range.
- Selected battery ID.
- Estimated usable range.
- Remaining range margin.
- Swap outcome.
- Eligibility checks.
- Rejected battery explanations.
- Applied eligibility thresholds.
- Alternative recommendations.
- Decision calculation time.

This provides a traceable record of the recommendation process.

### 🔄 12. Swap Completion Workflow

Once an eligible battery has been recommended, the operator can complete the swap.

The application:

- Checks whether the selected battery remains available and fault-free.
- Updates the selected battery status to In Use.
- Records the completed swap in the history.
- Updates the locally stored inventory.

### 🧪 13. Interactive Demo Simulator

SwapSure includes predefined scenarios to demonstrate different battery allocation outcomes.

These scenarios allow users to explore:

- Successful battery recommendations.
- Heavy-load journeys.
- Long-distance journeys.
- Multiple eligible batteries.
- Insufficient local battery inventory.
- Nearby-station alternatives.
- Battery rejection explanations.

### ⚙️ 14. Configurable Settings

Operators can customize the illustrative eligibility thresholds.

Available settings include:

- Minimum battery charge percentage.
- Minimum battery health percentage.
- Reset demo inventory.
- Restore original application settings.
- Reset swap history to its seeded state.

### 💾 15. Persistent Local Storage

SwapSure uses browser-based local storage to preserve application state.

Stored information includes:

- Battery inventory changes.
- Swap history.
- Selected station.
- Configurable thresholds.
- Theme preferences.

The application does not require an external database for its prototype functionality.

### 🌗 16. Modern & Responsive UI/UX

- Light and dark themes.
- Responsive desktop and mobile layouts.
- Interactive battery visualizations.
- Status indicators.
- Organized sidebar navigation.
- Battery health and charge indicators.
- Expandable recommendation explanations.
- Accessible interface controls.
- Persistent theme preferences.
- Clean, energy-inspired dashboard design.

---

## 🧮 Battery Matching Algorithm

SwapSure uses a deterministic, rule-based matching algorithm designed to provide transparent and reproducible recommendations.

### Step 1: Calculate Required Trip Range

A 15% illustrative reserve is added to the expected trip distance.

```text
Required Range = Trip Distance × 1.15
```

For example:

```text
Expected Trip Distance = 45 km

Required Range = 45 × 1.15
               = 51.75 km
```

The recommended battery must provide an estimated usable range of at least 51.75 km.

### Step 2: Calculate Estimated Usable Battery Range

```text
Estimated Usable Range =
    Rated Range × (SoC / 100) × (SoH / 100)
    ──────────────────────────────────────
                 Load Multiplier
```

Where:

- **Rated Range:** Nominal battery range in kilometres.
- **SoC:** State of Charge.
- **SoH:** State of Health.
- **Load Multiplier:** Adjustment based on vehicle load.

### Load Multipliers

| Load Category | Multiplier |
|---|---:|
| Light | 1.00 |
| Standard | 1.10 |
| Heavy | 1.25 |

Heavier loads reduce the estimated usable battery range in the demo model.

### Step 3: Apply Eligibility Thresholds

Default demo thresholds:

| Parameter | Default Requirement |
|---|---|
| Minimum State of Charge | 20% |
| Minimum State of Health | 70% |
| Battery Status | Available |
| Active Fault Flag | False |
| Estimated Usable Range | At least the required trip range |

These thresholds are configurable and are intended solely for demonstration purposes.

### Step 4: Calculate Range Surplus

```text
Range Surplus = Estimated Usable Range - Required Range
```

Batteries with a negative surplus are rejected.

Eligible batteries are ranked according to their smallest non-negative range surplus.

### Step 5: Rank Eligible Batteries

The ranking priorities are:

1. Smallest sufficient range surplus.
2. Higher State of Health.
3. Lower charging cycle count.

### Step 6: Generate Recommendation

The highest-ranked eligible battery is recommended along with its estimated usable range, remaining margin, eligibility checks and explanation.

If no local battery qualifies, the application evaluates available alternatives.

---

## 🔍 Example Battery Calculation

Consider the following battery:

| Parameter | Value |
|---|---:|
| Battery ID | BS-104 |
| Rated Range | 90 km |
| State of Charge | 78% |
| State of Health | 95% |
| Load Category | Heavy |
| Load Multiplier | 1.25 |
| Expected Trip Distance | 45 km |

### Required Range

```text
45 × 1.15 = 51.75 km
```

### Estimated Usable Range

```text
(90 × 0.78 × 0.95) / 1.25

= 53.352 km
```

### Remaining Range Margin

```text
53.352 - 51.75 = 1.602 km
```

### Result

**BS-104 qualifies under the demo eligibility rules.**

It provides an estimated usable range of approximately 53.4 km, exceeding the calculated trip requirement of approximately 51.8 km.

---

## 🧪 Demonstration Scenarios

| Scenario | Trip Distance | Load | Expected Result |
|---|---:|---|---|
| Successful Local Match | 45 km | Heavy | BS-104 recommended |
| No Suitable Local Battery | 75 km | Heavy | BS-502 suggested at KOL-02 |
| Multiple Eligible Batteries | 38 km | Standard | BS-221 recommended |

### Scenario 1: Successful Battery Match

A driver requests a battery for a 45 km heavy-load journey at KOL-01.

SwapSure evaluates the available batteries and recommends BS-104 because it satisfies the eligibility rules with a smaller sufficient range surplus than other qualifying batteries.

### Scenario 2: No Suitable Local Battery

A driver requests a battery for a 75 km heavy-load journey at KOL-01.

The required range is 86.25 km. No local battery satisfies the requirements.

SwapSure leaves the local assignment unmade and suggests BS-502 at the fictional KOL-02 station, approximately 7 km away according to the simulated station data.

### Scenario 3: Multiple Eligible Batteries

A driver requests a battery for a 38 km standard-load journey.

Multiple batteries satisfy the trip requirements. SwapSure recommends BS-221 based on its best-fit range surplus, preserving higher-capacity batteries for more demanding journeys.

---

## 🔄 Application Workflow

```text
          Start New Swap
                │
                ▼
       Enter Driver Details
                │
                ▼
       Select Trip Distance
                │
                ▼
      Select Vehicle & Load
                │
                ▼
      Calculate Required Range
                │
                ▼
      Evaluate Station Inventory
                │
                ▼
       Apply Eligibility Rules
                │
                ▼
       Eligible Battery Found?
           /           \
         Yes            No
          │              │
          ▼              ▼
     Rank Batteries   Search Nearby
          │             Stations
          ▼              │
     Recommend Best      ▼
         Battery     Show Alternative
          │          or No-Match Result
          ▼              │
     Explain Decision    │
          │              │
          ▼              │
     Complete Swap       │
          │              │
          ▼              ▼
       Record Decision History
```

---

## 🏗️ System Architecture

```text
┌──────────────────────────────────┐
│          Station Operator        │
└────────────────┬─────────────────┘
                 │
                 ▼
┌──────────────────────────────────┐
│        React User Interface      │
│                                  │
│ Dashboard | New Swap | Inventory │
│ History   | Settings | Simulator │
└────────────────┬─────────────────┘
                 │
                 ▼
┌──────────────────────────────────┐
│      Battery Matching Engine     │
│                                  │
│ Range Estimation                 │
│ Eligibility Validation           │
│ Best-Fit Ranking                 │
│ Recommendation Explanation       │
│ Alternative Station Search       │
└────────────────┬─────────────────┘
                 │
                 ▼
┌──────────────────────────────────┐
│        Application Data Layer    │
│                                  │
│ Battery Records                  │
│ Station Records                  │
│ Swap History                     │
│ Threshold Settings               │
└────────────────┬─────────────────┘
                 │
                 ▼
┌──────────────────────────────────┐
│       Browser Local Storage      │
└──────────────────────────────────┘
```

---

## 🛠️ Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | Component-based user interface |
| TypeScript | Type-safe application development |
| Tailwind CSS 4 | Responsive styling and theming |
| CSS | Custom styling and visual effects |
| Lucide React | Interface icons |
| Vite | Development server and production build |

### Application Logic

| Technology | Purpose |
|---|---|
| TypeScript | Battery matching and recommendation engine |
| React Hooks | Application state management |
| Local Storage | Persistent browser-based data |
| Rule-Based Algorithms | Eligibility validation and battery ranking |
| Mathematical Modelling | Trip and usable-range estimation |

### Development & Testing

| Technology | Purpose |
|---|---|
| Node.js | Development runtime |
| npm | Dependency management |
| Node.js Test Runner | Automated matching algorithm tests |
| Node.js Assert | Test assertions |
| tsx | TypeScript execution |
| TypeScript Compiler | Static type checking |

---

## 📁 Project Structure

```text
swapsure/
│
├── src/
│   ├── components/
│   │   ├── DashboardView.tsx
│   │   ├── EnergyVisuals.tsx
│   │   ├── HistoryView.tsx
│   │   ├── InventoryView.tsx
│   │   ├── Modal.tsx
│   │   ├── NewSwapView.tsx
│   │   ├── SettingsView.tsx
│   │   ├── Sidebar.tsx
│   │   ├── StatusText.tsx
│   │   └── ThemeToggle.tsx
│   │
│   ├── data/
│   │   └── seedData.ts
│   │
│   ├── types/
│   │   └── swapsure.ts
│   │
│   ├── utils/
│   │   ├── matching.ts
│   │   ├── matching.test.ts
│   │   └── storage.ts
│   │
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
│
├── .env.example
├── .gitignore
├── index.html
├── meta