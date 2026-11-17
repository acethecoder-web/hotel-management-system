const API_URL = import.meta.env.VITE_API_URL ?? "";
const IS_CROSS_ORIGIN_API =
  API_URL !== "" &&
  new URL(API_URL, window.location.origin).origin !== window.location.origin;

if (import.meta.env.PROD && IS_CROSS_ORIGIN_API) {
  console.warn(
    "[auth] API is cross-origin; browser third-party-cookie restrictions may prevent sessions",
  );
}

export async function api(path, { method = "GET", body } = {}) {
  const isForm = body instanceof FormData; 
  const isAuthRequest = path.startsWith("/api/auth/");

  if (isAuthRequest) {
    console.info("[auth] API request", {
      method,
      path,
      credentials: "include",
      crossOrigin: IS_CROSS_ORIGIN_API,
    });
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include",
      headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
  } catch (error) {
    console.error("[api] request failed before receiving a response", {
      method,
      path,
      message: error.message,
    });
    throw error;
  }

  if (isAuthRequest) {
    console.info("[auth] API response", {
      method,
      path,
      status: response.status,
    });
  }
  if (response.status === 401) {
    console.warn("[auth] API returned unauthorized", { method, path });
  }

  let data = null;
  try {
    data = await response.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
  }

  if (!response.ok) {
    const error = new Error(data?.message || "Something went wrong");
    error.status = response.status;
    error.code = data?.code;
    error.warnings = data?.warnings;
    throw error;
  }
  return data;
}