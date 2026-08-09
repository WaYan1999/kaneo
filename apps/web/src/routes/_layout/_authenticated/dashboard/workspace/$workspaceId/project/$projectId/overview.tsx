import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import ProjectLayout from "@/components/common/project-layout";
import PageTitle from "@/components/page-title";
import ProjectOverview from "@/components/project/project-overview";
import useGetProject from "@/hooks/queries/project/use-get-project";

export const Route = createFileRoute(
  "/_layout/_authenticated/dashboard/workspace/$workspaceId/project/$projectId/overview",
)({
  component: RouteComponent,
});

function RouteComponent() {
  const { t } = useTranslation();
  const { projectId, workspaceId } = Route.useParams();
  const { data: project } = useGetProject({ id: projectId, workspaceId });

  return (
    <ProjectLayout
      activeView="overview"
      projectId={projectId}
      workspaceId={workspaceId}
    >
      <PageTitle
        hideAppName
        title={t("settings:projectInfo.overview.pageTitle", {
          name: project?.name ?? "",
        })}
      />
      <div className="h-full overflow-y-auto bg-background">
        <ProjectOverview projectId={projectId} workspaceId={workspaceId} />
      </div>
    </ProjectLayout>
  );
}
