# Case Depth Calculator 🧪⚙️

An offline-first, mobile-responsive linear interpolation tool for metallurgical laboratories, heat treatment plants, and quality control departments to calculate the **Effective Case Depth (ECD)** of case-hardened steel components.

The repository includes both a **native mobile application** (built using React Native and Expo) and a **standalone web dashboard** (`index.html`) that can be run offline on any device.

---

## 🚀 Features

* **High-Precision Output:** Formats calculations to **5 decimal places** for engineering-grade accuracy.
* **Instant Calculations:** Calculates results in real-time as you type.
* **Standardized Unit Suffixes:** Every input and calculation step clearly shows units (`mm`, `HV`, `HV/mm`) built into the fields for zero confusion.
* **Collapsible Advanced Settings:** Easily adjust distance intervals (default `0.1 mm`) and base coordinates.
* **Detailed Breakdown:** Shows step-by-step calculations (Step A, B, C, and the final ECD formula) so users can verify how the result was derived.
* **Copy to Clipboard:** Features a "Copy Report" button that formats all input parameters and steps into a clean text report for quick sharing.
* **Offline-First:** Runs completely without an internet connection.

---

## 📐 Calculation Logic & Formula

Effective Case Depth is calculated using linear interpolation between the two hardness measurements surrounding the target cutoff limit:

1. **Step A:** $A = \text{Higher Hardness (C2)} - \text{Lower Hardness (C1)}$ (in `HV`)
2. **Step B:** $B = A / \text{Interval}$ (in `HV/mm`)
3. **Step C:** $C = \text{Higher Hardness (C2)} - \text{CutOff Hardness}$ (in `HV`)
4. **Step D (ECD):** $\text{ECD} = \text{Base Coordinate} + (C / B)$ (in `mm`)

---

## 🛠️ How to Run & Build

### 1. Web Dashboard (`index.html`)
The web application is self-contained in a single file for easy offline deployment:
* Simply double-click **`index.html`** to open the dashboard in any web browser.
* You can host this file for free on platforms like GitHub Pages, Netlify, or Vercel.

### 2. Mobile App (React Native / Expo)
To run the mobile app locally:

1. Make sure you have [Node.js](https://nodejs.org/) installed.
2. Install project dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm start
   ```
4. Scan the QR code using the Expo Go app (Android/iOS) to run it on your device.

#### Build an APK Locally:
If you want to package the app into an installable `.apk` file:
```bash
cd android
.\gradlew assembleRelease
```
*The output APK will be saved at `android/app/build/outputs/apk/release/app-release.apk`.*

---

## 📱 Technologies Used

* **Core Logic:** Vanilla JavaScript
* **Mobile UI:** React Native, Expo, Expo-Clipboard, Expo-Status-Bar
* **Web UI:** HTML5, CSS3 (Vanilla Glassmorphism Layout)
