import { ReactNode } from "react";
import { ECM_ROLES, requireRole } from "@/utils/roleAccess";

const EcmsLayout = ({ children }: { children: ReactNode }) => {
  requireRole(ECM_ROLES);
  return <>{children}</>;
};

export default EcmsLayout;
