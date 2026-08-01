import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  AlertCircle,
  AtSign,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  EyeOff,
  Fingerprint,
  IdCard,
  Info,
  KeyRound,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";
import { ROLE_LABELS, type UserProfile, useRole } from "../../context/RoleContext";
import { AVATAR_ACCEPT, prepareAvatarFile } from "../../utils/avatar";
import { DEMO_IDENTITY_OTP, verifyIdentityAndGetPersonalId } from "../../utils/personalIdentity";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

type ProfileTab = "profile" | "security";
type ProfileForm = Pick<UserProfile, "name" | "email" | "phone" | "dateOfBirth" | "gender" | "address" | "avatar">;
type FormErrors = Partial<Record<keyof ProfileForm, string>>;

const EMPTY_FORM: ProfileForm = {
  name: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  gender: "Nam",
  address: "",
  avatar: undefined,
};

function formFromUser(user: UserProfile | null): ProfileForm {
  if (!user) return EMPTY_FORM;
  return {
    name: user.name,
    email: user.email,
    phone: user.phone,
    dateOfBirth: user.dateOfBirth,
    gender: user.gender,
    address: user.address,
    avatar: user.avatar,
  };
}

function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return words.slice(-2).map((word) => word.charAt(0).toUpperCase()).join("") || "U";
}

function ReadOnlyField({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-gray-500">{label}</label>
      <div className="flex min-h-11 items-center gap-2.5 rounded-xl border border-gray-200 bg-gray-50 px-3.5 text-sm text-gray-700">
        <Icon className="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
        <span className="min-w-0 truncate font-medium">{value}</span>
        <LockKeyhole className="ml-auto h-3.5 w-3.5 shrink-0 text-gray-300" aria-label="Chỉ đọc" />
      </div>
    </div>
  );
}

function RequiredMark() {
  return <span className="text-red-500" aria-hidden="true"> *</span>;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 flex items-center gap-1 text-[11px] text-red-600"><AlertCircle className="h-3 w-3" />{message}</p>;
}

function SecurityRow({ icon: Icon, label, value, status }: { icon: LucideIcon; label: string; value: string; status?: "good" | "neutral" }) {
  return (
    <div className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${status === "good" ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"}`}>
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-gray-400">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-gray-800">{value}</p>
      </div>
      {status === "good" && <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-500" aria-label="Đạt yêu cầu" />}
    </div>
  );
}

function validateProfile(form: ProfileForm): FormErrors {
  const errors: FormErrors = {};
  const phoneDigits = form.phone.replace(/\D/g, "");
  if (!form.name.trim()) errors.name = "Vui lòng nhập họ và tên.";
  if (!form.dateOfBirth) errors.dateOfBirth = "Vui lòng chọn ngày sinh.";
  else if (new Date(form.dateOfBirth).getTime() >= Date.now()) errors.dateOfBirth = "Ngày sinh phải nhỏ hơn ngày hiện tại.";
  if (!form.gender) errors.gender = "Vui lòng chọn giới tính.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Email công vụ chưa đúng định dạng.";
  if (phoneDigits.length < 9 || phoneDigits.length > 11) errors.phone = "Số điện thoại cần có từ 9 đến 11 chữ số.";
  return errors;
}

export default function Profile() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, updateProfile } = useRole();
  const [activeTab, setActiveTab] = useState<ProfileTab>("profile");
  const [form, setForm] = useState<ProfileForm>(() => formFromUser(user));
  const [errors, setErrors] = useState<FormErrors>({});
  const [saved, setSaved] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState("");
  const [avatarError, setAvatarError] = useState(false);
  const [identityDialogOpen, setIdentityDialogOpen] = useState(false);
  const [identityOtp, setIdentityOtp] = useState("");
  const [identityError, setIdentityError] = useState("");
  const [revealedPersonalId, setRevealedPersonalId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const avatarButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (user) setForm(formFromUser(user));
    setRevealedPersonalId(null);
    setIdentityDialogOpen(false);
    setIdentityOtp("");
    setIdentityError("");
  }, [user?.id]);

  useEffect(() => {
    if (searchParams.get("focus") === "avatar") avatarButtonRef.current?.focus();
  }, [searchParams]);

  useEffect(() => {
    if (!revealedPersonalId) return;
    const timeoutId = window.setTimeout(() => setRevealedPersonalId(null), 60_000);
    return () => window.clearTimeout(timeoutId);
  }, [revealedPersonalId]);

  useEffect(() => {
    if (activeTab !== "profile") setRevealedPersonalId(null);
  }, [activeTab]);

  const dirty = useMemo(() => {
    if (!user) return false;
    return (Object.keys(form) as (keyof ProfileForm)[]).some((key) => form[key] !== formFromUser(user)[key]);
  }, [form, user]);

  const completion = useMemo(() => {
    if (!user) return 0;
    const scores = [
      [form.name.trim(), 12], [form.email.trim(), 12], [form.phone.trim(), 10], [form.dateOfBirth, 10],
      [form.gender, 8], [user.employeeCode, 10], [user.agency, 8], [user.dept, 8], [user.position, 10],
      [form.address.trim(), 6], [form.avatar, 6],
    ] as const;
    return scores.reduce((total, [value, weight]) => total + (value ? weight : 0), 0);
  }, [form, user]);

  if (!user) return null;

  const role = ROLE_LABELS[user.role];
  const missingHint = !form.address.trim()
    ? "Bổ sung địa chỉ liên hệ"
    : !form.avatar
      ? "Bổ sung ảnh đại diện"
      : "Hồ sơ đã đầy đủ";

  const updateField = <Key extends keyof ProfileForm>(key: Key, value: ProfileForm[Key]) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
    setSaved(false);
  };

  const chooseAvatar = async (file?: File) => {
    if (!file) return;
    setAvatarBusy(true);
    setAvatarMessage("");
    setAvatarError(false);
    try {
      const avatar = await prepareAvatarFile(file);
      updateField("avatar", avatar);
      setAvatarMessage("Ảnh đã được căn giữa. Hãy lưu thay đổi để áp dụng toàn hệ thống.");
    } catch (error) {
      setAvatarError(true);
      setAvatarMessage(error instanceof Error ? error.message : "Không thể xử lý ảnh đã chọn.");
    } finally {
      setAvatarBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const resetForm = () => {
    setForm(formFromUser(user));
    setErrors({});
    setSaved(false);
    setAvatarMessage("");
    setAvatarError(false);
  };

  const save = () => {
    const nextErrors = validateProfile(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    updateProfile({
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
    });
    setSaved(true);
    setAvatarMessage("");
  };

  const setIdentityDialog = (open: boolean) => {
    setIdentityDialogOpen(open);
    if (!open) {
      setIdentityOtp("");
      setIdentityError("");
    }
  };

  const verifyIdentity = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const personalId = verifyIdentityAndGetPersonalId(user.role, identityOtp);
    if (!personalId) {
      setIdentityError("Mã xác thực không đúng. Vui lòng kiểm tra và thử lại.");
      return;
    }
    setRevealedPersonalId(personalId);
    setIdentityDialog(false);
  };

  return (
    <div className="mx-auto max-w-[1320px] p-4 sm:p-6">
      <motion.header initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Hồ sơ cá nhân</h1>
        <p className="mt-1 text-sm text-gray-500">Quản lý thông tin công vụ, liên hệ và bảo mật tài khoản</p>
      </motion.header>

      {saved && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} role="status" className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          <CheckCircle2 className="h-4 w-4" /> Hồ sơ đã được cập nhật và đồng bộ ảnh đại diện trên thanh điều hướng.
        </motion.div>
      )}

      <div className="grid gap-5 lg:grid-cols-[290px_minmax(0,1fr)] lg:items-start">
        <motion.aside initial={{ x: -12, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="space-y-4">
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="text-center">
              <div className="relative mx-auto h-28 w-28">
                {form.avatar ? (
                  <img src={form.avatar} alt={`Ảnh đại diện ${form.name}`} className="h-28 w-28 rounded-full border-4 border-white object-cover shadow-md ring-1 ring-gray-200" />
                ) : (
                  <div className="flex h-28 w-28 items-center justify-center rounded-full bg-blue-600 text-3xl font-bold text-white shadow-md ring-4 ring-blue-50">{initials(form.name)}</div>
                )}
                <button type="button" onClick={() => fileRef.current?.click()} aria-label="Chọn ảnh đại diện mới" className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-4 border-white bg-blue-600 text-white shadow-sm hover:bg-blue-700">
                  <Camera className="h-4 w-4" />
                </button>
              </div>
              <input ref={fileRef} type="file" accept={AVATAR_ACCEPT} className="hidden" onChange={(event) => chooseAvatar(event.target.files?.[0])} />
              <button ref={avatarButtonRef} type="button" disabled={avatarBusy} onClick={() => fileRef.current?.click()} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-60">
                <Camera className="h-4 w-4" /> {avatarBusy ? "Đang xử lý ảnh..." : "Đổi ảnh đại diện"}
              </button>
              {form.avatar && <button type="button" onClick={() => { updateField("avatar", undefined); setAvatarError(false); setAvatarMessage("Ảnh sẽ được xóa sau khi bạn lưu thay đổi."); }} className="ml-2 inline-flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 hover:bg-red-50 hover:text-red-600" aria-label="Xóa ảnh đại diện"><Trash2 className="h-4 w-4" /></button>}
              <p className={`mx-auto mt-2 min-h-8 max-w-56 text-[11px] leading-4 ${avatarError ? "text-red-600" : "text-gray-400"}`}>{avatarMessage || "JPG, PNG hoặc WebP; tối đa 5 MB. Ảnh tự động cắt vuông."}</p>
              <h2 className="mt-3 text-xl font-bold text-gray-900">{form.name || user.name}</h2>
              <p className="mt-1 text-sm font-medium text-gray-600">{user.position}</p>
            </div>

            <div className="mt-5 space-y-3 border-t border-gray-100 pt-4 text-sm">
              <div className="flex items-center gap-2.5 text-gray-600"><Building2 className="h-4 w-4 text-gray-400" /><span className="min-w-0 truncate">{user.dept}</span></div>
              <div className="flex items-center gap-2.5"><BadgeCheck className="h-4 w-4 text-gray-400" /><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${role.bg} ${role.color}`}>{role.label}</span></div>
              <div className="flex items-center gap-2.5 text-emerald-700"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /><span className="font-semibold">Đang hoạt động</span></div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm" aria-label="Mức độ hoàn thiện hồ sơ">
            <div className="flex items-end justify-between gap-3">
              <div><p className="text-sm font-semibold text-gray-800">Mức độ hoàn thiện hồ sơ</p><p className="mt-1 text-[11px] text-gray-400">Dựa trên thông tin cốt lõi</p></div>
              <strong className="text-2xl text-blue-600">{completion}%</strong>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${completion}%` }} /></div>
            <div className={`mt-4 flex items-center gap-2 text-xs font-medium ${completion === 100 ? "text-emerald-600" : "text-amber-600"}`}>
              {completion === 100 ? <CheckCircle2 className="h-4 w-4" /> : <Info className="h-4 w-4" />}{missingHint}
            </div>
          </section>
        </motion.aside>

        <motion.main initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.05 }} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex border-b border-gray-200 px-4 sm:px-6" role="tablist" aria-label="Nội dung hồ sơ">
            <button type="button" role="tab" aria-selected={activeTab === "profile"} onClick={() => setActiveTab("profile")} className={`border-b-2 px-3 py-4 text-sm font-semibold transition-colors ${activeTab === "profile" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-800"}`}>Thông tin hồ sơ</button>
            <button type="button" role="tab" aria-selected={activeTab === "security"} onClick={() => setActiveTab("security")} className={`border-b-2 px-3 py-4 text-sm font-semibold transition-colors ${activeTab === "security" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-800"}`}>Tài khoản & bảo mật</button>
          </div>

          {activeTab === "profile" ? (
            <div>
              <section className="p-5 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-base font-bold text-gray-900">Thông tin công vụ</h2><p className="mt-1 text-xs text-gray-400">Dữ liệu phục vụ phân quyền và luân chuyển văn bản</p></div><span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-gray-400"><LockKeyhole className="h-3.5 w-3.5" /> Quản trị viên xác nhận</span></div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  <ReadOnlyField icon={IdCard} label="Mã cán bộ" value={user.employeeCode} />
                  <ReadOnlyField icon={AtSign} label="Tài khoản" value={user.username} />
                  <ReadOnlyField icon={Building2} label="Cơ quan" value={user.agency} />
                  <ReadOnlyField icon={Building2} label="Đơn vị" value={user.dept} />
                  <ReadOnlyField icon={BriefcaseBusiness} label="Chức vụ" value={user.position} />
                  <ReadOnlyField icon={UserRound} label="Quản lý trực tiếp" value={user.manager} />
                </div>
                <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-gray-400"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />Nếu thông tin công vụ chưa chính xác, hãy gửi yêu cầu cho quản trị viên hoặc bộ phận tổ chức cán bộ.</p>
              </section>

              <section className="border-t border-gray-100 p-5 sm:p-6">
                <div className="mb-4"><h2 className="text-base font-bold text-gray-900">Thông tin cá nhân & liên hệ</h2><p className="mt-1 text-xs text-gray-400"><RequiredMark /> là thông tin bắt buộc để xác thực và liên hệ công vụ</p></div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  <div>
                    <label htmlFor="profile-name" className="mb-1.5 block text-xs font-medium text-gray-600">Họ và tên<RequiredMark /></label>
                    <div className="relative"><UserRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><input id="profile-name" required value={form.name} onChange={(event) => updateField("name", event.target.value)} aria-invalid={Boolean(errors.name)} className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15" /></div>
                    <FieldError message={errors.name} />
                  </div>
                  <div>
                    <label htmlFor="profile-dob" className="mb-1.5 block text-xs font-medium text-gray-600">Ngày sinh<RequiredMark /></label>
                    <div className="relative"><CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><input id="profile-dob" type="date" required value={form.dateOfBirth} onChange={(event) => updateField("dateOfBirth", event.target.value)} aria-invalid={Boolean(errors.dateOfBirth)} className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15" /></div>
                    <FieldError message={errors.dateOfBirth} />
                  </div>
                  <div>
                    <label htmlFor="profile-gender" className="mb-1.5 block text-xs font-medium text-gray-600">Giới tính<RequiredMark /></label>
                    <select id="profile-gender" required value={form.gender} onChange={(event) => updateField("gender", event.target.value as ProfileForm["gender"])} aria-invalid={Boolean(errors.gender)} className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"><option>Nam</option><option>Nữ</option><option>Khác</option></select>
                    <FieldError message={errors.gender} />
                  </div>
                  <div>
                    <label htmlFor="profile-email" className="mb-1.5 block text-xs font-medium text-gray-600">Email công vụ<RequiredMark /></label>
                    <div className="relative"><Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><input id="profile-email" type="email" required value={form.email} onChange={(event) => updateField("email", event.target.value)} aria-invalid={Boolean(errors.email)} className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15" /></div>
                    <FieldError message={errors.email} />
                  </div>
                  <div>
                    <label htmlFor="profile-phone" className="mb-1.5 block text-xs font-medium text-gray-600">Số điện thoại<RequiredMark /></label>
                    <div className="relative"><Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><input id="profile-phone" inputMode="tel" required value={form.phone} onChange={(event) => updateField("phone", event.target.value)} aria-invalid={Boolean(errors.phone)} className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15" /></div>
                    <FieldError message={errors.phone} />
                  </div>
                  <div>
                    <label htmlFor="profile-address" className="mb-1.5 block text-xs font-medium text-gray-600">Địa chỉ liên hệ</label>
                    <div className="relative"><MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><input id="profile-address" value={form.address} onChange={(event) => updateField("address", event.target.value)} placeholder="Địa chỉ nhận thông báo công vụ" className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-800 outline-none placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15" /></div>
                  </div>
                </div>
              </section>

              <section className="border-t border-gray-100 p-5 sm:p-6">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                  <div><h2 className="text-base font-bold text-gray-900">Xác thực danh tính</h2><p className="mt-1 text-xs text-gray-400">Số định danh cá nhân chỉ hiển thị đầy đủ sau khi xác thực</p></div>
                  <div className="flex flex-wrap items-end gap-3">
                    <div>
                      <p className="mb-1.5 text-[11px] font-medium text-gray-500">Số định danh cá nhân</p>
                      <div className="flex min-h-11 items-center rounded-xl border border-gray-200 bg-gray-50 font-mono text-sm font-semibold text-gray-700">
                        <Fingerprint className="ml-4 h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
                        <span className="min-w-[126px] px-2" aria-live="polite">{revealedPersonalId ?? `••••••••${user.personalIdLast4}`}</span>
                        <button
                          type="button"
                          onClick={() => revealedPersonalId ? setRevealedPersonalId(null) : setIdentityDialog(true)}
                          className="mr-1.5 inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-blue-100 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                          aria-label={revealedPersonalId ? "Ẩn số định danh cá nhân" : "Xác thực để xem số định danh cá nhân"}
                          title={revealedPersonalId ? "Ẩn số định danh" : "Xác thực để xem"}
                        >
                          {revealedPersonalId ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <span className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-xs font-semibold text-emerald-700"><ShieldCheck className="h-4 w-4" />Đã xác thực</span>
                  </div>
                </div>
                {revealedPersonalId ? <p role="status" className="mt-3 flex items-center gap-2 text-[11px] font-medium text-emerald-700"><CheckCircle2 className="h-3.5 w-3.5" />Đã xác thực để xem. Số định danh sẽ tự động ẩn sau 60 giây.</p> : null}
                <p className="mt-4 flex items-start gap-2 rounded-xl bg-blue-50 px-4 py-3 text-[11px] leading-5 text-blue-700"><LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0" />Dữ liệu nhạy cảm chỉ hiển thị cho chính bạn và người có thẩm quyền; không được công khai trên danh bạ nội bộ.</p>
              </section>

              <div className="flex flex-col-reverse gap-2 border-t border-gray-200 bg-gray-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
                <button type="button" onClick={resetForm} disabled={!dirty} className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"><RotateCcw className="h-4 w-4" />Hủy thay đổi</button>
                <button type="button" onClick={save} disabled={!dirty} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">{saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}{saved ? "Đã lưu" : "Lưu thay đổi"}</button>
              </div>
            </div>
          ) : (
            <section className="p-5 sm:p-6" role="tabpanel">
              <div className="mb-5"><h2 className="text-base font-bold text-gray-900">Tài khoản & bảo mật</h2><p className="mt-1 text-xs text-gray-400">Theo dõi phương thức xác thực và tình trạng chứng thư số</p></div>
              <div className="grid gap-x-8 md:grid-cols-2 md:divide-x md:divide-gray-100">
                <div className="divide-y divide-gray-100 md:pr-8">
                  <SecurityRow icon={AtSign} label="Tên tài khoản" value={user.username} />
                  <SecurityRow icon={KeyRound} label="Phương thức xác thực" value={user.authenticationMethod} status="good" />
                  <SecurityRow icon={Clock3} label="Đăng nhập gần nhất" value={user.lastLogin} />
                </div>
                <div className="divide-y divide-gray-100 md:pl-8">
                  <SecurityRow icon={BadgeCheck} label="Trạng thái tài khoản" value="Đang hoạt động" status="good" />
                  <SecurityRow icon={ShieldCheck} label="Chứng thư số" value={user.certificateStatus} status={user.certificateStatus !== "Không áp dụng" ? "good" : "neutral"} />
                  <SecurityRow icon={LockKeyhole} label="Phạm vi truy cập" value={role.label} />
                </div>
              </div>
              <div className="mt-6 flex flex-col gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" /><div><p className="text-sm font-semibold text-blue-900">Bảo vệ tài khoản công vụ</p><p className="mt-1 text-xs leading-5 text-blue-700">Không chia sẻ mật khẩu, OTP hoặc thiết bị lưu khóa ký số. Hãy đổi mật khẩu ngay khi phát hiện dấu hiệu bất thường.</p></div></div>
                <button type="button" onClick={() => navigate(user.role === "admin" ? "/admin/settings" : "/settings")} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"><KeyRound className="h-4 w-4" />Quản lý bảo mật</button>
              </div>
              <p className="mt-5 text-[11px] leading-5 text-gray-400">Trang này chỉ hiển thị dữ liệu cần thiết cho vận hành eOffice. Hồ sơ cán bộ đầy đủ được quản lý tại hệ thống chuyên ngành theo Nghị định 27/2026/NĐ-CP và phân quyền của cơ quan.</p>
            </section>
          )}
        </motion.main>
      </div>

      <Dialog open={identityDialogOpen} onOpenChange={setIdentityDialog}>
        <DialogContent className="border-gray-200 bg-white p-0 sm:max-w-md">
          <div className="border-b border-gray-100 px-6 pb-5 pt-6">
            <DialogHeader>
              <div className="mb-1 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700"><ShieldCheck className="h-5 w-5" /></div>
              <DialogTitle className="text-gray-900">Xác thực để xem số định danh</DialogTitle>
              <DialogDescription className="leading-5 text-gray-500">Nhập mã OTP của tài khoản <strong className="font-semibold text-gray-700">{user.username}</strong>. Sau khi xác thực, thông tin chỉ hiển thị tạm thời trên thiết bị này.</DialogDescription>
            </DialogHeader>
          </div>
          <form onSubmit={verifyIdentity} className="space-y-4 px-6 pb-6">
            <div>
              <label htmlFor="identity-otp" className="mb-1.5 block text-xs font-semibold text-gray-700">Mã xác thực OTP</label>
              <input
                id="identity-otp"
                value={identityOtp}
                onChange={(event) => {
                  setIdentityOtp(event.target.value.replace(/\D/g, "").slice(0, 6));
                  setIdentityError("");
                }}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                autoFocus
                aria-invalid={Boolean(identityError)}
                aria-describedby={identityError ? "identity-otp-error" : "identity-otp-help"}
                placeholder="Nhập 6 chữ số"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 font-mono text-base tracking-[0.3em] text-gray-900 outline-none placeholder:font-sans placeholder:text-sm placeholder:tracking-normal placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
              />
              {identityError
                ? <p id="identity-otp-error" role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-red-600"><AlertCircle className="h-3.5 w-3.5" />{identityError}</p>
                : <p id="identity-otp-help" className="mt-2 text-[11px] text-gray-400">Mã gồm 6 chữ số và chỉ dùng một lần.</p>}
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs text-blue-800">
              <span>Mã OTP thử nghiệm</span>
              <code className="rounded-lg bg-white px-2.5 py-1 font-mono font-bold tracking-wider text-blue-700">{DEMO_IDENTITY_OTP}</code>
            </div>
            <DialogFooter>
              <button type="button" onClick={() => setIdentityDialog(false)} className="inline-flex min-h-10 items-center justify-center rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 hover:bg-gray-50">Hủy</button>
              <button type="submit" disabled={identityOtp.length !== 6} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"><ShieldCheck className="h-4 w-4" />Xác thực và xem</button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
