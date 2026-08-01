import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  BadgeCheck,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  Edit2,
  Eye,
  Filter,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  Plus,
  Save,
  Search,
  Shield,
  Trash2,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";

type Role = "admin" | "vtdv" | "vtpb" | "tp" | "ld" | "cv";

interface User {
  id: string;
  employeeCode: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  role: Role;
  dept: string;
  position: string;
  manager: string;
  joinedAt: string;
  status: "active" | "inactive";
  lastLogin: string;
  createdAt: string;
  authMethod: string;
  certificateStatus: string;
  recentActivity: string[];
}

interface RoleMeta {
  label: string;
  color: string;
  summary: string;
  scopes: string[];
}

const ROLE_META: Record<Role, RoleMeta> = {
  admin: {
    label: "Quản trị viên",
    color: "bg-red-100 text-red-700",
    summary: "Quản trị hệ thống, không tham gia duyệt, ký hoặc phát hành văn bản.",
    scopes: ["Quản lý người dùng và RBAC", "Quản lý phòng ban", "Cấu hình và nhật ký hệ thống"],
  },
  vtdv: {
    label: "Văn thư đơn vị",
    color: "bg-green-100 text-green-700",
    summary: "Tiếp nhận, đăng ký sổ cấp 1 và phát hành văn bản đã ký.",
    scopes: ["Ghi sổ văn bản đến/đi cấp 1", "Cấp số văn bản", "Phát hành và theo dõi nơi nhận"],
  },
  vtpb: {
    label: "Văn thư phòng ban",
    color: "bg-teal-100 text-teal-700",
    summary: "Đăng ký sổ cấp 2 và theo dõi văn bản trong phạm vi phòng ban.",
    scopes: ["Ghi sổ phòng ban/chuyên ngành", "Phân loại hồ sơ nội bộ", "Theo dõi chuyển xử lý trong phòng"],
  },
  tp: {
    label: "Trưởng phòng ban",
    color: "bg-blue-100 text-blue-700",
    summary: "Phân công, duyệt cấp phòng và ký khi có ủy quyền còn hiệu lực.",
    scopes: ["Phân công chuyên viên", "Duyệt và trình lãnh đạo", "Ký số được ủy quyền"],
  },
  ld: {
    label: "Lãnh đạo đơn vị",
    color: "bg-purple-100 text-purple-700",
    summary: "Phê duyệt cuối và ký số theo thẩm quyền của đơn vị.",
    scopes: ["Phê duyệt cấp đơn vị", "Ký số theo thẩm quyền", "Thiết lập ủy quyền ký"],
  },
  cv: {
    label: "Chuyên viên",
    color: "bg-orange-100 text-orange-700",
    summary: "Xử lý công việc được giao, soạn dự thảo và trình cấp phòng.",
    scopes: ["Xử lý văn bản được giao", "Soạn thảo văn bản đi", "Trình Trưởng phòng duyệt"],
  },
};

const DEPARTMENTS = [
  "Ban Giám đốc",
  "Phòng Văn thư - Lưu trữ",
  "Phòng Công nghệ thông tin",
  "Phòng Kế hoạch - Tài chính",
  "Phòng Hành chính - Tổng hợp",
];

const INIT_USERS: User[] = [
  {
    id: "1",
    employeeCode: "QT-001",
    name: "Vũ Thị F",
    username: "admin",
    email: "admin@stttt.gov.vn",
    phone: "0912 345 678",
    dateOfBirth: "12/03/1988",
    gender: "Nữ",
    role: "admin",
    dept: "Phòng Công nghệ thông tin",
    position: "Quản trị viên hệ thống",
    manager: "Nguyễn Văn A",
    joinedAt: "15/02/2021",
    status: "active",
    lastLogin: "01/08/2026 08:12",
    createdAt: "15/02/2021 09:00",
    authMethod: "Mật khẩu + OTP",
    certificateStatus: "Không áp dụng",
    recentActivity: ["Cập nhật cấu hình phân quyền lúc 07:55", "Xem nhật ký hệ thống ngày 31/07/2026"],
  },
  {
    id: "2",
    employeeCode: "VT-002",
    name: "Trần Thị B",
    username: "vtdv",
    email: "tthib@stttt.gov.vn",
    phone: "0923 456 789",
    dateOfBirth: "21/08/1990",
    gender: "Nữ",
    role: "vtdv",
    dept: "Phòng Văn thư - Lưu trữ",
    position: "Văn thư đơn vị",
    manager: "Nguyễn Văn A",
    joinedAt: "01/06/2018",
    status: "active",
    lastLogin: "01/08/2026 08:05",
    createdAt: "10/01/2022 10:15",
    authMethod: "Mật khẩu + OTP",
    certificateStatus: "Chứng thư tổ chức còn hiệu lực",
    recentActivity: ["Ghi sổ cấp 1 công văn đến số 126", "Phát hành văn bản 78/BC-STTTT"],
  },
  {
    id: "3",
    employeeCode: "VT-013",
    name: "Nguyễn Thị C",
    username: "vtpb",
    email: "nthic@stttt.gov.vn",
    phone: "0934 567 890",
    dateOfBirth: "17/11/1992",
    gender: "Nữ",
    role: "vtpb",
    dept: "Phòng Công nghệ thông tin",
    position: "Văn thư phòng ban",
    manager: "Lê Văn C",
    joinedAt: "12/09/2020",
    status: "active",
    lastLogin: "31/07/2026 16:40",
    createdAt: "12/09/2020 08:30",
    authMethod: "Mật khẩu + OTP",
    certificateStatus: "Không áp dụng",
    recentActivity: ["Ghi sổ cấp 2 hồ sơ CNTT-2026-018", "Chuyển văn bản đến Trưởng phòng CNTT"],
  },
  {
    id: "4",
    employeeCode: "TP-004",
    name: "Lê Văn C",
    username: "truongphong",
    email: "lvanc@stttt.gov.vn",
    phone: "0945 678 901",
    dateOfBirth: "08/05/1983",
    gender: "Nam",
    role: "tp",
    dept: "Phòng Công nghệ thông tin",
    position: "Trưởng phòng CNTT",
    manager: "Nguyễn Văn A",
    joinedAt: "20/04/2012",
    status: "active",
    lastLogin: "01/08/2026 07:52",
    createdAt: "15/01/2020 14:00",
    authMethod: "Mật khẩu + USB Token",
    certificateStatus: "Cá nhân - hiệu lực đến 18/05/2027",
    recentActivity: ["Duyệt dự thảo DT-2026/001", "Nhận ủy quyền ký số UQ-DEMO-2026-001"],
  },
  {
    id: "5",
    employeeCode: "LD-001",
    name: "Nguyễn Văn A",
    username: "lanhdao",
    email: "nvana@stttt.gov.vn",
    phone: "0956 789 012",
    dateOfBirth: "30/10/1976",
    gender: "Nam",
    role: "ld",
    dept: "Ban Giám đốc",
    position: "Giám đốc Sở",
    manager: "—",
    joinedAt: "02/01/2004",
    status: "active",
    lastLogin: "01/08/2026 07:45",
    createdAt: "15/01/2020 08:00",
    authMethod: "Mật khẩu + USB Token",
    certificateStatus: "Cá nhân - hiệu lực đến 22/09/2027",
    recentActivity: ["Phê duyệt công văn 125/BC-VP", "Ủy quyền Lê Văn C ký dự thảo DT-2026/001"],
  },
  {
    id: "6",
    employeeCode: "CV-026",
    name: "Phạm Thị D",
    username: "chuyenvien",
    email: "pthid@stttt.gov.vn",
    phone: "0967 890 123",
    dateOfBirth: "06/02/1995",
    gender: "Nữ",
    role: "cv",
    dept: "Phòng Công nghệ thông tin",
    position: "Chuyên viên CNTT",
    manager: "Lê Văn C",
    joinedAt: "03/08/2020",
    status: "active",
    lastLogin: "31/07/2026 17:05",
    createdAt: "03/08/2020 08:15",
    authMethod: "Mật khẩu + OTP",
    certificateStatus: "Không áp dụng",
    recentActivity: ["Trình duyệt dự thảo DT-2026/001", "Cập nhật kết quả xử lý công văn đến số 125"],
  },
  {
    id: "7",
    employeeCode: "CV-031",
    name: "Hoàng Minh G",
    username: "hmguong",
    email: "hmguong@stttt.gov.vn",
    phone: "0978 120 456",
    dateOfBirth: "14/07/1994",
    gender: "Nam",
    role: "cv",
    dept: "Phòng Kế hoạch - Tài chính",
    position: "Chuyên viên kế hoạch",
    manager: "Trần Thu Hà",
    joinedAt: "11/03/2019",
    status: "active",
    lastLogin: "31/07/2026 15:28",
    createdAt: "11/03/2019 09:20",
    authMethod: "Mật khẩu + OTP",
    certificateStatus: "Không áp dụng",
    recentActivity: ["Hoàn tất xử lý hồ sơ KH-2026-044", "Soạn dự thảo kế hoạch quý III/2026"],
  },
  {
    id: "8",
    employeeCode: "VT-017",
    name: "Trần Quốc H",
    username: "tquoch",
    email: "tquoch@stttt.gov.vn",
    phone: "0988 555 101",
    dateOfBirth: "24/01/1991",
    gender: "Nam",
    role: "vtpb",
    dept: "Phòng Hành chính - Tổng hợp",
    position: "Văn thư phòng ban",
    manager: "Phạm Hoài Nam",
    joinedAt: "08/10/2017",
    status: "inactive",
    lastLogin: "20/07/2026 10:10",
    createdAt: "10/01/2022 13:45",
    authMethod: "Mật khẩu + OTP",
    certificateStatus: "Không áp dụng",
    recentActivity: ["Tài khoản bị tạm khóa ngày 21/07/2026", "Ghi sổ cấp 2 hồ sơ HCTH-2026-029"],
  },
];

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

function InfoItem({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] uppercase tracking-wide text-gray-400 mb-1">{label}</dt>
      <dd className="flex items-start gap-2 text-sm text-gray-700 break-words">
        {icon && <span className="text-gray-400 mt-0.5 flex-shrink-0">{icon}</span>}
        <span>{value || "—"}</span>
      </dd>
    </div>
  );
}

function UserDetailDrawer({ user, onClose, onEdit }: { user: User; onClose: () => void; onEdit: (user: User) => void }) {
  const role = ROLE_META[user.role];

  return (
    <>
      <motion.button
        type="button"
        aria-label="Đóng hồ sơ người dùng"
        className="fixed inset-0 bg-black/40 z-40 cursor-default"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-label={`Hồ sơ người dùng ${user.name}`}
        className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-xl bg-white shadow-2xl overflow-y-auto"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 280 }}
      >
        <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-5 py-4 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-gray-900">Hồ sơ người dùng</h2>
            <p className="text-xs text-gray-400 mt-0.5">Mã cán bộ: {user.employeeCode}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(user)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100"
            >
              <Edit2 className="w-3.5 h-3.5" /> Chỉnh sửa
            </button>
            <button type="button" onClick={onClose} className="p-2 rounded-lg text-gray-400 hover:bg-gray-100" aria-label="Đóng">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5">
          <section className="rounded-2xl border border-gray-200 p-5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center text-2xl font-bold flex-shrink-0">
                {user.name.split(" ").pop()?.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-bold text-gray-900">{user.name}</h3>
                <p className="text-sm text-gray-500 mt-0.5">{user.position}</p>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${role.color}`}>{role.label}</span>
                  <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${
                    user.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${user.status === "active" ? "bg-green-500" : "bg-gray-400"}`} />
                    {user.status === "active" ? "Đang hoạt động" : "Tạm khóa"}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-4">
              <UserRound className="w-4 h-4 text-blue-600" /> Thông tin cá nhân
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
              <InfoItem label="Họ và tên" value={user.name} />
              <InfoItem label="Ngày sinh" value={user.dateOfBirth} />
              <InfoItem label="Giới tính" value={user.gender} />
              <InfoItem label="Điện thoại" value={user.phone} icon={<Phone className="w-3.5 h-3.5" />} />
              <div className="sm:col-span-2">
                <InfoItem label="Email công vụ" value={user.email} icon={<Mail className="w-3.5 h-3.5" />} />
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-gray-200 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-4">
              <BriefcaseBusiness className="w-4 h-4 text-blue-600" /> Thông tin công tác
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
              <InfoItem label="Phòng ban" value={user.dept} icon={<MapPin className="w-3.5 h-3.5" />} />
              <InfoItem label="Chức vụ" value={user.position} />
              <InfoItem label="Quản lý trực tiếp" value={user.manager} />
              <InfoItem label="Ngày vào đơn vị" value={user.joinedAt} />
            </dl>
          </section>

          <section className="rounded-2xl border border-gray-200 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-4">
              <KeyRound className="w-4 h-4 text-blue-600" /> Tài khoản và bảo mật
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
              <InfoItem label="Tên đăng nhập" value={user.username} />
              <InfoItem label="Ngày tạo tài khoản" value={user.createdAt} />
              <InfoItem label="Đăng nhập gần nhất" value={user.lastLogin} icon={<Clock3 className="w-3.5 h-3.5" />} />
              <InfoItem label="Phương thức xác thực" value={user.authMethod} />
              <div className="sm:col-span-2">
                <InfoItem label="Chứng thư số" value={user.certificateStatus} icon={<BadgeCheck className="w-3.5 h-3.5" />} />
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-gray-200 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-2">
              <Shield className="w-4 h-4 text-blue-600" /> Phạm vi quyền theo vai trò
            </h3>
            <p className="text-xs leading-5 text-gray-500 mb-3">{role.summary}</p>
            <ul className="space-y-2">
              {role.scopes.map(scope => (
                <li key={scope} className="flex items-start gap-2 text-sm text-gray-700">
                  <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  {scope}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-gray-200 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-4">
              <Activity className="w-4 h-4 text-blue-600" /> Hoạt động gần đây
            </h3>
            <ol className="space-y-3">
              {user.recentActivity.map((activity, index) => (
                <li key={`${activity}-${index}`} className="flex items-start gap-3 text-sm text-gray-600">
                  <span className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                  {activity}
                </li>
              ))}
            </ol>
          </section>
        </div>
      </motion.aside>
    </>
  );
}

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>(INIT_USERS);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | Role>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | User["status"]>("all");
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState<Partial<User> | null>(null);
  const [formError, setFormError] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const filtered = useMemo(() => {
    const query = normalizeText(search);
    return users.filter(user => {
      const searchable = normalizeText([
        user.name,
        user.employeeCode,
        user.username,
        user.email,
        user.phone,
        user.dept,
        user.position,
      ].join(" "));
      const matchesSearch = !query || searchable.includes(query);
      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      const matchesStatus = statusFilter === "all" || user.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const openNew = () => {
    setEditUser({
      employeeCode: `CB-${String(users.length + 1).padStart(3, "0")}`,
      name: "",
      username: "",
      email: "",
      phone: "",
      role: "cv",
      dept: DEPARTMENTS[2],
      position: "Chuyên viên",
      status: "active",
    });
    setFormError("");
    setShowModal(true);
  };

  const openEdit = (user: User) => {
    setEditUser({ ...user });
    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditUser(null);
    setFormError("");
  };

  const save = () => {
    if (!editUser) return;
    const name = editUser.name?.trim() ?? "";
    const employeeCode = editUser.employeeCode?.trim() ?? "";
    const username = editUser.username?.trim() ?? "";
    const email = editUser.email?.trim() ?? "";
    const phone = editUser.phone?.trim() ?? "";
    const dept = editUser.dept?.trim() ?? "";
    const position = editUser.position?.trim() ?? "";

    if (!name || !employeeCode || !username || !email || !dept || !position) {
      setFormError("Vui lòng nhập đủ các trường bắt buộc.");
      return;
    }

    const duplicated = users.find(user =>
      user.id !== editUser.id &&
      (normalizeText(user.username) === normalizeText(username) || normalizeText(user.email) === normalizeText(email)),
    );
    if (duplicated) {
      setFormError("Tên đăng nhập hoặc email đã tồn tại trong hệ thống.");
      return;
    }

    const role = editUser.role ?? "cv";
    const status = editUser.status ?? "active";
    const now = "01/08/2026 09:00";
    const completedUser: User = {
      id: editUser.id ?? Date.now().toString(),
      employeeCode,
      name,
      username,
      email,
      phone,
      dateOfBirth: editUser.dateOfBirth ?? "Chưa cập nhật",
      gender: editUser.gender ?? "Chưa cập nhật",
      role,
      dept,
      position,
      manager: editUser.manager ?? "Chưa cập nhật",
      joinedAt: editUser.joinedAt ?? "01/08/2026",
      status,
      lastLogin: editUser.lastLogin ?? "Chưa đăng nhập",
      createdAt: editUser.createdAt ?? now,
      authMethod: editUser.authMethod ?? "Mật khẩu + OTP",
      certificateStatus: editUser.certificateStatus ?? (role === "ld" || role === "tp" ? "Chưa cấp chứng thư" : "Không áp dụng"),
      recentActivity: editUser.recentActivity ?? ["Tài khoản được khởi tạo ngày 01/08/2026"],
    };

    setUsers(previous => {
      if (editUser.id) return previous.map(user => user.id === editUser.id ? completedUser : user);
      return [completedUser, ...previous];
    });
    setSelectedUser(previous => previous?.id === completedUser.id ? completedUser : previous);
    closeModal();
  };

  const removeUser = (user: User) => {
    if (user.id === "1") return;
    if (!window.confirm(`Xóa tài khoản ${user.username}? Thao tác này chỉ áp dụng cho dữ liệu mô phỏng.`)) return;
    setUsers(previous => previous.filter(item => item.id !== user.id));
    if (selectedUser?.id === user.id) setSelectedUser(null);
  };

  const hasFilters = Boolean(search || roleFilter !== "all" || statusFilter !== "all");

  return (
    <div className="p-4 sm:p-6 max-w-[1440px] mx-auto">
      <motion.div
        className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
        initial={{ y: -15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div>
          <h1 className="text-xl font-bold text-gray-900">Quản lý người dùng</h1>
          <p className="text-gray-500 text-sm mt-1">Hồ sơ cán bộ, tài khoản đăng nhập và vai trò nghiệp vụ.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" /> Thêm người dùng
        </button>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { label: "Tổng tài khoản", value: users.length, icon: UsersRound, color: "bg-blue-100 text-blue-700" },
          { label: "Đang hoạt động", value: users.filter(user => user.status === "active").length, icon: CheckCircle2, color: "bg-green-100 text-green-700" },
          { label: "Tạm khóa", value: users.filter(user => user.status === "inactive").length, icon: KeyRound, color: "bg-gray-100 text-gray-600" },
          { label: "Vai trò nghiệp vụ", value: Object.keys(ROLE_META).length, icon: Shield, color: "bg-purple-100 text-purple-700" },
        ].map((item, index) => (
          <motion.div
            key={item.label}
            className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3"
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: index * 0.05 }}
          >
            <span className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${item.color}`}>
              <item.icon className="w-5 h-5" />
            </span>
            <div>
              <div className="text-xl font-bold text-gray-900">{item.value}</div>
              <div className="text-xs text-gray-500">{item.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div
        className="bg-white rounded-2xl border border-gray-200 overflow-hidden"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.18 }}
      >
        <div className="p-4 border-b border-gray-100 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1 min-w-0 lg:max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Tìm họ tên, mã cán bộ, tài khoản, email, phòng ban..."
              className="w-full pl-9 pr-9 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
                aria-label="Xóa nội dung tìm kiếm"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={roleFilter}
              onChange={event => setRoleFilter(event.target.value as "all" | Role)}
              className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-600 focus:outline-none"
              aria-label="Lọc theo vai trò"
            >
              <option value="all">Tất cả vai trò</option>
              {(Object.entries(ROLE_META) as [Role, RoleMeta][]).map(([key, value]) => (
                <option key={key} value={key}>{value.label}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={event => setStatusFilter(event.target.value as "all" | User["status"])}
              className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-600 focus:outline-none"
              aria-label="Lọc theo trạng thái"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="active">Đang hoạt động</option>
              <option value="inactive">Tạm khóa</option>
            </select>
            {hasFilters && (
              <button
                type="button"
                onClick={() => { setSearch(""); setRoleFilter("all"); setStatusFilter("all"); }}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 px-2 py-2"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
          <span className="text-xs text-gray-400 lg:ml-auto whitespace-nowrap">{filtered.length}/{users.length} tài khoản</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs border-b border-gray-100">
                <th className="text-left px-5 py-3 font-medium">Người dùng</th>
                <th className="text-left px-4 py-3 font-medium">Mã cán bộ</th>
                <th className="text-left px-4 py-3 font-medium">Tài khoản</th>
                <th className="text-left px-4 py-3 font-medium">Vai trò</th>
                <th className="text-left px-4 py-3 font-medium">Phòng ban</th>
                <th className="text-left px-4 py-3 font-medium">Trạng thái</th>
                <th className="text-left px-4 py-3 font-medium">Đăng nhập gần nhất</th>
                <th className="text-center px-4 py-3 font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-14 text-center">
                    <Search className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Không tìm thấy người dùng phù hợp.</p>
                    <button
                      type="button"
                      onClick={() => { setSearch(""); setRoleFilter("all"); setStatusFilter("all"); }}
                      className="text-xs text-blue-600 font-medium mt-2 hover:text-blue-700"
                    >
                      Xóa bộ lọc
                    </button>
                  </td>
                </tr>
              ) : filtered.map(user => {
                const role = ROLE_META[user.role];
                return (
                  <tr
                    key={user.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedUser(user)}
                    onKeyDown={event => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelectedUser(user);
                      }
                    }}
                    className="border-t border-gray-100 hover:bg-blue-50/50 cursor-pointer focus:outline-none focus:bg-blue-50/50"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center text-blue-700 font-bold text-sm flex-shrink-0">
                          {user.name.split(" ").pop()?.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-800">{user.name}</p>
                          <p className="text-[11px] text-gray-400 truncate max-w-48">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{user.employeeCode}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-700">{user.username}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap ${role.color}`}>{role.label}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 max-w-48">{user.dept}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap ${
                        user.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${user.status === "active" ? "bg-green-500" : "bg-gray-400"}`} />
                        {user.status === "active" ? "Hoạt động" : "Tạm khóa"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">{user.lastLogin}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={event => { event.stopPropagation(); setSelectedUser(user); }}
                          className="p-2 hover:bg-blue-100 rounded-lg text-blue-600"
                          title="Xem toàn bộ hồ sơ"
                          aria-label={`Xem hồ sơ ${user.name}`}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={event => { event.stopPropagation(); openEdit(user); }}
                          className="p-2 hover:bg-blue-100 rounded-lg text-gray-400 hover:text-blue-600"
                          title="Chỉnh sửa"
                          aria-label={`Chỉnh sửa ${user.name}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={event => { event.stopPropagation(); removeUser(user); }}
                          disabled={user.id === "1"}
                          className="p-2 hover:bg-red-100 rounded-lg text-gray-400 hover:text-red-600 disabled:opacity-30 disabled:cursor-not-allowed"
                          title={user.id === "1" ? "Không thể xóa tài khoản quản trị đang dùng" : "Xóa tài khoản"}
                          aria-label={`Xóa ${user.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 text-xs text-gray-500">
          Bấm vào một dòng hoặc biểu tượng <Eye className="w-3.5 h-3.5 inline mx-1" /> để xem toàn bộ hồ sơ người dùng.
        </div>
      </motion.div>

      <AnimatePresence>
        {selectedUser && (
          <UserDetailDrawer
            user={selectedUser}
            onClose={() => setSelectedUser(null)}
            onEdit={user => openEdit(user)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showModal && editUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/45 flex items-center justify-center z-[60] p-4"
            onClick={event => event.target === event.currentTarget && closeModal()}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={editUser.id ? "Chỉnh sửa người dùng" : "Thêm người dùng"}
              initial={{ scale: 0.96, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 12 }}
              className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="sticky top-0 bg-white z-10 flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <div>
                  <h3 className="font-bold text-gray-900">{editUser.id ? "Chỉnh sửa người dùng" : "Thêm người dùng mới"}</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Thông tin có dấu * là bắt buộc.</p>
                </div>
                <button type="button" onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400" aria-label="Đóng">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1.5 block">Mã cán bộ *</label>
                  <input
                    value={editUser.employeeCode ?? ""}
                    onChange={event => setEditUser(previous => ({ ...previous, employeeCode: event.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1.5 block">Họ và tên *</label>
                  <input
                    value={editUser.name ?? ""}
                    onChange={event => setEditUser(previous => ({ ...previous, name: event.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1.5 block">Tên đăng nhập *</label>
                  <input
                    value={editUser.username ?? ""}
                    onChange={event => setEditUser(previous => ({ ...previous, username: event.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1.5 block">Email công vụ *</label>
                  <input
                    type="email"
                    value={editUser.email ?? ""}
                    onChange={event => setEditUser(previous => ({ ...previous, email: event.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1.5 block">Số điện thoại</label>
                  <input
                    value={editUser.phone ?? ""}
                    onChange={event => setEditUser(previous => ({ ...previous, phone: event.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1.5 block">Vai trò *</label>
                  <select
                    value={editUser.role ?? "cv"}
                    onChange={event => setEditUser(previous => ({ ...previous, role: event.target.value as Role }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none"
                  >
                    {(Object.entries(ROLE_META) as [Role, RoleMeta][]).map(([key, value]) => (
                      <option key={key} value={key}>{value.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1.5 block">Phòng ban *</label>
                  <select
                    value={editUser.dept ?? DEPARTMENTS[2]}
                    onChange={event => setEditUser(previous => ({ ...previous, dept: event.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none"
                  >
                    {DEPARTMENTS.map(department => <option key={department}>{department}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1.5 block">Chức vụ *</label>
                  <input
                    value={editUser.position ?? ""}
                    onChange={event => setEditUser(previous => ({ ...previous, position: event.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-gray-600 mb-1.5 block">Trạng thái</label>
                  <div className="grid grid-cols-2 gap-3">
                    {(["active", "inactive"] as const).map(status => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setEditUser(previous => ({ ...previous, status }))}
                        className={`border rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                          (editUser.status ?? "active") === status
                            ? status === "active"
                              ? "border-green-300 bg-green-50 text-green-700"
                              : "border-gray-400 bg-gray-100 text-gray-700"
                            : "border-gray-200 text-gray-500 hover:bg-gray-50"
                        }`}
                      >
                        {status === "active" ? "Đang hoạt động" : "Tạm khóa"}
                      </button>
                    ))}
                  </div>
                </div>
                {formError && (
                  <div className="sm:col-span-2 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl px-3 py-2.5">
                    {formError}
                  </div>
                )}
              </div>

              <div className="sticky bottom-0 bg-white px-6 py-4 border-t border-gray-100 flex gap-3">
                <button type="button" onClick={closeModal} className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50">
                  Hủy
                </button>
                <button type="button" onClick={save} className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 flex items-center justify-center gap-2">
                  <Save className="w-4 h-4" /> Lưu hồ sơ
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
