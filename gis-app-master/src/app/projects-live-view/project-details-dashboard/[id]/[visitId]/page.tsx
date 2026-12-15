import { ProjectLiveViewGate } from "@/features/project-live-view";

interface Props {
  params: Promise<{ id: string; visitId: string }>;
}

const SingleProjectDashboardPage = async ({ params }: Props) => {
  const { id, visitId } = await params;
  return <ProjectLiveViewGate id={Number(id)} visitId={Number(visitId)} />;
};

export default SingleProjectDashboardPage;
