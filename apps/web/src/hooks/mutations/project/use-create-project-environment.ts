import { useMutation, useQueryClient } from "@tanstack/react-query";
import createProjectEnvironment from "@/fetchers/project/create-project-environment";

function useCreateProjectEnvironment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProjectEnvironment,
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ["project-environments", variables.id],
      });
    },
  });
}

export default useCreateProjectEnvironment;
