import Cookies from "js-cookie";
import type {
  AuthResponse, LoginRequest, RegisterRequest,
  ScheduleOverviewDto, ScheduledGuestDto, CreateGuestRequest, UpdateGuestRequest,
  TenantDto, TenantDetailDto,
  BlogDto, CreateBlogRequest, UpdateBlogRequest,
  BillingItemDto, BillingPaymentDto,
  NotificationDto,
} from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const DEFAULT_TENANT_ID = process.env.NEXT_PUBLIC_TENANT_ID || "";

export function getActiveTenantId(): string {
  if (typeof window === "undefined") return DEFAULT_TENANT_ID;
  return Cookies.get("activeTenantId") || DEFAULT_TENANT_ID;
}

export function setActiveTenantId(id: string): void {
  Cookies.set("activeTenantId", id, { sameSite: "strict" });
}

// ─── Core fetch wrapper ───────────────────────────────────────────────────────

async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = Cookies.get("accessToken");

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ title: "Request failed" }));
    throw new Error(error.title || `HTTP ${res.status}`);
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;

  return res.json();
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const authApi = {
  login: (body: LoginRequest) =>
    apiFetch<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  register: (body: RegisterRequest) =>
    apiFetch<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  logout: () =>
    apiFetch<void>("/api/auth/logout", { method: "POST" }),

  googleLogin: (idToken: string) =>
    apiFetch<AuthResponse>("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({ idToken }),
    }),

  appleLogin: (idToken: string, email?: string, firstName?: string, lastName?: string) =>
    apiFetch<AuthResponse>("/api/auth/apple", {
      method: "POST",
      body: JSON.stringify({ idToken, email, firstName, lastName }),
    }),

  updateAvatar: (avatarUrl: string | null) =>
    apiFetch<void>("/api/auth/avatar", {
      method: "PUT",
      body: JSON.stringify({ avatarUrl }),
    }),
};

// ─── Schedule ─────────────────────────────────────────────────────────────────

export const scheduleApi = {
  getOverview: () =>
    apiFetch<ScheduleOverviewDto>(`/api/tenants/${getActiveTenantId()}/schedule`),

  getGuest: (guestId: string) =>
    apiFetch<ScheduledGuestDto>(`/api/tenants/${getActiveTenantId()}/schedule/${guestId}`),

  createGuest: (body: CreateGuestRequest) =>
    apiFetch<ScheduledGuestDto>(`/api/tenants/${getActiveTenantId()}/schedule`, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  updateGuest: (guestId: string, body: UpdateGuestRequest) =>
    apiFetch<ScheduledGuestDto>(`/api/tenants/${getActiveTenantId()}/schedule/${guestId}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  cancelGuest: (guestId: string) =>
    apiFetch<void>(`/api/tenants/${getActiveTenantId()}/schedule/${guestId}`, {
      method: "DELETE",
    }),
};

// ─── Blogs ────────────────────────────────────────────────────────────────────

export const blogApi = {
  getAll: () =>
    apiFetch<BlogDto[]>(`/api/tenants/${getActiveTenantId()}/blogs`),

  getOne: (blogId: string) =>
    apiFetch<BlogDto>(`/api/tenants/${getActiveTenantId()}/blogs/${blogId}`),

  create: (body: CreateBlogRequest) =>
    apiFetch<BlogDto>(`/api/tenants/${getActiveTenantId()}/blogs`, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  update: (blogId: string, body: UpdateBlogRequest) =>
    apiFetch<BlogDto>(`/api/tenants/${getActiveTenantId()}/blogs/${blogId}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  remove: (blogId: string) =>
    apiFetch<void>(`/api/tenants/${getActiveTenantId()}/blogs/${blogId}`, {
      method: "DELETE",
    }),
};

// ─── Settings ─────────────────────────────────────────────────────────────────

export const settingsApi = {
  getSettings: () =>
    apiFetch<Record<string, string>>(`/api/tenants/${getActiveTenantId()}/settings`),

  bulkUpdate: (settings: Record<string, string>) =>
    apiFetch<void>(`/api/tenants/${getActiveTenantId()}/settings`, {
      method: "PUT",
      body: JSON.stringify(settings),
    }),
};

// ─── Billing ──────────────────────────────────────────────────────────────────

export const billingApi = {
  getItems: (tenantId: string) =>
    apiFetch<BillingItemDto[]>(`/api/tenants/${tenantId}/billing`),

  getHistory: (tenantId: string) =>
    apiFetch<BillingPaymentDto[]>(`/api/tenants/${tenantId}/billing/history`),

  recordPayment: (tenantId: string, itemId: string) =>
    apiFetch<BillingPaymentDto>(`/api/tenants/${tenantId}/billing/${itemId}/pay`, {
      method: "POST",
    }),
};

export const adminBillingApi = {
  getItems: (tenantId: string) =>
    apiFetch<BillingItemDto[]>(`/api/admin/tenants/${tenantId}/billing`),

  getHistory: (tenantId: string) =>
    apiFetch<BillingPaymentDto[]>(`/api/admin/tenants/${tenantId}/billing/history`),

  createItem: (tenantId: string, body: { name: string; amount: number; isRecurring: boolean; dueDate?: string | null }) =>
    apiFetch<BillingItemDto>(`/api/admin/tenants/${tenantId}/billing`, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  updateItem: (tenantId: string, itemId: string, body: { name: string; amount: number; isRecurring: boolean; dueDate?: string | null }) =>
    apiFetch<BillingItemDto>(`/api/admin/tenants/${tenantId}/billing/${itemId}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  deleteItem: (tenantId: string, itemId: string) =>
    apiFetch<void>(`/api/admin/tenants/${tenantId}/billing/${itemId}`, {
      method: "DELETE",
    }),
};

// ─── Notifications ────────────────────────────────────────────────────────────

export const notificationApi = {
  getAll: (tenantId: string) =>
    apiFetch<NotificationDto[]>(`/api/tenants/${tenantId}/notifications`),

  create: (tenantId: string, body: { title: string; startDate: string; endDate: string }) =>
    apiFetch<NotificationDto>(`/api/tenants/${tenantId}/notifications`, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  update: (tenantId: string, id: string, body: { title: string; startDate: string; endDate: string }) =>
    apiFetch<NotificationDto>(`/api/tenants/${tenantId}/notifications/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  remove: (tenantId: string, id: string) =>
    apiFetch<void>(`/api/tenants/${tenantId}/notifications/${id}`, {
      method: "DELETE",
    }),
};

// ─── Payment (Stripe) ─────────────────────────────────────────────────────────

export const paymentApi = {
  createIntent: () =>
    apiFetch<{ clientSecret: string; total: number }>("/api/billing/create-payment-intent", {
      method: "POST",
    }),

  confirmPayment: (paymentIntentId: string) =>
    apiFetch<void>("/api/billing/confirm-payment", {
      method: "POST",
      body: JSON.stringify({ paymentIntentId }),
    }),
};

// ─── Admin (super admin only) ─────────────────────────────────────────────────

export const adminApi = {
  getAllTenants: () =>
    apiFetch<TenantDto[]>("/api/admin/tenants"),

  getTenantDetail: (tenantId: string) =>
    apiFetch<TenantDetailDto>(`/api/admin/tenants/${tenantId}`),

  createTenant: (body: { slug: string; name: string; customDomain?: string }) =>
    apiFetch<TenantDto>("/api/tenants", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  assignUser: (tenantId: string, userId: string, role: string) =>
    apiFetch<void>(`/api/tenants/${tenantId}/members`, {
      method: "POST",
      body: JSON.stringify({ userId, role }),
    }),

  removeUser: (tenantId: string, userId: string) =>
    apiFetch<void>(`/api/tenants/${tenantId}/members/${userId}`, {
      method: "DELETE",
    }),

  getTenantSettings: (tenantId: string) =>
    apiFetch<Record<string, string>>(`/api/tenants/${tenantId}/settings`),

  updateTenantSettings: (tenantId: string, settings: Record<string, string>) =>
    apiFetch<void>(`/api/tenants/${tenantId}/settings`, {
      method: "PUT",
      body: JSON.stringify(settings),
    }),
};
