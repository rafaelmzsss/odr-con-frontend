import { ApiError, ENDPOINTS, request, setAuthTokenProvider } from "./api";

const TOKEN_KEY = "odr_access_token";
let accessToken = sessionStorage.getItem(TOKEN_KEY);
setAuthTokenProvider(() => accessToken);

function parseSession(data) {
  const token = data?.accessToken ?? data?.token;
  const user = data?.user ?? data?.usuario ?? data;
  if (typeof token !== "string" || !token.trim() || !user || typeof user !== "object" || !(user.role ?? user.perfil)) {
    throw new ApiError("invalid_response");
  }
  accessToken = token;
  sessionStorage.setItem(TOKEN_KEY, token);
  return {
    role: user.role ?? user.perfil,
    name: user.fullName ?? user.nome ?? user.name ?? "",
    email: user.email ?? "",
    user,
  };
}

export async function login({ email, password, role }) {
  return parseSession(await request(ENDPOINTS.authLogin, {
    body: { email: email.trim().toLowerCase(), password, role },
  }));
}

export async function register({ email, password, role, fullName }) {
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
  sessionStorage.removeItem(TOKEN_KEY);
}

export async function restoreSession() {
  accessToken = sessionStorage.getItem(TOKEN_KEY);
  if (!accessToken) return null;
  try {
    const user = await request(ENDPOINTS.authSession);
    return {
      role: user?.role ?? user?.perfil,
      name: user?.fullName ?? user?.nome ?? user?.name ?? "",
      email: user?.email ?? "",
      user,
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      logout();
      return null;
    }
    throw error;
  }
}
