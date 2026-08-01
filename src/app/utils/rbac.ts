export type RbacRole = "admin" | "vtdv" | "vtpb" | "tp" | "ld" | "cv";

export type PermissionGroup = "system" | "registry" | "processing" | "approval" | "public";

export type Permission =
  | "users.manage"
  | "roles.manage"
  | "departments.manage"
  | "system.configure"
  | "audit.view"
  | "registry.level1"
  | "documents.issue"
  | "registry.level2"
  | "documents.assign"
  | "documents.process"
  | "documents.draft"
  | "department.approve"
  | "organization.approve"
  | "signature.delegated"
  | "signature.authority"
  | "documents.lookup"
  | "signing.track"
  | "published.view";

export interface RoleDefinition {
  id: RbacRole;
  code: string;
  label: string;
  summary: string;
  color: string;
}

export interface PermissionDefinition {
  id: Permission;
  label: string;
  description: string;
  group: PermissionGroup;
  allowedRoles: RbacRole[];
}

export type PermissionMatrix = Record<RbacRole, Record<Permission, boolean>>;

export const ROLES: RoleDefinition[] = [
  { id: "admin", code: "ADMIN", label: "Quản trị viên", summary: "Quản trị tài khoản, vai trò, phòng ban và cấu hình; không tham gia xử lý văn bản.", color: "bg-red-100 text-red-700" },
  { id: "vtdv", code: "VTDV", label: "Văn thư đơn vị", summary: "Tiếp nhận, đăng ký sổ cấp 1 và phát hành văn bản đã hoàn tất ký.", color: "bg-green-100 text-green-700" },
  { id: "vtpb", code: "VTPB", label: "Văn thư phòng ban", summary: "Đăng ký sổ cấp 2, theo dõi và chuyển văn bản trong phạm vi phòng ban.", color: "bg-teal-100 text-teal-700" },
  { id: "tp", code: "TP", label: "Trưởng phòng ban", summary: "Phân công, duyệt cấp phòng và ký số khi có ủy quyền hợp lệ của lãnh đạo.", color: "bg-blue-100 text-blue-700" },
  { id: "ld", code: "LD", label: "Lãnh đạo đơn vị", summary: "Phê duyệt cuối, ký số theo thẩm quyền hoặc thiết lập ủy quyền ký.", color: "bg-purple-100 text-purple-700" },
  { id: "cv", code: "CV", label: "Chuyên viên", summary: "Xử lý công việc được giao, soạn dự thảo và trình Trưởng phòng duyệt.", color: "bg-orange-100 text-orange-700" },
];

export const GROUPS: { id: "all" | PermissionGroup; label: string }[] = [
  { id: "all", label: "Tất cả nhóm quyền" },
  { id: "system", label: "Quản trị hệ thống" },
  { id: "registry", label: "Văn thư & sổ đăng ký" },
  { id: "processing", label: "Xử lý & soạn thảo" },
  { id: "approval", label: "Duyệt & ký số" },
  { id: "public", label: "Tra cứu chung" },
];

export const PERMISSIONS: PermissionDefinition[] = [
  { id: "users.manage", label: "Quản lý người dùng", description: "Tạo, sửa, khóa tài khoản", group: "system", allowedRoles: ["admin"] },
  { id: "roles.manage", label: "Quản lý RBAC", description: "Cấu hình quyền theo vai trò", group: "system", allowedRoles: ["admin"] },
  { id: "departments.manage", label: "Quản lý phòng ban", description: "Cập nhật cơ cấu tổ chức", group: "system", allowedRoles: ["admin"] },
  { id: "system.configure", label: "Cấu hình hệ thống", description: "Thiết lập tham số dùng chung", group: "system", allowedRoles: ["admin"] },
  { id: "audit.view", label: "Xem nhật ký", description: "Tra cứu nhật ký quản trị", group: "system", allowedRoles: ["admin"] },
  { id: "registry.level1", label: "Ghi sổ cấp 1", description: "Sổ văn bản đến/đi chính thức", group: "registry", allowedRoles: ["vtdv"] },
  { id: "documents.issue", label: "Phát hành", description: "Cấp số và phát hành văn bản đã ký", group: "registry", allowedRoles: ["vtdv"] },
  { id: "registry.level2", label: "Ghi sổ cấp 2", description: "Sổ phòng ban/chuyên ngành", group: "registry", allowedRoles: ["vtpb"] },
  { id: "documents.assign", label: "Phân công xử lý", description: "Giao văn bản cho chuyên viên", group: "processing", allowedRoles: ["tp"] },
  { id: "documents.process", label: "Xử lý được giao", description: "Cập nhật kết quả, hồ sơ xử lý", group: "processing", allowedRoles: ["cv"] },
  { id: "documents.draft", label: "Soạn & trình", description: "Soạn dự thảo, trình cấp phòng", group: "processing", allowedRoles: ["cv"] },
  { id: "department.approve", label: "Duyệt cấp phòng", description: "Duyệt và trình lãnh đạo", group: "approval", allowedRoles: ["tp"] },
  { id: "organization.approve", label: "Duyệt cấp đơn vị", description: "Phê duyệt cuối trước ký", group: "approval", allowedRoles: ["ld"] },
  { id: "signature.delegated", label: "Ký được ủy quyền", description: "Ký khi ủy quyền còn hiệu lực", group: "approval", allowedRoles: ["tp"] },
  { id: "signature.authority", label: "Ký theo thẩm quyền", description: "Lãnh đạo ký hoặc ủy quyền", group: "approval", allowedRoles: ["ld"] },
  { id: "documents.lookup", label: "Tra cứu văn bản", description: "Xem dữ liệu đúng phạm vi vai trò", group: "public", allowedRoles: ["admin", "vtdv", "vtpb", "tp", "ld", "cv"] },
  { id: "signing.track", label: "Theo dõi trình ký", description: "Xem trạng thái và lịch sử trình ký", group: "public", allowedRoles: ["admin", "vtdv", "vtpb", "tp", "ld", "cv"] },
  { id: "published.view", label: "Xem văn bản phát hành", description: "Tra cứu kho văn bản đã phát hành", group: "public", allowedRoles: ["admin", "vtdv", "vtpb", "tp", "ld", "cv"] },
];

export const RBAC_STORAGE_KEY = "eoffice.rbac-matrix";
export const RBAC_UPDATED_EVENT = "eoffice:rbac-updated";

export function isMandatoryPermission(role: RbacRole, permission: Permission) {
  return role === "admin" && permission === "roles.manage";
}

export function createDefaultMatrix(): PermissionMatrix {
  return Object.fromEntries(
    ROLES.map((role) => [
      role.id,
      Object.fromEntries(PERMISSIONS.map((permission) => [permission.id, permission.allowedRoles.includes(role.id)])),
    ]),
  ) as PermissionMatrix;
}

export function loadPermissionMatrix(): PermissionMatrix {
  if (typeof window === "undefined") return createDefaultMatrix();
  try {
    const stored = JSON.parse(window.localStorage.getItem(RBAC_STORAGE_KEY) || "null") as Partial<PermissionMatrix> | null;
    if (!stored) return createDefaultMatrix();
    return Object.fromEntries(
      ROLES.map((role) => [
        role.id,
        Object.fromEntries(PERMISSIONS.map((permission) => {
          const eligible = permission.allowedRoles.includes(role.id);
          const savedValue = stored[role.id]?.[permission.id];
          const enabled = eligible && (typeof savedValue === "boolean" ? savedValue : true);
          return [permission.id, isMandatoryPermission(role.id, permission.id) ? true : enabled];
        })),
      ]),
    ) as PermissionMatrix;
  } catch {
    return createDefaultMatrix();
  }
}

export function savePermissionMatrix(matrix: PermissionMatrix) {
  const safeMatrix = loadPermissionMatrixFromValue(matrix);
  window.localStorage.setItem(RBAC_STORAGE_KEY, JSON.stringify(safeMatrix));
  window.dispatchEvent(new CustomEvent(RBAC_UPDATED_EVENT));
}

function loadPermissionMatrixFromValue(matrix: Partial<PermissionMatrix>): PermissionMatrix {
  return Object.fromEntries(
    ROLES.map((role) => [
      role.id,
      Object.fromEntries(PERMISSIONS.map((permission) => {
        const eligible = permission.allowedRoles.includes(role.id);
        const enabled = eligible && matrix[role.id]?.[permission.id] === true;
        return [permission.id, isMandatoryPermission(role.id, permission.id) ? true : enabled];
      })),
    ]),
  ) as PermissionMatrix;
}

export function hasRolePermission(role: RbacRole, permission: Permission) {
  return loadPermissionMatrix()[role][permission];
}
