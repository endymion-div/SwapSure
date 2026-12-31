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
├── metadata.json
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

### Important Files

| File | Responsibility |
|---|---|
| `App.tsx` | Main application and state management |
| `matching.ts` | Core battery recommendation algorithm |
| `matching.test.ts` | Automated algorithm test cases |
| `storage.ts` | Local storage and data persistence |
| `seedData.ts` | Fictional stations, batteries, and demonstration records |
| `swapsure.ts` | TypeScript interfaces and data models |
| `NewSwapView.tsx` | Battery matching interface |
| `InventoryView.tsx` | Battery inventory management |
| `HistoryView.tsx` | Historical swap records |
| `SettingsView.tsx` | Configurable thresholds and reset controls |

---

## 🚀 Getting Started

### Prerequisites

Ensure the following software is installed:

- Node.js compatible with the project's Vite version.
- npm.
- Git.
- A modern web browser.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/swapsure.git
```

### 2. Navigate to the Project Directory

```bash
cd swapsure
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Open the Application

Visit:

```text
http://localhost:3000
```

### 6. Create a Production Build

```bash
npm run build
```

### 7. Preview the Production Build

```bash
npm run preview
```

### 8. Run TypeScript Checks

```bash
npm run lint
```

The core battery matching functionality runs locally and does not require an external API key or database.

---

## 🧪 Testing

The project includes automated test cases for the battery matching engine.

Run the tests using:

```bash
npx tsx --test src/utils/matching.test.ts
```

The test suite covers scenarios such as:

- Required range calculation.
- Calculation of the 15% trip reserve.
- Load-adjusted usable-range estimation.
- Successful local battery matching.
- Rejection of fault-flagged batteries.
- Rejection of charging batteries.
- Rejection of batteries with insufficient range.
- Nearby-station recommendations.
- Best-fit battery ranking.
- Battery health-based tie-breaking.
- Charging cycle-based tie-breaking.
- Trip input validation.

The deterministic matching engine allows recommendation logic to be tested independently of the user interface.

---

## 🌟 What Makes SwapSure Unique?

| Basic Battery Allocation | SwapSure |
|---|---|
| Primarily charge-based selection | Multi-parameter battery evaluation |
| Limited consideration of trip requirements | Trip-aware range estimation |
| Highest-charge battery selection | Best-fit battery allocation |
| Limited decision explanations | Explainable recommendations |
| Fixed eligibility criteria | Configurable demo thresholds |
| Limited alternatives when inventory is insufficient | Nearby-station and charging alternatives |
| Limited decision traceability | Detailed swap history |
| Manual inventory inspection | Interactive inventory dashboard |

SwapSure focuses not only on finding an eligible battery but also on identifying the most appropriate battery for a particular journey.

---

## 🌱 Potential Impact & Sustainability

With validated operational data and appropriate real-world safeguards, the concepts demonstrated by SwapSure could contribute towards:

- More efficient battery inventory utilization.
- Reduced risk of interrupted EV journeys.
- Improved battery swapping operations.
- Better distribution of higher-capacity batteries.
- Reduced unnecessary battery swaps.
- Improved driver confidence.
- More reliable electric mobility services.
- Sustainable urban transportation.

The project aligns conceptually with the following United Nations Sustainable Development Goals:

- **SDG 7:** Affordable and Clean Energy.
- **SDG 9:** Industry, Innovation and Infrastructure.
- **SDG 11:** Sustainable Cities and Communities.
- **SDG 13:** Climate Action.

These represent potential areas of impact rather than measured project outcomes.

---

## 🎯 Potential Use Cases

- EV battery swapping stations.
- Electric two-wheeler fleets.
- Electric three-wheeler fleets.
- Delivery and logistics vehicles.
- Last-mile transportation services.
- Electric cargo vehicles.
- Fleet management platforms.
- Battery-as-a-Service platforms.
- Smart urban mobility networks.
- Sustainable transportation research.

---

## ⚠️ Current Limitations

SwapSure is a hackathon prototype intended for demonstration and educational purposes.

- All station, driver, battery and inventory records are fictional.
- The application does not use live battery telemetry.
- Nearby-station distances are simulated.
- Charging wait estimates are illustrative.
- The range estimation formula is simplified and has not been validated against real-world vehicle performance.
- Eligibility thresholds are not official battery safety standards.
- The application is not connected to Battery Smart APIs or operational systems.
- Inventory and swap history are stored locally in the browser.
- Data is not synchronized across stations or devices.
- Clearing browser storage may remove locally saved changes.
- The application does not currently provide production-level authentication or authorization.

**SwapSure must not be used to make real-world battery safety, dispatch or operational allocation decisions without appropriate validation and safeguards.**

---

## 🔮 Future Enhancements

### Advanced Battery Intelligence

- Machine Learning-based range prediction.
- Battery degradation forecasting.
- Predictive battery maintenance.
- Historical battery performance analysis.
- Temperature-aware range estimation.
- Weather and road-condition integration.
- Real-world battery range calibration.

### Real-Time Station Connectivity

- Authorized Battery Management System (BMS) integration.
- Live battery telemetry.
- Real-time inventory synchronization.
- GPS-based station discovery.
- Route-aware battery recommendations.
- Live charging progress tracking.
- Battery reservation system.

### Fleet & Operator Management

- Secure user authentication.
- Role-based access control.
- Centralized station management.
- Fleet-level analytics.
- Driver profiles.
- Operator activity logs.
- Downloadable analytical reports.
- Cloud-based database integration.

### Advanced Optimization

- Multi-station inventory optimization.
- Battery demand forecasting.
- Intelligent charging schedules.
- Battery lifecycle optimization.
- Dynamic allocation strategies.
- Carbon footprint estimation.
- Operational performance monitoring.

---

## 📚 Learning Outcomes

This project demonstrates practical knowledge of:

- Rule-based recommendation systems.
- Algorithm design and optimization.
- Mathematical modelling.
- Explainable decision-making.
- Electric vehicle battery management concepts.
- Resource allocation strategies.
- React component architecture.
- TypeScript programming.
- Responsive web development.
- Application state management.
- Browser-based data persistence.
- Automated testing.
- UI/UX design.
- Sustainable technology development.
- Real-world problem-solving through software engineering.

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a new feature branch.

```bash
git checkout -b feature/your-feature
```

3. Commit your changes.

```bash
git commit -m "Add new feature"
```

4. Push your changes.

```bash
git push origin feature/your-feature
```

5. Open a Pull Request.

---

## 🙏 Acknowledgements

- HackSmart 2.0.
- Right Battery, Right Driver Challenge.
- Battery Smart, for the challenge context.
- React.
- TypeScript.
- Tailwind CSS.
- Vite.
- Lucide.
- The open-source developer community.

---

## 👩‍💻 Developer

*Sneha Ghosh*

*GitHub:* [@Sky_Lark](https://github.com/endymion-div)

---

## 👥 Contributors

Developed as part of the HackSmart 2.0

Team members and their respective GitHub profiles are here:

- **[Sneha Ghosh](https://github.com/endymion-div)** — Frontend
- **[Oishee Biswas](https://github.com/selenophile-67)** — Backend
- **[Srimaa Priyadarsini Sahoo](https://github.com/Sri282009)** — UI/UX Designing

---

## ⭐ If you find this project interesting, consider giving the repository a star!

*Made with ❤️ and a passion for building cinematic web experiences.*

---

# 🔋 SwapSure

### Right Battery. Right Driver. Smarter Journeys.

Powering the future of electric mobility, one intelligent swap at a time.

*Built with innovation, sustainability and a passion for technology.*
