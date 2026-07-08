import { createContext, useContext, useState, ReactNode } from "react";

export type UserRole = "admin" | "vtdv" | "vtpb" | "tp" | "ld" | "cv";

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  dept: string;
  position: string;
  role: UserRole;
  avatar?: string;
}

const ROLE_PROFILES: Record<UserRole, UserProfile> = {
  admin: { id: "1", name: "Vũ Thị F", username: "admin", email: "admin@stttt.gov.vn", phone: "0912.345.678", dept: "Phòng CNTT", position: "Quản trị viên hệ thống", role: "admin" },
  vtdv: { id: "2", name: "Trần Thị B", username: "vtdv", email: "tthib@stttt.gov.vn", phone: "0923.456.789", dept: "Phòng Văn thư - Lưu trữ", position: "Văn thư đơn vị", role: "vtdv" },
  vtpb: { id: "3", name: "Nguyễn Thị C", username: "vtpb", email: "nthic@stttt.gov.vn", phone: "0934.567.890", dept: "Phòng CNTT", position: "Văn thư phòng ban", role: "vtpb" },
  tp: { id: "4", name: "Lê Văn C", username: "truongphong", email: "lvanc@stttt.gov.vn", phone: "0945.678.901", dept: "Phòng CNTT", position: "Trưởng phòng CNTT", role: "tp" },
  ld: { id: "5", name: "Nguyễn Văn A", username: "lanhdao", email: "nvana@stttt.gov.vn", phone: "0956.789.012", dept: "Ban Giám đốc", position: "Giám đốc Sở", role: "ld" },
  cv: { id: "6", name: "Phạm Thị D", username: "chuyenvien", email: "pthid@stttt.gov.vn", phone: "0967.890.123", dept: "Phòng CNTT", position: "Chuyên viên CNTT", role: "cv" },
};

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
  logout: () => void;
}

const RoleContext = createContext<RoleContextType>({
  user: null,
  setRole: () => {},
  logout: () => {},
});

export function RoleProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);

  const setRole = (role: UserRole) => setUser(ROLE_PROFILES[role]);
  const logout = () => setUser(null);

  return (
    <RoleContext.Provider value={{ user, setRole, logout }}>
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
