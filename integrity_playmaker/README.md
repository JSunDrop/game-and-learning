# Integrity Playmaker (Web Game)

A lightweight, single‑page web game that helps youth sport players learn and practice **Integrity** through interactive scenes, stories, a short quiz, and a printable pledge.

## Run It
Just open `index.html` in any modern browser. No build tools or servers required.

> Tip: If your browser blocks local file access for some features, open a simple local server (e.g., `python3 -m http.server`) and then visit `http://localhost:8000`.

## Modules & Mapping to the Document
This project follows the modules outlined in the provided document:

- **Definition** — shows the meaning of *Integrity*.
- **Real Stories** — two short stories:
  - Lionel Messi (chooses honesty over advantage)
  - Paolo Di Canio (stops play for an injured goalkeeper; receives FIFA Fair Play prize)
- **Ages 6–9 Scenario — “The Lost Whistle”** — player chooses to raise a hand and tell the truth **or** stay silent; the **Trust Meter** reflects consequences.
- **Reflection** — two prompts + mini‑challenge to apply integrity at practice.
- **Quiz** — 3 questions reinforcing honesty & fair play.
- **Pledge** — generates a printable PNG certificate with the player’s name and Trust Meter.

## Files
- `index.html` — page shell
- `styles.css` — UI styles
- `game.js` — game logic, content, and UI
- `README.md` — this file

## Customization
- Update texts and scenarios inside `game.js`’s `CONTENT` object.
- Tweak points/feedback in the scenario options (`trustChange` values) and quiz rewards.
- Swap colors in `styles.css`.

## Accessibility & Privacy
- Text is high‑contrast with large clickable targets.
- No tracking or external requests. Player name and progress are saved **only** in `localStorage` on their device.
