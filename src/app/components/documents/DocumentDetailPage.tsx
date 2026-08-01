import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  Archive,
  Bot,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  FileCheck2,
  FileText,
  PenTool,
  Printer,
  RotateCcw,
  Save,
  Send,
  UserPlus,
} from "lucide-react";
import {
  INBOUND_STATUS_LABELS,
  OUTBOUND_STATUS_LABELS,
  PRIORITY_LABELS,
  useDocuments,
} from "../../context/DocumentContext";
import type {
  InboundDoc,
  InboundStatus,
  OutboundDoc,
  OutboundStatus,
} from "../../context/DocumentContext";
import { getRoleProfile, useRole } from "../../context/RoleContext";
import { isSameDepartment } from "../../utils/departmentIdentity";
import { canUserSignDocument } from "../../utils/signingAuthorization";

const DEPARTMENTS = ["Phòng CNTT", "Văn thư LT", "KH-TC", "Nhân sự", "Phòng Hành chính"];
const STAFF = ["Phạm Thị D", "Lê V. Chiến", "Nguyễn T. Cường", "Trần T. Mai", "Phạm T. Hoa"];
const DELEGATED_DEPARTMENT_SIGNER = getRoleProfile("tp");

const inboundStatusColor: Record<InboundStatus, string> = {
  MOI_TIEP_NHAN: "bg-blue-100 text-blue-700",
  CHO_NHAP_CHI_TIET: "bg-yellow-100 text-yellow-700",
  CHO_OCR: "bg-purple-100 text-purple-700",
  DA_OCR: "bg-indigo-100 text-indigo-700",
  DA_CHUYEN_XU_LY: "bg-teal-100 text-teal-700",
  CHO_PHAN_CONG: "bg-amber-100 text-amber-700",
  DANG_XU_LY: "bg-cyan-100 text-cyan-700",
  CHO_DUYET_KET_QUA: "bg-blue-100 text-blue-700",
  CHO_DUYET_LD: "bg-orange-100 text-orange-700",
  HOAN_TAT: "bg-green-100 text-green-700",
  LUU_TRU: "bg-gray-100 text-gray-600",
  TU_CHOI: "bg-red-100 text-red-700",
};

const outboundStatusColor: Record<OutboundStatus, string> = {
  DU_THAO: "bg-gray-100 text-gray-600",
  CHO_DUYET_PHONG: "bg-yellow-100 text-yellow-700",
  CHO_DUYET_DON_VI: "bg-blue-100 text-blue-700",
  CHO_KY_SO: "bg-indigo-100 text-indigo-700",
  CHO_PHAT_HANH_GIAY: "bg-teal-100 text-teal-700",
  DA_KY_SO: "bg-purple-100 text-purple-700",
  DA_PHAT_HANH: "bg-orange-100 text-orange-700",
  DA_GUI: "bg-green-100 text-green-700",
  LUU_TRU: "bg-gray-100 text-gray-600",
};

function now() {
  return new Date().toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function DocumentPaper({
  refNo,
  title,
  issuer,
  date,
  type,
  summary,
  signatureLabel,
  signer,
  signatureHeading,
}: {
  refNo: string;
  title: string;
  issuer: string;
  date: string;
  type: string;
  summary: string;
  signatureLabel?: string;
  signer?: string;
  signatureHeading?: string[];
}) {
  return (
    <div className="document-paper mx-auto w-full max-w-[760px] min-h-[920px] bg-white border border-gray-200 shadow-sm px-8 py-10 sm:px-14 sm:py-12 text-gray-800">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-7 text-center text-xs leading-relaxed">
        <div>
          <p className="font-bold uppercase">{issuer}</p>
          <p className="mt-1">Số: {refNo}</p>
        </div>
        <div>
          <p className="font-bold uppercase">Cộng hòa xã hội chủ nghĩa Việt Nam</p>
          <p className="font-semibold">Độc lập - Tự do - Hạnh phúc</p>
          <div className="h-px w-32 bg-gray-500 mx-auto mt-2" />
          <p className="mt-3 italic">Ngày {date}</p>
        </div>
      </div>

      <div className="text-center mt-14">
        <p className="font-bold text-base uppercase">{type}</p>
        <h2 className="font-bold text-lg leading-relaxed mt-2">Về việc: {title}</h2>
      </div>

      <div className="mt-12 space-y-5 text-sm leading-8 text-justify">
        <p>
          <span className="font-semibold">Kính gửi:</span> Các cơ quan, đơn vị có liên quan.
        </p>
        <p>
          Căn cứ các quy định hiện hành về công tác văn thư, quản lý văn bản điện tử và
          chương trình chuyển đổi số của cơ quan; {issuer} ban hành văn bản này để hướng
          dẫn và tổ chức thực hiện nội dung sau:
        </p>
        <p className="font-medium">{summary}</p>
        <p>
          1. Các đơn vị được giao nhiệm vụ chủ động rà soát hồ sơ, bố trí đầu mối và phối
          hợp triển khai đúng tiến độ. Kết quả thực hiện phải được cập nhật trên hệ thống
          quản lý văn bản và điều hành.
        </p>
        <p>
          2. Trong quá trình thực hiện, nếu phát sinh khó khăn, vướng mắc, đề nghị phản
          hồi về đơn vị đầu mối để tổng hợp, báo cáo người có thẩm quyền xem xét, quyết định.
        </p>
        <p>
          3. Thủ trưởng các phòng ban chịu trách nhiệm phổ biến nội dung văn bản đến cán
          bộ liên quan, theo dõi thời hạn và bảo đảm đầy đủ hồ sơ xử lý.
        </p>
        <p>
          Nhận được văn bản này, đề nghị các cơ quan, đơn vị nghiêm túc triển khai thực hiện.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-8 mt-14 text-xs">
        <div>
          <p className="font-semibold">Nơi nhận:</p>
          <p>- Như trên;</p>
          <p>- Lãnh đạo đơn vị;</p>
          <p>- Lưu: VT, hồ sơ.</p>
        </div>
        <div className="text-center">
          {(signatureHeading || ["KT. THỦ TRƯỞNG ĐƠN VỊ", "PHÓ THỦ TRƯỞNG"]).map(line => (
            <p key={line} className="font-bold">{line}</p>
          ))}
          <p className={`mt-20 italic ${signatureLabel ? "" : "text-gray-400"}`}>
            {signatureLabel ? `(${signatureLabel})` : "(Chưa ký)"}
          </p>
          {signatureLabel && signer && <p className="mt-2 font-bold">{signer}</p>}
        </div>
      </div>
    </div>
  );
}

function Timeline({
  workflow,
  direction,
}: {
  workflow: InboundDoc["workflow"];
  direction: "incoming" | "outgoing";
}) {
  return (
    <div className="space-y-0">
      {[...workflow].reverse().map((step, index) => {
        const label =
          direction === "incoming"
            ? INBOUND_STATUS_LABELS[step.status as InboundStatus] || step.status
            : OUTBOUND_STATUS_LABELS[step.status as OutboundStatus] || step.status;
        return (
          <div key={`${step.status}-${index}`} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
              {index < workflow.length - 1 && <div className="w-px flex-1 bg-gray-200 my-1" />}
            </div>
            <div className="pb-5 min-w-0">
              <p className="text-xs font-semibold text-gray-800">{label}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {step.actor} · {step.timestamp}
              </p>
              {step.note && <p className="text-xs text-gray-600 mt-1 leading-relaxed">{step.note}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function DocumentDetailPage() {
  const navigate = useNavigate();
  const { direction, id, role: routeRole } = useParams();
  const { user } = useRole();
  const { inbound, outbound, updateInboundStatus, updateOutboundStatus } = useDocuments();
  const isIncoming = direction === "incoming";
  const document = isIncoming
    ? inbound.find((item) => item.id === id)
    : outbound.find((item) => item.id === id);

  const incomingDoc = isIncoming ? (document as InboundDoc | undefined) : undefined;
  const outgoingDoc = !isIncoming ? (document as OutboundDoc | undefined) : undefined;
  const [tab, setTab] = useState<"document" | "history" | "ocr">("document");
  const [note, setNote] = useState("");
  const [bookNo, setBookNo] = useState(incomingDoc?.bookEntryNo || "");
  const [deptBookNo, setDeptBookNo] = useState(incomingDoc?.deptBookEntryNo || "");
  const [outgoingBookNo, setOutgoingBookNo] = useState(outgoingDoc?.bookEntryNo || "");
  const [department, setDepartment] = useState(incomingDoc?.assignedDept || "");
  const [staff, setStaff] = useState(incomingDoc?.assignedStaff || "");
  const [message, setMessage] = useState("");
  const [signedOriginalChecked, setSignedOriginalChecked] = useState(false);
  const [electronicSealReady, setElectronicSealReady] = useState(false);

  const summary = useMemo(() => {
    if (incomingDoc) {
      return `Văn bản ${incomingDoc.priority === "khan" ? "khẩn " : ""}về ${incomingDoc.title.toLowerCase()}, do ${incomingDoc.from} gửi. Đề nghị đơn vị được phân công nghiên cứu nội dung, triển khai đúng thời hạn và báo cáo kết quả trên hệ thống.`;
    }
    return outgoingDoc?.content || outgoingDoc?.summary || "";
  }, [incomingDoc, outgoingDoc]);

  const canViewDocument = Boolean(
    document &&
    user &&
    (
      user.role === "admin" ||
      user.role === "vtdv" ||
      user.role === "ld" ||
      (
        isIncoming &&
        (
          ((user.role === "vtpb" || user.role === "tp") && isSameDepartment(incomingDoc?.assignedDept, user.dept)) ||
          (user.role === "cv" && incomingDoc?.assignedStaff === user.name)
        )
      ) ||
      (
        !isIncoming &&
        (
          ((user.role === "vtpb" || user.role === "tp") && isSameDepartment(outgoingDoc?.draftingDept, user.dept)) ||
          (user.role === "cv" && outgoingDoc?.author === user.name)
        )
      )
    )
  );

  if (!document || !user || routeRole !== user.role || !canViewDocument || (direction !== "incoming" && direction !== "outgoing")) {
    return (
      <div className="min-h-full flex items-center justify-center p-8">
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center max-w-md">
          <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <h1 className="font-bold text-gray-900">Không tìm thấy công văn</h1>
          <p className="text-sm text-gray-500 mt-1">Văn bản không tồn tại hoặc bạn không có quyền xem.</p>
          <button onClick={() => navigate(-1)} className="mt-5 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm">
            Quay lại danh sách
          </button>
        </div>
      </div>
    );
  }

  const refNo = isIncoming ? incomingDoc!.refNo : outgoingDoc!.refNo;
  const title = isIncoming ? incomingDoc!.title : outgoingDoc!.title;
  const issuer = isIncoming ? incomingDoc!.from : outgoingDoc!.author;
  const date = isIncoming ? incomingDoc!.date : outgoingDoc!.date;
  const type = isIncoming ? incomingDoc!.type : outgoingDoc!.type;
  const statusLabel = isIncoming
    ? INBOUND_STATUS_LABELS[incomingDoc!.current_status]
    : OUTBOUND_STATUS_LABELS[outgoingDoc!.current_status];
  const statusClass = isIncoming
    ? inboundStatusColor[incomingDoc!.current_status]
    : outboundStatusColor[outgoingDoc!.current_status];

  const completeAction = (successMessage: string) => {
    setMessage(successMessage);
    window.setTimeout(() => setMessage(""), 3000);
  };

  const updateIncoming = (
    status: InboundStatus,
    actor: string,
    actionNote: string,
    extra?: Partial<InboundDoc>,
  ) => {
    updateInboundStatus(
      incomingDoc!.id,
      status,
      { status, actor, timestamp: now(), note: actionNote },
      extra,
    );
    completeAction("Đã cập nhật công văn và lưu vào lịch sử xử lý.");
  };

  const updateOutgoing = (
    status: OutboundStatus,
    actor: string,
    actionNote: string,
    extra?: Partial<OutboundDoc>,
  ) => {
    updateOutboundStatus(
      outgoingDoc!.id,
      status,
      { status, actor, timestamp: now(), note: actionNote },
      extra,
    );
    completeAction("Đã cập nhật công văn và lưu vào lịch sử xử lý.");
  };

  const assignElectronicSigner = (signerRole: "ld" | "tp") => {
    const doc = outgoingDoc!;
    const delegated = signerRole === "tp";
    const targetSigner = delegated ? DELEGATED_DEPARTMENT_SIGNER : user;

    if (delegated && !isSameDepartment(targetSigner.dept, doc.draftingDept)) {
      completeAction("Vui lòng chỉ ủy quyền cho Trưởng phòng phụ trách đúng phòng soạn thảo.");
      return;
    }

    const createdAt = new Date().toLocaleString("vi-VN");
    const actionNote = delegated
      ? note || `Phê duyệt và ủy quyền ${targetSigner.name} ký số trong phạm vi văn bản ${doc.refNo}`
      : note || "Phê duyệt và chuyển Lãnh đạo đơn vị trực tiếp ký số";

    updateOutgoing(
      "CHO_KY_SO",
      user.name,
      actionNote,
      {
        ldNote: note || undefined,
        signMethod: "electronic",
        assignedSignerRole: signerRole,
        assignedSignerId: targetSigner.id,
        signer: targetSigner.name,
        signingAuthority: delegated ? "delegated" : "direct",
        signingDelegation: delegated
          ? {
              authorizationRef: `UQ-${doc.id.toUpperCase()}-${Date.now().toString().slice(-6)}`,
              delegatedById: user.id,
              delegatedByName: user.name,
              delegatedToId: targetSigner.id,
              delegatedToName: targetSigner.name,
              delegatedToPosition: targetSigner.position,
              documentId: doc.id,
              draftingDept: doc.draftingDept || targetSigner.dept,
              scope: "single_document",
              createdAt,
              status: "active",
            }
          : undefined,
        signatureStatus: "pending",
      },
    );

    if (!delegated) {
      navigate("/ld/sign", { state: { docId: doc.id, refNo: doc.refNo, title: doc.title } });
    }
  };

  const renderIncomingActions = () => {
    const doc = incomingDoc!;

    if (user.role === "vtdv") {
      if (doc.current_status === "MOI_TIEP_NHAN") {
        return (
          <button
            onClick={() => updateIncoming("CHO_NHAP_CHI_TIET", "Văn thư đơn vị", note || "Tiếp nhận và cập nhật chi tiết")}
            className="action-primary"
          >
            <CheckCircle2 className="w-4 h-4" /> Tiếp nhận công văn
          </button>
        );
      }
      if (doc.current_status === "CHO_NHAP_CHI_TIET") {
        return (
          <button
            onClick={() => updateIncoming("CHO_OCR", "Văn thư đơn vị", note || "Gửi OCR xử lý")}
            className="action-primary bg-purple-600 hover:bg-purple-700"
          >
            <Bot className="w-4 h-4" /> Gửi OCR
          </button>
        );
      }
      if (doc.current_status === "CHO_OCR") {
        return (
          <button
            onClick={() =>
              updateIncoming(
                "DA_OCR",
                "AI OCR",
                "Nhận dạng hoàn tất, độ chính xác 94%",
                {
                  ocrConfidence: 94,
                  ocrFields: { "Số hiệu": doc.refNo, "Ngày ban hành": doc.date, "Cơ quan gửi": doc.from },
                },
              )
            }
            className="action-primary bg-indigo-600 hover:bg-indigo-700"
          >
            <Bot className="w-4 h-4" /> Chạy OCR mô phỏng
          </button>
        );
      }
      if (doc.current_status === "DA_OCR" || doc.current_status === "CHO_NHAP_CHI_TIET") {
        return (
          <button
            onClick={() => {
              if (!bookNo || !department) {
                completeAction("Vui lòng nhập số sổ và chọn phòng ban xử lý.");
                return;
              }
              updateIncoming(
                "DA_CHUYEN_XU_LY",
                "Văn thư đơn vị",
                note || `Ghi sổ cấp 1: ${bookNo} · Chuyển ${department}`,
                { bookEntryNo: bookNo, assignedDept: department },
              );
            }}
            className="action-primary bg-green-600 hover:bg-green-700"
          >
            <Save className="w-4 h-4" /> Ghi sổ cấp 1 & Chuyển phòng ban
          </button>
        );
      }
    }

    if (user.role === "vtpb" && doc.current_status === "DA_CHUYEN_XU_LY") {
      return (
        <button
          onClick={() => {
            if (!deptBookNo) {
              completeAction("Vui lòng nhập số sổ phòng ban trước khi chuyển Trưởng phòng.");
              return;
            }
            updateIncoming(
              "CHO_PHAN_CONG",
              "Văn thư phòng ban",
              note || `Ghi sổ cấp 2: ${deptBookNo} · Chuyển Trưởng phòng`,
              { deptBookEntryNo: deptBookNo },
            );
          }}
          className="action-primary bg-indigo-600 hover:bg-indigo-700"
        >
          <Save className="w-4 h-4" /> Ghi sổ cấp 2 & Chuyển Trưởng phòng
        </button>
      );
    }

    if (user.role === "tp") {
      if (doc.current_status === "CHO_PHAN_CONG") {
        return (
          <button
            onClick={() => {
              if (!staff) {
                completeAction("Vui lòng chọn chuyên viên xử lý.");
                return;
              }
              updateIncoming(
                "DANG_XU_LY",
                "Trưởng phòng",
                note || `Phân công ${staff} xử lý`,
                { assignedStaff: staff },
              );
            }}
            className="action-primary"
          >
            <UserPlus className="w-4 h-4" /> Phân công Chuyên viên
          </button>
        );
      }
      if (doc.current_status === "CHO_DUYET_KET_QUA") {
        return (
          <>
            <button
              onClick={() => updateIncoming("HOAN_TAT", "Trưởng phòng", note || "Duyệt kết quả và hoàn tất xử lý")}
              className="action-primary bg-green-600 hover:bg-green-700"
            >
              <CheckCircle2 className="w-4 h-4" /> Duyệt & Hoàn tất
            </button>
            <button
              onClick={() => updateIncoming("CHO_DUYET_LD", "Trưởng phòng", note || "Duyệt kết quả, trình Lãnh đạo đơn vị")}
              className="action-secondary"
            >
              <Send className="w-4 h-4" /> Trình Lãnh đạo (nếu cần)
            </button>
          </>
        );
      }
    }

    if (user.role === "cv" && doc.assignedStaff === user.name && doc.current_status === "DANG_XU_LY") {
      return (
        <button
          onClick={() => {
            if (!note.trim()) {
              completeAction("Vui lòng nhập kết quả xử lý trước khi gửi Trưởng phòng.");
              return;
            }
            updateIncoming(
              "CHO_DUYET_KET_QUA",
              user.name,
              "Chuyên viên đã gửi kết quả xử lý",
              { specialistResult: note.trim() },
            );
          }}
          className="action-primary bg-orange-600 hover:bg-orange-700"
        >
          <Send className="w-4 h-4" /> Gửi kết quả Trưởng phòng
        </button>
      );
    }

    if (user.role === "ld" && doc.current_status === "CHO_DUYET_LD") {
      return (
        <>
          <button
            onClick={() =>
              updateIncoming(
                "HOAN_TAT",
                "Lãnh đạo đơn vị",
                note || "Phê duyệt kết quả xử lý",
                { ldNote: note || undefined },
              )
            }
            className="action-primary bg-green-600 hover:bg-green-700"
          >
            <CheckCircle2 className="w-4 h-4" /> Phê duyệt kết quả
          </button>
          <button
            onClick={() =>
              updateIncoming(
                "DANG_XU_LY",
                "Lãnh đạo đơn vị",
                note || "Trả lại Chuyên viên chỉnh sửa kết quả",
                { ldNote: note || undefined },
              )
            }
            className="action-secondary border-red-200 text-red-600 hover:bg-red-50"
          >
            <RotateCcw className="w-4 h-4" /> Trả lại chỉnh sửa
          </button>
        </>
      );
    }

    return <p className="text-xs text-gray-500">Không có thao tác tiếp theo ở trạng thái hiện tại.</p>;
  };

  const renderOutgoingActions = () => {
    const doc = outgoingDoc!;

    if (
      (user.role === "ld" || user.role === "tp") &&
      canUserSignDocument(doc, user)
    ) {
      return (
        <button
          onClick={() => navigate(`/${user.role}/sign`, { state: { docId: doc.id, refNo: doc.refNo, title: doc.title } })}
          className="action-primary"
        >
          <PenTool className="w-4 h-4" /> Mở quy trình ký số
        </button>
      );
    }

    if (user.role === "vtdv") {
      if (doc.current_status === "DA_KY_SO" || doc.current_status === "CHO_PHAT_HANH_GIAY") {
        return (
          <button
            onClick={() => {
              if (!outgoingBookNo.trim()) {
                completeAction("Vui lòng cấp số văn bản trước khi ghi sổ và phát hành.");
                return;
              }
              if (!signedOriginalChecked) {
                completeAction(
                  doc.current_status === "DA_KY_SO"
                    ? "Vui lòng kiểm tra chữ ký số của người ký trước khi phát hành."
                    : "Vui lòng xác nhận đã nhận bản ký tay, đóng dấu và scan lưu chiểu.",
                );
                return;
              }
              if (doc.current_status === "DA_KY_SO" && !electronicSealReady) {
                completeAction("Vui lòng xác nhận bước đóng dấu điện tử trước khi phát hành.");
                return;
              }
              updateOutgoing(
                "DA_PHAT_HANH",
                "Văn thư đơn vị",
                note || (
                  doc.current_status === "DA_KY_SO"
                    ? `Cấp số ${outgoingBookNo} · Đóng dấu điện tử · Ghi sổ cấp 1 · Phát hành`
                    : `Cấp số ${outgoingBookNo} · Kiểm tra bản ký tay/đóng dấu · Ghi sổ cấp 1 · Phát hành`
                ),
                {
                  bookEntryNo: outgoingBookNo.trim(),
                  issueDate: new Date().toLocaleDateString("vi-VN"),
                  digitalSignatureVerified: doc.current_status === "DA_KY_SO" ? true : undefined,
                  electronicSealApplied: doc.current_status === "DA_KY_SO" ? true : undefined,
                  paperOriginalVerified: doc.current_status === "CHO_PHAT_HANH_GIAY" ? true : undefined,
                },
              );
            }}
            className="action-primary bg-teal-600 hover:bg-teal-700"
          >
            <FileCheck2 className="w-4 h-4" /> Cấp số, ghi sổ & Phát hành
          </button>
        );
      }
      if (doc.current_status === "DA_PHAT_HANH") {
        return (
          <button
            onClick={() => updateOutgoing("DA_GUI", "Văn thư đơn vị", note || `Đã gửi đến ${doc.recipient}`)}
            className="action-primary"
          >
            <Send className="w-4 h-4" /> Gửi văn bản
          </button>
        );
      }
      if (doc.current_status === "DA_GUI") {
        return (
          <button
            onClick={() => updateOutgoing("LUU_TRU", "Văn thư đơn vị", note || "Đã lưu trữ văn bản")}
            className="action-secondary"
          >
            <Archive className="w-4 h-4" /> Lưu trữ
          </button>
        );
      }
    }

    if (user.role === "tp" && doc.current_status === "CHO_DUYET_PHONG") {
      return (
        <>
          <button
            onClick={() =>
              updateOutgoing(
                "CHO_DUYET_DON_VI",
                "Trưởng phòng",
                note || "Đã duyệt cấp phòng, trình Lãnh đạo đơn vị",
                { tpNote: note || undefined },
              )
            }
            className="action-primary bg-green-600 hover:bg-green-700"
          >
            <CheckCircle2 className="w-4 h-4" /> Duyệt & Trình lãnh đạo
          </button>
          <button
            onClick={() => updateOutgoing("DU_THAO", "Trưởng phòng", note || "Trả lại chỉnh sửa", { tpNote: note || undefined })}
            className="action-secondary border-red-200 text-red-600 hover:bg-red-50"
          >
            <RotateCcw className="w-4 h-4" /> Trả lại chỉnh sửa
          </button>
        </>
      );
    }

    if (user.role === "ld" && doc.current_status === "CHO_DUYET_DON_VI") {
      return (
        <>
          <button
            onClick={() => assignElectronicSigner("ld")}
            className="action-primary"
          >
            <PenTool className="w-4 h-4" /> Duyệt & Tự ký số
          </button>
          <button
            onClick={() => assignElectronicSigner("tp")}
            className="action-secondary border-indigo-200 text-indigo-700 hover:bg-indigo-50"
          >
            <UserPlus className="w-4 h-4" /> Ủy quyền {DELEGATED_DEPARTMENT_SIGNER.name} ký số
          </button>
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-700">
            Ủy quyền chỉ áp dụng cho văn bản này, đúng Trưởng phòng của đơn vị soạn thảo và được lưu trong lịch sử xử lý.
          </p>
          <button
            onClick={() =>
              updateOutgoing(
                "CHO_PHAT_HANH_GIAY",
                "Lãnh đạo đơn vị",
                note || "Phê duyệt, phát hành bản giấy",
                { ldNote: note || undefined, signMethod: "paper" },
              )
            }
            className="action-primary bg-teal-600 hover:bg-teal-700"
          >
            <Send className="w-4 h-4" /> Duyệt → Phát hành giấy
          </button>
          <button
            onClick={() => updateOutgoing("DU_THAO", "Lãnh đạo đơn vị", note || "Trả lại chỉnh sửa", { ldNote: note || undefined })}
            className="action-secondary border-red-200 text-red-600 hover:bg-red-50"
          >
            <RotateCcw className="w-4 h-4" /> Trả lại chỉnh sửa
          </button>
        </>
      );
    }

    return <p className="text-xs text-gray-500">Không có thao tác tiếp theo ở trạng thái hiện tại.</p>;
  };

  const showDepartmentField =
    isIncoming &&
    user.role === "vtdv" &&
    ["DA_OCR", "CHO_NHAP_CHI_TIET"].includes(incomingDoc!.current_status);
  const showStaffField =
    isIncoming &&
    user.role === "tp" &&
    incomingDoc!.current_status === "CHO_PHAN_CONG";

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-full">
      <div className="document-reader-header sticky top-0 z-10 bg-white border-b border-gray-200 px-4 sm:px-6 py-3">
        <div className="max-w-[1500px] mx-auto flex flex-wrap items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50" title="Quay lại">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-gray-900 truncate">{title}</h1>
              <span className={`hidden sm:inline-flex text-xs px-2.5 py-1 rounded-full font-medium ${statusClass}`}>{statusLabel}</span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5 font-mono">{refNo} · {date}</p>
          </div>
          <button className="hidden sm:flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-xl text-xs text-gray-600 hover:bg-gray-50">
            <Printer className="w-3.5 h-3.5" /> In
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700">
            <Download className="w-3.5 h-3.5" /> Tải PDF
          </button>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto p-4 sm:p-6">
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
          <div className="min-w-0">
            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-1">
                {[
                  { id: "document", label: "Toàn văn", icon: FileText },
                  { id: "history", label: "Lịch sử xử lý", icon: Clock3 },
                  ...(isIncoming ? [{ id: "ocr", label: "Dữ liệu OCR", icon: Bot }] : []),
                ].map(({ id: tabId, label, icon: Icon }) => (
                  <button
                    key={tabId}
                    onClick={() => setTab(tabId as typeof tab)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium ${
                      tab === tabId ? "bg-blue-50 text-blue-700" : "text-gray-500 hover:bg-gray-50"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" /> {label}
                  </button>
                ))}
              </div>

              <div className="bg-gray-100 p-3 sm:p-6 min-h-[720px] overflow-x-auto">
                {tab === "document" && (
                  <DocumentPaper
                    refNo={refNo}
                    title={title}
                    issuer={issuer}
                    date={date}
                    type={type}
                    summary={summary}
                    signatureLabel={
                      incomingDoc
                        ? "Bản gốc đính kèm"
                        : outgoingDoc && ["DA_KY_SO", "DA_PHAT_HANH", "DA_GUI", "LUU_TRU"].includes(outgoingDoc.current_status)
                        ? outgoingDoc.signMethod === "paper" ? "Đã ký và đóng dấu" : "Đã ký số"
                        : undefined
                    }
                    signer={outgoingDoc?.signer}
                    signatureHeading={
                      outgoingDoc
                        ? outgoingDoc.signingAuthority === "delegated" || outgoingDoc.assignedSignerRole === "tp"
                          ? ["TUQ. GIÁM ĐỐC", DELEGATED_DEPARTMENT_SIGNER.position.toUpperCase()]
                          : ["GIÁM ĐỐC"]
                        : undefined
                    }
                  />
                )}
                {tab === "history" && (
                  <div className="bg-white border border-gray-200 rounded-2xl p-6 max-w-2xl mx-auto">
                    <h2 className="font-bold text-gray-900 mb-5">Lịch sử xử lý công văn</h2>
                    <Timeline workflow={document.workflow} direction={isIncoming ? "incoming" : "outgoing"} />
                  </div>
                )}
                {tab === "ocr" && incomingDoc && (
                  <div className="bg-white border border-gray-200 rounded-2xl p-6 max-w-2xl mx-auto">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                        <Bot className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <h2 className="font-bold text-gray-900">Kết quả OCR AI</h2>
                        <p className="text-xs text-gray-500">Dữ liệu được phép xem theo quyền {user.position}</p>
                      </div>
                    </div>
                    {incomingDoc.ocrConfidence ? (
                      <div className="space-y-3">
                        <div className="bg-green-50 border border-green-100 rounded-xl p-3 text-sm text-green-700">
                          Đã nhận dạng với độ chính xác {incomingDoc.ocrConfidence}%
                        </div>
                        {Object.entries(incomingDoc.ocrFields || {}).map(([label, value]) => (
                          <div key={label} className="grid grid-cols-[140px_1fr] gap-3 border-b border-gray-100 py-3 text-sm">
                            <span className="text-gray-500">{label}</span>
                            <span className="font-medium text-gray-800">{value}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">Công văn chưa có dữ liệu OCR.</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <aside className="space-y-4 xl:sticky xl:top-20">
            {message && (
              <div className={`rounded-xl border px-4 py-3 text-xs ${message.startsWith("Vui lòng") ? "bg-amber-50 border-amber-200 text-amber-700" : "bg-green-50 border-green-200 text-green-700"}`}>
                {message}
              </div>
            )}

            <div className="bg-white border border-gray-200 rounded-2xl p-5">
              <h2 className="font-bold text-gray-900 text-sm mb-4">Thông tin công văn</h2>
              <div className="space-y-3 text-xs">
                <div className="flex gap-2">
                  <Building2 className="w-4 h-4 text-gray-400 shrink-0" />
                  <div><p className="text-gray-400">{isIncoming ? "Cơ quan gửi" : "Người soạn"}</p><p className="font-medium text-gray-800">{issuer}</p></div>
                </div>
                <div className="flex gap-2">
                  <CalendarDays className="w-4 h-4 text-gray-400 shrink-0" />
                  <div><p className="text-gray-400">Ngày ban hành</p><p className="font-medium text-gray-800">{date}</p></div>
                </div>
                {incomingDoc && (
                  <>
                    <div className="flex justify-between gap-3"><span className="text-gray-400">Độ khẩn</span><span className="font-medium text-gray-800">{PRIORITY_LABELS[incomingDoc.priority]}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-gray-400">Sổ cấp 1</span><span className="font-mono text-gray-800">{incomingDoc.bookEntryNo || "—"}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-gray-400">Sổ cấp 2</span><span className="font-mono text-gray-800">{incomingDoc.deptBookEntryNo || "—"}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-gray-400">Phòng xử lý</span><span className="font-medium text-gray-800 text-right">{incomingDoc.assignedDept || "—"}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-gray-400">Chuyên viên</span><span className="font-medium text-gray-800 text-right">{incomingDoc.assignedStaff || "—"}</span></div>
                    {incomingDoc.specialistResult && (
                      <div className="pt-3 border-t border-gray-100">
                        <span className="text-gray-400">Kết quả Chuyên viên</span>
                        <p className="mt-1 text-gray-700 leading-relaxed">{incomingDoc.specialistResult}</p>
                      </div>
                    )}
                  </>
                )}
                {outgoingDoc && (
                  <>
                    <div className="flex justify-between gap-3"><span className="text-gray-400">Nơi nhận</span><span className="font-medium text-gray-800 text-right">{outgoingDoc.recipient}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-gray-400">Số sổ đi cấp 1</span><span className="font-mono text-gray-800">{outgoingDoc.bookEntryNo || "—"}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-gray-400">Hình thức</span><span className="font-medium text-gray-800">{outgoingDoc.signMethod === "paper" ? "Bản giấy" : outgoingDoc.signMethod === "electronic" ? "Ký số" : "Chưa chọn"}</span></div>
                    {outgoingDoc.assignedSignerId && (
                      <div className="flex justify-between gap-3"><span className="text-gray-400">Người ký dự kiến</span><span className="font-medium text-gray-800 text-right">{outgoingDoc.signer || "—"}</span></div>
                    )}
                    {outgoingDoc.signingAuthority && (
                      <div className="flex justify-between gap-3"><span className="text-gray-400">Thẩm quyền ký</span><span className="font-medium text-gray-800 text-right">{outgoingDoc.signingAuthority === "delegated" ? "Ủy quyền theo văn bản" : "Trực tiếp"}</span></div>
                    )}
                    {outgoingDoc.signingDelegation && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-700">
                        <p className="font-semibold">Ủy quyền: {outgoingDoc.signingDelegation.authorizationRef}</p>
                        <p className="mt-1 leading-relaxed">Người ủy quyền: {outgoingDoc.signingDelegation.delegatedByName}</p>
                        <p className="leading-relaxed">Phạm vi: duy nhất văn bản {outgoingDoc.refNo}</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-5">
              <h2 className="font-bold text-gray-900 text-sm mb-4">Xử lý công văn</h2>
              <div className="space-y-3 mb-4">
                {isIncoming && user.role === "vtdv" && ["DA_OCR", "CHO_NHAP_CHI_TIET"].includes(incomingDoc!.current_status) && (
                  <input value={bookNo} onChange={(event) => setBookNo(event.target.value)} placeholder="Số sổ văn thư (cấp 1)" className="detail-input font-mono" />
                )}
                {isIncoming && user.role === "vtpb" && incomingDoc!.current_status === "DA_CHUYEN_XU_LY" && (
                  <input value={deptBookNo} onChange={(event) => setDeptBookNo(event.target.value)} placeholder="Số sổ phòng ban (cấp 2)" className="detail-input font-mono" />
                )}
                {!isIncoming && user.role === "vtdv" && ["DA_KY_SO", "CHO_PHAT_HANH_GIAY"].includes(outgoingDoc!.current_status) && (
                  <>
                    <input value={outgoingBookNo} onChange={(event) => setOutgoingBookNo(event.target.value)} placeholder="Số văn bản / Số sổ đi (cấp 1)" className="detail-input font-mono" />
                    <label className="flex items-start gap-2 rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs text-gray-700">
                      <input
                        type="checkbox"
                        checked={signedOriginalChecked}
                        onChange={(event) => setSignedOriginalChecked(event.target.checked)}
                        className="mt-0.5"
                      />
                      <span>
                        {outgoingDoc!.current_status === "DA_KY_SO"
                          ? "Đã kiểm tra đúng người ký, chứng thư và trạng thái chữ ký số."
                          : "Đã nhận bản ký tay, đóng dấu và scan bản cuối để lưu chiểu."}
                      </span>
                    </label>
                    {outgoingDoc!.current_status === "DA_KY_SO" && (
                      <label className="flex items-start gap-2 rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs text-gray-700">
                        <input
                          type="checkbox"
                          checked={electronicSealReady}
                          onChange={(event) => setElectronicSealReady(event.target.checked)}
                          className="mt-0.5"
                        />
                        <span>Đã sẵn sàng đóng dấu điện tử của cơ quan trên bản phát hành cuối.</span>
                      </label>
                    )}
                  </>
                )}
                {showDepartmentField && (
                  <select value={department} onChange={(event) => setDepartment(event.target.value)} className="detail-input">
                    <option value="">— Chọn phòng ban chủ trì —</option>
                    {DEPARTMENTS.map((item) => <option key={item}>{item}</option>)}
                  </select>
                )}
                {showStaffField && (
                  <select value={staff} onChange={(event) => setStaff(event.target.value)} className="detail-input">
                    <option value="">— Chọn cán bộ xử lý —</option>
                    {STAFF.map((item) => <option key={item}>{item}</option>)}
                  </select>
                )}
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={3}
                  placeholder={user.role === "cv" ? "Nhập kết quả xử lý để gửi Trưởng phòng..." : "Ý kiến, ghi chú xử lý..."}
                  className="detail-input resize-none"
                />
              </div>
              <div className="space-y-2">
                {isIncoming ? renderIncomingActions() : renderOutgoingActions()}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </motion.div>
  );
}
