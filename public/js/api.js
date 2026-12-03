// JalGriha API Client & Real-time SSE Handler
const API = {
  baseUrl: '',

  async getState() {
    const res = await fetch('/api/state');
    return res.json();
  },

  async toggleMotor(on, autoOffMinutes = 30, notes = '') {
    const res = await fetch('/api/motor/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ on, autoOffMinutes, notes, requestedBy: window.currentRole || 'Owner' })
    });
    return res.json();
  },

  async alertTankFull(tenantName, room) {
    const res = await fetch('/api/motor/tank-full', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tenantName, room })
    });
    return res.json();
  },

  async createComplaint(data) {
    const res = await fetch('/api/complaints', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async updateComplaint(id, status, ownerNote) {
    const res = await fetch(`/api/complaints/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, ownerNote })
    });
    return res.json();
  },

  async addTenant(tenant) {
    const res = await fetch('/api/tenants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tenant)
    });
    return res.json();
  },

  async updateTenant(id, updates) {
    const res = await fetch(`/api/tenants/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    return res.json();
  },

  async deleteTenant(id) {
    const res = await fetch(`/api/tenants/${id}`, { method: 'DELETE' });
    return res.json();
  },

  async recordPayment(payment) {
    const res = await fetch('/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payment)
    });
    return res.json();
  },

  async uploadDocument(doc) {
    const res = await fetch('/api/documents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(doc)
    });
    return res.json();
  },

  async verifyDocument(id, status, notes) {
    const res = await fetch(`/api/documents/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, notes })
    });
    return res.json();
  },

  async postNotice(notice) {
    const res = await fetch('/api/notices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(notice)
    });
    return res.json();
  },

  async deleteNotice(id) {
    const res = await fetch(`/api/notices/${id}`, { method: 'DELETE' });
    return res.json();
  },

  // Setup real-time event stream
  connectEventStream(onEvent, onStatusChange) {
    let evtSource = null;

    const connect = () => {
      onStatusChange && onStatusChange('connecting');
      evtSource = new EventSource('/api/stream');

      evtSource.onopen = () => {
        onStatusChange && onStatusChange('connected');
      };

      evtSource.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          onEvent && onEvent(payload);
        } catch (e) {
          console.error('Error parsing SSE event:', e);
        }
      };

      evtSource.onerror = () => {
        onStatusChange && onStatusChange('disconnected');
        evtSource.close();
        setTimeout(connect, 3000); // Reconnect after 3s
      };
    };

    connect();
    return () => evtSource && evtSource.close();
  }
};

window.API = API;
