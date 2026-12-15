import { LiveSearchParams, LiveStreamingGate, readLiveQuery } from "@/features/live-streaming";

interface Props {
  searchParams: Promise<LiveSearchParams>;
}

const ProjectsLiveViewPage = async ({ searchParams }: Props) => (
  <LiveStreamingGate query={readLiveQuery(await searchParams)} />
);

export default ProjectsLiveViewPage;
