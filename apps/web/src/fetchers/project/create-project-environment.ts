import { client } from "@kaneo/libs";
import type { InferRequestType } from "hono/client";

type CreateProjectEnvironmentRoute =
  (typeof client)["project"][":id"]["environments"]["$post"];

export type CreateProjectEnvironmentRequest =
  InferRequestType<CreateProjectEnvironmentRoute>["param"] &
    InferRequestType<CreateProjectEnvironmentRoute>["json"];

async function createProjectEnvironment({
  id,
  ...payload
}: CreateProjectEnvironmentRequest) {
  const response = await client.project[":id"].environments.$post({
    param: { id },
    json: payload,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error);
  }

  return response.json();
}

export default createProjectEnvironment;
