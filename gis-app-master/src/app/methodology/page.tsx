import { DEFAULT_METHODOLOGY_TAB, MethodologyList, isMethodologyTab } from "@/features/methodology";
import { METHODOLOGY_ROLES, requireRole } from "@/utils/roleAccess";

interface Props {
  searchParams: { tab?: string };
}

const MethodologyPage = ({ searchParams }: Props) => {
  requireRole(METHODOLOGY_ROLES);
  return <MethodologyList initialTab={isMethodologyTab(searchParams.tab) ? searchParams.tab : DEFAULT_METHODOLOGY_TAB} />;
};

export default MethodologyPage;
