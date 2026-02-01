# Orbital Salvage: Meteor Defense

A lightweight web game where you shoot incoming meteors, earn credits per kill, and invest in ship upgrades.
Progress (credits, upgrades, ship level) is saved in `localStorage`.

## Run locally

Option 1: open `index.html` in a browser.

Option 2 (recommended for saves + assets):

```bash
python3 -m http.server 5173
```

Then visit `http://localhost:5173`.

## Controls

- Move: A / D or Arrow Keys
- Fire: Space or Click
- Pause: P
- Active Skills: 1 / 2 / 3

## Gameplay loop

- Destroy meteors to earn credits and XP.
- Spend credits on upgrades in the right panel.
- Earn skill points from leveling up and unlock abilities.
- Claim a daily salvage crate every 24 hours.
