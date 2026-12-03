"use client";

import React, { useState, useEffect } from "react";
import HeroMotorSection from "@/components/sections/HeroMotorSection";
import ComplaintsHubSection, { Complaint } from "@/components/sections/ComplaintsHubSection";
import RentMeterSection, { Tenant } from "@/components/sections/RentMeterSection";
import IdentityVaultSection, { DocumentRecord } from "@/components/sections/IdentityVaultSection";
import NoticeTickerSection, { Notice } from "@/components/sections/NoticeTickerSection";
import DeveloperPanel from "@/components/sections/DeveloperPanel";
import OwnerRegisterModal, { PropertyDetails } from "@/components/modals/OwnerRegisterModal";
import AuthModal from "@/components/auth/AuthModal";
import { TracingBeam } from "@/components/ui/TracingBeam";
import { SoundFx, formatDate } from "@/lib/utils";
import { subscribePhoneToPush, triggerServerPush } from "@/lib/pushClient";
import { triggerNativeHaptic } from "@/lib/nativeApp";
import {
  fetchAllFromSupabase,
  loginWithSupabase,
  createUserInSupabase,
  savePropertyToSupabase,
  updateMotorInSupabase,
  createComplaintInSupabase,
  updateComplaintInSupabase,
  updateTenantInSupabase,
  createDocumentInSupabase,
  verifyDocumentInSupabase,
  createNoticeInSupabase,
  subscribeToRealtimeChanges,
  syncGoogleAuthUser,
  signOutSupabase,
  type AppUser,
  type HostelProperty,
  type UserRole,
} from "@/lib/dbSync";
import { motion, AnimatePresence } from "framer-motion";

const DEFAULT_USERS: AppUser[] = [
  {
    id: "u-dev",
    name: "Keshav Patel (Developer)",
    email: "patelkeshav876@gmail.com",
    phone: "9999900000",
    password: "dev1234",
    role: "developer",
    propertyId: null,
    room: "HQ",
  },
  {
    id: "u-admin",
    name: "Ramesh Owner",
    email: "owner@jalgriha.in",
    phone: "9876500001",
    password: "owner1234",
    role: "admin",
    propertyId: "default-property",
    room: "Owner",
  },
  {
    id: "u-user",
    name: "Rohan Verma",
    email: "rohan@jalgriha.in",
    phone: "9123456789",
    password: "user1234",
    role: "user",
    propertyId: "default-property",
    room: "Hostel 201 - Bed A",
  },
];

export default function Home() {
  // Auth & Role State (Default: normal resident user)
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [users, setUsers] = useState<AppUser[]>(DEFAULT_USERS);

  const role: UserRole = currentUser?.role || "user";

  // Multi-Hostel / Property State
  const [properties, setProperties] = useState<HostelProperty[]>([
    {
      id: "default-property",
      propertyName: "Shanti Niwas & Hostel",
      houseType: "Hostel + Flats (Mixed)",
      waterSource: "Shared Borewell + Overhead Tank",
      waterTiming: "Subah 7:00 AM & Shaam 6:30 PM",
      upiOrPaymentNote: "owner@upi",
      houseRules: "Main gate raat 10:30 PM band hoga • Safai rakhein",
    },
  ]);
  const [activePropertyId, setActivePropertyId] = useState("default-property");
  const [isPropertyModalOpen, setIsPropertyModalOpen] = useState(false);

  const activeProperty =
    properties.find((p) => p.id === activePropertyId) || properties[0];

  // Push Notification State
  const [pushEnabled, setPushEnabled] = useState(false);
  const [subscriberCount, setSubscriberCount] = useState(0);

  // Motor state
  const [motorState, setMotorState] = useState({
    isOn: false,
    startedAt: null as string | null,
    autoOffMinutes: 30,
    startedBy: "Owner",
  });

  // Complaints state
  const [complaints, setComplaints] = useState<Complaint[]>([
    {
      id: "c-1",
      tenantName: "Rohan Verma",
      room: "Hostel 201 - Bed A",
      category: "Paani / Bathroom",
      priority: "Urgent",
      description: "Geyser garam nahi ho raha aur bathroom ka tap leak kar raha hai.",
      status: "In Progress",
      createdAt: "2026-11-24T08:00:00.000Z",
      ownerNote: "Plumber aaj shaam 4:30 PM aayega.",
    },
    {
      id: "c-2",
      tenantName: "Priya Patel",
      room: "Hostel 201 - Bed B",
      category: "Wi-Fi / Internet",
      priority: "Normal",
      description: "2nd floor corner room me Wi-Fi signal slow aa raha hai.",
      status: "Open",
      createdAt: "2026-11-24T09:30:00.000Z",
    },
  ]);

  // Tenants & Rent state
  const [tenants, setTenants] = useState<Tenant[]>([
    {
      id: "t-101",
      name: "Aarav Sharma",
      phone: "+91 9876543210",
      room: "Flat 101 (2BHK)",
      type: "Family Rent",
      monthlyRent: 14000,
      dueDay: 5,
      rentDueDate: "2026-12-05",
      electricityDueDate: "2026-12-02",
      electricityAmount: 1260,
      prevMeterReading: 1420,
      currMeterReading: 1560,
      meterRate: 9,
      paymentStatus: "Pending",
      idVerified: true,
    },
    {
      id: "t-201A",
      name: "Rohan Verma",
      phone: "+91 9123456789",
      room: "Hostel 201 - Bed A",
      type: "Student Hostel",
      monthlyRent: 6500,
      dueDay: 1,
      rentDueDate: "2026-12-01",
      electricityDueDate: "2026-12-01",
      electricityAmount: 0,
      prevMeterReading: 0,
      currMeterReading: 0,
      meterRate: 0,
      paymentStatus: "Paid",
      idVerified: true,
    },
    {
      id: "t-201B",
      name: "Priya Patel",
      phone: "+91 9988776655",
      room: "Hostel 201 - Bed B",
      type: "Student Hostel",
      monthlyRent: 6500,
      dueDay: 1,
      rentDueDate: "2026-12-01",
      electricityDueDate: "2026-12-01",
      electricityAmount: 0,
      prevMeterReading: 0,
      currMeterReading: 0,
      meterRate: 0,
      paymentStatus: "Pending",
      idVerified: false,
    },
  ]);

  // Documents state
  const [documents, setDocuments] = useState<DocumentRecord[]>([
    {
      id: "doc-1",
      tenantName: "Aarav Sharma",
      docType: "Aadhaar Card",
      filename: "aarav_aadhaar.pdf",
      status: "Verified",
      uploadedAt: "2026-11-20T10:00:00.000Z",
    },
    {
      id: "doc-2",
      tenantName: "Rohan Verma",
      docType: "College ID & Police Verification",
      filename: "rohan_id_police.pdf",
      status: "Verified",
      uploadedAt: "2026-11-22T14:00:00.000Z",
    },
    {
      id: "doc-3",
      tenantName: "Priya Patel",
      docType: "Aadhaar Card",
      filename: "priya_id_card.jpg",
      status: "Pending Review",
      uploadedAt: "2026-11-23T11:00:00.000Z",
    },
  ]);

  // Notices state
  const [notices, setNotices] = useState<Notice[]>([
    {
      id: "not-1",
      title: "Kal Paani ki Tanki Safai Hogi",
      message: "Kal subah 10:00 AM se 1:00 PM tak tanki saaf hogi. Kripya pehle paani bhar lein.",
      postedAt: "2026-11-24T06:00:00.000Z",
      priority: "Important",
    },
    {
      id: "not-2",
      title: "Hostel Main Gate Timing",
      message: "Raat 10:30 PM ke baad main gate band rahega. Late aane par owner ko pehle batayein.",
      postedAt: "2026-11-22T18:00:00.000Z",
      priority: "General",
    },
  ]);

  const [toast, setToast] = useState<{
    title: string;
    message: string;
    type: "water" | "alarm" | "info";
  } | null>(null);

  const triggerToast = (
    title: string,
    message: string,
    type: "water" | "alarm" | "info"
  ) => {
    setToast({ title, message, type });
    setTimeout(() => setToast(null), 5000);
  };

  // Restore logged-in user (local + Google OAuth) & listen to Navbar Login/Logout events
  useEffect(() => {
    try {
      const saved = localStorage.getItem("jg_logged_user");
      if (saved) {
        const parsed: AppUser = JSON.parse(saved);
        setCurrentUser(parsed);
        if (parsed.propertyId) setActivePropertyId(parsed.propertyId);
      }
    } catch {}

    // Sync Google OAuth redirect login if user signed in via Google
    syncGoogleAuthUser()
      .then((gUser) => {
        if (gUser) {
          setCurrentUser(gUser);
          if (gUser.propertyId) setActivePropertyId(gUser.propertyId);
          localStorage.setItem("jg_logged_user", JSON.stringify(gUser));
          window.dispatchEvent(new Event("jg-auth-sync"));
        }
      })
      .catch(() => {});

    const onOpenAuth = () => setIsAuthModalOpen(true);
    const onLogout = () => {
      localStorage.removeItem("jg_logged_user");
      signOutSupabase();
      setCurrentUser(null);
      window.dispatchEvent(new Event("jg-auth-sync"));
      triggerToast("Logout Ho Gaya", "Ab aap Resident view me hain.", "info");
    };

    window.addEventListener("jg-open-auth", onOpenAuth);
    window.addEventListener("jg-logout", onLogout);
    return () => {
      window.removeEventListener("jg-open-auth", onOpenAuth);
      window.removeEventListener("jg-logout", onLogout);
    };
  }, []);

  // Load saved data from Supabase + subscribe to Realtime
  useEffect(() => {
    const syncSupabase = async () => {
      try {
        const data = await fetchAllFromSupabase(activePropertyId);
        if (data) {
          if (data.properties && data.properties.length > 0) setProperties(data.properties);
          if (data.users && data.users.length > 0) setUsers(data.users);
          if (data.motor) setMotorState(data.motor);
          if (data.tenants && data.tenants.length > 0) setTenants(data.tenants);
          if (data.complaints) setComplaints(data.complaints);
          if (data.documents) setDocuments(data.documents);
          if (data.notices) setNotices(data.notices);
        }
      } catch {}
    };

    syncSupabase();
    const unsubscribe = subscribeToRealtimeChanges(syncSupabase);

    fetch("/api/push/vapid")
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.subscriberCount === "number") setSubscriberCount(d.subscriberCount);
      })
      .catch(() => {});

    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      setPushEnabled(true);
    }

    return () => {
      unsubscribe();
    };
  }, [activePropertyId]);

  // Auth Handlers
  const handleLogin = async (identifier: string, password: string): Promise<boolean> => {
    // 1. Try Supabase first
    const sbUser = await loginWithSupabase(identifier, password).catch(() => null);
    let matched = sbUser;

    // 2. Local fallback
    if (!matched) {
      const clean = identifier.trim().toLowerCase();
      matched =
        users.find(
          (u) =>
            (u.email.toLowerCase() === clean || u.phone === identifier.trim()) &&
            u.password === password
        ) || null;
    }

    if (!matched) return false;

    setCurrentUser(matched);
    if (matched.propertyId) setActivePropertyId(matched.propertyId);
    localStorage.setItem("jg_logged_user", JSON.stringify(matched));
    window.dispatchEvent(new Event("jg-auth-sync"));
    SoundFx.ping();

    const roleMsg =
      matched.role === "developer"
        ? "Developer Panel khul gaya hai."
        : matched.role === "admin"
        ? "Owner (Admin) controls chalu ho gaye."
        : "Resident account me swagat hai!";
    triggerToast(`Namaste ${matched.name}!`, roleMsg, "info");
    return true;
  };

  const handleSignupResident = async (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    propertyId: string;
    room: string;
  }) => {
    const newUser: AppUser = {
      id: "u-" + Date.now(),
      name: data.name,
      email: data.email,
      phone: data.phone,
      password: data.password,
      role: "user",
      propertyId: data.propertyId,
      room: data.room,
    };

    setUsers([...users, newUser]);
    createUserInSupabase(newUser).catch(() => {});
    setCurrentUser(newUser);
    setActivePropertyId(data.propertyId);
    localStorage.setItem("jg_logged_user", JSON.stringify(newUser));
    window.dispatchEvent(new Event("jg-auth-sync"));
    SoundFx.ping();
    triggerToast("Account Ban Gaya!", `Swagat hai ${data.name} (${data.room})`, "info");
  };

  // Developer Actions: Add Hostel & Create Admin
  const handleAddHostel = (details: PropertyDetails) => {
    const newProp: HostelProperty = {
      id: "prop-" + Date.now(),
      ...details,
    };
    setProperties([...properties, newProp]);
    setActivePropertyId(newProp.id);
    savePropertyToSupabase(newProp.id, details).catch(() => {});
    SoundFx.ping();
    triggerToast("Naya Hostel Add Ho Gaya!", details.propertyName, "info");
  };

  const handleCreateAdmin = (admin: {
    name: string;
    email: string;
    phone: string;
    password: string;
    propertyId: string;
  }) => {
    const newAdmin: AppUser = {
      id: "u-" + Date.now(),
      name: admin.name,
      email: admin.email,
      phone: admin.phone,
      password: admin.password,
      role: "admin",
      propertyId: admin.propertyId,
      room: "Owner",
    };
    setUsers([...users, newAdmin]);
    createUserInSupabase(newAdmin).catch(() => {});
    SoundFx.ping();
    triggerToast(
      "Admin (Owner) Ban Gaya!",
      `${admin.name} ab ${admin.email} se login kar sakte hain.`,
      "info"
    );
  };

  // Push Opt-in
  const handleEnablePush = async () => {
    try {
      const res = await subscribePhoneToPush(
        role === "admin" || role === "developer" ? "owner" : "tenant",
        (title, body) => {
          SoundFx.ping();
          triggerNativeHaptic("HEAVY");
          triggerToast(title, body, "info");
        }
      );
      setPushEnabled(true);
      if (typeof res.subscriberCount === "number") {
        setSubscriberCount(res.subscriberCount);
      }
      SoundFx.ping();
      triggerNativeHaptic("LIGHT");
      triggerToast(
        "🔔 Phone Alerts Chalu!",
        "Ab aapko har zaroori update ka notification milega.",
        "info"
      );
    } catch (err: unknown) {
      triggerToast(
        "Notification Info",
        (err as Error).message || "Browser settings me notification allow karein.",
        "alarm"
      );
    }
  };

  // Save Property Info
  const handleSaveProperty = async (details: PropertyDetails) => {
    setProperties(
      properties.map((p) => (p.id === activePropertyId ? { ...p, ...details } : p))
    );
    savePropertyToSupabase(activePropertyId, details).catch(() => {});
    SoundFx.ping();
    triggerToast("🏠 Property Info Save Ho Gayi", details.propertyName, "info");
  };

  // Motor Toggle
  const handleToggleMotor = (autoOffMins: number) => {
    const willBeOn = !motorState.isOn;
    const nextMotor = {
      isOn: willBeOn,
      startedAt: willBeOn ? new Date().toISOString() : null,
      autoOffMinutes: autoOffMins,
      startedBy: currentUser?.name || "Owner",
    };
    setMotorState(nextMotor);
    updateMotorInSupabase(activePropertyId, nextMotor).catch(() => {});

    if (willBeOn) {
      triggerNativeHaptic("MEDIUM");
      const msg = `${activeProperty.propertyName} me paani ki motor CHALU hai! Tanki / balti bhar lein (${autoOffMins} min).`;
      triggerToast("💧 Motor Chalu Ho Gayi!", msg, "water");
      triggerServerPush("💧 Paani ki Motor Chalu Hai!", msg, "motor-alert");
    } else {
      triggerNativeHaptic("LIGHT");
      const msg = "Paani ki motor band kar di gayi hai.";
      triggerToast("⛔ Motor Band Ho Gayi", msg, "info");
      triggerServerPush("⛔ Paani ki Motor Band", msg, "motor-alert");
    }
  };

  // Tank Full Alert
  const handleAlertTankFull = () => {
    triggerNativeHaptic("HEAVY");
    const msg = "Tanki bhar gayi hai aur paani beh raha hai! Kripya motor band karein.";
    triggerToast("🚨 TANKI FULL ALERT!", msg, "alarm");
    triggerServerPush("🚨 TANKI BHAR GAYI HAI!", msg, "tank-full");
  };

  // Complaints
  const handleAddComplaint = (c: Omit<Complaint, "id" | "createdAt" | "status">) => {
    const newComp: Complaint = {
      ...c,
      id: "c-" + Date.now(),
      status: "Open",
      createdAt: new Date().toISOString(),
    };
    setComplaints([newComp, ...complaints]);
    createComplaintInSupabase(activePropertyId, newComp).catch(() => {});
    SoundFx.ping();
    triggerToast("🛠️ Shikayat Bhej Di Gayi", "Owner ko soochna mil gayi hai.", "info");
    triggerServerPush(
      `🛠️ Nayi Shikayat: ${c.category}`,
      `${c.tenantName} (${c.room}): ${c.description.slice(0, 80)}`,
      "complaint-new"
    );
  };

  const handleUpdateComplaintStatus = (
    id: string,
    status: Complaint["status"],
    note: string
  ) => {
    setComplaints(
      complaints.map((c) => (c.id === id ? { ...c, status, ownerNote: note } : c))
    );
    updateComplaintInSupabase(id, status, note).catch(() => {});
    SoundFx.ping();
    triggerToast("Shikayat Update Hui", `Status ab "${status}" hai`, "info");
    triggerServerPush(
      `📋 Shikayat Update: ${status}`,
      note ? `Owner ka jawab: ${note}` : `Aapki shikayat ka status ab ${status} hai.`,
      "complaint-update"
    );
  };

  // Rent & Electricity Schedule
  const handleUpdateTenantSchedule = (id: string, updates: Partial<Tenant>) => {
    setTenants(tenants.map((t) => (t.id === id ? { ...t, ...updates } : t)));
    updateTenantInSupabase(id, updates).catch(() => {});
    SoundFx.ping();
    triggerToast("📅 Date & Bill Save Hua", "Kiraya aur bijli bill date update ho gayi.", "info");
  };

  const handlePushRentReminder = (tenant: Tenant, totalBill: number) => {
    const msg = `Namaste ${tenant.name} (${tenant.room}), aapka kul kiraya aur bijli bill ₹${totalBill.toLocaleString(
      "en-IN"
    )} hai. Last date: ${formatDate(tenant.rentDueDate)}. UPI: ${
      activeProperty.upiOrPaymentNote
    }`;
    SoundFx.ping();
    triggerToast("🔔 Reminder Bhej Diya", `${tenant.name} ke phone par alert gaya.`, "info");
    triggerServerPush("💰 Kiraya & Bijli Bill Reminder", msg, "rent-reminder");
  };

  const handleMarkRentPaid = (id: string) => {
    setTenants(
      tenants.map((t) => (t.id === id ? { ...t, paymentStatus: "Paid" } : t))
    );
    updateTenantInSupabase(id, { paymentStatus: "Paid" }).catch(() => {});
    triggerToast("💰 Payment Clear Ho Gaya", "Raseed ban gayi hai.", "info");
  };

  // Documents
  const handleVerifyDoc = (id: string) => {
    setDocuments(
      documents.map((d) => (d.id === id ? { ...d, status: "Verified" } : d))
    );
    verifyDocumentInSupabase(id).catch(() => {});
    triggerToast("ID Verify Ho Gayi ✓", "Document verify mark ho gaya.", "info");
  };

  const handleUploadDoc = (name: string, type: string) => {
    const newDoc: DocumentRecord = {
      id: "doc-" + Date.now(),
      tenantName: name,
      docType: type,
      filename: `${name.toLowerCase().replace(/\s+/g, "_")}_id.pdf`,
      status: "Pending Review",
      uploadedAt: new Date().toISOString(),
    };
    setDocuments([newDoc, ...documents]);
    createDocumentInSupabase(activePropertyId, newDoc).catch(() => {});
    triggerToast("Document Upload Hua", "Owner verification ke liye bhej diya gaya.", "info");
  };

  // Notices
  const handleAddNotice = (title: string, message: string, priority: Notice["priority"]) => {
    const newNotice: Notice = {
      id: "not-" + Date.now(),
      title,
      message,
      priority,
      postedAt: new Date().toISOString(),
    };
    setNotices([newNotice, ...notices]);
    createNoticeInSupabase(activePropertyId, newNotice).catch(() => {});
    SoundFx.ping();
    triggerToast("📢 Soochna Sabko Bhej Di", title, "info");
    triggerServerPush(`📢 ${title}`, message, "notice-broadcast");
  };

  const openTicketsCount = complaints.filter((c) => c.status !== "Resolved").length;
  const pendingRentCount = tenants.filter((t) => t.paymentStatus === "Pending").length;

  return (
    <main className="relative min-h-screen">
      {/* Toast Banner */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -60, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -60, x: "-50%" }}
            className={`fixed top-20 left-1/2 z-50 px-5 py-3.5 rounded-full shadow-[0_12px_40px_rgba(0,0,0,0.7)] backdrop-blur-2xl border flex items-center gap-3 text-white max-w-md w-[92%] ${
              toast.type === "alarm"
                ? "bg-rose-600/90 border-rose-400/60"
                : toast.type === "water"
                ? "bg-cyan-500/90 text-black border-cyan-300/60"
                : "bg-[#11121a]/95 border-white/15"
            }`}
          >
            <span className="text-xl">
              {toast.type === "alarm" ? "🚨" : toast.type === "water" ? "💧" : "🔔"}
            </span>
            <div>
              <div className="text-xs font-extrabold">{toast.title}</div>
              <div className="text-[11px] opacity-90">{toast.message}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Developer Panel (Only visible when logged in as Developer) */}
      {role === "developer" && (
        <DeveloperPanel
          properties={properties}
          users={users}
          activePropertyId={activePropertyId}
          onSelectProperty={setActivePropertyId}
          onAddHostel={handleAddHostel}
          onCreateAdmin={handleCreateAdmin}
        />
      )}

      {/* Main Content */}
      <TracingBeam className="px-2 sm:px-6">
        <HeroMotorSection
          role={role}
          motorState={motorState}
          onToggleMotor={handleToggleMotor}
          onAlertTankFull={handleAlertTankFull}
          openTicketsCount={openTicketsCount}
          pendingRentCount={pendingRentCount}
          propertyProfile={activeProperty}
          onOpenPropertySetup={() => setIsPropertyModalOpen(true)}
          pushEnabled={pushEnabled}
          subscriberCount={subscriberCount}
          onEnablePush={handleEnablePush}
        />

        <ComplaintsHubSection
          complaints={complaints}
          role={role}
          onAddComplaint={handleAddComplaint}
          onUpdateStatus={handleUpdateComplaintStatus}
        />

        <RentMeterSection
          tenants={tenants}
          role={role}
          upiId={activeProperty.upiOrPaymentNote}
          onMarkPaid={handleMarkRentPaid}
          onUpdateSchedule={handleUpdateTenantSchedule}
          onPushReminder={handlePushRentReminder}
        />

        <IdentityVaultSection
          documents={documents}
          role={role}
          onVerify={handleVerifyDoc}
          onUpload={handleUploadDoc}
        />

        <NoticeTickerSection
          notices={notices}
          role={role}
          onAddNotice={handleAddNotice}
        />
      </TracingBeam>

      {/* Login / Create Account Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        properties={properties}
        onLogin={handleLogin}
        onSignupResident={handleSignupResident}
      />

      {/* Property Setup Modal (Admin / Developer) */}
      <OwnerRegisterModal
        isOpen={isPropertyModalOpen}
        onClose={() => setIsPropertyModalOpen(false)}
        initialData={activeProperty}
        onSave={handleSaveProperty}
      />

      {/* Footer */}
      <footer className="py-10 border-t border-white/[0.06] text-center text-xs font-mono text-slate-500">
        <p>JalGriha • Ghar aur Hostel Management App</p>
      </footer>
    </main>
  );
}
