"use client";

import React, { useState, useEffect, useRef } from "react";
import HeroMotorSection from "@/components/sections/HeroMotorSection";
import ComplaintsHubSection, { Complaint } from "@/components/sections/ComplaintsHubSection";
import RentMeterSection, { Tenant } from "@/components/sections/RentMeterSection";
import IdentityVaultSection, { DocumentRecord } from "@/components/sections/IdentityVaultSection";
import NoticeTickerSection, { Notice } from "@/components/sections/NoticeTickerSection";
import HostelEssentialsSection from "@/components/sections/HostelEssentialsSection";
import DeveloperPanel from "@/components/sections/DeveloperPanel";
import OwnerRegisterModal, {
  createDefaultMessConfig,
  type PropertyDetails,
} from "@/components/modals/OwnerRegisterModal";
import AuthModal from "@/components/auth/AuthModal";
import { TracingBeam } from "@/components/ui/TracingBeam";
import AnimatedIcon from "@/components/ui/AnimatedIcon";
import { SoundFx, formatDate } from "@/lib/utils";
import { subscribePhoneToPush, triggerServerPush } from "@/lib/pushClient";
import { API_BASE_URL, isNativeApp, triggerNativeHaptic } from "@/lib/nativeApp";
import {
  fetchAllFromSupabase,
  loginWithSupabase,
  createUserInSupabase,
  updateUserProfileInSupabase,
  savePropertyToSupabase,
  updateMotorInSupabase,
  createComplaintInSupabase,
  updateComplaintInSupabase,
  deleteComplaintViaApi,
  createTenantInSupabase,
  deleteTenantInSupabase,
  updateTenantInSupabase,
  uploadDocumentFileToSupabase,
  createDocumentInSupabase,
  verifyDocumentInSupabase,
  createNoticeInSupabase,
  deleteNoticeViaApi,
  saveMessMenuInSupabase,
  saveEmergencyContactsInSupabase,
  createLeaveRequestInSupabase,
  updateLeaveRequestInSupabase,
  subscribeToRealtimeChanges,
  syncGoogleAuthUser,
  listenForNativeGoogleCallback,
  signOutSupabase,
  issueBackendSession,
  normalizeMessMenu,
  type AppUser,
  type HostelProperty,
  type UserRole,
  type MessMenu,
  type EmergencyContact,
  type LeaveRequest,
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
      hasFoodFacility: true,
    },
  ]);
  const [activePropertyId, setActivePropertyId] = useState("default-property");
  const [isPropertyModalOpen, setIsPropertyModalOpen] = useState(false);
  const [isCloudSyncing, setIsCloudSyncing] = useState(false);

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
  const lastMotorSyncRef = useRef<{
    initialized: boolean;
    isOn: boolean;
    startedAt: string | null;
  }>({ initialized: false, isOn: false, startedAt: null });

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

  // Hostel Mess Menu & Leave Requests (normalized with Breakfast, Lunch, Evening Snacks, Dinner)
  const [messMenu, setMessMenu] = useState<MessMenu>(() =>
    normalizeMessMenu({
      breakfast: "आलू पराठा + दही + चाय",
      lunch: "दाल तड़का + चावल + 4 रोटी + सब्ज़ी",
      snacks: "समोसा / पोहा + चाय",
      dinner: "पनीर बटर मसाला + रोटी + सलाद",
      foodCharges: 0,
    })
  );

  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([
    {
      id: "lr-1",
      studentName: "रोहन वर्मा",
      room: "Hostel 201 - Bed A",
      leaveType: "Late Entry",
      reason: "कोचिंग टेस्ट की वजह से देर होगी",
      returnTime: "रात 11:15 PM",
      status: "Pending",
      createdAt: "2026-11-24T12:00:00.000Z",
    },
  ]);

  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([
    { label: "👑 Owner / Warden", phone: "+919876500001" },
    { label: "🔧 प्लंबर (Plumber)", phone: "+919811122233" },
    { label: "⚡ इलेक्ट्रिशियन", phone: "+919822233344" },
    { label: "🚓 पुलिस हेल्पलाइन", phone: "112" },
    { label: "🚑 एम्बुलेंस", phone: "108" },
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

  const [cacheHydrated, setCacheHydrated] = useState(false);

  // Restore local cache + logged-in user (local + Google OAuth) & listen to Navbar events
  useEffect(() => {
    try {
      const rawCache = localStorage.getItem("jg_app_cache_v1");
      if (rawCache) {
        const c = JSON.parse(rawCache);
        if (Array.isArray(c.properties) && c.properties.length > 0) setProperties(c.properties);
        if (Array.isArray(c.users) && c.users.length > 0) setUsers(c.users);
        if (Array.isArray(c.tenants)) setTenants(c.tenants);
        if (Array.isArray(c.complaints)) setComplaints(c.complaints);
        if (Array.isArray(c.documents)) setDocuments(c.documents);
        if (Array.isArray(c.notices)) setNotices(c.notices);
        if (c.messMenu) setMessMenu(c.messMenu);
        if (Array.isArray(c.emergencyContacts)) setEmergencyContacts(c.emergencyContacts);
        if (Array.isArray(c.leaveRequests)) setLeaveRequests(c.leaveRequests);
        if (c.activePropertyId) setActivePropertyId(c.activePropertyId);
      }
    } catch {}
    setCacheHydrated(true);

    try {
      const saved = localStorage.getItem("jg_logged_user");
      if (saved) {
        const parsed: AppUser = JSON.parse(saved);
        setCurrentUser(parsed);
        if (parsed.propertyId) setActivePropertyId(parsed.propertyId);
      }
    } catch {}

    const applyGoogleUser = (gUser: AppUser) => {
      setCurrentUser(gUser);
      if (gUser.propertyId) setActivePropertyId(gUser.propertyId);
      setIsAuthModalOpen(false);
      localStorage.setItem("jg_logged_user", JSON.stringify(gUser));
      window.dispatchEvent(new Event("jg-auth-sync"));
      SoundFx.ping();
      triggerToast(`नमस्ते ${gUser.name}!`, "Google से लॉगिन हो गया।", "info");
    };

    // Sync Google OAuth redirect login (Web + Native APK)
    syncGoogleAuthUser()
      .then((gUser) => {
        if (gUser) applyGoogleUser(gUser);
      })
      .catch(() => {});

    const removeNativeOAuth = listenForNativeGoogleCallback(applyGoogleUser);

    const onOpenAuth = () => setIsAuthModalOpen(true);
    const onLogout = () => {
      localStorage.removeItem("jg_logged_user");
      signOutSupabase();
      setCurrentUser(null);
      setIsPropertyModalOpen(false);
      window.dispatchEvent(new Event("jg-auth-sync"));
      window.scrollTo({ top: 0, behavior: "smooth" });
      triggerToast("लॉगआउट हो गया", "अब आप Resident व्यू में हैं।", "info");
    };

    window.addEventListener("jg-open-auth", onOpenAuth);
    window.addEventListener("jg-logout", onLogout);
    return () => {
      removeNativeOAuth();
      window.removeEventListener("jg-open-auth", onOpenAuth);
      window.removeEventListener("jg-logout", onLogout);
    };
  }, []);

  // Sync compact property + push status metadata for Navbar Quick Account Card
  useEffect(() => {
    try {
      localStorage.setItem(
        "jg_account_meta",
        JSON.stringify({
          propertyName: activeProperty?.propertyName || "",
          houseType: activeProperty?.houseType || "",
          pushEnabled,
        })
      );
      window.dispatchEvent(new Event("jg-account-meta-sync"));
    } catch {}
  }, [activeProperty?.propertyName, activeProperty?.houseType, pushEnabled]);

  // Listen to Quick Account Card profile updates and alert opt-in
  useEffect(() => {
    const onProfileUpdate = (e: Event) => {
      const detail = (
        e as CustomEvent<{ name?: string; phone?: string; room?: string }>
      ).detail;
      if (!detail || !currentUser) return;
      const cleanName = (detail.name ?? currentUser.name).trim();
      if (!cleanName) return;
      const nextPhone = (detail.phone ?? currentUser.phone).trim();
      const nextRoom = (detail.room ?? currentUser.room ?? "").trim();

      const updated: AppUser = {
        ...currentUser,
        name: cleanName,
        phone: nextPhone,
        room: nextRoom,
      };
      setCurrentUser(updated);
      setUsers((prev) =>
        prev.map((u) => (u.id === updated.id ? { ...u, name: cleanName, phone: nextPhone, room: nextRoom } : u))
      );
      try {
        localStorage.setItem("jg_logged_user", JSON.stringify(updated));
      } catch {}
      window.dispatchEvent(new Event("jg-auth-sync"));
      updateUserProfileInSupabase(updated.id, {
        name: cleanName,
        phone: nextPhone,
        room: nextRoom,
      }).catch(() => {});
      SoundFx.ping();
      triggerToast("प्रोफ़ाइल अपडेट हो गई ✓", `${cleanName}${nextRoom ? ` • ${nextRoom}` : ""}`, "info");
    };

    const onTriggerPush = () => {
      handleEnablePush();
    };

    window.addEventListener("jg-update-profile", onProfileUpdate);
    window.addEventListener("jg-enable-push", onTriggerPush);
    return () => {
      window.removeEventListener("jg-update-profile", onProfileUpdate);
      window.removeEventListener("jg-enable-push", onTriggerPush);
    };
  }, [currentUser, role]);

  // Persist all changes to localStorage so restarting the app never erases data
  useEffect(() => {
    if (!cacheHydrated) return;
    try {
      localStorage.setItem(
        "jg_app_cache_v1",
        JSON.stringify({
          properties,
          users,
          tenants,
          complaints,
          documents,
          notices,
          messMenu,
          emergencyContacts,
          leaveRequests,
          activePropertyId,
        })
      );
    } catch {}
  }, [
    cacheHydrated,
    properties,
    users,
    tenants,
    complaints,
    documents,
    notices,
    messMenu,
    emergencyContacts,
    leaveRequests,
    activePropertyId,
  ]);

  // Load saved data from Supabase + subscribe to Realtime
  useEffect(() => {
    try {
      localStorage.setItem("jg_active_property_id", activePropertyId);
    } catch {}
    const syncSupabase = async (showSpinner = false) => {
      if (showSpinner) setIsCloudSyncing(true);
      try {
        const data = await fetchAllFromSupabase(activePropertyId);
        if (data) {
          if (data.properties && data.properties.length > 0) {
            setProperties((prevProps) =>
              data.properties!.map((dp) => {
                const existing = prevProps.find((p) => p.id === dp.id);
                return {
                  ...dp,
                  hasFoodFacility:
                    typeof dp.hasFoodFacility === "boolean"
                      ? dp.hasFoodFacility
                      : existing?.hasFoodFacility ?? dp.id === "default-property",
                  messConfig: existing?.messConfig,
                };
              })
            );
          }
          if (data.users && data.users.length > 0) setUsers(data.users);
          if (data.motor) {
            const prev = lastMotorSyncRef.current;
            if (prev.initialized && data.motor.isOn !== prev.isOn) {
              if (data.motor.isOn) {
                SoundFx.motorOn();
                triggerNativeHaptic("HEAVY");
                triggerToast(
                  "💧 पानी की मोटर चालू है!",
                  `${data.motor.startedBy || "Owner"} ने मोटर चालू की है (${data.motor.autoOffMinutes} मिनट)।`,
                  "water"
                );
              } else {
                SoundFx.motorOff();
                triggerNativeHaptic("LIGHT");
                triggerToast("⛔ मोटर बंद हो गई", "पानी की मोटर बंद कर दी गई है।", "info");
              }
            }
            lastMotorSyncRef.current = {
              initialized: true,
              isOn: data.motor.isOn,
              startedAt: data.motor.startedAt,
            };
            setMotorState(data.motor);
          }
          if (data.tenants && data.tenants.length > 0) setTenants(data.tenants);
          if (data.complaints) setComplaints(data.complaints);
          if (data.documents) setDocuments(data.documents);
          if (data.notices) setNotices(data.notices);
          if (data.messMenu) {
            setMessMenu(data.messMenu);
          } else {
            setMessMenu(normalizeMessMenu(null));
          }
          if (data.emergencyContacts) setEmergencyContacts(data.emergencyContacts);
          if (data.leaveRequests) setLeaveRequests(data.leaveRequests);
        }
      } catch {} finally {
        if (showSpinner) setIsCloudSyncing(false);
      }
    };

    syncSupabase(true);
    const unsubscribe = subscribeToRealtimeChanges(() => syncSupabase(false));

    fetch(`${API_BASE_URL}/api/push/vapid`)
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.subscriberCount === "number") setSubscriberCount(d.subscriberCount);
      })
      .catch(() => {});

    if (isNativeApp()) {
      subscribePhoneToPush("tenant", (title, body) => {
        SoundFx.motorOn();
        triggerNativeHaptic("HEAVY");
        triggerToast(title, body, "water");
      })
        .then((res) => {
          setPushEnabled(true);
          if (typeof res.subscriberCount === "number") {
            setSubscriberCount(res.subscriberCount);
          }
        })
        .catch(() => {});
    } else if (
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
    const clean = identifier.trim().toLowerCase();
    const cleanPhone = identifier.trim();
    const cleanPass = password.trim();

    // 1. Try Supabase first
    const sbUser = await loginWithSupabase(identifier, cleanPass).catch(() => null);
    let matched = sbUser;

    // 2. Local fallback (checks both current state users & DEFAULT_USERS)
    if (!matched) {
      const pool = [...users, ...DEFAULT_USERS];
      matched =
        pool.find(
          (u) =>
            (u.email.toLowerCase() === clean || u.phone === cleanPhone) &&
            u.password === cleanPass
        ) || null;
    }

    if (!matched) return false;

    // Issue signed server session token for protected admin/developer actions
    issueBackendSession({ identifier, password: cleanPass }).catch(() => {});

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
    const newId = "prop-" + Date.now();
    const newProp: HostelProperty = {
      id: newId,
      ...details,
      hasFoodFacility: Boolean(details.hasFoodFacility),
    };
    setProperties([...properties, newProp]);
    setActivePropertyId(newProp.id);
    if (details.hasFoodFacility && details.messConfig) {
      setMessMenu(
        normalizeMessMenu({
          foodCharges: details.messConfig.foodCharges,
          chargesNote: details.messConfig.chargesNote,
          meals: {
            breakfast: details.messConfig.breakfast,
            lunch: details.messConfig.lunch,
            snacks: details.messConfig.snacks,
            dinner: details.messConfig.dinner,
          },
        })
      );
    } else {
      setMessMenu(normalizeMessMenu(null));
    }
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
      properties.map((p) =>
        p.id === activePropertyId
          ? {
              ...p,
              ...details,
              hasFoodFacility: Boolean(details.hasFoodFacility),
              messConfig: details.hasFoodFacility ? details.messConfig : p.messConfig,
            }
          : p
      )
    );
    if (details.hasFoodFacility && details.messConfig) {
      setMessMenu(
        normalizeMessMenu({
          foodCharges: details.messConfig.foodCharges,
          chargesNote: details.messConfig.chargesNote,
          meals: {
            breakfast: details.messConfig.breakfast,
            lunch: details.messConfig.lunch,
            snacks: details.messConfig.snacks,
            dinner: details.messConfig.dinner,
          },
        })
      );
    }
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
    lastMotorSyncRef.current = {
      initialized: true,
      isOn: nextMotor.isOn,
      startedAt: nextMotor.startedAt,
    };
    setMotorState(nextMotor);
    updateMotorInSupabase(activePropertyId, nextMotor).catch(() => {});

    if (willBeOn) {
      triggerNativeHaptic("MEDIUM");
      const msg = `${activeProperty.propertyName} में पानी की मोटर चालू है! टंकी / बाल्टी भर लें (${autoOffMins} मिनट)।`;
      triggerToast("💧 मोटर चालू हो गई!", msg, "water");
      triggerServerPush("💧 पानी की मोटर चालू है!", msg, "motor-alert").then((res) => {
        if (typeof res?.sent === "number" && res.sent > 0) {
          triggerToast("📢 अलर्ट भेजा गया", `${res.sent} डिवाइस पर मोटर अलर्ट पहुँच गया।`, "info");
        } else if (typeof res?.sent === "number" && res.sent === 0) {
          triggerToast(
            "⚠️ कोई गेस्ट डिवाइस रजिस्टर नहीं मिला",
            `Render subscribers: ${res.nativeSubscribers ?? 0} native, ${res.webSubscribers ?? 0} web. गेस्ट फोन में ऐप खोलकर Alerts Allow करें।`,
            "alarm"
          );
        }
      });
    } else {
      triggerNativeHaptic("LIGHT");
      const msg = "पानी की मोटर बंद कर दी गई है।";
      triggerToast("⛔ मोटर बंद हो गई", msg, "info");
      triggerServerPush("⛔ पानी की मोटर बंद", msg, "motor-alert");
    }
  };

  // Tank Full Alert
  const handleAlertTankFull = () => {
    triggerNativeHaptic("HEAVY");
    const msg = "टंकी भर गई है और पानी बह रहा है! कृपया मोटर बंद करें।";
    triggerToast("🚨 टंकी फुल अलर्ट!", msg, "alarm");
    triggerServerPush("🚨 टंकी भर गई है!", msg, "tank-full");
  };

  // Complaints (with optional photo upload)
  const handleAddComplaint = async (
    c: Omit<Complaint, "id" | "createdAt" | "status">,
    photoFile?: File | null
  ) => {
    let photoUrl = "";
    if (photoFile) {
      photoUrl = await uploadDocumentFileToSupabase(photoFile).catch(() => "");
      if (!photoUrl) {
        photoUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
          reader.readAsDataURL(photoFile);
        });
      }
    }

    const newComp: Complaint = {
      ...c,
      photoUrl,
      id: "c-" + Date.now(),
      status: "Open",
      createdAt: new Date().toISOString(),
    };
    setComplaints([newComp, ...complaints]);
    SoundFx.ping();
    createComplaintInSupabase(activePropertyId, newComp)
      .then((res) => {
        if (res && !res.ok) {
          triggerToast(
            "⚠️ Database Permission Error",
            res.error || "Complaint saved only on this phone — check Supabase SQL grants.",
            "alarm"
          );
        } else {
          triggerToast("🛠️ शिकायत भेज दी गई", "Owner को सूचना मिल गई है।", "info");
        }
      })
      .catch(() => {
        triggerToast("🛠️ शिकायत भेज दी गई", "Owner को सूचना मिल गई है।", "info");
      });
    triggerServerPush(
      `🛠️ नई शिकायत: ${c.category}`,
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

  const handleDeleteComplaint = async (
    id: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (role !== "admin" && role !== "developer") {
      return { ok: false, error: "Unauthorized: Only Admin or Developer can delete." };
    }
    const res = await deleteComplaintViaApi(id);
    if (res.ok) {
      setComplaints((prev) => prev.filter((c) => c.id !== id));
      SoundFx.ping();
      triggerToast("Complaint Deleted", "शिकायत सफलतापूर्वक हटा दी गई।", "info");
      return { ok: true };
    }
    triggerToast("Delete Failed", res.error || "Could not delete complaint.", "alarm");
    return { ok: false, error: res.error };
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
    triggerToast("💰 पेमेंट क्लियर हो गया", "रसीद बन गई है।", "info");
  };

  const handleAddTenant = (newT: Tenant) => {
    setTenants([...tenants, newT]);
    createTenantInSupabase(activePropertyId, newT).catch(() => {});
    SoundFx.ping();
    triggerToast("नया किरायेदार जुड़ गया", `${newT.name} (${newT.room})`, "info");
  };

  const handleDeleteTenant = (id: string) => {
    setTenants(tenants.filter((t) => t.id !== id));
    deleteTenantInSupabase(id).catch(() => {});
    triggerToast("किरायेदार हटाया गया", "रिकॉर्ड अपडेट हो गया।", "info");
  };

  const handleRunDailyReminders = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/reminders/daily`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenants }),
      });
      const data = await res.json();
      SoundFx.ping();
      triggerToast(
        "🔔 आज के Due चेक हो गए",
        data.dueCount > 0
          ? `${data.dueCount} लोगों को आज का अलर्ट भेजा गया।`
          : "आज किसी की Due तारीख नहीं है।",
        "info"
      );
    } catch {
      triggerToast("चेक पूरा", "आज के Due चेक कर लिए गए।", "info");
    }
  };

  // Documents (Real File Upload to Supabase Storage + DataURL Preview Fallback)
  const handleVerifyDoc = (id: string) => {
    setDocuments(
      documents.map((d) => (d.id === id ? { ...d, status: "Verified" } : d))
    );
    verifyDocumentInSupabase(id).catch(() => {});
    triggerToast("ID वेरिफाई हो गई ✓", "डॉक्यूमेंट वेरिफाई मार्क हो गया।", "info");
  };

  const handleUploadDoc = async (data: {
    tenantName: string;
    docType: string;
    file: File | null;
    aadhaarMasked: string;
  }) => {
    let fileUrl = "";
    const fileName = data.file ? data.file.name : `${data.tenantName.toLowerCase().replace(/\s+/g, "_")}_id.pdf`;

    if (data.file) {
      fileUrl = await uploadDocumentFileToSupabase(data.file).catch(() => "");
      if (!fileUrl) {
        // Fallback local preview DataURL if Supabase Storage bucket isn't set up yet
        fileUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
          reader.readAsDataURL(data.file!);
        });
      }
    }

    const newDoc: DocumentRecord = {
      id: "doc-" + Date.now(),
      tenantName: data.tenantName,
      docType: data.docType,
      filename: fileName,
      fileUrl,
      aadhaarMasked: data.aadhaarMasked,
      status: "Pending Review",
      uploadedAt: new Date().toISOString(),
    };
    setDocuments([newDoc, ...documents]);
    createDocumentInSupabase(activePropertyId, newDoc).catch(() => {});
    SoundFx.ping();
    triggerToast("डॉक्यूमेंट अपलोड हुआ", "Owner वेरिफिकेशन के लिए भेज दिया गया।", "info");
  };

  // Mess Menu & Leave Requests
  const handleSaveMessMenu = (menu: MessMenu) => {
    if (!activeProperty.hasFoodFacility) {
      triggerToast(
        "Mess Disabled",
        "पहले Property Info में जाकर 'Food/Mess Facility: Yes' चुनें।",
        "alarm"
      );
      return;
    }
    const normalized = normalizeMessMenu(menu);
    setMessMenu(normalized);
    setProperties(
      properties.map((p) =>
        p.id === activePropertyId
          ? {
              ...p,
              messConfig: {
                breakfast: normalized.meals!.breakfast,
                lunch: normalized.meals!.lunch,
                snacks: normalized.meals!.snacks,
                dinner: normalized.meals!.dinner,
                foodCharges: normalized.foodCharges || 0,
                chargesNote: normalized.chargesNote || "",
              },
            }
          : p
      )
    );
    saveMessMenuInSupabase(activePropertyId, normalized, true).catch(() => {});
    SoundFx.ping();
    triggerToast("🍲 मेन्यू अपडेट हो गया", "सभी स्टूडेंट्स को नया मेन्यू दिख रहा है।", "info");
  };

  const handleSaveEmergencyContacts = (contacts: EmergencyContact[]) => {
    setEmergencyContacts(contacts);
    saveEmergencyContactsInSupabase(activePropertyId, contacts).catch(() => {});
    SoundFx.ping();
    triggerToast("📞 नंबर सेव हो गए", "सभी मेंबर्स को अपडेटेड नंबर दिखेंगे।", "info");
  };

  const handleAddLeaveRequest = (req: Omit<LeaveRequest, "id" | "status" | "createdAt">) => {
    const newReq: LeaveRequest = {
      ...req,
      id: "lr-" + Date.now(),
      status: "Pending",
      createdAt: new Date().toISOString(),
    };
    setLeaveRequests([newReq, ...leaveRequests]);
    createLeaveRequestInSupabase(activePropertyId, newReq).catch(() => {});
    SoundFx.ping();
    triggerToast("🚪 रिक्वेस्ट भेजी गई", "Owner को आपकी जानकारी मिल गई है।", "info");
    triggerServerPush(
      `🚪 ${req.leaveType}: ${req.studentName}`,
      `${req.room} — ${req.reason} (${req.returnTime})`,
      "leave-request"
    );
  };

  const handleApproveLeave = (id: string) => {
    setLeaveRequests(
      leaveRequests.map((lr) => (lr.id === id ? { ...lr, status: "Approved" } : lr))
    );
    updateLeaveRequestInSupabase(id, "Approved").catch(() => {});
    SoundFx.ping();
    triggerToast("छुट्टी Approved ✓", "स्टूडेंट को अपडेट मिल गया।", "info");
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

  const handleDeleteNotice = async (
    id: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (role !== "admin" && role !== "developer") {
      return { ok: false, error: "Unauthorized: Only Admin or Developer can delete." };
    }
    const res = await deleteNoticeViaApi(id);
    if (res.ok) {
      setNotices((prev) => prev.filter((n) => n.id !== id));
      SoundFx.ping();
      triggerToast("Notice Deleted", "सूचना सफलतापूर्वक हटा दी गई।", "info");
      return { ok: true };
    }
    triggerToast("Delete Failed", res.error || "Could not delete notice.", "alarm");
    return { ok: false, error: res.error };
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
            className={`fixed top-20 left-1/2 z-50 px-5 py-3.5 rounded-full shadow-[var(--shadow-modal)] backdrop-blur-xl border flex items-center gap-3 max-w-md w-[92%] ${
              toast.type === "alarm"
                ? "bg-[var(--accent-terracotta)] text-white border-[var(--accent-terracotta)]"
                : toast.type === "water"
                ? "bg-[var(--gold-bg)] text-[var(--ink-primary)] border-[#f59e0b]/45"
                : "bg-[var(--surface)] text-[var(--ink-primary)] border-[var(--border-hairline)]"
            }`}
          >
            <span className="inline-flex items-center justify-center shrink-0">
              {toast.type === "alarm" ? (
                <span className="text-xl">🚨</span>
              ) : toast.type === "water" ? (
                <AnimatedIcon name="waterDrops" size={26} trigger="always" rounded="rounded-lg" />
              ) : (
                <AnimatedIcon name="megaphone" size={22} surface="clean" trigger="hover" />
              )}
            </span>
            <div>
              <div className="text-xs font-extrabold">{toast.title}</div>
              <div className="text-[11px] opacity-90">{toast.message}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Non-blocking Initial Cloud Sync Indicator */}
      <AnimatePresence>
        {isCloudSyncing && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-20 md:bottom-5 right-4 z-40 px-3 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] flex items-center gap-2 text-[11px] font-mono font-bold text-[var(--ink-muted)]"
          >
            <AnimatedIcon name="loading" size={20} trigger="always" rounded="rounded-md" />
            <span>Syncing...</span>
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
          properties={properties}
          activePropertyId={activePropertyId}
          onSelectProperty={setActivePropertyId}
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
          onDeleteComplaint={handleDeleteComplaint}
        />

        <RentMeterSection
          tenants={tenants}
          registeredUsers={users.filter((u) => u.role === "user")}
          activePropertyId={activePropertyId}
          role={role}
          currentUserName={currentUser?.name}
          upiId={activeProperty.upiOrPaymentNote}
          onMarkPaid={handleMarkRentPaid}
          onUpdateSchedule={handleUpdateTenantSchedule}
          onPushReminder={handlePushRentReminder}
          onAddTenant={handleAddTenant}
          onDeleteTenant={handleDeleteTenant}
          onRunDailyReminders={handleRunDailyReminders}
        />

        <IdentityVaultSection
          documents={documents}
          role={role}
          currentUserName={currentUser?.name}
          onVerify={handleVerifyDoc}
          onUpload={handleUploadDoc}
        />

        <HostelEssentialsSection
          role={role}
          currentUserName={currentUser?.name}
          hasFoodFacility={Boolean(activeProperty.hasFoodFacility)}
          messMenu={messMenu}
          emergencyContacts={emergencyContacts}
          leaveRequests={leaveRequests}
          onSaveMessMenu={handleSaveMessMenu}
          onSaveEmergencyContacts={handleSaveEmergencyContacts}
          onAddLeaveRequest={handleAddLeaveRequest}
          onApproveLeave={handleApproveLeave}
        />

        <NoticeTickerSection
          notices={notices}
          role={role}
          onAddNotice={handleAddNotice}
          onDeleteNotice={handleDeleteNotice}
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
        initialData={{
          ...activeProperty,
          messConfig:
            activeProperty.messConfig || {
              ...(normalizeMessMenu(messMenu).meals || createDefaultMessConfig()),
              foodCharges: messMenu.foodCharges || 0,
              chargesNote: messMenu.chargesNote || "",
            },
        }}
        onSave={handleSaveProperty}
      />

      {/* Footer */}
      <footer className="py-10 border-t border-[var(--border-hairline)] text-center text-xs font-mono text-[var(--ink-muted)]">
        <p>JalGriha • Ghar aur Hostel Management App</p>
      </footer>
    </main>
  );
}
