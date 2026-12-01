# Gesture Calculator Plan

## Purpose

Build an interactive web calculator that lets a person enter numbers by holding up fingers in front of their camera. The application will recognize one or two hands, count the raised fingers, and use a deliberate gesture to add that value to a calculation.

The first version is an experiment: it should make the camera interaction feel clear and dependable before adding more advanced gestures or features.

## User Experience

The page will present three things at once:

- A live camera view with visible hand landmarks so the person can see what the system recognizes.
- A gesture status area showing the current finger count, whether it is stable, and whether it has been accepted.
- A large calculator display showing the current expression and result.

A person will hold up zero to ten fingers. When the count remains stable for a short period, the app accepts it once as a number input. A short cooldown prevents the same held pose from entering repeatedly. Separate gestures or on-screen controls will choose operations, confirm a result, and clear the expression.

## Initial Scope

The first usable version will support:

- Camera permission, loading, unavailable-camera, and camera-denied states.
- Recognition of up to two hands and a combined raised-finger count from 0 to 10.
- A visible confidence or stability state before an input is accepted.
- Basic arithmetic: addition, subtraction, multiplication, division, clear, and equals.
- On-screen operation buttons as a dependable fallback while gesture controls are being refined.
- Responsive layout for desktop and mobile browsers.

The first version will not attempt to recognize handwritten digits, complex sign language, or every possible hand position.

## Proposed Technical Approach

The experiment will live in `experiments/gesture-calculator/` as a standalone browser project.

- **Camera:** Browser media APIs will provide the live video stream after the person grants permission.
- **Hand landmarks:** A browser-compatible hand-tracking model, such as MediaPipe Hand Landmarker, will identify landmarks for up to two hands.
- **Finger counting:** The application will compare each fingertip with its nearby joints to determine whether that finger is extended. It will combine the counts for both hands.
- **Input stabilizer:** A small state machine will require a count to remain consistent for a set duration, accept it once, and then wait for a cooldown or pose change.
- **Calculator engine:** A small JavaScript module will own the expression, selected operation, result, and reset behavior. Gesture recognition will send explicit input events to this module rather than changing the display directly.

## Milestones

### 1. Project foundation

Create the experiment folder and a minimal page with a calculator display, camera preview area, instructions, and camera controls. Confirm that the page clearly explains and handles camera permission.

**Complete when:** the page runs locally, the camera can be started and stopped, and failure states are understandable.

### 2. Hand tracking

Connect the camera frames to the hand-tracking model. Draw landmarks and hand labels over the video so recognition can be inspected while using the page.

**Complete when:** one and two hands are detected in real time under ordinary indoor lighting.

### 3. Finger counting and stable input

Implement raised-finger detection and combine the count from both hands. Add a visible pending state, stability duration, acceptance feedback, and cooldown.

**Complete when:** a stable hand pose enters a value once, while moving or holding a pose does not create unwanted repeated entries.

### 4. Calculator behavior

Implement number entry, operation selection, equals, clear, division-by-zero handling, and expression/result display. Keep on-screen controls available for every basic action.

**Complete when:** people can finish basic arithmetic both with gesture-based numbers and with the fallback controls.

### 5. Gesture controls and visual polish

Choose simple, distinguishable gestures for actions such as confirm, clear, and operation selection. Improve feedback, accessibility labels, mobile layout, and visual hierarchy.

**Complete when:** a new person can understand the available gestures and see exactly what the application has accepted.

### 6. Reliability testing

Test one and two hands, different hand angles, left and right hands, varied lighting, slow and quick transitions, camera denial, and mobile devices where available. Tune stability and cooldown values based on the observed failures.

**Complete when:** the normal interaction is dependable and common failure cases give clear feedback rather than ambiguous behavior.

## Design Principles

- Favor reliable input over a large gesture vocabulary.
- Never accept a gesture without showing what is about to be accepted.
- Keep a non-gesture fallback for every calculator action.
- Make camera permissions and privacy expectations clear: processing should remain in the browser unless a future feature explicitly requires otherwise.
- Build the gesture-recognition layer separately from calculator logic so either can change without breaking the other.

## Future Ideas

After the core experiment is reliable, possible extensions include gesture-only operation selection, a calculation history, themes, a tutorial mode, sound or haptic feedback where supported, and alternative input modes such as drawing digits in the air.
