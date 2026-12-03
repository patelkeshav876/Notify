// =========================================================
// JalGriha Next-Gen • 3D Liquid Canvas, SlideTabs & Core Engine
// =========================================================

let state = {
  motor: {
    isOn: false,
    startedAt: null,
    autoOffMinutes: 30,
    history: [
      {
        id: "hist-1",
        startedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
        stoppedAt: new Date(Date.now() - 3600000 * 2.5).toISOString(),
        durationMinutes: 30,
        stoppedBy: "Owner"
      }
    ],
    tankFullAlerts: []
  },
  tenants: [
    {
      id: "t-101",
      name: "Aarav Sharma",
      phone: "+91 9876543210",
      room: "Flat 101 (2BHK)",
      type: "Family Rent",
      monthlyRent: 14000,
      dueDay: 5,
      deposit: 28000,
      prevMeterReading: 1420,
      currMeterReading: 1560,
      meterRate: 9,
      paymentStatus: "Pending",
      idVerified: true
    },
    {
      id: "t-201A",
      name: "Rohan Verma",
      phone: "+91 9123456789",
      room: "Hostel 201 - Bed A",
      type: "Student Hostel",
      monthlyRent: 6500,
      dueDay: 1,
      deposit: 10000,
      prevMeterReading: 0,
      currMeterReading: 0,
      meterRate: 0,
      paymentStatus: "Paid",
      idVerified: true
    },
    {
      id: "t-201B",
      name: "Priya Patel",
      phone: "+91 9988776655",
      room: "Hostel 201 - Bed B",
      type: "Student Hostel",
      monthlyRent: 6500,
      dueDay: 1,
      deposit: 10000,
      prevMeterReading: 0,
      currMeterReading: 0,
      meterRate: 0,
      paymentStatus: "Pending",
      idVerified: false
    }
  ],
  complaints: [
    {
      id: "c-1",
      tenantName: "Rohan Verma",
      room: "Hostel 201 - Bed A",
      category: "Water Supply & Bathroom",
      priority: "Urgent",
      description: "Geyser is not heating properly and the tap in washroom is leaking.",
      status: "In Progress",
      createdAt: new Date().toISOString(),
      ownerNote: "Plumber scheduled to inspect at 4:30 PM today."
    },
    {
      id: "c-2",
      tenantName: "Priya Patel",
      room: "Hostel 201 - Bed B",
      category: "Wi-Fi & Internet",
      priority: "Normal",
      description: "2nd floor hostel Wi-Fi router signal is weak in the study desk corner.",
      status: "Open",
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      ownerNote: ""
    }
  ],
  documents: [
    {
      id: "doc-1",
      tenantId: "t-101",
      tenantName: "Aarav Sharma",
      docType: "Aadhaar Card (Govt Verified)",
      filename: "aarav_aadhaar.pdf",
      uploadedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      status: "Verified"
    },
    {
      id: "doc-2",
      tenantId: "t-201A",
      tenantName: "Rohan Verma",
      docType: "College ID & Police Verification",
      filename: "rohan_student_id.pdf",
      uploadedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      status: "Verified"
    },
    {
      id: "doc-3",
      tenantId: "t-201B",
      tenantName: "Priya Patel",
      docType: "Aadhaar Card (Govt ID)",
      filename: "priya_id_upload.jpg",
      uploadedAt: new Date(Date.now() - 86400000).toISOString(),
      status: "Pending Review"
    }
  ],
  notices: [
    {
      id: "not-1",
      title: "Water Tank Cleaning Tomorrow",
      message: "Overhead water tanks will be sanitized tomorrow between 10:00 AM to 1:00 PM. Please fill buckets beforehand.",
      postedAt: new Date().toISOString(),
      priority: "Important"
    },
    {
      id: "not-2",
      title: "Hostel Main Gate Timings",
      message: "Reminder for hostel students: Night main entrance gate is locked at 10:30 PM sharp. For emergencies, notify the warden/owner in advance.",
      postedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      priority: "General"
    }
  ],
  payments: []
};

let currentRole = "owner";
let currentTab = "tab-water";
let currentComplaintFilter = "All";
let timerInterval = null;

// ================= INITIALIZATION =================
document.addEventListener("DOMContentLoaded", () => {
  initSlideTabs();
  init3DWaterCanvas();
  setupRoleSwitcher();
  setupEventListeners();

  // Render everything immediately (0ms visual load)
  renderAll();

  // Start live timer loop
  startMotorTimerLoop();

  // Setup scroll progress
  window.addEventListener("scroll", updateScrollProgress);

  // Try connecting to backend if running
  try {
    API.connectEventStream(handleRealtimeEvent, updateConnectionStatus);
  } catch (e) {}
});

// Update scroll progress bar
function updateScrollProgress() {
  const bar = document.getElementById("scroll-progress");
  if (!bar) return;
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? scrollTop / docHeight : 0;
  bar.style.transform = `scaleX(${progress})`;
}

// ================= 1. HOVER.DEV SLIDETABS COMPONENT =================
function initSlideTabs() {
  // Main Navigation SlideTabs
  setupMagneticCursor("main-slidetabs", "nav-cursor", (targetId) => {
    switchSection(targetId);
  });

  // Complaint Filter SlideTabs
  setupMagneticCursor("filter-slidetabs", "filter-cursor", (filterVal) => {
    currentComplaintFilter = filterVal;
    renderComplaints();
  });
}

function setupMagneticCursor(containerId, cursorId, onSelect) {
  const container = document.getElementById(containerId);
  const cursor = document.getElementById(cursorId);
  if (!container || !cursor) return;

  const items = container.querySelectorAll(".slidetab-item");

  const positionCursor = (el, opacity = 1) => {
    if (!el) {
      cursor.style.opacity = "0";
      return;
    }
    cursor.style.left = `${el.offsetLeft}px`;
    cursor.style.width = `${el.offsetWidth}px`;
    cursor.style.opacity = `${opacity}`;
  };

  // Position to initially active element
  const activeItem = container.querySelector(".slidetab-item.active");
  if (activeItem) {
    setTimeout(() => positionCursor(activeItem, 1), 50);
  }

  items.forEach((item) => {
    // Hover animation
    item.addEventListener("mouseenter", () => {
      positionCursor(item, 1);
    });

    // Click selection
    item.addEventListener("click", () => {
      items.forEach((i) => i.classList.remove("active"));
      item.classList.add("active");
      positionCursor(item, 1);

      const target = item.dataset.target || item.dataset.filter;
      if (onSelect) onSelect(target);
    });
  });

  // Return to active on mouse leave
  container.addEventListener("mouseleave", () => {
    const curActive = container.querySelector(".slidetab-item.active");
    if (curActive) {
      positionCursor(curActive, 1);
    } else {
      cursor.style.opacity = "0";
    }
  });
}

function switchSection(targetId) {
  document.querySelectorAll(".section-container").forEach((sec) => {
    sec.classList.remove("active-section");
  });
  const targetSec = document.getElementById(targetId);
  if (targetSec) {
    targetSec.classList.add("active-section");
  }

  // Sync mobile bottom nav
  document.querySelectorAll(".mob-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.target === targetId);
  });
}

// ================= 2. THREE.JS 3D LIQUID WATER ORB =================
let threeScene, threeCamera, threeRenderer, waterSphere, particlesGroup;

function init3DWaterCanvas() {
  const container = document.getElementById("three-water-canvas");
  if (!container) return;

  // Check if Three.js is available
  if (typeof THREE === "undefined") {
    container.innerHTML = `<div style="text-align:center; padding:50px; font-size:48px;">💧</div>`;
    return;
  }

  const width = container.clientWidth || 320;
  const height = container.clientHeight || 320;

  threeScene = new THREE.Scene();
  threeCamera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  threeCamera.position.z = 4.8;

  threeRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  threeRenderer.setSize(width, height);
  threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(threeRenderer.domElement);

  // 1. Icosahedron liquid sphere with wave displacement
  const geometry = new THREE.IcosahedronGeometry(1.5, 30);
  geometry.userData = { originalPositions: geometry.attributes.position.clone() };

  const material = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x0369a1,
    roughness: 0.1,
    metalness: 0.85,
    wireframe: true,
    transparent: true,
    opacity: 0.75,
  });

  waterSphere = new THREE.Mesh(geometry, material);
  threeScene.add(waterSphere);

  // 2. Floating Water Droplets Particles
  const particleCount = 100;
  const pGeometry = new THREE.BufferGeometry();
  const pPositions = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount * 3; i += 3) {
    pPositions[i] = (Math.random() - 0.5) * 5.5;
    pPositions[i + 1] = (Math.random() - 0.5) * 5.5;
    pPositions[i + 2] = (Math.random() - 0.5) * 4;
  }

  pGeometry.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
  const pMaterial = new THREE.PointsMaterial({
    color: 0x38bdf8,
    size: 0.045,
    transparent: true,
    opacity: 0.65,
  });

  particlesGroup = new THREE.Points(pGeometry, pMaterial);
  threeScene.add(particlesGroup);

  // 3. Lighting
  const ambLight = new THREE.AmbientLight(0xffffff, 1.2);
  threeScene.add(ambLight);

  const light1 = new THREE.PointLight(0x38bdf8, 3, 50);
  light1.position.set(3, 4, 3);
  threeScene.add(light1);

  const light2 = new THREE.PointLight(0x0ea5e9, 2, 50);
  light2.position.set(-3, -3, -2);
  threeScene.add(light2);

  // 4. Mouse movement tracking for 3D tilt
  let mouseX = 0;
  let mouseY = 0;
  window.addEventListener("mousemove", (e) => {
    const rect = container.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / width) * 2 - 1;
    mouseY = -(((e.clientY - rect.top) / height) * 2 - 1);
  });

  // 5. Animation Loop
  const clock = new THREE.Clock();
  const animate = () => {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    const isRunning = state.motor.isOn;
    const speed = isRunning ? 2.8 : 0.85;
    const waveAmp = isRunning ? 0.35 : 0.12;

    // Shift colors when motor is ON
    if (isRunning) {
      material.color.setHex(0x38bdf8);
      material.emissive.setHex(0x0284c7);
      material.opacity = 0.95;
    } else {
      material.color.setHex(0x0284c7);
      material.emissive.setHex(0x0f172a);
      material.opacity = 0.7;
    }

    // Dynamic wave deformation of sphere vertices
    const pos = geometry.attributes.position;
    const orig = geometry.userData.originalPositions;

    for (let i = 0; i < pos.count; i++) {
      const u = orig.getX(i);
      const v = orig.getY(i);
      const w = orig.getZ(i);

      const wave = Math.sin(u * 3 + elapsed * speed) *
                   Math.cos(v * 3 + elapsed * speed) *
                   Math.sin(w * 3 + elapsed * speed);

      const factor = 1 + wave * waveAmp;
      pos.setXYZ(i, u * factor, v * factor, w * factor);
    }
    pos.needsUpdate = true;

    // Smooth 3D rotation & mouse tilt
    waterSphere.rotation.y += isRunning ? 0.022 : 0.007;
    waterSphere.rotation.x += (mouseY * 0.4 - waterSphere.rotation.x) * 0.05;
    waterSphere.rotation.y += (mouseX * 0.4 - waterSphere.rotation.y) * 0.05;

    particlesGroup.rotation.y -= isRunning ? 0.012 : 0.004;

    threeRenderer.render(threeScene, threeCamera);
  };

  animate();

  // Resize handler
  window.addEventListener("resize", () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    threeCamera.aspect = w / h;
    threeCamera.updateProjectionMatrix();
    threeRenderer.setSize(w, h);
  });
}

// ================= 3. ACETERNITY 3D TILT CARDS =================
function apply3DTiltCards() {
  const cards = document.querySelectorAll(".tilt-card");
  cards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -7;
      const rotateY = ((x - centerX) / centerX) * 7;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    });
  });
}

// ================= 4. CORE MODULES RENDERING =================
function renderAll() {
  renderWater();
  renderComplaints();
  renderRent();
  renderDocs();
  renderNotices();
  apply3DTiltCards();
}

function renderWater() {
  const m = state.motor;
  const powerBtn = document.getElementById("motor-power-btn");
  const statusPill = document.getElementById("motor-status-pill");
  const timerDisplay = document.getElementById("motor-timer-display");
  const timerSub = document.getElementById("motor-timer-sub");
  const historyList = document.getElementById("motor-history-list");
  const alertsContainer = document.getElementById("motor-tank-alerts");

  if (!powerBtn) return;

  if (m.isOn) {
    powerBtn.classList.add("is-active");
    document.getElementById("power-btn-text").innerText = "STOP WATER PUMP";
    statusPill.className = "motor-status-pill on";
    statusPill.innerHTML = '<span class="status-indicator"></span> PUMP RUNNING NOW';
  } else {
    powerBtn.classList.remove("is-active");
    document.getElementById("power-btn-text").innerText = "START WATER PUMP";
    statusPill.className = "motor-status-pill off";
    statusPill.innerHTML = '<span class="status-indicator"></span> PUMP IS OFF';
    timerDisplay.innerText = "00:00";
    timerSub.innerText = "Tap button below to start broadcast";
  }

  // History list
  if (historyList) {
    historyList.innerHTML = m.history.map((h) => `
      <div class="tilt-card" style="padding:12px; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center;">
        <div>
          <span style="font-weight:700; color:var(--cyan-glow); font-size:12px;">💧 Ran for ${h.durationMinutes} min</span>
          <div style="font-size:10px; color:#94a3b8;">${new Date(h.startedAt).toLocaleDateString([], { month: "short", day: "numeric" })} • By ${h.stoppedBy}</div>
        </div>
        <span class="badge-status Resolved">Completed</span>
      </div>
    `).join("");
  }

  // Tank alerts
  if (alertsContainer) {
    if (m.tankFullAlerts.length > 0) {
      alertsContainer.innerHTML = m.tankFullAlerts.map((a) => `
        <div style="background:rgba(239,68,68,0.2); border:1px solid #ef4444; border-radius:12px; padding:10px 14px; margin-top:8px; display:flex; justify-content:space-between; align-items:center;">
          <div>
            <strong style="color:#f87171; font-size:12px;">🚨 TANK OVERFLOW REPORTED!</strong>
            <div style="font-size:11px; color:#94a3b8;">By ${a.tenantName} (${a.room})</div>
          </div>
          <button onclick="dismissTankAlert('${a.id}')" style="background:#ef4444; color:#fff; border:none; padding:4px 8px; border-radius:6px; font-size:11px; cursor:pointer;">Acknowledge</button>
        </div>
      `).join("");
    } else {
      alertsContainer.innerHTML = "";
    }
  }
}

function startMotorTimerLoop() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    if (state.motor.isOn && state.motor.startedAt) {
      const elapsedMs = Date.now() - new Date(state.motor.startedAt).getTime();
      const totalSec = Math.floor(elapsedMs / 1000);
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      const str = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

      const el = document.getElementById("motor-timer-display");
      const sub = document.getElementById("motor-timer-sub");
      if (el) el.innerText = str;
      if (sub) sub.innerText = `Auto-shutoff scheduled in ${state.motor.autoOffMinutes}m`;
    }
  }, 1000);
}

// Toggle Water Motor
function handleMotorToggle() {
  window.soundController && window.soundController.init();
  const willBeOn = !state.motor.isOn;
  const autoOffMinutes = parseInt(document.querySelector(".chip-btn.active")?.dataset.mins || "30", 10);

  state.motor.isOn = willBeOn;
  state.motor.startedAt = willBeOn ? new Date().toISOString() : null;
  state.motor.autoOffMinutes = autoOffMinutes;

  if (willBeOn) {
    window.soundController && window.soundController.playMotorStartedChime();
    showToast("💧 Water Motor Started!", `Broadcast sent to all residents. Scheduled for ${autoOffMinutes}m.`, "water");
  } else {
    window.soundController && window.soundController.playMotorStoppedSound();
    showToast("⛔ Water Motor Stopped", "The pump has been shut down.", "info");
    state.motor.history.unshift({
      id: "h-" + Date.now(),
      startedAt: new Date(Date.now() - 1800000).toISOString(),
      stoppedAt: new Date().toISOString(),
      durationMinutes: autoOffMinutes,
      stoppedBy: currentRole === "owner" ? "Owner" : "Resident"
    });
  }

  // Also sync with server if online
  try {
    API.toggleMotor(willBeOn, autoOffMinutes, "Main Water Pump");
  } catch (e) {}

  renderWater();
}

// Tank Full Alert
function handleTankFullAlert() {
  window.soundController && window.soundController.init();
  window.soundController && window.soundController.playTankFullAlarm();

  const alertItem = {
    id: "tf-" + Date.now(),
    tenantName: "Rohan (Hostel 201)",
    room: "2nd Floor",
    time: new Date().toISOString()
  };
  state.motor.tankFullAlerts.unshift(alertItem);
  showToast("🚨 TANK FULL ALERT!", "Overhead water tank is overflowing! Turn off pump.", "danger");
  renderWater();

  try {
    API.alertTankFull(alertItem.tenantName, alertItem.room);
  } catch (e) {}
}

function dismissTankAlert(id) {
  state.motor.tankFullAlerts = state.motor.tankFullAlerts.filter((a) => a.id !== id);
  renderWater();
}

// Render Complaints
function renderComplaints() {
  const container = document.getElementById("complaints-list");
  if (!container) return;

  let list = state.complaints;
  if (currentComplaintFilter !== "All") {
    list = list.filter((c) => c.status === currentComplaintFilter);
  }

  container.innerHTML = list.map((c) => {
    const isUrgent = c.priority === "Urgent";
    const statusClass = c.status.replace(/\s+/g, "");

    return `
      <div class="tilt-card ${isUrgent ? 'border-l-4 border-l-red-500' : ''}" onclick="openComplaintModal('${c.id}')">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span style="font-size:11px; font-weight:700; color:var(--cyan-glow); text-transform:uppercase;">${c.category}</span>
          <span class="badge-status ${statusClass}">${c.status}</span>
        </div>
        <p style="font-size:13px; font-weight:500; color:#e2e8f0; margin-bottom:10px; line-height:1.4;">
          ${escapeHtml(c.description)}
        </p>
        ${c.ownerNote ? `
          <div style="background:rgba(3,7,18,0.7); border:1px solid #1e293b; padding:8px 10px; border-radius:8px; font-size:11px; color:#38bdf8; margin-bottom:8px;">
            💬 <strong>Owner Update:</strong> ${escapeHtml(c.ownerNote)}
          </div>
        ` : ""}
        <div style="display:flex; justify-content:space-between; font-size:11px; color:#64748b; border-top:1px solid #1e293b; padding-top:8px;">
          <span>${c.tenantName} (${c.room})</span>
          <span>${new Date(c.createdAt).toLocaleDateString([], { month: "short", day: "numeric" })}</span>
        </div>
      </div>
    `;
  }).join("");

  apply3DTiltCards();
}

// Render Rent & Bills
function renderRent() {
  const container = document.getElementById("tenants-rent-list");
  const totalDueEl = document.getElementById("stat-total-due");
  const paidCountEl = document.getElementById("stat-paid-count");
  if (!container) return;

  let totalDue = 0;
  let paidCount = 0;

  container.innerHTML = state.tenants.map((t) => {
    const meterUnits = Math.max(0, (t.currMeterReading || 0) - (t.prevMeterReading || 0));
    const elecBill = meterUnits * (t.meterRate || 0);
    const totalBill = t.monthlyRent + elecBill;
    const isPaid = t.paymentStatus === "Paid";

    if (isPaid) paidCount++;
    else totalDue += totalBill;

    // WhatsApp Message URL
    const waText = encodeURIComponent(
      `Hello ${t.name},\nThis is a friendly rent reminder for ${t.room}.\n• Rent: ₹${t.monthlyRent}\n` +
      (elecBill > 0 ? `• Electricity (${meterUnits}u @ ₹${t.meterRate}): ₹${elecBill}\n` : "") +
      `• Total Due: ₹${totalBill}\n• Due Date: ${t.dueDay}th of this month.\nPlease pay via UPI. Thank you!`
    );
    const waLink = `https://wa.me/${(t.phone || "").replace(/[^0-9]/g, "")}?text=${waText}`;

    return `
      <div class="tilt-card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:10px;">
          <div>
            <div style="font-weight:800; font-size:15px; color:#fff;">
              ${t.name} ${t.idVerified ? '<span style="color:#10b981; font-size:12px;">✓ Verified</span>' : '<span style="color:#f59e0b; font-size:10px;">(ID Pending)</span>'}
            </div>
            <div style="font-size:11px; color:#94a3b8;">${t.room} • ${t.type}</div>
          </div>
          <span class="badge-status ${isPaid ? 'Resolved' : 'Open'}">${isPaid ? 'Paid' : 'Due ₹' + totalBill.toLocaleString('en-IN')}</span>
        </div>

        <div style="background:rgba(3,7,18,0.7); border:1px solid #1e293b; border-radius:10px; padding:10px; font-size:12px; margin-bottom:10px;">
          <div style="display:flex; justify-content:space-between; color:#94a3b8; margin-bottom:3px;">
            <span>Monthly Rent:</span>
            <span style="color:#fff;">₹${t.monthlyRent.toLocaleString('en-IN')}</span>
          </div>
          ${elecBill > 0 ? `
            <div style="display:flex; justify-content:space-between; color:#94a3b8; margin-bottom:3px;">
              <span style="color:var(--cyan-glow);">⚡ Electricity (${meterUnits}u @ ₹${t.meterRate}):</span>
              <span style="color:#fff;">+ ₹${elecBill.toLocaleString('en-IN')}</span>
            </div>
          ` : ""}
          <div style="display:flex; justify-content:space-between; font-weight:800; border-top:1px solid #1e293b; padding-top:4px; margin-top:4px;">
            <span>Total Monthly Due:</span>
            <span style="color:var(--cyan-glow);">₹${totalBill.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div class="card-actions-row">
          ${t.phone ? `
            <a href="${waLink}" target="_blank" class="btn-wa-link">
              <span>💬</span> WhatsApp Reminder
            </a>
          ` : ""}
          ${!isPaid ? `
            <button class="btn-card-action" style="background:#0284c7; color:#fff;" onclick="markRentPaid('${t.id}')">
              Mark Paid
            </button>
          ` : `
            <button class="btn-card-action" onclick="showReceiptModal('${t.id}')">
              📄 Receipt
            </button>
          `}
        </div>
      </div>
    `;
  }).join("");

  if (totalDueEl) totalDueEl.innerText = "₹" + totalDue.toLocaleString("en-IN");
  if (paidCountEl) paidCountEl.innerText = `${paidCount}/${state.tenants.length}`;

  apply3DTiltCards();
}

function markRentPaid(tenantId) {
  const t = state.tenants.find((item) => item.id === tenantId);
  if (!t) return;
  t.paymentStatus = "Paid";
  renderRent();
  showToast("💰 Payment Cleared", `Received payment from ${t.name}`, "success");

  // Trigger confetti if library loaded
  if (typeof confetti === "function") {
    confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
  }
}

function showReceiptModal(tenantId) {
  const tenant = state.tenants.find((t) => t.id === tenantId);
  const content = document.getElementById("receipt-modal-content");
  if (!tenant || !content) return;

  content.innerHTML = `
    <div style="font-size:28px; margin-bottom:4px;">🏠</div>
    <h4 style="font-size:15px; font-weight:800; color:#fff;">JalGriha Verified Receipt</h4>
    <p style="font-size:11px; color:#94a3b8; margin-bottom:12px;">Ref: REC-${Math.floor(100000 + Math.random() * 900000)}</p>
    <div style="display:flex; flex-direction:column; gap:6px; font-size:12px; text-align:left; background:#030712; padding:12px; border-radius:10px; border:1px solid #1e293b;">
      <div style="display:flex; justify-content:space-between;"><span style="color:#94a3b8;">Tenant:</span> <strong>${tenant.name}</strong></div>
      <div style="display:flex; justify-content:space-between;"><span style="color:#94a3b8;">Unit:</span> <span>${tenant.room}</span></div>
      <div style="display:flex; justify-content:space-between;"><span style="color:#94a3b8;">Amount:</span> <strong style="color:#10b981;">₹${tenant.monthlyRent.toLocaleString('en-IN')}</strong></div>
      <div style="display:flex; justify-content:space-between;"><span style="color:#94a3b8;">Status:</span> <span class="badge-status Resolved">PAID & VERIFIED</span></div>
    </div>
  `;
  openModal("receipt-modal");
}

// Render Docs
function renderDocs() {
  const container = document.getElementById("documents-list");
  if (!container) return;

  container.innerHTML = state.documents.map((d) => `
    <div class="tilt-card" style="display:flex; justify-content:space-between; align-items:center;">
      <div style="display:flex; align-items:center; gap:12px;">
        <div style="font-size:24px;">📄</div>
        <div>
          <div style="font-weight:800; font-size:13px; color:#fff;">${d.docType}</div>
          <div style="font-size:11px; color:#94a3b8;">${d.tenantName} • ${d.filename}</div>
        </div>
      </div>
      <div>
        ${d.status === "Verified"
          ? '<span class="badge-status Resolved">Verified ✓</span>'
          : `<button onclick="verifyDoc('${d.id}')" style="background:#0284c7; color:#fff; border:none; padding:5px 10px; border-radius:6px; font-size:11px; font-weight:700; cursor:pointer;">Verify</button>`}
      </div>
    </div>
  `).join("");

  apply3DTiltCards();
}

function verifyDoc(id) {
  const doc = state.documents.find((d) => d.id === id);
  if (doc) {
    doc.status = "Verified";
    renderDocs();
    showToast("Document Verified", `Marked ${doc.docType} as verified.`, "success");
  }
}

// Render Notices
function renderNotices() {
  const container = document.getElementById("notices-list");
  if (!container) return;

  container.innerHTML = state.notices.map((n) => `
    <div class="tilt-card ${n.priority === 'Important' ? 'border-l-4 border-l-amber-500' : ''}">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <strong style="color:#fff; font-size:14px;">📢 ${escapeHtml(n.title)}</strong>
        <span class="badge-status ${n.priority === 'Important' ? 'Open' : 'InProgress'}">${n.priority}</span>
      </div>
      <p style="font-size:12px; color:#cbd5e1; line-height:1.5; margin-bottom:8px;">${escapeHtml(n.message)}</p>
      <div style="font-size:10px; color:#64748b;">Posted on ${new Date(n.postedAt).toLocaleDateString([], { month: "short", day: "numeric" })}</div>
    </div>
  `).join("");

  apply3DTiltCards();
}

// ================= ROLE & EVENTS =================
function setupRoleSwitcher() {
  const ownerBtn = document.getElementById("role-owner");
  const tenantBtn = document.getElementById("role-tenant");

  ownerBtn?.addEventListener("click", () => {
    currentRole = "owner";
    ownerBtn.classList.add("active");
    tenantBtn.classList.remove("active");
    document.querySelectorAll(".owner-only").forEach((el) => el.style.display = "");
  });

  tenantBtn?.addEventListener("click", () => {
    currentRole = "tenant";
    tenantBtn.classList.add("active");
    ownerBtn.classList.remove("active");
    document.querySelectorAll(".owner-only").forEach((el) => el.style.display = "none");
  });
}

function setupEventListeners() {
  document.getElementById("motor-power-btn")?.addEventListener("click", handleMotorToggle);
  document.getElementById("btn-tank-full")?.addEventListener("click", handleTankFullAlert);

  // Preset chips
  document.querySelectorAll(".chip-btn").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".chip-btn").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
    });
  });

  // Mobile Bottom Bar Navigation
  document.querySelectorAll(".mob-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.target;
      switchSection(target);
    });
  });

  // Forms
  document.getElementById("new-complaint-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("new-comp-name").value;
    const room = document.getElementById("new-comp-room").value;
    const cat = document.getElementById("new-comp-category").value;
    const priority = document.getElementById("new-comp-priority").value;
    const desc = document.getElementById("new-comp-desc").value;

    state.complaints.unshift({
      id: "c-" + Date.now(),
      tenantName: name,
      room,
      category: cat,
      priority,
      description: desc,
      status: "Open",
      createdAt: new Date().toISOString()
    });
    closeModal("new-complaint-modal");
    renderComplaints();
    showToast("🛠️ Complaint Submitted", "Owner notified.", "success");
  });
}

// Complaint Detail Modal
function openComplaintModal(id) {
  const c = state.complaints.find((comp) => comp.id === id);
  if (!c) return;

  document.getElementById("modal-complaint-id").value = c.id;
  document.getElementById("modal-complaint-title").innerText = `${c.category} (${c.room})`;
  document.getElementById("modal-complaint-desc").innerText = c.description;
  document.getElementById("modal-complaint-status").value = c.status;
  document.getElementById("modal-complaint-note").value = c.ownerNote || "";
  openModal("complaint-detail-modal");
}

function handleUpdateComplaint() {
  const id = document.getElementById("modal-complaint-id").value;
  const status = document.getElementById("modal-complaint-status").value;
  const note = document.getElementById("modal-complaint-note").value;

  const c = state.complaints.find((comp) => comp.id === id);
  if (c) {
    c.status = status;
    c.ownerNote = note;
    renderComplaints();
    closeModal("complaint-detail-modal");
    showToast("Complaint Updated", `Status is now ${status}`, "success");
  }
}

// Modal Helpers
function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add("open");
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove("open");
}

function showToast(title, message, type = "info") {
  const banner = document.getElementById("toast-banner");
  const icon = document.getElementById("toast-icon");
  const titleEl = document.getElementById("toast-title");
  const msgEl = document.getElementById("toast-msg");
  if (!banner) return;

  banner.className = `toast-banner show ${type === 'danger' ? 'danger' : ''}`;
  icon.innerText = type === "danger" ? "🚨" : type === "water" ? "💧" : "🔔";
  titleEl.innerText = title;
  msgEl.innerText = message;

  clearTimeout(banner._t);
  banner._t = setTimeout(() => banner.classList.remove("show"), 5000);
}

function escapeHtml(str) {
  if (!str) return "";
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
