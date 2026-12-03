// JalGriha - Smart Home, Water & Hostel Management System
// High-performance Native Node.js Server (Zero External Dependencies)
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

// Ensure directories exist
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Load DB
function loadDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
    }
  } catch (err) {
    console.error('Error loading DB:', err);
  }
  return {
    motor: { isOn: false, startedAt: null, startedBy: 'Owner', autoOffMinutes: 30, history: [], tankFullAlerts: [] },
    tenants: [],
    complaints: [],
    documents: [],
    notices: [],
    payments: []
  };
}

let db = loadDB();

function saveDB() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving DB:', err);
  }
}

// Connected SSE clients for real-time broadcasts
const sseClients = new Set();

function broadcastEvent(eventType, payload) {
  const data = JSON.stringify({ type: eventType, data: payload, timestamp: new Date().toISOString() });
  const message = `data: ${data}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(message);
    } catch {
      sseClients.delete(client);
    }
  }
}

// Periodic check for auto-shutoff timer of water motor
setInterval(() => {
  if (db.motor.isOn && db.motor.startedAt && db.motor.autoOffMinutes) {
    const elapsedMinutes = (Date.now() - new Date(db.motor.startedAt).getTime()) / (1000 * 60);
    if (elapsedMinutes >= db.motor.autoOffMinutes) {
      console.log(`[WATER MOTOR] Auto-shutoff timer of ${db.motor.autoOffMinutes}m reached.`);
      const duration = Math.round(elapsedMinutes);
      db.motor.isOn = false;
      db.motor.history.unshift({
        id: 'hist-' + crypto.randomUUID().slice(0, 8),
        startedAt: db.motor.startedAt,
        stoppedAt: new Date().toISOString(),
        durationMinutes: duration,
        stoppedBy: `System (Auto Timer: ${db.motor.autoOffMinutes}m)`
      });
      db.motor.startedAt = null;
      saveDB();
      broadcastEvent('MOTOR_UPDATE', { motor: db.motor, message: 'Water motor auto-turned off after scheduled timer.' });
    }
  }
}, 15000);

// Get Local IPv4 addresses so phones on same Wi-Fi can connect easily
function getLocalIpAddresses() {
  const nets = os.networkInterfaces();
  const addresses = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        addresses.push(net.address);
      }
    }
  }
  return addresses;
}

// MIME types
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.webp': 'image/webp'
};

function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data));
}

function parseJSONBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 25 * 1024 * 1024) { // 25 MB limit for document uploads
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    return res.end();
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  // SSE Stream for real-time broadcasts to all phone clients
  if (pathname === '/api/stream') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*'
    });
    res.write(`data: ${JSON.stringify({ type: 'CONNECTED', message: 'Connected to JalGriha Real-time Hub' })}\n\n`);
    sseClients.add(res);

    const heartbeat = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch {
        clearInterval(heartbeat);
        sseClients.delete(res);
      }
    }, 20000);

    req.on('close', () => {
      clearInterval(heartbeat);
      sseClients.delete(res);
    });
    return;
  }

  // API Endpoints
  if (pathname.startsWith('/api/')) {
    try {
      // 1. Get entire app state
      if (pathname === '/api/state' && req.method === 'GET') {
        return sendJSON(res, 200, {
          success: true,
          data: db,
          network: {
            localIps: getLocalIpAddresses(),
            port: PORT
          }
        });
      }

      // 2. Water Motor Control
      if (pathname === '/api/motor/toggle' && req.method === 'POST') {
        const body = await parseJSONBody(req);
        const willBeOn = body.on !== undefined ? Boolean(body.on) : !db.motor.isOn;
        const autoOffMinutes = Number(body.autoOffMinutes) || 30;
        const requestedBy = body.requestedBy || 'Owner';

        if (willBeOn) {
          db.motor.isOn = true;
          db.motor.startedAt = new Date().toISOString();
          db.motor.startedBy = requestedBy;
          db.motor.autoOffMinutes = autoOffMinutes;
          db.motor.notes = body.notes || 'Main Overhead Tank Motor';
          broadcastEvent('MOTOR_UPDATE', {
            action: 'STARTED',
            motor: db.motor,
            alertTitle: '💧 Water Motor is ON!',
            alertMessage: `The water motor has been started by ${requestedBy}. Please fill buckets / tanks!`
          });
        } else {
          let duration = 0;
          if (db.motor.startedAt) {
            duration = Math.max(1, Math.round((Date.now() - new Date(db.motor.startedAt).getTime()) / (1000 * 60)));
          }
          db.motor.history.unshift({
            id: 'hist-' + crypto.randomUUID().slice(0, 8),
            startedAt: db.motor.startedAt || new Date().toISOString(),
            stoppedAt: new Date().toISOString(),
            durationMinutes: duration,
            stoppedBy: requestedBy
          });
          if (db.motor.history.length > 20) db.motor.history = db.motor.history.slice(0, 20);

          db.motor.isOn = false;
          db.motor.startedAt = null;
          broadcastEvent('MOTOR_UPDATE', {
            action: 'STOPPED',
            motor: db.motor,
            alertTitle: '⛔ Water Motor Stopped',
            alertMessage: `The water motor was stopped (Ran for ${duration} mins).`
          });
        }
        saveDB();
        return sendJSON(res, 200, { success: true, motor: db.motor });
      }

      // 3. Resident reports "Tank is Full"
      if (pathname === '/api/motor/tank-full' && req.method === 'POST') {
        const body = await parseJSONBody(req);
        const alert = {
          id: 'tf-' + crypto.randomUUID().slice(0, 8),
          tenantName: body.tenantName || 'A Resident',
          room: body.room || 'General',
          time: new Date().toISOString()
        };
        db.motor.tankFullAlerts.unshift(alert);
        if (db.motor.tankFullAlerts.length > 10) db.motor.tankFullAlerts = db.motor.tankFullAlerts.slice(0, 10);
        saveDB();

        broadcastEvent('TANK_FULL_ALERT', {
          alert,
          alertTitle: '🚨 TANK FULL ALERT!',
          alertMessage: `${alert.tenantName} (${alert.room}) reported the overhead tank is overflowing! Please turn off the motor.`
        });
        return sendJSON(res, 200, { success: true, alert });
      }

      // 4. Complaints: List & Create
      if (pathname === '/api/complaints' && req.method === 'GET') {
        return sendJSON(res, 200, { success: true, complaints: db.complaints });
      }

      if (pathname === '/api/complaints' && req.method === 'POST') {
        const body = await parseJSONBody(req);
        if (!body.description || !body.tenantName) {
          return sendJSON(res, 400, { error: 'Tenant name and description are required' });
        }
        const newComplaint = {
          id: 'c-' + crypto.randomUUID().slice(0, 8),
          tenantName: body.tenantName,
          room: body.room || 'General',
          category: body.category || 'General Maintenance',
          priority: body.priority || 'Normal',
          description: body.description,
          photoUrl: body.photoUrl || null,
          status: 'Open',
          createdAt: new Date().toISOString(),
          ownerNote: ''
        };
        db.complaints.unshift(newComplaint);
        saveDB();

        broadcastEvent('NEW_COMPLAINT', {
          complaint: newComplaint,
          alertTitle: '🛠️ New Complaint Filed',
          alertMessage: `[${newComplaint.category}] from ${newComplaint.tenantName} (${newComplaint.room}): "${newComplaint.description.slice(0, 40)}..."`
        });
        return sendJSON(res, 201, { success: true, complaint: newComplaint });
      }

      // 5. Update Complaint status or owner note
      if (pathname.startsWith('/api/complaints/') && req.method === 'PATCH') {
        const id = pathname.replace('/api/complaints/', '');
        const body = await parseJSONBody(req);
        const complaint = db.complaints.find(c => c.id === id);
        if (!complaint) return sendJSON(res, 404, { error: 'Complaint not found' });

        if (body.status) complaint.status = body.status;
        if (body.ownerNote !== undefined) complaint.ownerNote = body.ownerNote;
        saveDB();

        broadcastEvent('COMPLAINT_UPDATED', {
          complaint,
          alertTitle: '📋 Complaint Status Updated',
          alertMessage: `Complaint for ${complaint.room} is now ${complaint.status}. Note: ${complaint.ownerNote || 'None'}`
        });
        return sendJSON(res, 200, { success: true, complaint });
      }

      // 6. Tenants: Add, update, delete
      if (pathname === '/api/tenants' && req.method === 'POST') {
        const body = await parseJSONBody(req);
        const newTenant = {
          id: 't-' + crypto.randomUUID().slice(0, 8),
          name: body.name || 'New Tenant',
          phone: body.phone || '',
          room: body.room || 'Room 101',
          type: body.type || 'Flat Rent',
          monthlyRent: Number(body.monthlyRent) || 5000,
          dueDay: Number(body.dueDay) || 1,
          deposit: Number(body.deposit) || 0,
          prevMeterReading: Number(body.prevMeterReading) || 0,
          currMeterReading: Number(body.currMeterReading) || 0,
          meterRate: Number(body.meterRate) || 8,
          paymentStatus: 'Pending',
          lastPaymentDate: null,
          idVerified: false
        };
        db.tenants.push(newTenant);
        saveDB();
        broadcastEvent('TENANT_UPDATED', { tenants: db.tenants });
        return sendJSON(res, 201, { success: true, tenant: newTenant });
      }

      if (pathname.startsWith('/api/tenants/') && req.method === 'PATCH') {
        const id = pathname.replace('/api/tenants/', '');
        const body = await parseJSONBody(req);
        const tenant = db.tenants.find(t => t.id === id);
        if (!tenant) return sendJSON(res, 404, { error: 'Tenant not found' });

        Object.assign(tenant, body);
        saveDB();
        broadcastEvent('TENANT_UPDATED', { tenants: db.tenants });
        return sendJSON(res, 200, { success: true, tenant });
      }

      if (pathname.startsWith('/api/tenants/') && req.method === 'DELETE') {
        const id = pathname.replace('/api/tenants/', '');
        db.tenants = db.tenants.filter(t => t.id !== id);
        saveDB();
        broadcastEvent('TENANT_UPDATED', { tenants: db.tenants });
        return sendJSON(res, 200, { success: true });
      }

      // 7. Payments Record
      if (pathname === '/api/payments' && req.method === 'POST') {
        const body = await parseJSONBody(req);
        const payment = {
          id: 'pay-' + crypto.randomUUID().slice(0, 8),
          tenantId: body.tenantId,
          tenantName: body.tenantName,
          room: body.room,
          amount: Number(body.amount) || 0,
          month: body.month || new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }),
          paymentMethod: body.paymentMethod || 'UPI',
          date: body.date || new Date().toISOString().split('T')[0],
          referenceNo: body.referenceNo || 'REF-' + Math.floor(100000 + Math.random() * 900000)
        };
        db.payments.unshift(payment);

        // Update tenant status to Paid
        const tenant = db.tenants.find(t => t.id === body.tenantId);
        if (tenant) {
          tenant.paymentStatus = 'Paid';
          tenant.lastPaymentDate = payment.date;
        }

        saveDB();
        broadcastEvent('PAYMENT_RECORDED', { payment, tenants: db.tenants });
        return sendJSON(res, 201, { success: true, payment });
      }

      // 8. Document Vault (Identity verification, police verification, agreement)
      if (pathname === '/api/documents' && req.method === 'POST') {
        const body = await parseJSONBody(req);
        let savedFileName = 'doc_' + Date.now();
        let fileUrl = '';

        if (body.fileData && body.fileName) {
          // base64 file upload
          const ext = path.extname(body.fileName) || '.jpg';
          savedFileName += ext;
          const cleanBase64 = body.fileData.replace(/^data:[^;]+;base64,/, '');
          const buffer = Buffer.from(cleanBase64, 'base64');
          fs.writeFileSync(path.join(UPLOADS_DIR, savedFileName), buffer);
          fileUrl = `/uploads/${savedFileName}`;
        }

        const newDoc = {
          id: 'doc-' + crypto.randomUUID().slice(0, 8),
          tenantId: body.tenantId || '',
          tenantName: body.tenantName || 'Guest / Tenant',
          docType: body.docType || 'Government ID (Aadhaar/Passport)',
          filename: body.fileName || savedFileName,
          fileUrl: fileUrl,
          uploadedAt: new Date().toISOString(),
          status: 'Pending Verification',
          notes: body.notes || 'Identity paper uploaded by tenant'
        };
        db.documents.unshift(newDoc);
        saveDB();

        broadcastEvent('DOC_UPLOADED', {
          doc: newDoc,
          alertTitle: '📄 New Verification Doc Uploaded',
          alertMessage: `${newDoc.tenantName} uploaded "${newDoc.docType}" for owner review.`
        });
        return sendJSON(res, 201, { success: true, document: newDoc });
      }

      if (pathname.startsWith('/api/documents/') && req.method === 'PATCH') {
        const id = pathname.replace('/api/documents/', '');
        const body = await parseJSONBody(req);
        const doc = db.documents.find(d => d.id === id);
        if (!doc) return sendJSON(res, 404, { error: 'Document not found' });

        if (body.status) doc.status = body.status;
        if (body.notes !== undefined) doc.notes = body.notes;

        // If verified, mark tenant as verified too
        if (body.status === 'Verified') {
          const tenant = db.tenants.find(t => t.id === doc.tenantId || t.name === doc.tenantName);
          if (tenant) tenant.idVerified = true;
        }
        saveDB();
        broadcastEvent('DOC_STATUS_UPDATED', { doc, tenants: db.tenants });
        return sendJSON(res, 200, { success: true, document: doc });
      }

      // 9. Community Notices / Announcements
      if (pathname === '/api/notices' && req.method === 'POST') {
        const body = await parseJSONBody(req);
        const notice = {
          id: 'not-' + crypto.randomUUID().slice(0, 8),
          title: body.title || 'Notice',
          message: body.message || '',
          postedAt: new Date().toISOString(),
          priority: body.priority || 'General'
        };
        db.notices.unshift(notice);
        saveDB();

        broadcastEvent('NEW_NOTICE', {
          notice,
          alertTitle: '📢 New Notice: ' + notice.title,
          alertMessage: notice.message
        });
        return sendJSON(res, 201, { success: true, notice });
      }

      if (pathname.startsWith('/api/notices/') && req.method === 'DELETE') {
        const id = pathname.replace('/api/notices/', '');
        db.notices = db.notices.filter(n => n.id !== id);
        saveDB();
        broadcastEvent('NOTICE_DELETED', { notices: db.notices });
        return sendJSON(res, 200, { success: true });
      }

      return sendJSON(res, 404, { error: 'Endpoint not found' });
    } catch (err) {
      console.error('API Error:', err);
      return sendJSON(res, 500, { error: err.message || 'Internal server error' });
    }
  }

  // Serve static uploads
  if (pathname.startsWith('/uploads/')) {
    const filename = path.basename(pathname);
    const filePath = path.join(UPLOADS_DIR, filename);
    if (fs.existsSync(filePath)) {
      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': contentType });
      return fs.createReadStream(filePath).pipe(res);
    }
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('File not found');
  }

  // Serve static files from public/
  let reqPath = pathname === '/' ? '/index.html' : pathname;
  // Prevent directory traversal
  const safePath = path.normalize(reqPath).replace(/^(\.\.[\/\\])+/, '');
  let filePath = path.join(PUBLIC_DIR, safePath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'text/plain';
    res.writeHead(200, { 'Content-Type': contentType });
    return fs.createReadStream(filePath).pipe(res);
  }

  // Fallback to index.html for SPA routing
  const indexPath = path.join(PUBLIC_DIR, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return fs.createReadStream(indexPath).pipe(res);
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`=======================================================`);
  console.log(`💧 JalGriha Home & Hostel Management Server Started!`);
  console.log(`📱 Local Access:   http://localhost:${PORT}`);
  const ips = getLocalIpAddresses();
  if (ips.length > 0) {
    console.log(`📲 Open on Phone:  http://${ips[0]}:${PORT}`);
  }
  console.log(`=======================================================`);
});
