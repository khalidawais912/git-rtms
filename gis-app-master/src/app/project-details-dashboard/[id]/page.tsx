import ProjectDetailsDashboard from "../components/ProjectDetailsDashboard";

interface Props {
  params: { id: string };
}

const SingleProjectDashboard = ({ params }: Props) => {
  const { id } = params;
  return (
    <div className="p-3">
      <ProjectDetailsDashboard id={id} visitId={0} />
    </div>
  );
};

export default SingleProjectDashboard;

