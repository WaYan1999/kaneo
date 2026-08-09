import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import PageTitle from "@/components/page-title";
import ProjectEnvironmentsSettings from "@/components/project/project-environments-settings";
import ProjectRepositorySettings from "@/components/project/project-repository-settings";
import ProjectServerInfoSettings from "@/components/project/project-server-info-settings";
import { Separator } from "@/components/ui/separator";
import useGetProject from "@/hooks/queries/project/use-get-project";
import { useWorkspacePermission } from "@/hooks/use-workspace-permission";

export const Route = createFileRoute(
  "/_layout/_authenticated/dashboard/settings/projects/$projectId/info",
)({
  component: RouteComponent,
});

function RouteComponent() {
  const { t } = useTranslation();
  const { projectId } = Route.useParams();
  const { workspace, canManageProjects } = useWorkspacePermission();
  const workspaceId = workspace?.id ?? "";
  const { data: project } = useGetProject({ id: projectId, workspaceId });
  const canEdit = canManageProjects();

  return (
    <>
      <PageTitle title={t("settings:projectInfo.pageTitle")} />
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">
            {t("settings:projectInfo.title")}
          </h1>
          <p className="text-muted-foreground">
            {t("settings:projectInfo.subtitle")}
          </p>
        </div>

        {project ? (
          <div className="space-y-8">
            <ProjectRepositorySettings
              canEdit={canEdit}
              project={project}
              workspaceId={workspaceId}
            />

            <Separator />

            <ProjectServerInfoSettings
              canEdit={canEdit}
              project={project}
              workspaceId={workspaceId}
            />

            <Separator />

            <ProjectEnvironmentsSettings
              canEdit={canEdit}
              projectId={projectId}
            />
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            {t("settings:projectInfo.loading")}
          </p>
        )}
      </div>
    </>
  );
}
