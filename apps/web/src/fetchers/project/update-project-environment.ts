import { client } from "@kaneo/libs";
import type { InferRequestType } from "hono/client";

type UpdateProjectEnvironmentRoute =
  (typeof client)["project"][":id"]["environments"][":environmentId"]["$put"];

export type UpdateProjectEnvironmentRequest =
  InferRequestType<UpdateProjectEnvironmentRoute>["param"] &
    InferRequestType<UpdateProjectEnvironmentRoute>["json"];

async function updateProjectEnvironment({
  id,
  environmentId,
  ...payload
}: UpdateProjectEnvironmentRequest) {
  const response = await client.project[":id"].environments[
    ":environmentId"
  ].$put({
    param: { id, environmentId },
    json: payload,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error);
  }

  return response.json();
}

export default updateProjectEnvironment;
