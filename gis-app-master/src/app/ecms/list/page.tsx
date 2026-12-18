import { EcmListId, EcmListPage, isEcmListId } from "@/features/ecm";

interface Props {
  searchParams: { list?: string };
}

const EcmListRoute = ({ searchParams }: Props) => (
  <EcmListPage initialList={isEcmListId(searchParams.list) ? searchParams.list : EcmListId.PreUpcoming} />
);

export default EcmListRoute;
