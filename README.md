# 🪐 Orbit Telemetry Chat — Real-Time E2EE Messaging & Network Studio

[![Author](https://img.shields.io/badge/Author-Daniyal_Sardar-blue.svg?logo=github&logoColor=white)](https://github.com/DaniyalSardarofficial)
[![Repository](https://img.shields.io/badge/GitHub-orbit--telemetry--chat-black.svg?logo=github&logoColor=white)](https://github.com/DaniyalSardarofficial/orbit-telemetry-chat)
[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-green.svg?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-v4.7.2-black.svg?logo=socketdotio&logoColor=white)](https://socket.io/)
[![WebRTC](https://img.shields.io/badge/WebRTC-P2P_Voice_%26_Video-blue.svg?logo=webrtc&logoColor=white)](https://webrtc.org/)
[![Web Crypto API](https://img.shields.io/badge/Security-ECDH_P--256_%2B_AES--GCM_256-success.svg?logo=shield&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)
[![License: MIT](https://img.shields.io/badge/License-MIT-brightgreen.svg)](https://opensource.org/licenses/MIT)

**Orbit Telemetry Chat** is a modern, high-performance real-time messaging platform, WebRTC audio/video communication suite, client-side cryptography engine, and Data Communication & Networking (DCN) telemetry studio. 

Designed and engineered by **[Daniyal Sardar](https://github.com/DaniyalSardarofficial)**, Orbit Telemetry Chat combines zero-trust client-side encryption with dynamic network simulation tools. Users can communicate seamlessly across devices while observing live packet flows, RTT latency jitter, simulated packet loss, and cryptographic handshakes in real time.

> 🎓 **Academic & Course Note**: This project was developed as part of a **University Data Communication and Networking (DCN)** course curriculum to provide a practical, interactive demonstration of OSI model abstractions, network Quality of Service (QoS) degradation, asymmetric/symmetric cryptographic key exchanges, and real-time WebSockets/WebRTC signaling.

---

## ✨ Features

### 🔐 Zero-Trust End-to-End Encryption (E2EE)
- **ECDH P-256 Key Exchange**: Client-side ephemeral key pair generation powered by the browser's native Web Crypto API (`window.crypto.subtle`).
- **AES-GCM 256 Authenticated Encryption**: Plaintext payloads are encrypted locally with a fresh 12-byte initialization vector (IV) per message prior to socket transmission.
- **SHA-256 Key Fingerprinting**: Unique 8-byte hexadecimal public key fingerprints displayed in the chat header for peer identity verification.

### ⚡ Instant Messaging & Modern UX
- **Real-Time WebSockets**: Low-latency bidirectional message delivery built on Socket.IO.
- **Interactive Typing Indicators**: Live "User is typing..." indicator with automated activity timeout and immediate reset on message send.
- **Multi-State Read Receipts**: Real-time status indicators tracking message states:
  - `✓` **Sent**: Transmitted to server.
  - `✓✓` **Delivered**: Received by recipient's device.
  - `✓✓` **Read**: Viewed by recipient (blue ticks).
- **Inline Reply & Quote System**: Hover any message to quote it; clicking a quoted reference smoothly scrolls directly to the original message.
- **Automatic Date Separators**: Smart grouping of message streams by calendar date.
- **Rich Emoji & Sticker Suite**: 9-category tabbed picker containing 500+ Unicode emojis (Smileys, Gestures, Hearts, Animals, Food, Travel, Tech, Country Flags, and Symbols).

### 📞 WebRTC Audio & Video Calling
- **Peer-to-Peer Media Streams**: Direct P2P audio and video communication utilizing `RTCPeerConnection`.
- **Full Signaling Loop**: SDP Offer/Answer exchanges and ICE Candidate routing managed over WebSockets.
- **Bitrate Constraints Control**: Dynamic WebRTC video bitrate limit selector (`100 kbps`, `500 kbps`, `2000 kbps`, or `Unlimited`).
- **Call Overlay UI**: Live video overlay featuring local/remote feeds and animated pulse effects during audio-only calls.

### 📡 DCN Network & QoS Simulation Studio
- **Artificial Latency Jitter ($0 - 1000\text{ ms}$)**: Injects configurable propagation delay server-side to simulate network jitter.
- **Simulated Packet Loss ($0\% - 25\%$)**: Randomly drops message packets server-side to demonstrate lossy wireless/cellular media behavior.
- **HTML5 Network Topology Canvas**: Dynamic 2D canvas animating Gateway server nodes, connected client nodes, active P2P links, and moving packet pulses.
- **RTT Latency & Bandwidth Graph**: Real-time Chart.js plot measuring Round-Trip Time (RTT) and throughput ($KB/s$).

### 🔬 Protocol Analyzer & Audit Logging
- **Wireshark-Style Protocol Inspector**: Logs every incoming and outgoing packet with direction ($\uparrow$/$\downarrow$), socket event, payload byte size, encryption mode, IV hex snippet, timestamp (`HH:MM:SS.ms`), and sender handle.
- **Structured Connection Audit Log**: Detailed audit trail capturing socket connections, WebSocket upgrades, user joins, key exchanges, WebRTC calls, and disconnects.
- **CSV Data Export**: One-click **Export CSV** for both the Protocol Analyzer and Audit Log for offline analysis and lab reporting.

### 🎨 Visual Theme Engine & Responsive Layout
- **8 Curated Visual Themes**: *Classic Green*, *Midnight Discord*, *Sunset Orange*, *Nebula Purple*, *Matrix Hacker Green*, *Dracula*, *OLED Pitch Black*, and *Royal Gold*.
- **Quick Dark/Light Toggle**: One-click quick toggle button saved persistently in `localStorage`.
- **Universal Sidebar Toggle (`☰`)**: Collapsible/expandable left sidebar supporting both desktop and mobile viewports.
- **Full Drag-and-Drop File Upload**: Full-screen drop overlay with image preview thumbnails, file type icons (📄 PDF, 📝 Text, 📊 Excel, 📦 ZIP), and click-to-download links.

---

## 🏗️ System Architecture & Directory Tree

```
orbit-telemetry-chat/
├── server.js                                # Node.js Express & Socket.IO server backend
├── index.html                               # Single-page frontend application (HTML5, CSS3, JS ES6+)
├── package.json                             # Dependencies manifest (express, socket.io)
├── package-lock.json                        # Dependency lockfile
├── README.md                                # Professional GitHub documentation
└── PROJECT_STRUCTURE_AND_FUNCTIONALITIES.md # System architecture & Socket event specifications
```

### Socket.IO Event Schema

| Event Name | Direction | Payload Description |
| :--- | :--- | :--- |
| `join` | Client $\rightarrow$ Server | Handshake containing handle and ECDH P-256 public key string |
| `update_users` | Server $\rightarrow$ Client | Array of active room users with online/last-seen presence data |
| `chat message` | Client $\leftrightarrow$ Server | Encrypted ciphertext, IV, type, simulated delay/loss params, and reply metadata |
| `typing` | Client $\leftrightarrow$ Server | Broadcasts `{ userId, username, isTyping }` state |
| `message_delivered` | Client $\leftrightarrow$ Server | Notifies sender of message delivery to recipient device |
| `message_read` | Client $\leftrightarrow$ Server | Notifies sender when message enters recipient viewport |
| `call_user` / `call_answer` | Client $\leftrightarrow$ Server | Routes WebRTC SDP offers/answers to target peers |
| `ice_candidate` | Client $\leftrightarrow$ Server | Forwards WebRTC ICE candidates for NAT traversal |
| `connection_log_update` | Server $\rightarrow$ Client | Emits system-wide network connection audit log entries |

---

## 🛠️ Installation & Setup (Local Development)

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0.0 or higher recommended)
- npm (v9.0.0 or higher)

### 1. Clone the Repository
```bash
git clone https://github.com/DaniyalSardarofficial/orbit-telemetry-chat.git
cd orbit-telemetry-chat
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Launch the Server
```bash
npm start
```
The server will start listening at **`http://localhost:3000`**.

### 4. Open in Browser
Open `http://localhost:3000` in multiple browser windows or devices to test messaging, calling, and telemetry monitoring!

---

## 🚀 Step-by-Step Usage Guide

1. **User Authentication**: Type your handle in the login modal and press **Enter** to connect.
2. **Secure Chatting**: Send messages to the global room. Plaintext is encrypted client-side using AES-GCM 256 before transmission.
3. **File Attachments**: Drag and drop any image or file directly onto the chat window to send it instantly.
4. **Voice & Video Calls**: Click the 📞 voice or 🎥 video call icons next to any active user in the sidebar to initiate a WebRTC session.
5. **Explore DCN Network Studio**: Click the **Network Monitor** tab in the sidebar to:
   - Adjust the **Artificial Latency Jitter** slider to simulate packet delay.
   - Adjust the **Simulated Packet Loss** slider to test dropped message warnings.
   - View live packet pulses on the **Topology Canvas**.
   - Inspect packets in the **Protocol Analyzer** and export logs via **Export CSV**.

---

## 🎓 Academic & Networking Theory

Orbit Telemetry Chat serves as an educational framework for studying computer networking concepts:
- **Layer 4 & Layer 7 Protocols**: Demonstrates TCP stream persistence and HTTP/1.1 WebSocket upgrade handshakes (`101 Switching Protocols`).
- **Quality of Service (QoS)**: Models propagation delay, network jitter, packet drop probability, and video stream bitrate throttling.
- **Hybrid Cryptography**: Demonstrates asymmetric Diffie-Hellman key agreement (ECDH P-256) combined with high-speed symmetric block cipher encryption (AES-GCM 256).
- **Topology Architectures**: Contrasts centralized client-server WebSockets with decentralized peer-to-peer WebRTC media flows.

---

## 🔒 Privacy & Security Policy

Orbit Telemetry Chat adheres to a **Zero-Trust Architecture**:
- All encryption keys are derived locally in browser volatile memory (`window.crypto.subtle`).
- Unencrypted message data **never** touches the server log or network wire.
- No third-party tracking, analytics, or external databases are used.

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

## 👤 Author & Maintainer

**Daniyal Sardar**
- GitHub: [@DaniyalSardarofficial](https://github.com/DaniyalSardarofficial)
- Project Repository: [https://github.com/DaniyalSardarofficial/orbit-telemetry-chat](https://github.com/DaniyalSardarofficial/orbit-telemetry-chat)

---
*Created with 💚 for real-time web engineering & computer networking research.*
