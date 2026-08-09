import { useMutation, useQueryClient } from "@tanstack/react-query";
import deleteProjectEnvironment from "@/fetchers/project/delete-project-environment";

function useDeleteProjectEnvironment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProjectEnvironment,
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ["project-environments", variables.id],
      });
    },
  });
}

export default useDeleteProjectEnvironment;
