# "It's In My Blood" — Full-Page Snapping & Uttarakhand Split Section

An ultra-clean, aesthetic landing page inspired by high-altitude mountaineering and the foothills of the Himalayas, styled entirely using **Tailwind CSS**.

## Structure & Experience

### Page 1: Hero Landing
- Headline: `IT’S IN MY BLOOD` (Set in **Syne** 900 weight)
- Top Metadata: `▲ DEHRADUN // FOOTHILLS OF THE HIMALAYAS`
- Bottom Metadata: `30.3165° N LATITUDE · 78.0322° E LONGITUDE`
- Ambient Folk Track: Narendra Singh Negi's *"Thando Re Thando"* (unmuted autoplay + floating mute controller).
- Scroll Cue: Interactive arrow snapping to Page 2.

### Page 2: Garhwali vs Kumauni Split Screen
- **Full-Page CSS Scroll Snap**: Snaps cleanly between Page 1 and Page 2 (`snap-y snap-mandatory`).
- **50/50 Split View**:
  - **GARHWALI (Region 01)**: Western Himalayas, Alaknanda & Bhagirathi basin, Nanda Devi & Kamet massifs. Fully clickable.
  - **KUMAUNI (Region 02)**: Eastern Himalayas, Kali & Sarayu basin, Panchachuli & Trishul peaks. Fully clickable.
- **Interactive Region Dialogs**: Clicking either region opens a clean editorial dialog with district details, sacred peaks, and cultural context.

## Preview
Open `index.html` directly in any modern browser or run:

```bash
cd experiments/landing-page
python3 -m http.server 8080
```
Then visit `http://localhost:8080`.
