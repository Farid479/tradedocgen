---
title: "How to Calculate CBM, Chargeable Weight, and Container Fill"
slug: "how-to-calculate-cbm"
description: "Learn the exact CBM formula for sea freight, how air volumetric weight works with a 6000 divisor, and approximate 20ft, 40ft, and 40HC container capacities."
category: "Logistics & Shipping"
tags: ["cbm", "container load", "air freight", "volumetric weight", "sea freight"]
author: "TradeDocGen Editorial"
authorBio: "Practical international trade reference team covering export paperwork, shipping calculations, and cross-border compliance."
date: "2026-12-14"
updated: "2026-12-22"
image: "/src/assets/images/guide_cbm_containers_1798378754258.jpg"
imageAlt: "Stacked international shipping containers at a maritime port terminal"
draft: false
toolPath: "/cbm-calculator"
toolLabel: "Open CBM Calculator"
toolDescription: "Calculate total CBM, air volumetric weight, chargeable weight, and approximate 20ft/40ft/40HC container fill."
faqs:
  - question: "What does CBM stand for in international shipping?"
    answer: "CBM stands for Cubic Meter, a standard metric measurement of cargo volume calculated by multiplying length, width, and height in meters (L × W × H). Freight forwarders use CBM to price Less-than-Container-Load (LCL) sea freight and plan container capacity."
  - question: "Why do air carriers charge based on volumetric weight?"
    answer: "Aircraft cargo holds are limited by both weight and space. Large, lightweight shipments take up space that could carry heavier cargo, so carriers compare actual gross weight against volumetric weight and bill whichever is higher as the chargeable weight."
  - question: "Should I plan to fill 100% of a container's theoretical CBM?"
    answer: "No. Standard planning capacities (roughly 33 CBM for 20ft, 67 CBM for 40ft, and 76 CBM for 40HC) represent practical averages. Pallets, irregular carton dimensions, and non-stackable cargo typically reduce usable space further."
sources:
  - label: "IATA – Air Cargo Volumetric Weight Standards"
    url: "https://www.iata.org/en/programs/cargo/"
  - label: "ISO 668 – Series 1 Freight Containers Specifications"
    url: "https://www.iso.org/standard/76912.html"
---

Accurate cargo volume calculations prevent surprise freight invoices and help shippers choose between **LCL** (Less-than-Container-Load), **FCL** (Full Container Load), and **air freight**. Before requesting shipping quotes, always compute both your total **CBM** and your **chargeable weight**.

## The CBM Formula

Cubic Meters (**CBM**) measure the outer space occupied by your packed cartons or pallets:

- **Dimensions in centimeters (cm):** `(Length × Width × Height) ÷ 1,000,000 × Carton Count`
- **Dimensions in meters (m):** `Length × Width × Height × Carton Count`
- **Dimensions in inches:** Convert each side to centimeters first (`× 2.54`), then divide by `1,000,000`, and multiply by carton count.

For mixed carton sizes, calculate each group separately and sum the results. Always measure the **outermost** dimensions of the packed carton or pallet, including strapping and protective overhang.

## Air Freight Volumetric & Chargeable Weight

Air freight carriers bill on **chargeable weight** — whichever is higher between actual gross weight and volumetric weight:

- **Standard IATA air freight divisor:** `(L_cm × W_cm × H_cm) ÷ 6,000 × Cartons`
- **Common express courier divisor:** Many door-to-door couriers use `5,000` instead of `6,000`, which yields a higher volumetric weight for bulky parcels.

If a shipment weighs `120 kg` physically but calculates to `160 kg` volumetrically, the carrier bills for `160 kg` chargeable weight.

## LCL Sea Freight (W/M Rule)

For LCL ocean cargo, consolidators usually apply the **Weight or Measure (W/M)** rule, where `1 CBM = 1,000 kg (1 metric ton)`. Whichever figure is greater becomes the chargeable **Revenue Ton (RT)**.

## Approximate Ocean Container Capacities

| Container Type | Internal Volume (Est.) | Practical Loadable CBM | Approx. Max Payload |
| --- | --- | --- | --- |
| **20ft Standard** | 33.2 CBM | 26 – 28 CBM | ~28,000 kg |
| **40ft Standard** | 67.7 CBM | 55 – 58 CBM | ~26,500 kg |
| **40ft High Cube (40HC)** | 76.3 CBM | 65 – 68 CBM | ~26,200 kg |

> Remember that container fill percentages are estimates only. Heavy dense commodities (such as tiles, steel, or canned goods) often hit the container's legal road **weight limit** well before filling the volume.

## Estimate Your Shipment Instantly

Use the interactive [TradeDocGen CBM Calculator](/cbm-calculator) to enter mixed carton dimensions in cm, m, or inches, customize the air volumetric divisor, and preview approximate 20ft, 40ft, and 40HC fill ratios before booking space.
