# Orbit | Real-Time Messaging, End-to-End Security & Telemetry

## Executive Summary

**Orbit** is a full-featured real-time chat, voice/video calling, and network performance monitoring web application originally conceptualized for a university Data Communication and Networking (DCN) course. The platform leverages **Node.js**, **Express**, **Socket.IO**, **WebRTC**, **Web Crypto API (ECDH P-256 / AES-GCM 256)**, and **Chart.js** to deliver low-latency bidirectional messaging, peer-to-peer audio/video streaming, end-to-end client-side encryption, network simulation controls, and real-time telemetry.

---

## 📁 Repository Structure & Directory Organization

```
real time chat DCN/
├── index.html                           # Main Orbit single-page application frontend
├── server.js                            # Express + Socket.IO server backend
├── package.json                         # Node.js dependencies and scripts
├── package-lock.json                    # Dependency lockfile
├── DCN-II LAB PROJECT.pdf               # Original university lab project reference specification
├── PROJECT_STRUCTURE_AND_FUNCTIONALITIES.md # Detailed architectural documentation
└── DCN/                                 # Legacy iterations directory
    ├── index.html
    ├── server.js
    ├── package.json / package-lock.json
    └── final_product/
        ├── index.html
        ├── server.js
        └── package.json / package-lock.json
```

---

## ⚡ Core Technical Architecture & Features

### 1. Real-Time WebSockets Communication Layer (Socket.IO)

* **Architecture**: Full-duplex WebSocket connections managed via Socket.IO running on port `3000`.
* **Payload Buffer**: Configured to handle payloads up to **50 MB** (`maxHttpBufferSize: 5e7`) to support inline image and file attachments.
* **Presence & User Management**: Tracks active socket IDs mapped to user handles, dynamic avatars (via UI-Avatars API), and session states (`join`, `disconnect`, `update_users`).

#### Key Socket Events

| Event Name | Direction | Payload Description | Purpose |
| :--- | :--- | :--- | :--- |
| `join` | Client $\rightarrow$ Server | `{ username, dhPublicKey }` | Registers user session, exchanges ECDH public keys, and updates user list. |
| `update_users` | Server $\rightarrow$ Client | `User[]` | Updates sidebar online users list. |
| `user_joined` / `user_left` | Server $\rightarrow$ Client | `User` object | System notifications on connection changes. |
| `chat message` | Bi-directional | `{ type, text, iv, isE2EE, fileData, fileName, user, avatar, time }` | Transmits encrypted text messages, stickers, base64 files. |
| `post_status` | Client $\rightarrow$ Server | `statusText: string` | Posts to rolling 20-status social feed. |
| `network_ping` | Client $\leftrightarrow$ Server | Callback function | Measures Round-Trip Time (RTT latency) in milliseconds. |

---

### 2. Dynamic ECDH End-to-End Message Encryption (P-256 + AES-GCM 256)

* **Cryptographic Engine**: Native Browser **Web Crypto API** (`window.crypto.subtle`).
* **Security Architecture**:
  - Ephemeral **Elliptic Curve Diffie-Hellman (P-256)** key pairs generated on client initialization.
  - Public keys automatically exchanged over WebSockets.
  - Symmetric **AES-GCM 256** keys derived per peer session (`crypto.subtle.deriveKey`).
  - Unique 12-byte random IVs generated for each message payload.
  - SHA-256 key fingerprints generated for identity verification.

---

### 3. WebRTC Peer-to-Peer Voice & Video Calling

* **Protocol**: Direct Peer-to-Peer (P2P) audio/video data streaming using `RTCPeerConnection`.
* **STUN Infrastructure**: Uses Google STUN (`stun:stun.l.google.com:19302`) for NAT traversal and candidate discovery.
* **Signaling Workflow**:
  1. **Call Offer**: Initiator acquires local media stream (`getUserMedia`), creates SDP Offer, sends `call_user`.
  2. **Call Answer**: Recipient prompts incoming call modal, creates SDP Answer, sends `call_answer`.
  3. **ICE Candidate Exchange**: Route discovery via `ice_candidate` events.
  4. **Call Modes**: Fullscreen Video Call (with local PiP view) and Voice Call (with pulse avatar UI).

---

### 4. Network Monitor & QoS Simulation Studio

* **Network Simulation Controls**:
  - **Artificial Jitter / Latency**: Injects configurable delay ($0\text{ ms} - 1000\text{ ms}$) into message transmission.
  - **Simulated Packet Loss**: Simulates dropped packets ($0\% - 25\%$) with UI toast alerts.
  - **WebRTC Bitrate Limits**: Bounds WebRTC video bandwidth dynamically ($100\text{ kbps} - 2000\text{ kbps}$).
* **Live Network Topology Visualizer**:
  - Interactive HTML5 Canvas showing central Orbit Server node, connected Client nodes, active P2P WebRTC channels, and animated data packet flows.
* **Telemetry Graph**:
  - Chart.js live dual-axis plot tracking RTT Latency (ms) and Throughput (KB/s).

---

### 5. Customization & Visual Themes

* **Theme Engine**: 8 curated CSS variable visual themes:
  - Classic (Orbit Green)
  - Midnight (Dark Mode)
  - Sunset (Warm Orange)
  - Nebula (Purple Gradient)
  - Matrix (Hacker Green)
  - Dracula (Vampire Theme)
  - OLED (Pitch Black)
  - Royal (Navy & Gold)

---

## 🛠️ Stack & Dependencies

| Component | Technology |
| :--- | :--- |
| **Backend Runtime** | Node.js |
| **Server Framework** | Express.js (`v4.18.2`) |
| **WebSockets** | Socket.IO (`v4.7.2`) |
| **P2P Audio/Video** | WebRTC (`RTCPeerConnection`) |
| **Cryptography** | Web Crypto API (ECDH P-256, AES-GCM 256) |
| **Telemetry Charting** | Chart.js (`v3.x`) |
| **Avatars API** | UI-Avatars |

---

## 🚀 How to Run Orbit

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Orbit Server**:
   ```bash
   npm start
   ```

3. **Access Application**:
   Navigate to `http://localhost:3000` in your web browser. Open multiple windows/tabs to simulate multiple users.
