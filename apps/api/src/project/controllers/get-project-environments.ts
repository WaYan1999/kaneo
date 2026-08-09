import { asc, eq } from "drizzle-orm";
import db from "../../database";
import { projectEnvironmentTable } from "../../database/schema";
import assertProjectInWorkspace from "./assert-project-in-workspace";

async function getProjectEnvironments(projectId: string, workspaceId: string) {
  await assertProjectInWorkspace(projectId, workspaceId);

  return db
    .select()
    .from(projectEnvironmentTable)
    .where(eq(projectEnvironmentTable.projectId, projectId))
    .orderBy(
      asc(projectEnvironmentTable.position),
      asc(projectEnvironmentTable.createdAt),
    );
}

export default getProjectEnvironments;
