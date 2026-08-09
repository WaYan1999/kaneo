import { and, eq } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import db from "../../database";
import { projectEnvironmentTable } from "../../database/schema";
import assertProjectInWorkspace from "./assert-project-in-workspace";

async function deleteProjectEnvironment(
  projectId: string,
  workspaceId: string,
  environmentId: string,
) {
  await assertProjectInWorkspace(projectId, workspaceId);

  const [deletedEnvironment] = await db
    .delete(projectEnvironmentTable)
    .where(
      and(
        eq(projectEnvironmentTable.id, environmentId),
        eq(projectEnvironmentTable.projectId, projectId),
      ),
    )
    .returning();

  if (!deletedEnvironment) {
    throw new HTTPException(404, {
      message: "Environment doesn't exist or doesn't belong to this project",
    });
  }

  return deletedEnvironment;
}

export default deleteProjectEnvironment;
