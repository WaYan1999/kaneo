import { and, eq } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import db from "../../database";
import { projectTable } from "../../database/schema";
import { toNullableText } from "../utils/nullable-text";

type UpdateProjectInput = {
  id: string;
  workspaceId: string;
  name: string;
  icon: string;
  slug: string;
  description: string;
  isPublic: boolean;
  repositoryType?: string;
  repositoryUrl?: string | null;
  repositorySshUrl?: string | null;
  repositoryRemoteName?: string | null;
  repositoryBranch?: string | null;
  serverInfoTest?: string | null;
  serverInfoProduction?: string | null;
};

async function updateProject({
  id,
  workspaceId,
  name,
  icon,
  slug,
  description,
  isPublic,
  repositoryType,
  repositoryUrl,
  repositorySshUrl,
  repositoryRemoteName,
  repositoryBranch,
  serverInfoTest,
  serverInfoProduction,
}: UpdateProjectInput) {
  const [existingProject] = await db
    .select()
    .from(projectTable)
    .where(
      and(eq(projectTable.id, id), eq(projectTable.workspaceId, workspaceId)),
    );

  const isProjectExisting = Boolean(existingProject);

  if (!isProjectExisting) {
    throw new HTTPException(404, {
      message:
        "Project doesn't exist or doesn't belong to the specified workspace",
    });
  }

  const [updatedProject] = await db
    .update(projectTable)
    .set({
      name,
      icon,
      slug,
      description,
      isPublic,
      ...(repositoryType === undefined ? {} : { repositoryType }),
      ...(repositoryUrl === undefined
        ? {}
        : { repositoryUrl: toNullableText(repositoryUrl) }),
      ...(repositorySshUrl === undefined
        ? {}
        : { repositorySshUrl: toNullableText(repositorySshUrl) }),
      ...(repositoryRemoteName === undefined
        ? {}
        : { repositoryRemoteName: toNullableText(repositoryRemoteName) }),
      ...(repositoryBranch === undefined
        ? {}
        : { repositoryBranch: toNullableText(repositoryBranch) }),
      // Stored verbatim: these are Markdown documents, so trimming could break
      // a leading indented code block. Only blank input becomes null.
      ...(serverInfoTest === undefined
        ? {}
        : { serverInfoTest: serverInfoTest?.trim() ? serverInfoTest : null }),
      ...(serverInfoProduction === undefined
        ? {}
        : {
            serverInfoProduction: serverInfoProduction?.trim()
              ? serverInfoProduction
              : null,
          }),
    })
    .where(eq(projectTable.id, id))
    .returning();

  return updatedProject;
}

export default updateProject;
