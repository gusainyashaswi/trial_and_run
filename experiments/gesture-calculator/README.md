# Gesture Calculator

Gesture Calculator is a browser experiment that combines a webcam, MediaPipe hand tracking, and a small calculator. Finger counts enter digits; held gestures clear, calculate, or delete the current entry.

## Run locally

Serve this folder through a local web server, because camera access requires a secure context such as `localhost` or HTTPS. Opening `index.html` directly from the filesystem will not load the modules correctly.

```bash
cd experiments/gesture-calculator
python3 -m http.server 8080
```

Then open `http://localhost:8080` in a modern browser and choose **Start camera**.

## Gestures

- Raise 0 to 9 fingers to enter a digit.
- Hold an OK sign for about 0.8 seconds to enter `0`.
- Hold a closed fist for about 1 second to clear the calculator.
- Hold a thumbs-up for equals.
- Hold a thumbs-down for backspace.
- Raise 10 fingers to show `10` in recognition status. It is intentionally not entered as a digit.

## Keyboard and buttons

- Digits `0`–`9` enter numbers.
- `+`, `-`, `*`, and `/` select operations.
- `Enter` or `=` calculates.
- `Escape` or `C` clears.
- `Backspace` deletes the last digit.

The on-screen controls provide the same calculator actions.

## Privacy

All video processing runs in the browser. Video frames and images are not sent anywhere. The hand-tracking model and runtime are loaded from a CDN so the browser can run recognition locally.

## Known limitations

- Thumb and middle-finger counts can be off by one at some hand angles.
- Four and five fingers can be confused.
- Lighting and camera quality affect detection.
- Ten is displayed for feedback but cannot be entered as a digit.

## Debug view

Set `DEBUG` to `true` near the top of `src/main.js`, then reload the page. The overlay shows per-hand counts, the combined total, stabilizer state and progress, the detected command, and fist/OK/thumb indicators.
