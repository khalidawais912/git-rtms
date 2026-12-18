import { DEFAULT_METHODOLOGY_TAB, MethodologyList, isMethodologyTab } from "@/features/methodology";

interface Props {
  searchParams: { tab?: string };
}

const MethodologyPage = ({ searchParams }: Props) => (
  <MethodologyList initialTab={isMethodologyTab(searchParams.tab) ? searchParams.tab : DEFAULT_METHODOLOGY_TAB} />
);

export default MethodologyPage;
