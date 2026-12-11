/**
 * Where the browser sends API calls (bookings, availability, admin).
 * Set NEXT_PUBLIC_API_BASE_URL (for example https://api.bhaus.in) to use a separate
 * backend server; leave it empty to call this same site's /api routes.
 */
export const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").trim().replace(/\/+$/, "");

/** Full URL for an API path such as "/api/bookings". */
export const apiUrl = (path: string) => `${API_BASE}${path}`;

/** Send the admin login cookie along when the backend is on another domain. */
export const apiCredentials: RequestCredentials = API_BASE ? "include" : "same-origin";
