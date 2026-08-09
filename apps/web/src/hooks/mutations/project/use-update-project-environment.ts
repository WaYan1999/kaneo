import { useMutation, useQueryClient } from "@tanstack/react-query";
import updateProjectEnvironment from "@/fetchers/project/update-project-environment";

function useUpdateProjectEnvironment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProjectEnvironment,
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ["project-environments", variables.id],
      });
    },
  });
}

export default useUpdateProjectEnvironment;
