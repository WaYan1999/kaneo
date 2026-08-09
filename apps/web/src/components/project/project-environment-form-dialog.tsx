import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod/v4";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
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
import { Textarea } from "@/components/ui/textarea";
import {
  PROJECT_ENVIRONMENT_TYPES,
  type ProjectEnvironmentType,
} from "@/constants/project-environment-types";

export type ProjectEnvironmentFormValues = {
  name: string;
  type: ProjectEnvironmentType;
  url: string;
  username: string;
  password: string;
  note: string;
};

export const emptyEnvironmentValues: ProjectEnvironmentFormValues = {
  name: "",
  type: "test",
  url: "",
  username: "",
  password: "",
  note: "",
};

type ProjectEnvironmentFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialValues: ProjectEnvironmentFormValues;
  isEditing: boolean;
  isSubmitting: boolean;
  onSubmit: (values: ProjectEnvironmentFormValues) => Promise<void>;
};

function ProjectEnvironmentFormDialog({
  open,
  onOpenChange,
  initialValues,
  isEditing,
  isSubmitting,
  onSubmit,
}: ProjectEnvironmentFormDialogProps) {
  const { t } = useTranslation();

  const schema = useMemo(
    () =>
      z.object({
        name: z
          .string()
          .trim()
          .min(1, t("settings:projectInfo.validation.environmentNameRequired")),
        type: z.enum(PROJECT_ENVIRONMENT_TYPES),
        url: z
          .string()
          .trim()
          .refine(
            (value) => value === "" || /^https?:\/\//i.test(value),
            t("settings:projectInfo.validation.urlInvalid"),
          ),
        username: z.string(),
        password: z.string(),
        note: z.string(),
      }),
    [t],
  );

  const form = useForm<ProjectEnvironmentFormValues>({
    resolver: standardSchemaResolver(schema),
    mode: "onChange",
    defaultValues: initialValues,
  });

  useEffect(() => {
    if (open) {
      form.reset(initialValues);
    }
  }, [open, initialValues, form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit(values);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditing
              ? t("settings:projectInfo.environmentDialog.editTitle")
              : t("settings:projectInfo.environmentDialog.createTitle")}
          </DialogTitle>
          <DialogDescription>
            {t("settings:projectInfo.environmentDialog.description")}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form className="space-y-4 px-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("settings:projectInfo.fields.environmentName")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder={t(
                          "settings:projectInfo.placeholders.environmentName",
                        )}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("settings:projectInfo.fields.environmentType")}
                    </FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={(value) =>
                        field.onChange(value as ProjectEnvironmentType)
                      }
                    >
                      <SelectTrigger className="w-full">
                        <span className="truncate">
                          {t(
                            `settings:projectInfo.environmentTypes.${field.value}`,
                          )}
                        </span>
                      </SelectTrigger>
                      <SelectContent
                        align="start"
                        alignItemWithTrigger={false}
                        className="w-(--anchor-width)"
                        side="bottom"
                        sideOffset={6}
                      >
                        {PROJECT_ENVIRONMENT_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {t(`settings:projectInfo.environmentTypes.${type}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("settings:projectInfo.fields.environmentUrl")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="https://app.example.com"
                      type="url"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("settings:projectInfo.fields.environmentUsername")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        autoComplete="off"
                        placeholder={t(
                          "settings:projectInfo.placeholders.environmentUsername",
                        )}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("settings:projectInfo.fields.environmentPassword")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        autoComplete="off"
                        placeholder={t(
                          "settings:projectInfo.placeholders.environmentPassword",
                        )}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("settings:projectInfo.fields.environmentNote")}
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      className="min-h-20"
                      placeholder={t(
                        "settings:projectInfo.placeholders.environmentNote",
                      )}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="px-0">
              <Button
                onClick={() => onOpenChange(false)}
                type="button"
                variant="ghost"
              >
                {t("common:actions.cancel")}
              </Button>
              <Button disabled={isSubmitting} type="submit">
                {isEditing
                  ? t("settings:projectInfo.actions.save")
                  : t("settings:projectInfo.actions.addEnvironment")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default ProjectEnvironmentFormDialog;
