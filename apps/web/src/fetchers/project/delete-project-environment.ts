import { client } from "@kaneo/libs";
import type { InferRequestType } from "hono/client";

export type DeleteProjectEnvironmentRequest = InferRequestType<
  (typeof client)["project"][":id"]["environments"][":environmentId"]["$delete"]
>["param"];

async function deleteProjectEnvironment({
  id,
  environmentId,
}: DeleteProjectEnvironmentRequest) {
  const response = await client.project[":id"].environments[
    ":environmentId"
  ].$delete({
    param: { id, environmentId },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error);
  }

  return response.json();
}

export default deleteProjectEnvironment;
