import { getSupabase } from "./supabase";
import { API_BASE_URL, isNativeApp } from "./nativeApp";
import { App } from "@capacitor/app";
import type { PropertyDetails } from "@/components/modals/OwnerRegisterModal";
import type { Complaint } from "@/components/sections/ComplaintsHubSection";
import type { Tenant } from "@/components/sections/RentMeterSection";
import type { DocumentRecord } from "@/components/sections/IdentityVaultSection";
import type { Notice } from "@/components/sections/NoticeTickerSection";

export type UserRole = "developer" | "admin" | "user";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  password?: string;
  role: UserRole;
  propertyId: string | null;
  room: string;
}

export interface HostelProperty extends PropertyDetails {
  id: string;
  motorIsOn?: boolean;
  motorStartedAt?: string | null;
  motorAutoOffMinutes?: number;
  motorStartedBy?: string;
}

export interface MotorState {
  isOn: boolean;
  startedAt: string | null;
  autoOffMinutes: number;
  startedBy: string;
}

export interface MealSlot {
  menu: string;
  timing: string;
  available: boolean;
}

export interface MessMenu {
  breakfast: string;
  lunch: string;
  snacks?: string;
  dinner: string;
  foodCharges?: number;
  chargesNote?: string;
  meals?: {
    breakfast: MealSlot;
    lunch: MealSlot;
    snacks: MealSlot;
    dinner: MealSlot;
  };
}

export function normalizeMessMenu(raw?: Partial<MessMenu> | null): MessMenu {
  const breakfastMenu = raw?.meals?.breakfast?.menu ?? raw?.breakfast ?? "";
  const lunchMenu = raw?.meals?.lunch?.menu ?? raw?.lunch ?? "";
  const snacksMenu = raw?.meals?.snacks?.menu ?? raw?.snacks ?? "";
  const dinnerMenu = raw?.meals?.dinner?.menu ?? raw?.dinner ?? "";

  return {
    breakfast: breakfastMenu,
    lunch: lunchMenu,
    snacks: snacksMenu,
    dinner: dinnerMenu,
    foodCharges: raw?.foodCharges ?? 0,
    chargesNote: raw?.chargesNote || "",
    meals: {
      breakfast: {
        menu: breakfastMenu,
        timing: raw?.meals?.breakfast?.timing || "8:00 AM - 9:30 AM",
        available: raw?.meals?.breakfast?.available ?? Boolean(breakfastMenu.trim()),
      },
      lunch: {
        menu: lunchMenu,
        timing: raw?.meals?.lunch?.timing || "12:30 PM - 2:30 PM",
        available: raw?.meals?.lunch?.available ?? Boolean(lunchMenu.trim()),
      },
      snacks: {
        menu: snacksMenu,
        timing: raw?.meals?.snacks?.timing || "5:00 PM - 6:00 PM",
        available: raw?.meals?.snacks?.available ?? Boolean(snacksMenu.trim()),
      },
      dinner: {
        menu: dinnerMenu,
        timing: raw?.meals?.dinner?.timing || "8:00 PM - 9:30 PM",
        available: raw?.meals?.dinner?.available ?? Boolean(dinnerMenu.trim()),
      },
    },
  };
}

export function getStoredAuthToken(): string {
  if (typeof window === "undefined") return "";
  try {
    return localStorage.getItem("jg_auth_token") || "";
  } catch {
    return "";
  }
}

export function setStoredAuthToken(token: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      localStorage.setItem("jg_auth_token", token);
    } else {
      localStorage.removeItem("jg_auth_token");
    }
  } catch {}
}

export interface EmergencyContact {
  label: string;
  phone: string;
}

export interface LeaveRequest {
  id: string;
  studentName: string;
  room: string;
  leaveType: "Late Entry" | "Home Leave";
  reason: string;
  returnTime: string;
  status: "Pending" | "Approved";
  createdAt: string;
}

export async function fetchAllFromSupabase(activePropertyId = "default-property") {
  const sb = getSupabase();
  if (!sb) return null;

  const [propsRes, usersRes, tenRes, compRes, docRes, notRes, messRes, leaveRes] = await Promise.all([
    sb.from("properties").select("*").order("updated_at", { ascending: false }),
    sb.from("app_users").select("id, name, email, phone, role, property_id, room"),
    sb.from("tenants").select("*").eq("property_id", activePropertyId).order("created_at", { ascending: true }),
    sb.from("complaints").select("*").eq("property_id", activePropertyId).order("created_at", { ascending: false }),
    sb.from("documents").select("*").eq("property_id", activePropertyId).order("uploaded_at", { ascending: false }),
    sb.from("notices").select("*").eq("property_id", activePropertyId).order("posted_at", { ascending: false }),
    sb.from("mess_menu").select("*").eq("property_id", activePropertyId).maybeSingle(),
    sb.from("leave_requests").select("*").eq("property_id", activePropertyId).order("created_at", { ascending: false }),
  ]);

  const properties: HostelProperty[] | null = propsRes.data
    ? propsRes.data.map((p) => ({
        id: p.id,
        propertyName: p.property_name,
        houseType: p.house_type,
        waterSource: p.water_source,
        waterTiming: p.water_timing,
        upiOrPaymentNote: p.upi_or_payment_note || "",
        houseRules: p.house_rules || "",
        hasFoodFacility:
          typeof p.has_food_facility === "boolean" ? p.has_food_facility : undefined,
        motorIsOn: Boolean(p.motor_is_on),
        motorStartedAt: p.motor_started_at || null,
        motorAutoOffMinutes: p.motor_auto_off_minutes || 30,
        motorStartedBy: p.motor_started_by || "Owner",
      }))
    : null;

  const activeProp = properties?.find((p) => p.id === activePropertyId) || properties?.[0] || null;

  const users: AppUser[] | null = usersRes.data
    ? usersRes.data.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone || "",
        role: u.role as UserRole,
        propertyId: u.property_id,
        room: u.room || "",
      }))
    : null;

  const motor: MotorState | null = activeProp
    ? {
        isOn: Boolean(activeProp.motorIsOn),
        startedAt: activeProp.motorStartedAt || null,
        autoOffMinutes: activeProp.motorAutoOffMinutes || 30,
        startedBy: activeProp.motorStartedBy || "Owner",
      }
    : null;

  const tenants: Tenant[] | null = tenRes.data
    ? tenRes.data.map((r) => ({
        id: r.id,
        name: r.name,
        phone: r.phone || "",
        room: r.room,
        type: r.type,
        monthlyRent: r.monthly_rent,
        dueDay: r.due_day,
        rentDueDate: r.rent_due_date || "2026-12-05",
        electricityDueDate: r.electricity_due_date || "2026-12-02",
        electricityAmount: r.electricity_amount ?? 0,
        prevMeterReading: r.prev_meter_reading ?? 0,
        currMeterReading: r.curr_meter_reading ?? 0,
        meterRate: r.meter_rate ?? 9,
        paymentStatus: r.payment_status as "Paid" | "Pending",
        idVerified: Boolean(r.id_verified),
      }))
    : null;

  const complaints: Complaint[] | null = compRes.data
    ? compRes.data
        .filter((r) => !r.deleted_at)
        .map((r) => ({
          id: r.id,
          tenantName: r.tenant_name,
          room: r.room,
          category: r.category,
          priority: r.priority as Complaint["priority"],
          description: r.description,
          photoUrl: r.photo_url || "",
          status: r.status as Complaint["status"],
          createdAt: r.created_at,
          ownerNote: r.owner_note || "",
        }))
    : null;

  const documents: DocumentRecord[] | null = docRes.data
    ? docRes.data.map((r) => ({
        id: r.id,
        tenantName: r.tenant_name,
        docType: r.doc_type,
        filename: r.filename,
        fileUrl: r.file_url || "",
        aadhaarMasked: r.aadhaar_masked || "",
        status: r.status as DocumentRecord["status"],
        uploadedAt: r.uploaded_at,
      }))
    : null;

  const notices: Notice[] | null = notRes.data
    ? notRes.data
        .filter((r) => !r.deleted_at)
        .map((r) => ({
          id: r.id,
          title: r.title,
          message: r.message,
          priority: r.priority as Notice["priority"],
          postedAt: r.posted_at,
        }))
    : null;

  const messMenu: MessMenu | null = messRes.data
    ? normalizeMessMenu({
        breakfast: messRes.data.breakfast,
        lunch: messRes.data.lunch,
        snacks: messRes.data.snacks || messRes.data.mess_config?.snacks?.menu || "",
        dinner: messRes.data.dinner,
        foodCharges:
          messRes.data.food_charges ?? messRes.data.mess_config?.foodCharges ?? 0,
        chargesNote: messRes.data.mess_config?.chargesNote || "",
        meals: messRes.data.mess_config,
      })
    : null;

  const emergencyContacts: EmergencyContact[] | null =
    messRes.data && Array.isArray(messRes.data.emergency_contacts)
      ? messRes.data.emergency_contacts
      : null;

  const leaveRequests: LeaveRequest[] | null = leaveRes.data
    ? leaveRes.data.map((r) => ({
        id: r.id,
        studentName: r.student_name,
        room: r.room,
        leaveType: r.leave_type as LeaveRequest["leaveType"],
        reason: r.reason,
        returnTime: r.return_time || "",
        status: r.status as LeaveRequest["status"],
        createdAt: r.created_at,
      }))
    : null;

  const firstErr =
    propsRes.error || usersRes.error || compRes.error || tenRes.error || null;
  const dbError = firstErr ? `${firstErr.code || "ERR"}: ${firstErr.message}` : undefined;

  return {
    properties,
    activeProp,
    users,
    motor,
    tenants,
    complaints,
    documents,
    notices,
    messMenu,
    emergencyContacts,
    leaveRequests,
    dbError,
  };
}

export async function loginWithSupabase(identifier: string, password: string): Promise<AppUser | null> {
  const sb = getSupabase();
  if (!sb) return null;

  const cleanEmail = identifier.trim().toLowerCase();
  const cleanPhone = identifier.trim();
  const cleanPass = password.trim();

  try {
    // 1. Try matching by email
    const emailRes = await sb
      .from("app_users")
      .select("*")
      .eq("email", cleanEmail)
      .eq("password", cleanPass)
      .maybeSingle();

    let data = emailRes.data;

    // 2. Fallback: try matching by phone
    if (!data && cleanPhone) {
      const phoneRes = await sb
        .from("app_users")
        .select("*")
        .eq("phone", cleanPhone)
        .eq("password", cleanPass)
        .maybeSingle();
      data = phoneRes.data;
    }

    if (!data) return null;
    return {
      id: data.id,
      name: data.name,
      email: data.email,
      phone: data.phone || "",
      role: data.role as UserRole,
      propertyId: data.property_id,
      room: data.room || "",
    };
  } catch {
    return null;
  }
}

export async function createUserInSupabase(user: AppUser) {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from("app_users").upsert({
    id: user.id,
    name: user.name,
    email: user.email.trim().toLowerCase(),
    phone: user.phone,
    password: user.password || "1234",
    role: user.role,
    property_id: user.propertyId,
    room: user.room,
  });
}

export async function updateUserProfileInSupabase(
  id: string,
  patch: { name?: string; phone?: string; room?: string }
) {
  const sb = getSupabase();
  if (!sb || !id) return;
  await sb
    .from("app_users")
    .update({
      ...(patch.name !== undefined ? { name: patch.name } : {}),
      ...(patch.phone !== undefined ? { phone: patch.phone } : {}),
      ...(patch.room !== undefined ? { room: patch.room } : {}),
    })
    .eq("id", id);
}

export async function savePropertyToSupabase(id: string, details: PropertyDetails) {
  const sb = getSupabase();
  if (sb) {
    const payload: Record<string, unknown> = {
      id,
      property_name: details.propertyName,
      house_type: details.houseType,
      water_source: details.waterSource,
      water_timing: details.waterTiming,
      upi_or_payment_note: details.upiOrPaymentNote,
      house_rules: details.houseRules,
      has_food_facility: Boolean(details.hasFoodFacility),
      updated_at: new Date().toISOString(),
    };
    const { error } = await sb.from("properties").upsert(payload);
    // Graceful fallback if has_food_facility column wasn't migrated yet
    if (error && (error.code === "42703" || error.code === "PGRST204")) {
      delete payload.has_food_facility;
      await sb.from("properties").upsert(payload);
    }

    // Conditionally save mess menu ONLY when food facility is enabled
    if (details.hasFoodFacility && details.messConfig) {
      await saveMessMenuInSupabase(
        id,
        normalizeMessMenu({
          foodCharges: details.messConfig.foodCharges,
          chargesNote: details.messConfig.chargesNote,
          meals: {
            breakfast: details.messConfig.breakfast,
            lunch: details.messConfig.lunch,
            snacks: details.messConfig.snacks,
            dinner: details.messConfig.dinner,
          },
        }),
        true
      );
    }
  }

  // Also sync validated property & mess condition through backend API
  try {
    const token = getStoredAuthToken();
    await fetch(`${API_BASE_URL}/api/property`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ propertyId: id, ...details }),
    });
  } catch {}
}

export async function updateMotorInSupabase(propertyId: string, motor: MotorState) {
  const sb = getSupabase();
  if (!sb) return;
  await sb
    .from("properties")
    .update({
      motor_is_on: motor.isOn,
      motor_started_at: motor.startedAt,
      motor_auto_off_minutes: motor.autoOffMinutes,
      motor_started_by: motor.startedBy,
      updated_at: new Date().toISOString(),
    })
    .eq("id", propertyId);
}

export async function createComplaintInSupabase(
  propertyId: string,
  c: Complaint
): Promise<{ ok: boolean; error?: string }> {
  const sb = getSupabase();
  if (!sb) return { ok: false, error: "Supabase not configured" };
  const { error } = await sb.from("complaints").insert({
    id: c.id,
    property_id: propertyId,
    tenant_name: c.tenantName,
    room: c.room,
    category: c.category,
    priority: c.priority,
    description: c.description,
    photo_url: c.photoUrl || "",
    status: c.status,
    owner_note: c.ownerNote || "",
    created_at: c.createdAt,
  });
  if (error) return { ok: false, error: `${error.code || "ERR"}: ${error.message}` };
  return { ok: true };
}

export async function saveNativeTokenToSupabase(
  token: string,
  platform: string,
  role: "owner" | "tenant",
  label: string
): Promise<boolean> {
  const sb = getSupabase();
  if (!sb || !token) return false;
  try {
    const endpoint = `native:${platform}:${token}`;
    const { error } = await sb.from("push_subscriptions").upsert(
      {
        endpoint,
        keys: { p256dh: token, auth: "native-fcm" },
        native_token: token,
        platform,
        role,
        label,
      },
      { onConflict: "endpoint" }
    );
    return !error;
  } catch {
    return false;
  }
}

export async function updateComplaintInSupabase(
  id: string,
  status: Complaint["status"],
  ownerNote: string
) {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from("complaints").update({ status, owner_note: ownerNote }).eq("id", id);
}

export async function createTenantInSupabase(propertyId: string, t: Tenant) {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from("tenants").insert({
    id: t.id,
    property_id: propertyId,
    name: t.name,
    phone: t.phone,
    room: t.room,
    type: t.type,
    monthly_rent: t.monthlyRent,
    due_day: t.dueDay,
    rent_due_date: t.rentDueDate,
    electricity_due_date: t.electricityDueDate,
    electricity_amount: t.electricityAmount ?? 0,
    prev_meter_reading: t.prevMeterReading,
    curr_meter_reading: t.currMeterReading,
    meter_rate: t.meterRate,
    payment_status: t.paymentStatus,
    id_verified: t.idVerified,
  });
}

export async function deleteTenantInSupabase(id: string) {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from("tenants").delete().eq("id", id);
}

export async function updateTenantInSupabase(id: string, updates: Partial<Tenant>) {
  const sb = getSupabase();
  if (!sb) return;
  const payload: Record<string, unknown> = {};
  if (updates.monthlyRent !== undefined) payload.monthly_rent = updates.monthlyRent;
  if (updates.dueDay !== undefined) payload.due_day = updates.dueDay;
  if (updates.rentDueDate !== undefined) payload.rent_due_date = updates.rentDueDate;
  if (updates.electricityDueDate !== undefined) payload.electricity_due_date = updates.electricityDueDate;
  if (updates.electricityAmount !== undefined) payload.electricity_amount = updates.electricityAmount;
  if (updates.paymentStatus !== undefined) payload.payment_status = updates.paymentStatus;
  if (updates.idVerified !== undefined) payload.id_verified = updates.idVerified;
  await sb.from("tenants").update(payload).eq("id", id);
}

export async function uploadDocumentFileToSupabase(file: File): Promise<string> {
  const sb = getSupabase();
  if (!sb) return "";
  const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const { error } = await sb.storage.from("documents").upload(safeName, file, {
    upsert: true,
  });
  if (error) return "";
  const { data } = sb.storage.from("documents").getPublicUrl(safeName);
  return data?.publicUrl || "";
}

export async function createDocumentInSupabase(propertyId: string, doc: DocumentRecord) {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from("documents").insert({
    id: doc.id,
    property_id: propertyId,
    tenant_name: doc.tenantName,
    doc_type: doc.docType,
    filename: doc.filename,
    file_url: doc.fileUrl || "",
    aadhaar_masked: doc.aadhaarMasked || "",
    status: doc.status,
    uploaded_at: doc.uploadedAt,
  });
}

export async function verifyDocumentInSupabase(id: string) {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from("documents").update({ status: "Verified" }).eq("id", id);
}

export async function createNoticeInSupabase(propertyId: string, n: Notice) {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from("notices").insert({
    id: n.id,
    property_id: propertyId,
    title: n.title,
    message: n.message,
    priority: n.priority,
    posted_at: n.postedAt,
  });
}

export async function saveMessMenuInSupabase(
  propertyId: string,
  menu: MessMenu,
  hasFoodFacility = true
): Promise<{ ok: boolean; error?: string }> {
  if (!hasFoodFacility) {
    return {
      ok: false,
      error: "Mess/Food facility is disabled for this property.",
    };
  }
  const sb = getSupabase();
  if (!sb) return { ok: false, error: "Supabase not configured" };
  const normalized = normalizeMessMenu(menu);
  const fullPayload = {
    property_id: propertyId,
    breakfast: normalized.breakfast,
    lunch: normalized.lunch,
    snacks: normalized.snacks || "",
    dinner: normalized.dinner,
    food_charges: normalized.foodCharges || 0,
    mess_config: {
      ...normalized.meals,
      foodCharges: normalized.foodCharges || 0,
      chargesNote: normalized.chargesNote || "",
    },
    updated_at: new Date().toISOString(),
  };
  const { error } = await sb.from("mess_menu").upsert(fullPayload);
  if (error && (error.code === "42703" || error.code === "PGRST204")) {
    const { error: fallbackErr } = await sb.from("mess_menu").upsert({
      property_id: propertyId,
      breakfast: normalized.breakfast,
      lunch: normalized.lunch,
      dinner: normalized.dinner,
      updated_at: new Date().toISOString(),
    });
    if (fallbackErr) return { ok: false, error: fallbackErr.message };
    return { ok: true };
  }
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function issueBackendSession(params: {
  identifier?: string;
  password?: string;
  supabaseAccessToken?: string;
}): Promise<{ ok: boolean; token?: string; user?: AppUser; error?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (res.ok && data.ok && data.token) {
      setStoredAuthToken(data.token);
      return { ok: true, token: data.token, user: data.user };
    }
    return { ok: false, error: data.error || "Authentication failed" };
  } catch (err: unknown) {
    return { ok: false, error: (err as Error).message || "Network error" };
  }
}

async function resolveAuthToken(): Promise<string> {
  const existing = getStoredAuthToken();
  if (existing) return existing;
  const sb = getSupabase();
  if (sb) {
    try {
      const { data } = await sb.auth.getSession();
      const accessToken = data?.session?.access_token;
      if (accessToken) return accessToken;
    } catch {}
  }
  return "";
}

export async function deleteComplaintViaApi(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  const token = await resolveAuthToken();
  if (!token) {
    return {
      ok: false,
      error: "Please log in again as Developer/Admin to authorize deletion.",
    };
  }
  try {
    const res = await fetch(
      `${API_BASE_URL}/api/complaints/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: data.error || `Delete failed (${res.status})` };
    }
    return { ok: true };
  } catch (err: unknown) {
    return { ok: false, error: (err as Error).message || "Failed to delete complaint" };
  }
}

export async function deleteNoticeViaApi(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  const token = await resolveAuthToken();
  if (!token) {
    return {
      ok: false,
      error: "Please log in again as Developer/Admin to authorize deletion.",
    };
  }
  try {
    const res = await fetch(
      `${API_BASE_URL}/api/notices/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: data.error || `Delete failed (${res.status})` };
    }
    return { ok: true };
  } catch (err: unknown) {
    return { ok: false, error: (err as Error).message || "Failed to delete notice" };
  }
}

export async function saveEmergencyContactsInSupabase(
  propertyId: string,
  contacts: EmergencyContact[]
) {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from("mess_menu").upsert({
    property_id: propertyId,
    emergency_contacts: contacts,
    updated_at: new Date().toISOString(),
  });
}

export async function createLeaveRequestInSupabase(propertyId: string, req: LeaveRequest) {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from("leave_requests").insert({
    id: req.id,
    property_id: propertyId,
    student_name: req.studentName,
    room: req.room,
    leave_type: req.leaveType,
    reason: req.reason,
    return_time: req.returnTime,
    status: req.status,
    created_at: req.createdAt,
  });
}

export async function updateLeaveRequestInSupabase(id: string, status: LeaveRequest["status"]) {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from("leave_requests").update({ status }).eq("id", id);
}

export function subscribeToRealtimeChanges(onSync: () => void) {
  const sb = getSupabase();
  if (!sb) return () => {};

  const channel = sb
    .channel("jalgriha-realtime")
    .on("postgres_changes", { event: "*", schema: "public", table: "properties" }, onSync)
    .on("postgres_changes", { event: "*", schema: "public", table: "app_users" }, onSync)
    .on("postgres_changes", { event: "*", schema: "public", table: "tenants" }, onSync)
    .on("postgres_changes", { event: "*", schema: "public", table: "complaints" }, onSync)
    .on("postgres_changes", { event: "*", schema: "public", table: "documents" }, onSync)
    .on("postgres_changes", { event: "*", schema: "public", table: "notices" }, onSync)
    .on("postgres_changes", { event: "*", schema: "public", table: "mess_menu" }, onSync)
    .on("postgres_changes", { event: "*", schema: "public", table: "leave_requests" }, onSync)
    .subscribe();

  return () => {
    sb.removeChannel(channel);
  };
}

export async function signInWithGoogle(): Promise<{ ok: boolean; error?: string }> {
  const sb = getSupabase();
  if (!sb) {
    return {
      ok: false,
      error: "Google Login के लिए पहले .env.local में Supabase keys जोड़ें।",
    };
  }

  const native = isNativeApp();
  const redirectTo = native
    ? "com.jalgriha.app://auth-callback"
    : typeof window !== "undefined"
    ? window.location.origin
    : undefined;

  const { data, error } = await sb.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
      skipBrowserRedirect: native,
      queryParams: {
        prompt: "select_account",
      },
    },
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  if (native && data?.url && typeof window !== "undefined") {
    window.open(data.url, "_system");
  }

  return { ok: true };
}

export function listenForNativeGoogleCallback(onSuccess: (user: AppUser) => void) {
  if (typeof window === "undefined" || !isNativeApp()) return () => {};

  const processUrl = async (url?: string) => {
    if (!url || !url.startsWith("com.jalgriha.app://auth-callback")) return;
    const sb = getSupabase();
    if (!sb) return;

    try {
      const parsed = new URL(url);
      const code = parsed.searchParams.get("code");
      if (code) {
        await sb.auth.exchangeCodeForSession(code);
      } else if (parsed.hash) {
        const hashParams = new URLSearchParams(parsed.hash.replace(/^#/, ""));
        const access_token = hashParams.get("access_token");
        const refresh_token = hashParams.get("refresh_token");
        if (access_token && refresh_token) {
          await sb.auth.setSession({ access_token, refresh_token });
        }
      }
      const gUser = await syncGoogleAuthUser();
      if (gUser) onSuccess(gUser);
    } catch (err) {
      console.error("[Native OAuth] Callback error:", err);
    }
  };

  let listenerHandle: { remove: () => void } | null = null;

  App.addListener("appUrlOpen", ({ url }) => {
    processUrl(url);
  })
    .then((handle) => {
      listenerHandle = handle;
    })
    .catch(() => {});

  // Also check if app was cold-started by the OAuth deep link
  App.getLaunchUrl()
    .then((launch) => {
      if (launch?.url) processUrl(launch.url);
    })
    .catch(() => {});

  return () => {
    listenerHandle?.remove?.();
  };
}

const DEVELOPER_EMAIL = "patelkeshav876@gmail.com";

export async function syncGoogleAuthUser(): Promise<AppUser | null> {
  const sb = getSupabase();
  if (!sb) return null;

  const { data: authData } = await sb.auth.getUser();
  const authUser = authData?.user;
  if (!authUser || !authUser.email) return null;

  const cleanEmail = authUser.email.trim().toLowerCase();
  const isDevEmail = cleanEmail === DEVELOPER_EMAIL;

  // Exchange OAuth JWT for fast signed backend session token
  try {
    const { data: sessionData } = await sb.auth.getSession();
    const accessToken = sessionData?.session?.access_token;
    if (accessToken) {
      await issueBackendSession({ supabaseAccessToken: accessToken });
    }
  } catch {}

  // Check if Developer already assigned this Gmail as 'admin' or 'developer'
  const { data: existing } = await sb
    .from("app_users")
    .select("*")
    .eq("email", cleanEmail)
    .maybeSingle();

  if (existing) {
    let resolvedPropId = isDevEmail ? null : existing.property_id;
    if (!isDevEmail && existing.role === "user" && resolvedPropId === "default-property") {
      try {
        const { data: props } = await sb
          .from("properties")
          .select("id")
          .order("created_at", { ascending: false })
          .limit(10);
        const customProp = props?.find((p) => p.id !== "default-property");
        if (customProp) {
          resolvedPropId = customProp.id;
          await sb.from("app_users").update({ property_id: resolvedPropId }).eq("id", existing.id);
        }
      } catch {}
    }
    return {
      id: existing.id,
      name: existing.name,
      email: existing.email,
      phone: existing.phone || "",
      role: isDevEmail ? "developer" : (existing.role as UserRole),
      propertyId: resolvedPropId,
      room: existing.room || "",
    };
  }

  // Otherwise create a new record (Developer for DEVELOPER_EMAIL, Resident for everyone else)
  let assignedPropertyId: string | null = isDevEmail ? null : "default-property";
  if (!isDevEmail) {
    try {
      const savedPropId =
        typeof window !== "undefined" ? localStorage.getItem("jg_active_property_id") : null;
      const { data: props } = await sb
        .from("properties")
        .select("id")
        .order("created_at", { ascending: false })
        .limit(10);
      if (props && props.length > 0) {
        if (savedPropId && props.some((p) => p.id === savedPropId)) {
          assignedPropertyId = savedPropId;
        } else {
          const customProp = props.find((p) => p.id !== "default-property");
          assignedPropertyId = customProp ? customProp.id : props[0].id;
        }
      } else if (savedPropId) {
        assignedPropertyId = savedPropId;
      }
    } catch {}
  }

  const fullName =
    (authUser.user_metadata?.full_name as string) ||
    cleanEmail.split("@")[0] ||
    "Resident";

  const newUser: AppUser = {
    id: isDevEmail ? "u-dev" : `u-g-${authUser.id.slice(0, 8)}`,
    name: fullName,
    email: cleanEmail,
    phone: "",
    password: "google-oauth-user",
    role: isDevEmail ? "developer" : "user",
    propertyId: assignedPropertyId,
    room: isDevEmail ? "HQ" : "Room / Bed Pending",
  };

  await createUserInSupabase(newUser);
  return newUser;
}

export async function signOutSupabase() {
  setStoredAuthToken(null);
  const sb = getSupabase();
  if (!sb) return;
  await sb.auth.signOut().catch(() => {});
}
