import { and, eq } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import db from "../../database";
import { projectEnvironmentTable } from "../../database/schema";
import { toNullableText } from "../utils/nullable-text";
import assertProjectInWorkspace from "./assert-project-in-workspace";

type UpdateProjectEnvironmentInput = {
  name: string;
  type: string;
  url?: string | null;
  username?: string | null;
  password?: string | null;
  note?: string | null;
  position?: number;
};

async function updateProjectEnvironment(
  projectId: string,
  workspaceId: string,
  environmentId: string,
  input: UpdateProjectEnvironmentInput,
) {
  await assertProjectInWorkspace(projectId, workspaceId);

  const [updatedEnvironment] = await db
    .update(projectEnvironmentTable)
    .set({
      name: input.name.trim(),
      type: input.type,
      url: toNullableText(input.url),
      username: toNullableText(input.username),
      password: toNullableText(input.password),
      note: toNullableText(input.note),
      ...(input.position === undefined ? {} : { position: input.position }),
    })
    .where(
      and(
        eq(projectEnvironmentTable.id, environmentId),
        eq(projectEnvironmentTable.projectId, projectId),
      ),
    )
    .returning();

  if (!updatedEnvironment) {
    throw new HTTPException(404, {
      message: "Environment doesn't exist or doesn't belong to this project",
    });
  }

  return updatedEnvironment;
}

export default updateProjectEnvironment;
