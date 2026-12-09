import { ApiError, ENDPOINTS, request, setAuthTokenProvider, refreshCsrfToken } from "./api";

// Access token lives in memory only and is cleared when the page reloads or user signs out.
let accessToken = null;
setAuthTokenProvider(() => accessToken);

function parseSession(data) {
  const user = data?.user ?? data?.usuario ?? data;
  if (!user || typeof user !== "object" || !(user.role ?? user.perfil)) {
    throw new ApiError("invalid_response");
  }
  accessToken = null;
  return {
    role: user.role ?? user.perfil,
    name: user.fullName ?? user.nome ?? user.name ?? "",
    email: user.email ?? "",
    user,
  };
}

export async function login({ email, password, role }) {
  await refreshCsrfToken();
  return parseSession(await request(ENDPOINTS.authLogin, {
    body: { email: email.trim().toLowerCase(), password, role },
  }));
}

export async function register({ email, password, role, fullName }) {
  await refreshCsrfToken();
  return parseSession(await request(ENDPOINTS.authRegister, {
    body: { email: email.trim().toLowerCase(), password, role, fullName },
  }));
}

export function recoverPassword(email) {
  return request(ENDPOINTS.authRecover, { body: { email: email.trim().toLowerCase() } })
    .then((data) => {
      if (data?.status === "not_configured") {
        throw new ApiError("recovery_not_configured");
      }
      return data;
    });
}

export function logout() {
  accessToken = null;
  return request(ENDPOINTS.authLogout).catch(() => null);
}

export async function restoreSession() {
  await refreshCsrfToken();
  try {
    return parseSession(await request(ENDPOINTS.authSession));
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}
