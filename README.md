Resilience-Link
An Offline-First Disaster Response & Reporting Platform built for when infrastructure fails.

Most disaster management apps assume a perfect world where 5G is always available. Resilience-Link is built for reality. When natural disasters strike, fiber optic cables are cut, cell towers lose power, and data networks crash. Our platform utilizes a multi-tier fallback system to ensure SOS reports reach emergency services, even in the most degraded network conditions.

The "No-Net" Philosophy
We designed Resilience-Link with a three-tier connection strategy:

Tier 1: High-Speed (Web/PWA) Users with active data connections can use our real-time React web application to drop pins, upload images, and view community incident maps.

Tier 2: Spotty/Intermittent (Offline Caching) If a user loses data, the Progressive Web App (PWA) remains functional. Reports are securely stored in the browser's IndexedDB. The moment a user catches a fleeting Wi-Fi or data signal, the app automatically blasts the queued payload to our backend.

Tier 3: Extreme Low-Bandwidth (SMS Gateway) When data networks fail entirely, basic voice and SMS cellular control channels often remain active. Users can text an emergency report to our Twilio webhook, which bypasses the internet entirely to log the incident on our master dashboard.

Key Features
Progressive Web App (PWA): Installable directly from the browser for offline availability without navigating app stores.

Background Synchronization: Listens for online events to automatically push locally saved reports.

SMS Reporting API: Parses incoming text messages (TYPE | DESCRIPTION | LOCATION) and maps them to the database.

Automated TwiML Responses: Keeps users informed by texting back confirmation IDs once reports are received.

Live Responder Dashboard: Interactive map utilizing Leaflet to visualize emergency clusters in real-time.

Tech Stack
Frontend:

React 19 & Vite

Vite PWA Plugin (Offline caching)

IndexedDB (idb wrapper)

React Leaflet (Mapping)

Backend & Infrastructure:

Node.js & Express

Supabase (PostgreSQL Database & API)

Twilio Programmable SMS

Getting Started
Prerequisites
Node.js installed

A Supabase account and project

A Twilio account (Phone Number, Account SID, Auth Token)

1. Clone the repository
Bash
git clone https://github.com/your-username/resilience-link.git
cd resilience-link
2. Backend Setup (Server)
Navigate to the server directory, install dependencies, and configure your environment variables.

Bash
cd server
npm install
Create a .env file in the server directory:

Bash
npm run dev
3. Frontend Setup (Client)
Open a new terminal, navigate to the client directory, install dependencies, and start the Vite server.

Bash
cd client
npm install
Create a .env file in the client directory:

Code snippet
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_API_URL=http://localhost:3000/api
Start the React application:

Bash
