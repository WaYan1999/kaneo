import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod/v4";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import {
  isValidRepositoryUrl,
  normalizeRepositoryType,
  PROJECT_REPOSITORY_TYPES,
  type ProjectRepositoryType,
} from "@/constants/project-repository-types";
import useUpdateProject from "@/hooks/mutations/project/use-update-project";
import { toast } from "@/lib/toast";

type ProjectRepositoryFormValues = {
  repositoryType: ProjectRepositoryType;
  repositoryUrl: string;
  repositorySshUrl: string;
  repositoryRemoteName: string;
  repositoryBranch: string;
};

type ProjectRepositorySettingsProps = {
  canEdit: boolean;
  project: {
    id: string;
    name: string;
    slug: string;
    icon: string | null;
    description: string | null;
    isPublic: boolean | null;
    repositoryType: string | null;
    repositoryUrl: string | null;
    repositorySshUrl: string | null;
    repositoryRemoteName: string | null;
    repositoryBranch: string | null;
  };
  workspaceId: string;
};

function ProjectRepositorySettings({
  canEdit,
  project,
  workspaceId,
}: ProjectRepositorySettingsProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { mutateAsync: updateProject, isPending } = useUpdateProject();

  const schema = useMemo(
    () =>
      z
        .object({
          repositoryType: z.enum(PROJECT_REPOSITORY_TYPES),
          repositoryUrl: z.string().trim(),
          repositorySshUrl: z.string().trim(),
          repositoryRemoteName: z.string().trim(),
          repositoryBranch: z.string().trim(),
        })
        .refine(
          (values) =>
            isValidRepositoryUrl(values.repositoryUrl, values.repositoryType),
          {
            path: ["repositoryUrl"],
            error: t("settings:projectInfo.validation.repositoryUrlInvalid"),
          },
        ),
    [t],
  );

  const defaultValues = useMemo<ProjectRepositoryFormValues>(
    () => ({
      repositoryType: normalizeRepositoryType(project.repositoryType),
      repositoryUrl: project.repositoryUrl ?? "",
      repositorySshUrl: project.repositorySshUrl ?? "",
      repositoryRemoteName: project.repositoryRemoteName ?? "",
      repositoryBranch: project.repositoryBranch ?? "",
    }),
    [
      project.repositoryType,
      project.repositoryUrl,
      project.repositorySshUrl,
      project.repositoryRemoteName,
      project.repositoryBranch,
    ],
  );

  const form = useForm<ProjectRepositoryFormValues>({
    resolver: standardSchemaResolver(schema),
    mode: "onChange",
    defaultValues,
  });

  const isDirty = form.formState.isDirty;
  const repositoryType = form.watch("repositoryType");
  const isSvn = repositoryType === "svn";

  useEffect(() => {
    // A background refetch must not discard edits the user is still typing.
    if (isDirty) return;
    form.reset(defaultValues);
  }, [defaultValues, form, isDirty]);

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      await updateProject({
        id: project.id,
        name: project.name,
        slug: project.slug,
        icon: project.icon ?? "Layout",
        description: project.description ?? "",
        isPublic: Boolean(project.isPublic),
        ...values,
        // Remote name and SSH URL are Git-only concepts; clear them when the
        // project is tracked in Subversion so stale values cannot resurface.
        repositorySshUrl:
          values.repositoryType === "svn" ? "" : values.repositorySshUrl,
        repositoryRemoteName:
          values.repositoryType === "svn" ? "" : values.repositoryRemoteName,
      });

      form.reset(values);
      await queryClient.invalidateQueries({
        queryKey: ["projects", workspaceId, project.id],
      });
      toast.success(t("settings:projectInfo.toast.repositorySaved"));
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t("settings:projectInfo.toast.repositorySaveError"),
      );
    }
  });

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-md font-medium">
          {t("settings:projectInfo.repositoryTitle")}
        </h2>
        <p className="text-xs text-muted-foreground">
          {t("settings:projectInfo.repositorySubtitle")}
        </p>
      </div>

      <Form {...form}>
        <form
          className="space-y-4 rounded-md border border-border bg-sidebar p-4"
          onSubmit={handleSubmit}
        >
          <FormField
            control={form.control}
            name="repositoryType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  {t("settings:projectInfo.fields.repositoryType")}
                </FormLabel>
                <Select
                  disabled={!canEdit}
                  value={field.value}
                  onValueChange={(value) =>
                    field.onChange(value as ProjectRepositoryType)
                  }
                >
                  <SelectTrigger className="w-full sm:w-56">
                    <span className="truncate">
                      {t(`settings:projectInfo.repositoryTypes.${field.value}`)}
                    </span>
                  </SelectTrigger>
                  <SelectContent
                    align="start"
                    alignItemWithTrigger={false}
                    className="w-(--anchor-width)"
                    side="bottom"
                    sideOffset={6}
                  >
                    {PROJECT_REPOSITORY_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {t(`settings:projectInfo.repositoryTypes.${type}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="repositoryUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  {t("settings:projectInfo.fields.repositoryUrl")}
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    disabled={!canEdit}
                    placeholder={
                      isSvn
                        ? "svn://svn.example.com/example"
                        : "https://github.com/acme/example"
                    }
                  />
                </FormControl>
                <FormDescription>
                  {isSvn
                    ? t("settings:projectInfo.hints.repositoryUrlSvn")
                    : t("settings:projectInfo.hints.repositoryUrl")}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {isSvn ? null : (
            <FormField
              control={form.control}
              name="repositorySshUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("settings:projectInfo.fields.repositorySshUrl")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      disabled={!canEdit}
                      placeholder="git@github.com:acme/example.git"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {isSvn ? null : (
              <FormField
                control={form.control}
                name="repositoryRemoteName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("settings:projectInfo.fields.repositoryRemoteName")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        disabled={!canEdit}
                        placeholder="origin"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="repositoryBranch"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {isSvn
                      ? t("settings:projectInfo.fields.repositoryTrunkPath")
                      : t("settings:projectInfo.fields.repositoryBranch")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      disabled={!canEdit}
                      placeholder={isSvn ? "trunk" : "main"}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex justify-end">
            <Button
              disabled={!canEdit || isPending || !isDirty}
              size="sm"
              type="submit"
            >
              {t("settings:projectInfo.actions.save")}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

export default ProjectRepositorySettings;
