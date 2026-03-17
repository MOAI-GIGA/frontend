# User Manual — MOAI | GIGA Mozambique

**Version 1.3** · March 2026

---

## Getting Started

Open the application at **https://giga.moaitech.space** or **https://moai-giga.netlify.app** and log in with the credentials provided by your administrator.
```
Username: admin
Password: giga2026
```

---

## Interface Overview

```
┌──────────────────────────────────────────────────────────┐
│  [≡ Sidebar]   MAP AREA                    [Controls]    │
│                                                          │
│                                                          │
│              (school / tower markers)                    │
│                                                          │
│         [━━━━━━━ Index Selector ━━━━━━━]   [Filters]     │
└──────────────────────────────────────────────────────────┘
```

| Area | What it does |
|---|---|
| **Sidebar (left)** | Enable layers and set priority weights |
| **Map area** | Pan, zoom, click markers |
| **Index Selector (bottom center)** | Filter schools by priority score threshold |
| **Connectivity Filter (bottom right)** | Filter by connectivity status |
| **Map Controls (top right)** | Zoom in/out, reset view |

---

## Step 1 — Enable a Priority Layer

Open the sidebar by clicking the menu icon **≡**.

There are two priority layers:

| Layer | Description |
|---|---|
| **Priority School Index** | Every school colored by composite priority score (0–100) |
| **Optimal Tower Network** | Recommended locations for new connectivity towers |

Click the toggle switch next to a layer name to enable it. The map will load the data automatically.

---

## Step 2 — Set Priority Weights

Once a priority layer is enabled, three parent axes appear with selector buttons:

| Axis | What it measures |
|---|---|
| **Climate** | Exposure to extreme heat, floods, geological hazards |
| **Social** | Poverty and nutritional vulnerability |
| **Access** | Proximity to health facilities, power grid, and roads |

Each axis has three levels:

| Button | Meaning |
|---|---|
| **Low** | This axis contributes less to the overall score |
| **Med** | Default balanced weight |
| **High** | This axis drives the priority calculation |

**Priority rules:**
- **Exactly one axis must be High** at all times — the only exception is when all three are set to Medium.
- **Low is blocked** unless another axis is already High.
- If you set the last High axis to Medium, any Low axes are **automatically reset to Medium** (all-Medium state).

> **Example:** Climate = High, Social = Medium, Access = Low. If you change Climate to Medium, there would be no High left — so the system resets Access from Low to Medium, resulting in (Med, Med, Med).

---

## Step 3 — Explore Sub-indices (optional)

When an axis is set to **High**, its sub-indices expand and can be weighted individually.

| Climate sub-indices | Social sub-indices | Access sub-indices |
|---|---|---|
| Extreme Heat | Poverty | Health facilities |
| Geological risk | Nutritional | Power grid |
| Shocks | | Road access |
| Hydrological | | |

The same constraint rules apply within each group: exactly one sub-index must be High (unless all are Medium). Unlike parent axes, sub-indices **always accept your selection** — if you set one to Low and no sibling is High, the system automatically promotes another sibling to High.

---

## Step 4 — Adjust the Index Selector

The slider at the bottom of the screen filters the visible schools by their priority score.

- Drag **right** → show only higher-priority schools
- Drag **left** → show more schools (lower threshold)
- The color of each dot corresponds to its score on the gradient below:

```
Green (0) ──── Yellow (25) ──── Orange (50) ──── Red (75) ──── Dark Red (100)
low priority                                                    high priority
```

---

## Step 5 — Filter by Connectivity Status

Click the filter panel at the bottom right to show or hide schools by connectivity:

| Filter | Description |
|---|---|
| **Connected** | School has an active internet connection |
| **Not Connected** | School has no connectivity |
| **Unknown** | Status not recorded |

Additional filters available:
- **Electricity**: Yes / No / Unknown
- **Education Level**: Primary / Secondary / Tertiary

---

## Step 6 — Optimal Tower Network

Enable the **Optimal Tower Network** layer in the sidebar.

Select the K-value to set the total number of towers to install:

| K-value | Total towers |
|---|---|
| **K=50** | 50 towers across Mozambique |
| **K=200** | 200 towers across Mozambique |
| **K=400** | 400 towers across Mozambique |

Tower locations are optimized using the same priority weights configured in Steps 2–3. Change the weights and the tower positions will update automatically.

---

## Viewing School Details

Click any school marker on the map to see:

- School name and GIGA ID
- Connectivity and electricity status
- Education level and number of students
- Priority score and individual index values

---

## Secondary Layers

When **no priority layer** is active, you can enable individual index layers:

| Layer | Description |
|---|---|
| Climate Index | Shows climate risk score per school |
| Social Index | Shows social vulnerability score per school |
| Accessibility Index | Shows infrastructure access score per school |
| Existing Towers | Shows locations of currently installed towers |

---

## Tips

- **Colors** always go from green (low priority) to dark red (high priority).
- **Layer weights affect both** the School Index and the Tower Network simultaneously.
- If no schools are visible, check the Index Selector — the threshold may be set too high.
- Use the **reset view** button (top right) to return to the default Mozambique view.
