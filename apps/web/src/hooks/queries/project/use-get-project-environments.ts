import { useQuery } from "@tanstack/react-query";
import getProjectEnvironments from "@/fetchers/project/get-project-environments";

function useGetProjectEnvironments({ projectId }: { projectId: string }) {
  return useQuery({
    queryFn: () => getProjectEnvironments({ id: projectId }),
    queryKey: ["project-environments", projectId],
    enabled: !!projectId,
  });
}

export default useGetProjectEnvironments;
