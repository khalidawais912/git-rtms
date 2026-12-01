import SingleProjectLiveViewPage from "./components/SingleProjectLiveView";

interface Props {
  params: { id: string; visitId: string };
}

const SingleProjectDashboard = ({ params }: Props) => {
  const { id, visitId } = params;
  return (
    <div className="p-3">
      <SingleProjectLiveViewPage id={id} visitId={Number(visitId)} />
    </div>
  );
};

export default SingleProjectDashboard;
