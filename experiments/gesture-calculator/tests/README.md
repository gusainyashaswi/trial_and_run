# Automated Tests

Run the complete dependency-free test suite from the gesture-calculator directory:

```bash
node --test tests/
```

Automated tests cover the pure modules:

- `src/calculator/engine.js`
- `src/gestures/fingerCounter.js`
- `src/gestures/combineCounts.js`
- `src/gestures/commands.js`
- `src/gestures/stabilizer.js`

`combineCounts` intentionally preserves individual count values while clamping the combined total to 0–10. Its tests document that negative totals clamp to 0 and fractional values remain fractional; callers provide recognized integer finger counts in normal use.

Camera, MediaPipe, DOM, and UI modules require browser APIs and are covered through manual checks. Use [RELIABILITY.md](RELIABILITY.md) for the camera and UI reliability checklist.
