# 📍 RealTime Tracker

[![Live demo on Render](https://img.shields.io/badge/Live_Demo-Render-087F5B?style=for-the-badge&logo=render&logoColor=white)][demo]
[![Node.js](https://img.shields.io/badge/Node.js-24513A?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-18181B?style=for-the-badge&logo=socketdotio&logoColor=white)](https://socket.io/)
[![Leaflet](https://img.shields.io/badge/Leaflet-437A22?style=for-the-badge&logo=leaflet&logoColor=white)](https://leafletjs.com/)

Watch people move on a shared map as their browsers report new positions. Each connection gets one marker that moves with the device and disappears when it disconnects.

**[Live demo][demo]** · [Run locally](#run-locally) · [How it works](#how-it-works) · [Deploy on Render](#deploy-on-render)

<!-- After deployment, set the link below to your full Render HTTPS URL. Both demo links use it. -->

[demo]: #live-demo

## Live demo

> [!IMPORTANT]
> **Everyone connected to the app can see the coordinates you share.** There are no accounts or private rooms. Deny location access to watch the map without sharing your own position. For a public demo, use a simulated location.

### Test with a simulated location

Open the map in one browser and decline location access. In a separate Chrome window with independent permissions, use the [DevTools Sensors panel](https://developer.chrome.com/docs/devtools/sensors) to select a city **before** granting location access. Keep DevTools open and switch cities to watch the marker move in the first browser.

### Try it with two devices

1. **On your laptop**, open the map first and decline location access. Leave this window open as the viewer.
2. **On your phone**, open the same HTTPS URL and allow location access if you're comfortable sharing. The phone's map zooms in on its position, and a marker appears on the laptop.
3. **Move the phone** and watch the marker on the laptop update as the browser reports new coordinates.
4. **Close the phone tab.** Once the server detects the disconnect, the marker disappears from the laptop.

Opening the viewer first matters. The server forwards new updates as they arrive and keeps no location history to replay for visitors who join later.

## Run locally

Use **Node.js 22 or newer** with npm. Clone or download the repository, then run these commands from the folder containing `package.json`.

```bash
npm ci
npm start
```

Open **[http://localhost:3000](http://localhost:3000)**. The app starts without a database, a map API key, or a `.env` file. To use a different local port, add `PORT=4000` to `.env` and restart the server.

## How it works

Express serves the [EJS page](views/index.ejs) and [full-screen map styles](public/css/style.css). The [browser script](public/js/script.js) uses [`watchPosition()`](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/watchPosition) to receive coordinates with the user's permission. The [Node.js server](server.js) forwards each update through Socket.IO.

```mermaid
sequenceDiagram
    participant Phone as Sharing device
    participant Server as Socket.IO server
    participant Viewer as Map viewer
    loop Each position update
        Phone->>Server: send-location (latitude, longitude)
        Server-->>Phone: location-received (id, latitude, longitude)
        Server-->>Viewer: location-received (id, latitude, longitude)
        Phone->>Phone: Center map on own position
        Viewer->>Viewer: Add or move marker by ID
    end
    Phone--xServer: Disconnect
    Server-->>Viewer: user-disconnect (id)
    Viewer->>Viewer: Remove marker
```

Leaflet draws the map using tiles from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Each browser follows its own location at zoom level 16. Updates from other devices move their markers without changing your view.

## Deploy on Render

Push the project to GitHub, including `package-lock.json`. In the [Render Dashboard](https://dashboard.render.com/), choose **New → Web Service**, connect the repository, and use these settings.

| Setting       | Value       |
| ------------- | ----------- |
| Language      | Node        |
| Branch        | `main`      |
| Build command | `npm ci`    |
| Start command | `npm start` |

[Render provides the port](https://render.com/docs/web-services#port-binding) through `PORT`, which the server already reads. After deployment, open the service's HTTPS URL so browsers can request location access.

## Troubleshooting

| What you see                 | What to check                                                                                                            |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| The map stays zoomed out     | Check browser permissions and device location services. Use `localhost` for local testing or HTTPS on a deployed site.   |
| A friend's marker is missing | Wait for their next position update or ask them to reload after you open the map. Zoom out if they're outside your view. |
| The map is blank             | Check that Leaflet, Socket.IO, the local stylesheet, and OpenStreetMap tiles load in the browser's Network tab.          |

---

Built by **Omkar Shelke** · [ISC license](package.json)
