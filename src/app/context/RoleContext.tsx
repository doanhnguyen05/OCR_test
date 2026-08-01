import { createContext, useContext, useState, ReactNode } from "react";

export type UserRole = "admin" | "vtdv" | "vtpb" | "tp" | "ld" | "cv";

export interface UserProfile {
  id: string;
  employeeCode: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: "Nam" | "Nữ" | "Khác";
  address: string;
  agency: string;
  dept: string;
  position: string;
  manager: string;
  role: UserRole;
  avatar?: string;
  personalIdLast4: string;
  authenticationMethod: string;
  certificateStatus: string;
  lastLogin: string;
}

const ROLE_PROFILES: Record<UserRole, UserProfile> = {
  admin: { id: "1", employeeCode: "QT-001", name: "Vũ Thị F", username: "admin", email: "admin@stttt.gov.vn", phone: "0912 345 678", dateOfBirth: "1988-03-12", gender: "Nữ", address: "", agency: "Sở Thông tin và Truyền thông", dept: "Phòng Công nghệ thông tin", position: "Quản trị viên hệ thống", manager: "Nguyễn Văn A", role: "admin", personalIdLast4: "0342", authenticationMethod: "Mật khẩu + OTP", certificateStatus: "Không áp dụng", lastLogin: "01/08/2026 08:12" },
  vtdv: { id: "2", employeeCode: "VT-002", name: "Trần Thị B", username: "vtdv", email: "tthib@stttt.gov.vn", phone: "0923 456 789", dateOfBirth: "1990-08-21", gender: "Nữ", address: "", agency: "Sở Thông tin và Truyền thông", dept: "Phòng Văn thư - Lưu trữ", position: "Văn thư đơn vị", manager: "Nguyễn Văn A", role: "vtdv", personalIdLast4: "1286", authenticationMethod: "Mật khẩu + OTP", certificateStatus: "Chứng thư tổ chức còn hiệu lực", lastLogin: "01/08/2026 08:05" },
  vtpb: { id: "3", employeeCode: "VT-013", name: "Nguyễn Thị C", username: "vtpb", email: "nthic@stttt.gov.vn", phone: "0934 567 890", dateOfBirth: "1992-11-17", gender: "Nữ", address: "", agency: "Sở Thông tin và Truyền thông", dept: "Phòng Công nghệ thông tin", position: "Văn thư phòng ban", manager: "Lê Văn C", role: "vtpb", personalIdLast4: "4418", authenticationMethod: "Mật khẩu + OTP", certificateStatus: "Không áp dụng", lastLogin: "31/07/2026 16:40" },
  tp: { id: "4", employeeCode: "TP-004", name: "Lê Văn C", username: "truongphong", email: "lvanc@stttt.gov.vn", phone: "0945 678 901", dateOfBirth: "1983-05-08", gender: "Nam", address: "", agency: "Sở Thông tin và Truyền thông", dept: "Phòng Công nghệ thông tin", position: "Trưởng phòng CNTT", manager: "Nguyễn Văn A", role: "tp", personalIdLast4: "1234", authenticationMethod: "Mật khẩu + USB Token", certificateStatus: "Cá nhân - hiệu lực đến 18/05/2027", lastLogin: "01/08/2026 07:52" },
  ld: { id: "5", employeeCode: "LD-001", name: "Nguyễn Văn A", username: "lanhdao", email: "nvana@stttt.gov.vn", phone: "0956 789 012", dateOfBirth: "1976-10-30", gender: "Nam", address: "", agency: "Sở Thông tin và Truyền thông", dept: "Ban Giám đốc", position: "Giám đốc Sở", manager: "—", role: "ld", personalIdLast4: "7702", authenticationMethod: "Mật khẩu + USB Token", certificateStatus: "Cá nhân - hiệu lực đến 22/09/2027", lastLogin: "01/08/2026 07:45" },
  cv: { id: "6", employeeCode: "CV-026", name: "Phạm Thị D", username: "chuyenvien", email: "pthid@stttt.gov.vn", phone: "0967 890 123", dateOfBirth: "1995-02-06", gender: "Nữ", address: "", agency: "Sở Thông tin và Truyền thông", dept: "Phòng Công nghệ thông tin", position: "Chuyên viên CNTT", manager: "Lê Văn C", role: "cv", personalIdLast4: "9056", authenticationMethod: "Mật khẩu + OTP", certificateStatus: "Không áp dụng", lastLogin: "31/07/2026 17:05" },
};

type EditableProfile = Pick<UserProfile, "name" | "email" | "phone" | "dateOfBirth" | "gender" | "address" | "avatar">;
type StoredProfiles = Partial<Record<UserRole, Partial<EditableProfile>>>;

const PROFILE_STORAGE_KEY = "eoffice.profile-overrides.v1";

function loadStoredProfiles(): StoredProfiles {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(PROFILE_STORAGE_KEY) || "{}") as StoredProfiles;
  } catch {
    return {};
  }
}

function profileForRole(role: UserRole): UserProfile {
  return { ...ROLE_PROFILES[role], ...loadStoredProfiles()[role] };
}

export function getRoleProfile(role: UserRole) {
  return profileForRole(role);
}

export const ROLE_LABELS: Record<UserRole, { label: string; color: string; bg: string }> = {
  admin: { label: "Quản trị viên", color: "text-red-700", bg: "bg-red-100" },
  vtdv: { label: "Văn thư đơn vị", color: "text-green-700", bg: "bg-green-100" },
  vtpb: { label: "Văn thư phòng ban", color: "text-teal-700", bg: "bg-teal-100" },
  tp: { label: "Trưởng phòng ban", color: "text-blue-700", bg: "bg-blue-100" },
  ld: { label: "Lãnh đạo đơn vị", color: "text-purple-700", bg: "bg-purple-100" },
  cv: { label: "Chuyên viên", color: "text-orange-700", bg: "bg-orange-100" },
};

interface RoleContextType {
  user: UserProfile | null;
  setRole: (role: UserRole) => void;
  updateProfile: (changes: Partial<EditableProfile>) => void;
  logout: () => void;
}

const RoleContext = createContext<RoleContextType>({
  user: null,
  setRole: () => {},
  updateProfile: () => {},
  logout: () => {},
});

export function RoleProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);

  const setRole = (role: UserRole) => setUser(profileForRole(role));
  const updateProfile = (changes: Partial<EditableProfile>) => {
    setUser((current) => {
      if (!current) return current;
      const next = { ...current, ...changes };
      const stored = loadStoredProfiles();
      const editable: Partial<EditableProfile> = {
        name: next.name,
        email: next.email,
        phone: next.phone,
        dateOfBirth: next.dateOfBirth,
        gender: next.gender,
        address: next.address,
        avatar: next.avatar,
      };
      try {
        window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify({ ...stored, [current.role]: editable }));
      } catch {
        // Keep the in-memory update even if the browser storage quota is unavailable.
      }
      return next;
    });
  };
  const logout = () => setUser(null);

  return (
    <RoleContext.Provider value={{ user, setRole, updateProfile, logout }}>
      {children}
    </RoleContext.Provider>
  );
}

export const useRole = () => useContext(RoleContext);

export const ROLE_HOME: Record<UserRole, string> = {
  admin: "/admin/dashboard",
  vtdv: "/vtdv/dashboard",
  vtpb: "/vtpb/dashboard",
  tp: "/tp/dashboard",
  ld: "/ld/dashboard",
  cv: "/cv/dashboard",
};
