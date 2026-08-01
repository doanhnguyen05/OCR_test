const PASSWORD_OVERRIDE_STORAGE_KEY = "eoffice.demo-password-overrides.v1";
const STORAGE_VERSION = 1;

interface StoredPasswordOverrides {
  version: typeof STORAGE_VERSION;
  passwords: Record<string, string>;
}

function normalizeUsername(username: string) {
  return username.trim().toLowerCase();
}

function readOverrides(): StoredPasswordOverrides {
  if (typeof window === "undefined") {
    return { version: STORAGE_VERSION, passwords: {} };
  }

  try {
    const raw = window.localStorage.getItem(PASSWORD_OVERRIDE_STORAGE_KEY);
    if (!raw) return { version: STORAGE_VERSION, passwords: {} };

    const parsed = JSON.parse(raw) as Partial<StoredPasswordOverrides>;
    if (parsed.version !== STORAGE_VERSION || !parsed.passwords || typeof parsed.passwords !== "object") {
      return { version: STORAGE_VERSION, passwords: {} };
    }

    const passwords = Object.fromEntries(
      Object.entries(parsed.passwords).filter(
        ([username, password]) => Boolean(username) && typeof password === "string" && password.length > 0,
      ),
    );
    return { version: STORAGE_VERSION, passwords };
  } catch {
    return { version: STORAGE_VERSION, passwords: {} };
  }
}

export function getEffectiveDemoPassword(username: string, defaultPassword: string) {
  return readOverrides().passwords[normalizeUsername(username)] ?? defaultPassword;
}

export function saveDemoPasswordOverride(username: string, newPassword: string) {
  if (typeof window === "undefined") return false;

  try {
    const current = readOverrides();
    const next: StoredPasswordOverrides = {
      version: STORAGE_VERSION,
      passwords: {
        ...current.passwords,
        [normalizeUsername(username)]: newPassword,
      },
    };
    window.localStorage.setItem(PASSWORD_OVERRIDE_STORAGE_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}
