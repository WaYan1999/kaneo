import { ExternalLink, Pencil, Plus, Server, Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import ProjectEnvironmentFormDialog, {
  emptyEnvironmentValues,
  type ProjectEnvironmentFormValues,
} from "@/components/project/project-environment-form-dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { isProjectEnvironmentType } from "@/constants/project-environment-types";
import useCreateProjectEnvironment from "@/hooks/mutations/project/use-create-project-environment";
import useDeleteProjectEnvironment from "@/hooks/mutations/project/use-delete-project-environment";
import useUpdateProjectEnvironment from "@/hooks/mutations/project/use-update-project-environment";
import useGetProjectEnvironments from "@/hooks/queries/project/use-get-project-environments";
import { toast } from "@/lib/toast";

type ProjectEnvironmentsSettingsProps = {
  projectId: string;
  canEdit: boolean;
};

type EditingEnvironment = {
  id: string | null;
  values: ProjectEnvironmentFormValues;
};

function ProjectEnvironmentsSettings({
  projectId,
  canEdit,
}: ProjectEnvironmentsSettingsProps) {
  const { t } = useTranslation();
  const { data: environments, isLoading } = useGetProjectEnvironments({
    projectId,
  });
  const { mutateAsync: createEnvironment, isPending: isCreating } =
    useCreateProjectEnvironment();
  const { mutateAsync: updateEnvironment, isPending: isUpdating } =
    useUpdateProjectEnvironment();
  const { mutateAsync: deleteEnvironment, isPending: isDeleting } =
    useDeleteProjectEnvironment();

  const [editing, setEditing] = useState<EditingEnvironment | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const handleSubmit = async (values: ProjectEnvironmentFormValues) => {
    try {
      if (editing?.id) {
        await updateEnvironment({
          id: projectId,
          environmentId: editing.id,
          ...values,
        });
      } else {
        await createEnvironment({ id: projectId, ...values });
      }

      toast.success(t("settings:projectInfo.toast.environmentSaved"));
      setEditing(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t("settings:projectInfo.toast.environmentSaveError"),
      );
    }
  };

  const handleDelete = async () => {
    if (!pendingDeleteId) return;

    try {
      await deleteEnvironment({
        id: projectId,
        environmentId: pendingDeleteId,
      });
      toast.success(t("settings:projectInfo.toast.environmentDeleted"));
      setPendingDeleteId(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t("settings:projectInfo.toast.environmentDeleteError"),
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-md font-medium">
            {t("settings:projectInfo.environmentsTitle")}
          </h2>
          <p className="text-xs text-muted-foreground">
            {t("settings:projectInfo.environmentsSubtitle")}
          </p>
        </div>
        <Button
          disabled={!canEdit}
          onClick={() =>
            setEditing({ id: null, values: emptyEnvironmentValues })
          }
          size="sm"
          type="button"
          variant="outline"
        >
          <Plus className="size-3.5" />
          {t("settings:projectInfo.actions.addEnvironment")}
        </Button>
      </div>

      {isLoading ? (
        <p className="text-xs text-muted-foreground">
          {t("settings:projectInfo.loading")}
        </p>
      ) : environments && environments.length > 0 ? (
        <div className="space-y-3">
          {environments.map((environment) => (
            <div
              className="space-y-3 rounded-md border border-border bg-sidebar p-4"
              key={environment.id}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <Server className="size-4 shrink-0 text-muted-foreground" />
                  <span className="truncate text-sm font-medium">
                    {environment.name}
                  </span>
                  <Badge size="sm" variant="secondary">
                    {isProjectEnvironmentType(environment.type)
                      ? t(
                          `settings:projectInfo.environmentTypes.${environment.type}`,
                        )
                      : environment.type}
                  </Badge>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    disabled={!canEdit}
                    onClick={() =>
                      setEditing({
                        id: environment.id,
                        values: {
                          name: environment.name,
                          type: isProjectEnvironmentType(environment.type)
                            ? environment.type
                            : "other",
                          url: environment.url ?? "",
                          username: environment.username ?? "",
                          password: environment.password ?? "",
                          note: environment.note ?? "",
                        },
                      })
                    }
                    size="icon-sm"
                    type="button"
                    variant="ghost"
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    disabled={!canEdit}
                    onClick={() => setPendingDeleteId(environment.id)}
                    size="icon-sm"
                    type="button"
                    variant="ghost"
                  >
                    <Trash2 className="size-3.5 text-destructive" />
                  </Button>
                </div>
              </div>

              <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-3">
                <EnvironmentField
                  label={t("settings:projectInfo.fields.environmentUrl")}
                >
                  {environment.url ? (
                    <a
                      className="inline-flex items-center gap-1 text-foreground underline underline-offset-2"
                      href={environment.url}
                      rel="noreferrer noopener"
                      target="_blank"
                    >
                      <span className="truncate">{environment.url}</span>
                      <ExternalLink className="size-3 shrink-0" />
                    </a>
                  ) : null}
                </EnvironmentField>
                <EnvironmentField
                  label={t("settings:projectInfo.fields.environmentUsername")}
                >
                  {environment.username}
                </EnvironmentField>
                <EnvironmentField
                  label={t("settings:projectInfo.fields.environmentPassword")}
                >
                  {environment.password ? (
                    <span className="font-mono">{environment.password}</span>
                  ) : null}
                </EnvironmentField>
              </dl>

              {environment.note ? (
                <p className="whitespace-pre-wrap text-xs text-muted-foreground">
                  {environment.note}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-md border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
          {t("settings:projectInfo.environmentsEmpty")}
        </p>
      )}

      <ProjectEnvironmentFormDialog
        initialValues={editing?.values ?? emptyEnvironmentValues}
        isEditing={Boolean(editing?.id)}
        isSubmitting={isCreating || isUpdating}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        onSubmit={handleSubmit}
        open={Boolean(editing)}
      />

      <AlertDialog
        onOpenChange={(open) => {
          if (!open) setPendingDeleteId(null);
        }}
        open={Boolean(pendingDeleteId)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("settings:projectInfo.deleteEnvironment.title")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("settings:projectInfo.deleteEnvironment.description")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              onClick={() => setPendingDeleteId(null)}
              type="button"
              variant="ghost"
            >
              {t("common:actions.cancel")}
            </Button>
            <Button
              disabled={isDeleting}
              onClick={handleDelete}
              type="button"
              variant="destructive"
            >
              {t("common:actions.delete")}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function EnvironmentField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const { t } = useTranslation();

  return (
    <div className="min-w-0 space-y-0.5">
      <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="truncate text-xs text-foreground">
        {children || (
          <span className="text-muted-foreground">
            {t("settings:projectInfo.notSet")}
          </span>
        )}
      </dd>
    </div>
  );
}

export default ProjectEnvironmentsSettings;
