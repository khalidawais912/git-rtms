import ProjectDetailsDashboard from "../../components/ProjectDetailsDashboard";

interface Props {
  params: { id: string; visitId: number };
}

const SingleProjectDashboard = ({ params }: Props) => {
  const { id, visitId } = params;
  return (
    <div className="p-3">
      <ProjectDetailsDashboard id={id} visitId={visitId} />
    </div>
  );
};

export default SingleProjectDashboard;

