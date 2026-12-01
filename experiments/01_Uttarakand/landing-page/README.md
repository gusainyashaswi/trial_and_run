# "It's In My Blood" — Uttarakhand Editorial Alpinism & Nanda Devi Showcase

An ultra-clean, aesthetic landing page inspired by high-altitude mountaineering and the foothills of the Himalayas, styled entirely using **Tailwind CSS**.

## Navigation Architecture

1. **Page 1: "It's In My Blood" Hero Landing**
   - Headline: `IT’S IN MY BLOOD` (Set in **Syne** 900 weight)
   - Top Metadata: `▲ DEHRADUN // FOOTHILLS OF THE HIMALAYAS`
   - Bottom Metadata: `30.3165° N LATITUDE · 78.0322° E LONGITUDE`
   - Ambient Folk Track: Narendra Singh Negi's *"Thando Re Thando"* (unmuted autoplay + floating mute controller).
   - Vertical Scrolling: Snaps strictly between Page 1 and Page 2.

2. **Page 2: गढ़वाल vs कुमाऊं Split Screen**
   - 50/50 Split View with Devanagari typography (`गढ़वाल` & `कुमाऊं`).
   - Scrolling terminates here: It is **impossible** to scroll into Nanda Devi by accident.
   - **Click Action on "गढ़वाल"**: Smoothly transitions into the dedicated **Nanda Devi** peak showcase page.
   - **Click Action on "कुमाऊं"**: Opens an interactive modal exploring the Kumaon region.

3. **Dedicated Nanda Devi Peak Showcase**
   - Only accessible by explicitly clicking the **गढ़वाल** section.
   - Smooth slide-up transition powered by the View Transitions API.
   - Features:
     - Top Metadata: `▲ ELEV 7,816M // GARHWAL HIMALAYAS / HIGHEST PEAK ENTIRELY IN INDIA / CHAMOLI DISTRICT`
     - Headline: `नंदा देवी` / `NANDA DEVI` with alignment crosshairs (`+`).
     - Bottom Coordinates: `30.3753° N LATITUDE · 79.9708° E LONGITUDE` · `[ BLISS-GIVING GODDESS · INNER SANCTUARY ]`
     - Return button: `← BACK TO गढ़वाल / कुमाऊं` (also dismissible via `Escape`).

## Preview
Open `index.html` directly in any modern browser or run:

```bash
cd experiments/landing-page
python3 -m http.server 8080
```
Then visit `http://localhost:8080`.
