import { client } from "@kaneo/libs";
import type { InferRequestType } from "hono/client";

export type GetProjectEnvironmentsRequest = InferRequestType<
  (typeof client)["project"][":id"]["environments"]["$get"]
>["param"];

async function getProjectEnvironments({ id }: GetProjectEnvironmentsRequest) {
  const response = await client.project[":id"].environments.$get({
    param: { id },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error);
  }

  return response.json();
}

export default getProjectEnvironments;
