export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://127.0.0.1:8000";

export interface AuthUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: "employer" | "employee";
  phone?: string;
  country?: string;
  language?: string;
  date_of_birth?: string;
  headline?: string;
  location?: string;
  avatar_url?: string;
}

const TOKEN_KEY = "talentlens_token";
const USER_KEY = "talentlens_user";

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function setAuthSession(token: string, user: AuthUser): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  document.cookie = `user_role=${user.role}; path=/; max-age=86400`;
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  document.cookie = "user_role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || data.message || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function ensureDemoSession(role: "employer" | "employee"): Promise<AuthUser> {
  const email = role === "employer" ? "hr.demo@talentlens.ai" : "candidate.demo@talentlens.ai";
  const password = "DemoPassword123!";
  try {
    const loginRes = await apiFetch<{ access_token: string; user: AuthUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setAuthSession(loginRes.access_token, loginRes.user);
    return loginRes.user;
  } catch {
    const regRes = await apiFetch<{ access_token: string; user: AuthUser }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        email,
        password,
        first_name: role === "employer" ? "HR" : "Alex",
        last_name: role === "employer" ? "Recruiter" : "Candidate",
        role,
      }),
    });
    setAuthSession(regRes.access_token, regRes.user);
    return regRes.user;
  }
}

