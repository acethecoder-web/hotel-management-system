const API_URL = import.meta.env.VITE_API_URL ?? "";
const KEY = "hotel_token";




const IS_CROSS_ORIGIN_API =
  API_URL !== "" &&
  new URL(API_URL, window.location.origin).origin !== window.location.origin;

if (import.meta.env.PROD && IS_CROSS_ORIGIN_API) {
  console.warn(
    "[auth] API is cross-origin; browser third-party-cookie restrictions may prevent sessions",
  );
}

export const getToken = () => sessionStorage.getItem(KEY);
export const setToken = (token) => sessionStorage.setItem(KEY, token);
export const clearToken = () => sessionStorage.removeItem(KEY);
export async function api(path, { method = "GET", body } = {}) {
  const isForm = body instanceof FormData;
  const token = getToken();

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      ...(body && !isForm ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    // no JSON body
  }

  if (!response.ok) {
    if (response.status === 401 && token) {
      // The session ended (password changed, archived, or expired). Tell the app once.
      clearToken();
      window.dispatchEvent(new Event("auth:expired"));
    }
    const error = new Error(data?.message || "Something went wrong");
    error.status = response.status;
    error.code = data?.code;
    error.warnings = data?.warnings;
    throw error;
  }
  return data;
}