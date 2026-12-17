import { LiveSearchParams, LiveStreaming, readLiveQuery } from "@/features/live-streaming";

interface Props {
  searchParams: Promise<LiveSearchParams>;
}

const ProjectsLiveViewPage = async ({ searchParams }: Props) => (
  <LiveStreaming query={readLiveQuery(await searchParams)} />
);

export default ProjectsLiveViewPage;
