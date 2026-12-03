# JalGriha Next-Gen 💧🏠
### Futuristic Smart Home, Water Motor Alerts, Hostel Complaints & Rent Manager

Crafted with the modern creative **"vibecoder"** stack:
* **Next.js 14 (App Router)** & **TypeScript**
* **Tailwind CSS** with custom dark cyber theme
* **Lenis** for silky-smooth inertial scrolling
* **GSAP + ScrollTrigger** ticker synchronization
* **Framer Motion** for spring transitions, entrance reveals, and modals
* **Three.js 3D Liquid Canvas** with real-time reactive wave displacement & particle physics
* **Aceternity UI-Style Components**:
  * Mouse-tracking 3D Spotlight Tilt Cards (`AceternityCard`)
  * Scroll-tracking SVG Laser Path (`TracingBeam`)
* **Lucide React** modern iconography
* **Web Audio API Synth** for motor chimes and emergency sirens without audio files

---

## 🚀 How to Run the Next.js App

### 1. Install Dependencies
Open your terminal in `c:\Users\Asus\Downloads\notify` and run:

```bash
npm install
```

### 2. Start Next.js Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ⚡ Quick Alternative (Zero-Dependency Native Server)
If you want to run the lightweight version instantly without installing `node_modules`:
```bash
npm run server
# or
node server.js
```
Accessible immediately on your PC at [http://localhost:3000](http://localhost:3000) and on your phone at `http://192.168.31.207:3000`.

---

## 🌟 Key Modules

1. **💧 3D Water Motor Hub**:
   - Interactive Three.js liquid orb deforms faster and turns glowing cyan when the motor is ON.
   - Built-in audio chime triggers on click (`SoundFx.motorOn()`).
   - Live elapsed timer with auto-shutoff presets (15m, 30m, 45m, 60m).
   - Emergency **"Tank is Full!"** button sounds an urgent dual-tone alarm.

2. **🛠️ Hostel & Student Helpdesk**:
   - Bento Grid layout with category badges (Water, Electricity, Wi-Fi, Food/Mess, Cleanliness).
   - Urgency pills (`🚨 Urgent`, `High`, `Normal`).
   - Owner resolution tool to update status and add progress notes.

3. **💰 Rent & Electricity Sub-Meter**:
   - Automatic unit consumption calculation `(Current - Previous) * Rate`.
   - One-tap WhatsApp payment reminder deep-link (`https://wa.me/...`).
   - Digital rent receipt modal with confetti celebration!

4. **📁 Digital Identity Vault**:
   - Store Aadhaar cards, student IDs, police verification certificates, and rental agreements.
   - Owner verification stamp.

5. **📢 Community Noticeboard**:
   - Building broadcasts and hostel curfew notices.
