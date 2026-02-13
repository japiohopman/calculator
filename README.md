# D&D Dice Roller

Mobiele web-app voor Dungeons & Dragons dobbelstenen met shake/turn ondersteuning.

## Features

- Alle standaard D&D dobbelstenen: `d4`, `d6`, `d8`, `d10`, `d12`, `d20`, `d100`.
- Snelle selectie via duidelijke dice-buttons.
- Kies aantal dobbelstenen (`1` t/m `20`) en rol in één keer, inclusief totaal en individuele worpen.
- Rollen via knop, schudden (`devicemotion`) of handomdraai (`deviceorientation`).
- **Herstel alles** knop die dobbelsteen, aantal, resultaat en sensormodus terugzet naar standaard.
- iPhone-vriendelijke permissieknop voor motion sensors.

## Starten

```bash
python3 -m http.server 4173
```

Open daarna `http://localhost:4173`.
