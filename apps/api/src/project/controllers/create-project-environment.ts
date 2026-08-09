import { eq, sql } from "drizzle-orm";
import db from "../../database";
import { projectEnvironmentTable } from "../../database/schema";
import { toNullableText } from "../utils/nullable-text";
import assertProjectInWorkspace from "./assert-project-in-workspace";

type CreateProjectEnvironmentInput = {
  name: string;
  type: string;
  url?: string | null;
  username?: string | null;
  password?: string | null;
  note?: string | null;
};

async function createProjectEnvironment(
  projectId: string,
  workspaceId: string,
  input: CreateProjectEnvironmentInput,
) {
  await assertProjectInWorkspace(projectId, workspaceId);

  const [lastPosition] = await db
    .select({
      max: sql<number | null>`max(${projectEnvironmentTable.position})`,
    })
    .from(projectEnvironmentTable)
    .where(eq(projectEnvironmentTable.projectId, projectId));

  const [environment] = await db
    .insert(projectEnvironmentTable)
    .values({
      projectId,
      name: input.name.trim(),
      type: input.type,
      url: toNullableText(input.url),
      username: toNullableText(input.username),
      password: toNullableText(input.password),
      note: toNullableText(input.note),
      position: Number(lastPosition?.max ?? -1) + 1,
    })
    .returning();

  return environment;
}

export default createProjectEnvironment;
