import { ProjectLiveView } from "@/features/project-live-view";

interface Props {
  params: Promise<{ id: string; visitId: string }>;
}

const SingleProjectDashboardPage = async ({ params }: Props) => {
  const { id, visitId } = await params;
  return <ProjectLiveView id={Number(id)} visitId={Number(visitId)} />;
};

export default SingleProjectDashboardPage;
