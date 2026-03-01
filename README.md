# LetsChat — Frontend

React 19 single-page app for real-time WebSocket chat, built with Vite and styled with Tailwind CSS.

## Features

- **Room-based chat** — create or join a room with a shareable ID
- **Real-time messaging** — WebSocket connection with automatic reconnect (exponential backoff)
- **Smart UI** — message grouping, auto-scroll with a "jump to bottom" FAB, inline timestamps
- **Responsive design** — desktop sidebar for online users, mobile slide-out drawer
- **Username modal** — validates input before joining; enforces uniqueness per room
- **Environment-based config** — point to any backend via a single `VITE_BACKEND_URL` variable

## Quick Start

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. (Optional) Configure backend URL
cp .env.example .env
# Edit .env if the backend runs on a different host

# 3. Start the dev server
npm run dev
```

App opens at **http://localhost:5173** by default.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## Environment Variables

Create a `.env` file (see `.env.example`) to configure the backend URL:

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_BACKEND_URL` | *(empty — same origin)* | Full URL of the backend server, e.g. `http://localhost:8000` or `https://api.mysite.com` |

When empty, the frontend assumes the backend is on the same origin. The `ws://` / `wss://` URL for WebSockets is derived automatically from whatever you set.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 19 |
| Routing | React Router v7 |
| Build tool | Vite 7 |
| Styling | Tailwind CSS 3 |
| Fonts | Outfit, JetBrains Mono (Google Fonts) |

## Project Structure

```
frontend/
├── index.html                  # Entry HTML (favicon, fonts)
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── eslint.config.js
├── .env.example                # Backend URL config template
├── public/
│   ├── favicon.svg             # App favicon
│   └── icons/
└── src/
    ├── main.jsx                # React root mount
    ├── App.jsx                 # Router setup (Home, Room)
    ├── App.css                 # Global & scrollbar styles
    ├── index.css               # Tailwind directives & base resets
    ├── api.js                  # API_BASE / WS_BASE URL helpers
    ├── assets/
    ├── components/
    │   ├── MessageInput.jsx    # Auto-growing textarea with send button
    │   ├── MessageList.jsx     # Grouped messages, smart auto-scroll, FAB
    │   ├── OnlineUsers.jsx     # Sidebar (desktop) / drawer (mobile)
    │   ├── RoomHeader.jsx      # Room ID display, copy button, user count
    │   ├── TypingIndicator.jsx # Typing dots indicator
    │   └── UsernameModal.jsx   # Join modal with validation
    ├── hooks/
    │   └── useChat.js          # WebSocket lifecycle, reconnect logic, state
    └── pages/
        ├── Home.jsx            # Landing — create / join a room
        └── Room.jsx            # Chat room view
```
