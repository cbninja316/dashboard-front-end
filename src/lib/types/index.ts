// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface UserTenantDto {
  tenantId: string;
  tenantSlug: string;
  tenantName: string;
  role: "Viewer" | "Editor" | "Owner";
}

export interface UserDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isSuperAdmin: boolean;
  tenants: UserTenantDto[];
  avatarUrl?: string | null;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  user: UserDto;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

// ─── Tenant ───────────────────────────────────────────────────────────────────

export interface TenantDto {
  id: string;
  slug: string;
  name: string;
  customDomain: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface TenantDetailDto extends TenantDto {
  settings: Record<string, string>;
  members: TenantMemberDto[];
}

export interface TenantMemberDto {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

// ─── Schedule ─────────────────────────────────────────────────────────────────

export interface ScheduledGuestDto {
  id: string;
  tenantId: string;
  fullName: string;
  phoneNumber: string;
  email: string;
  service: string;
  partySize: number;
  dateTimeRequested: string;
  notes: string | null;
  isCancelled: boolean;
  createdAt: string;
}

export interface ScheduleOverviewDto {
  todaysGuests: ScheduledGuestDto[];
  futureGuests: ScheduledGuestDto[];
}

export interface CreateGuestRequest {
  fullName: string;
  phoneNumber: string;
  email: string;
  service: string;
  partySize: number;
  dateTimeRequested: string;
  notes?: string;
}

export interface UpdateGuestRequest extends CreateGuestRequest {}

// ─── Blogs ────────────────────────────────────────────────────────────────────

export interface BlogDto {
  id: string;
  tenantId: string;
  title: string;
  subtitle: string;
  author: string;
  content: string;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateBlogRequest {
  title: string;
  subtitle: string;
  author: string;
  content: string;
  imageUrl?: string;
}

export interface UpdateBlogRequest extends CreateBlogRequest {}

// ─── Notifications ────────────────────────────────────────────────────────────

export interface NotificationDto {
  id: string;
  title: string;
  startDate: string; // "YYYY-MM-DD"
  endDate: string;   // "YYYY-MM-DD"
  createdAt: string;
}

// ─── Billing ──────────────────────────────────────────────────────────────────

export interface BillingItemDto {
  id: string;
  name: string;
  amount: number;
  isRecurring: boolean;
  dueDate: string | null; // "YYYY-MM-DD"
  createdAt: string;
}

export interface BillingPaymentDto {
  id: string;
  billingItemId: string;
  itemName: string;
  amountPaid: number;
  isRecurring: boolean;
  dueDate: string | null; // "YYYY-MM-DD"
  paidAt: string; // ISO UTC datetime
}

// ─── Settings ─────────────────────────────────────────────────────────────────

export interface TenantSettings {
  primaryColor?: string;
  logoUrl?: string;
  navItems?: string;       // JSON array string e.g. '["Schedule","Customize","Blogs"]'
  scheduleColumns?: string; // JSON array string
  [key: string]: string | undefined;
}
