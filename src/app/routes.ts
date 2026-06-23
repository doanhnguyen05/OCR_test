import { createBrowserRouter } from "react-router";
import LoginPage from "./components/auth/LoginPage";
import AppLayout from "./components/layout/AppLayout";

// Admin
import AdminDashboard from "./components/admin/AdminDashboard";
import AdminUserManagement from "./components/admin/UserManagement";
import RoleManagement from "./components/admin/RoleManagement";
import OCRManagement from "./components/admin/OCRManagement";
import DepartmentManagement from "./components/admin/DepartmentManagement";
import CertificateManagement from "./components/admin/CertificateManagement";
import AuditLog from "./components/admin/AuditLog";
import AdminReports from "./components/admin/AdminReports";
import SystemSettings from "./components/admin/SystemSettings";

// Văn thư đơn vị
import VTDVDashboard from "./components/vtdv/VTDVDashboard";
import ReceiveDocument from "./components/vtdv/ReceiveDocument";
import OCRCenter from "./components/vtdv/OCRCenter";
import IncomingDocuments from "./components/vtdv/IncomingDocuments";
import OutgoingDocuments from "./components/vtdv/OutgoingDocuments";
import VTDVReports from "./components/vtdv/VTDVReports";

// Văn thư phòng ban
import VTPBDashboard from "./components/vtpb/VTPBDashboard";
import DeptIncoming from "./components/vtpb/DeptIncoming";
import KanbanBoard from "./components/vtpb/KanbanBoard";

// Trưởng phòng
import TPDashboard from "./components/tp/TPDashboard";
import ApproveIncoming from "./components/tp/ApproveIncoming";
import ApproveOutgoing from "./components/tp/ApproveOutgoing";
import TeamManagement from "./components/tp/TeamManagement";

// Lãnh đạo
import LDDashboard from "./components/ld/LDDashboard";
import LDReports from "./components/ld/LDReports";
import ApproveDocuments from "./components/ld/ApproveDocuments";
import DigitalSign from "./components/ld/DigitalSign";
import AISummary from "./components/ld/AISummary";

// Shared
import SearchSystem from "./components/shared/SearchSystem";
import Profile from "./components/shared/Profile";
import RoleSettings from "./components/shared/RoleSettings";

export const router = createBrowserRouter([
  { path: "/", Component: LoginPage },
  {
    path: "/",
    Component: AppLayout,
    children: [
      // Admin
      { path: "admin/dashboard", Component: AdminDashboard },
      { path: "admin/users", Component: AdminUserManagement },
      { path: "admin/roles", Component: RoleManagement },
      { path: "admin/departments", Component: DepartmentManagement },
      { path: "admin/ocr", Component: OCRManagement },
      { path: "admin/certificates", Component: CertificateManagement },
      { path: "admin/audit", Component: AuditLog },
      { path: "admin/reports", Component: AdminReports },
      { path: "admin/settings", Component: SystemSettings },

      // Văn thư đơn vị
      { path: "vtdv/dashboard", Component: VTDVDashboard },
      { path: "vtdv/receive", Component: ReceiveDocument },
      { path: "vtdv/ocr", Component: OCRCenter },
      { path: "vtdv/incoming", Component: IncomingDocuments },
      { path: "vtdv/outgoing", Component: OutgoingDocuments },
      { path: "vtdv/search", Component: SearchSystem },
      { path: "vtdv/reports", Component: VTDVReports },
      { path: "vtdv/settings", Component: RoleSettings },

      // Văn thư phòng ban
      { path: "vtpb/dashboard", Component: VTPBDashboard },
      { path: "vtpb/incoming", Component: DeptIncoming },
      { path: "vtpb/kanban", Component: KanbanBoard },
      { path: "vtpb/search", Component: SearchSystem },
      { path: "vtpb/settings", Component: RoleSettings },

      // Trưởng phòng
      { path: "tp/dashboard", Component: TPDashboard },
      { path: "tp/approve-incoming", Component: ApproveIncoming },
      { path: "tp/approve-outgoing", Component: ApproveOutgoing },
      { path: "tp/team", Component: TeamManagement },
      { path: "tp/sign", Component: DigitalSign },
      { path: "tp/search", Component: SearchSystem },
      { path: "tp/reports", Component: TPDashboard },
      { path: "tp/settings", Component: RoleSettings },

      // Lãnh đạo
      { path: "ld/dashboard", Component: LDDashboard },
      { path: "ld/approve", Component: ApproveDocuments },
      { path: "ld/sign", Component: DigitalSign },
      { path: "ld/ai-summary", Component: AISummary },
      { path: "ld/search", Component: SearchSystem },
      { path: "ld/reports", Component: LDReports },
      { path: "ld/settings", Component: RoleSettings },

      // Shared
      { path: "search", Component: SearchSystem },
      { path: "profile", Component: Profile },
    ],
  },
]);
