# 🏴‍☠️ Treasure Bank

**A pirate-themed banking app that turns saving money into a treasure hunt.**
Built in 24 hours at **ConuHacks 2026** (Concordia University, Montréal, January 2026).

<p align="center">
  <img src="treasure-compass/assets/treasuremap.png" alt="Pixel-art treasure map" width="220">
  &nbsp;&nbsp;
  <img src="treasure-compass/assets/treasurefound.png" alt="Pixel-art treasure chest full of gold" width="220">
</p>

---

## Why we built it

Most banking apps are made for people who already enjoy managing money. Many
people, especially younger ones, find balances, transfers and investing either
boring or intimidating, so they avoid them.

We wanted to know: **what if checking your bank account felt like a game?**
Treasure Bank keeps the real ideas (a checking account, savings, transfers,
investing) and wraps them in a pirate adventure, so it feels inviting instead of
stressful. The goal is to build good money habits by making them fun.

## What it does

Treasure Bank has two parts that talk to each other in real time.

### 1. Treasure Compass (mobile app)
Your phone becomes a treasure compass. As you get closer to a hidden chest:

- a pulsing pixel-art compass and a proximity meter count down
- the phone **vibrates harder** the closer you get
- a voice gives **spoken hints** ("You're getting warmer, Captain!")

When you reach the treasure, **1,250 gold coins** are deposited into your Treasure Bank account.

### 2. Treasure Bank dashboard (web app)
The "bank" itself, where every account is a pirate stash:

| Account | What it is |
|---|---|
| **Checking Chest** | Everyday money: deposit, withdraw, transfer |
| **Savings Vault** | Money set aside, with transfers to and from Checking |
| **Coins Pocket** | Gold collected from treasure hunts |
| **Investment Portfolio** | A tongue-in-cheek trading desk for gold, silver and bronze |

Extra touches:
- **Voice companion:** a pirate narrator reads out every deposit, withdrawal and transfer
- **Automatic dark mode:** the webcam measures how bright the room is and adjusts the theme
- **Saved balances:** accounts persist between visits in local storage

## How it works

```
 ┌────────────────────┐   WebSocket (Socket.IO)    ┌──────────────────────┐
 │  Treasure Compass  │ ◀───────────────────────── │   Flask server       │
 │  React Native app  │   proximity + hints        │   (Python)           │
 │  (phone)           │ ─────────────────────────▶ │   tracks the hunt    │
 └────────────────────┘   "treasure found" coins   │   and coins collected│
                                                   └──────────┬───────────┘
                                                              │ HTTP
                                                   ┌──────────▼───────────┐
                                                   │ Treasure Bank web    │
                                                   │ dashboard (HTML/JS)  │
                                                   │ deposits the coins   │
                                                   └──────────────────────┘
```

- The **Flask + Socket.IO server** holds the current "distance to treasure" (0–100) and pushes
  every change to all connected phones instantly.
- The **mobile app** listens for those updates and drives the compass, vibration and voice.
- When the treasure is found, the coins are recorded on the server, and the **web dashboard**
  picks them up and deposits them into the Coins Pocket.
- During the hackathon we exposed the laptop's server to our phones with **ngrok**.

> **Demo note:** within 24 hours we didn't have time to build real indoor positioning. For the
> live demo, the distance was simulated: the phone gradually "closes in", and an operator can
> nudge it with the arrow keys on the laptop running the server. A `useSignalStrength` hook is in
> the code as the starting point for using real Wi-Fi/Bluetooth signal strength.

## Tech stack

| Part | Built with |
|---|---|
| Mobile app | React Native, Expo, TypeScript, expo-haptics, expo-speech, Socket.IO client |
| Server | Python, Flask, Flask-SocketIO, Flask-CORS |
| Web dashboard | HTML, CSS, JavaScript, Web Speech API, webcam brightness sensing |
| Dev environment | VS Code Dev Container, Docker Compose, PostgreSQL 16 |

## Project structure

```
treasure-compass/          Mobile app (Expo / React Native)
  screens/                 Treasure hunt screen
  hooks/                   WebSocket, HTTP polling, proximity and signal-strength hooks
  flask/flask_server.py    Real-time hunt server
TreasureBankMainWindow/    Main banking dashboard
invest/                    Investment trading desk
Brightness/                Ambient-light / dark-mode prototype
2personid/                 Two-person view prototype
.devcontainer/             Dev container (Node + PostgreSQL)
```

## Running it locally

**1. Start the server**

```bash
cd treasure-compass/flask
pip install flask flask-cors flask-socketio pynput
python flask_server.py
```

Arrow keys on the server machine move the treasure closer or farther, and Space restarts the hunt.

**2. Start the mobile app**

```bash
cd treasure-compass
npm install
npx expo start
```

Scan the QR code with the Expo Go app. Set `LAPTOP_IP` in `treasure-compass/config.ts` to the
address of the machine running the server (for example an ngrok URL).

**3. Open the dashboard**

Open `TreasureBankMainWindow/TreasureBankMainWindow.html` in a browser. Allow the webcam if you
want automatic dark mode.

**Dev container (optional):** copy `.devcontainer/.env.example` to `.devcontainer/.env`,
fill in your own local database settings, and reopen the folder in the container from VS Code.

## Team

| | Worked on |
|---|---|
| **Matthew Buzzetti** | Treasure Compass mobile app, Flask/Socket.IO server, coin deposits from the hunt, dev container |
| **Thomas** | Main banking dashboard, voice companion, dark mode and camera brightness sensing |
| **Anthony** | Investment trading desk, two-person view, dashboard features |
| **Liam** | Saved balances (local storage), investment tab, navigation |

## What we'd do next

- Real proximity from Wi-Fi or Bluetooth signal strength instead of a simulated distance
- A real backend and database for accounts, instead of browser storage
- Kid-friendly savings goals, with treasure maps that unlock as you save
