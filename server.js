const express = require('express');
const http = require('http');
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

// Allow large files (up to 50MB)
const io = new Server(server, { 
  maxHttpBufferSize: 5e7,
  cors: { origin: "*" }
});

app.get('/', (req, res) => { res.sendFile(__dirname + '/index.html'); });

let users = {};
let statuses = []; 
let activeCalls = []; // Active WebRTC pairs for topology visualization
let connectionLog = [];

function addConnectionLog(event, source, details, type) {
    const entry = {
        timestamp: new Date().toISOString(),
        event: event,
        source: source,
        details: details,
        type: type  // 'connect' | 'disconnect' | 'crypto' | 'call' | 'system'
    };
    connectionLog.unshift(entry);
    if (connectionLog.length > 100) connectionLog.pop();
    io.emit('connection_log_update', { log: connectionLog });
}

const getTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function broadcastTopology() {
  const nodes = Object.values(users).map(u => ({
    id: u.id,
    name: u.name,
    avatar: u.avatar
  }));
  io.emit('network_topology_update', {
    server: { id: 'server', name: 'Orbit Server', address: '127.0.0.1:3000' },
    nodes: nodes,
    links: activeCalls
  });
}

io.on('connection', (socket) => {
    addConnectionLog('connect', socket.id, 'TCP connection established, WebSocket upgrade complete', 'connect');
    
    // 1. JOIN
    socket.on('join', (data) => {
        const username = typeof data === 'object' ? data.username : data;
        const dhPublicKey = typeof data === 'object' ? data.dhPublicKey : null;

        users[socket.id] = { 
            name: username, 
            id: socket.id, 
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=random&color=fff`,
            dhPublicKey: dhPublicKey,
            isOnline: true,
            lastSeen: null
        };

        addConnectionLog('join', username, 'User joined with ECDH key', 'connect');

        // Broadcast updated user list to everyone
        io.emit('update_users', Object.values(users));
        
        // Notify others of join
        socket.broadcast.emit('user_joined', users[socket.id]);
        
        io.emit('user_status_change', { userId: socket.id, username, isOnline: true, lastSeen: null });

        // Send statuses to joiner
        socket.emit('update_statuses', statuses);

        // Send current topology
        broadcastTopology();
    });

    // 1b. ECDH KEY EXCHANGE
    socket.on('share_dh_key', (data) => {
        if(users[socket.id]) {
            users[socket.id].dhPublicKey = data.dhPublicKey;
            socket.broadcast.emit('user_dh_key', {
                userId: socket.id,
                username: users[socket.id].name,
                dhPublicKey: data.dhPublicKey
            });
            addConnectionLog('key_exchange', users[socket.id]?.name || socket.id, 'ECDH P-256 public key shared', 'crypto');
        }
    });

    socket.on('request_dh_keys', () => {
        socket.emit('all_dh_keys', Object.values(users).map(u => ({
            userId: u.id,
            username: u.name,
            dhPublicKey: u.dhPublicKey
        })));
    });

    // Typing indicator
    socket.on('typing', (data) => {
        socket.broadcast.emit('typing', data);
    });

    // Read receipts
    socket.on('message_delivered', (data) => {
        // data = { messageId, senderId }
        if (data.senderId) {
            io.to(data.senderId).emit('message_delivered', { messageId: data.messageId });
        }
    });

    socket.on('message_read', (data) => {
        // data = { messageId, senderId }
        if (data.senderId) {
            io.to(data.senderId).emit('message_read', { messageId: data.messageId });
        }
    });

    // Connection log request
    socket.on('request_connection_log', () => {
        socket.emit('connection_log_update', { log: connectionLog });
    });

    // 2. CHAT WITH NETWORK SIMULATION (LATENCY & DROP SIMULATION)
    socket.on('chat message', (data) => {
        let sender = users[socket.id];
        if(!sender) {
            sender = { name: data.user || 'Anonymous', avatar: `https://ui-avatars.com/api/?name=User&background=random` };
        }

        // Clear typing status for sender on message send
        socket.broadcast.emit('typing', { userId: socket.id, username: sender.name, isTyping: false });

        const payloadSize = JSON.stringify(data).length;
        const delay = Math.max(0, parseInt(data.simulatedDelay) || 0);
        const lossRate = Math.min(100, Math.max(0, parseInt(data.simulatedLoss) || 0));

        // Network Simulation: Dropped Packet Simulation
        if (lossRate > 0 && Math.random() * 100 < lossRate) {
            socket.emit('network_packet_dropped', {
                messageId: Date.now(),
                reason: `Simulated Packet Loss (${lossRate}% drop rate)`
            });
            return; // Drop packet
        }

        const msgObj = {
            id: Date.now(),
            type: data.type, 
            text: data.text || '',
            iv: data.iv || null,
            isE2EE: !!data.isE2EE,
            fileData: data.fileData || null,
            fileName: data.fileName || null,
            user: sender.name,
            avatar: sender.avatar,
            time: getTime(),
            size: payloadSize,
            senderId: socket.id,
            replyTo: data.replyTo || null
        };

        // Network Simulation: Artificial Latency Jitter
        if (delay > 0) {
            setTimeout(() => {
                io.emit('chat message', msgObj);
            }, delay);
        } else {
            io.emit('chat message', msgObj);
        }
    });

    // 3. STATUS
    socket.on('post_status', (statusText) => {
        if(!users[socket.id]) return;
        const newStatus = {
            user: users[socket.id].name,
            avatar: users[socket.id].avatar,
            text: statusText,
            time: getTime(),
            id: Date.now()
        };
        statuses.unshift(newStatus); 
        if(statuses.length > 20) statuses.pop();
        io.emit('update_statuses', statuses);
    });

    // 4. WEBRTC SIGNALING & TOPOLOGY TRACKING
    socket.on('call_user', (data) => {
        io.to(data.to).emit('call_incoming', { 
            offer: data.offer, 
            from: socket.id, 
            callerName: users[socket.id]?.name || 'Unknown',
            callType: data.callType // 'video' or 'audio'
        });
    });

    socket.on('call_answer', (data) => {
        // Register active P2P link for topology graph
        if (!activeCalls.some(c => (c.from === data.from && c.to === socket.id) || (c.from === socket.id && c.to === data.from))) {
            activeCalls.push({ from: data.from, to: socket.id, type: 'p2p_webrtc' });
        }
        broadcastTopology();

        io.to(data.to).emit('call_accepted', { answer: data.answer, from: socket.id });
        addConnectionLog('call_start', users[socket.id]?.name || socket.id, `WebRTC call established with ${users[data.to]?.name || data.to}`, 'call');
    });

    socket.on('ice_candidate', (data) => {
        io.to(data.to).emit('ice_candidate', { candidate: data.candidate, from: socket.id });
    });

    socket.on('end_call_signal', (data) => {
        if (data && data.to) {
            activeCalls = activeCalls.filter(c => !(c.from === socket.id && c.to === data.to) && !(c.from === data.to && c.to === socket.id));
            io.to(data.to).emit('call_ended');
        } else {
            activeCalls = activeCalls.filter(c => c.from !== socket.id && c.to !== socket.id);
        }
        broadcastTopology();
        addConnectionLog('call_end', users[socket.id]?.name || socket.id, 'WebRTC call ended', 'call');
    });

    socket.on('log_call_event', (data) => {
        if (data && data.to) {
            io.to(data.to).emit('system_chat_log', data.text);
        }
        socket.emit('system_chat_log', data.text);
    });

    // 5. METRICS & PING
    socket.on('network_ping', (callback) => { 
        if (typeof callback === 'function') callback(); 
    });

    // DISCONNECT
    socket.on('disconnect', () => {
        const user = users[socket.id];
        let disconnectedUser = user ? user.name : socket.id;
        
        if (user) {
            delete users[socket.id];
            activeCalls = activeCalls.filter(c => c.from !== socket.id && c.to !== socket.id);
            io.emit('update_users', Object.values(users));
            io.emit('user_left', user);
            broadcastTopology();
        }
        
        addConnectionLog('disconnect', disconnectedUser, 'User disconnected', 'disconnect');
        io.emit('user_status_change', { userId: socket.id, username: disconnectedUser, isOnline: false, lastSeen: new Date().toISOString() });
    });
});

server.listen(3000, () => { console.log('Orbit Server running on http://localhost:3000'); });