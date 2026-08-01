import type { OutboundDoc } from "../context/DocumentContext";
import type { UserProfile } from "../context/RoleContext";
import { isSameDepartment } from "./departmentIdentity";

export function canUserSignDocument(document: OutboundDoc, user: UserProfile | null | undefined) {
  if (!user || (user.role !== "ld" && user.role !== "tp")) return false;
  if (document.current_status !== "CHO_KY_SO") return false;
  if (document.assignedSignerRole !== user.role || document.assignedSignerId !== user.id) return false;

  if (user.role === "ld") {
    return document.signingAuthority === "direct";
  }

  const delegation = document.signingDelegation;
  return Boolean(
    document.signingAuthority === "delegated" &&
    isSameDepartment(document.draftingDept, user.dept) &&
    delegation &&
    delegation.status === "active" &&
    delegation.scope === "single_document" &&
    delegation.documentId === document.id &&
    isSameDepartment(delegation.draftingDept, user.dept) &&
    delegation.delegatedToId === user.id,
  );
}
