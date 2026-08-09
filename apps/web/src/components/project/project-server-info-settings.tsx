import { useQueryClient } from "@tanstack/react-query";
import { Check, Copy, Download, Eye, PencilLine, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { MarkdownRenderer } from "@/components/public-project/markdown-renderer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import useUpdateProject from "@/hooks/mutations/project/use-update-project";
import { cn } from "@/lib/cn";
import { copyToClipboard } from "@/lib/copy-to-clipboard";
import { toast } from "@/lib/toast";

const MARKDOWN_TEMPLATE = `| 名称 | 主机 | 端口 | 账号 | 密码 |
| --- | --- | --- | --- | --- |
|  |  |  |  |  |
`;

type ServerInfoSlot = "test" | "production";

type ProjectServerInfoSettingsProps = {
  canEdit: boolean;
  project: {
    id: string;
    name: string;
    slug: string;
    icon: string | null;
    description: string | null;
    isPublic: boolean | null;
    serverInfoTest: string | null;
    serverInfoProduction: string | null;
  };
  workspaceId: string;
};

function ProjectServerInfoSettings({
  canEdit,
  project,
  workspaceId,
}: ProjectServerInfoSettingsProps) {
  const { t } = useTranslation();
  const [slot, setSlot] = useState<ServerInfoSlot>("test");

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-md font-medium">
          {t("settings:projectInfo.serverInfoTitle")}
        </h2>
        <p className="text-xs text-muted-foreground">
          {t("settings:projectInfo.serverInfoSubtitle")}
        </p>
      </div>

      <div className="inline-flex h-8 items-center gap-0.5 rounded-lg border border-border/80 bg-background p-0.5">
        {(["test", "production"] as const).map((value) => (
          <Button
            className={cn(
              "h-6 rounded-md px-2.5 text-xs",
              slot !== value && "text-muted-foreground",
            )}
            key={value}
            onClick={() => setSlot(value)}
            size="xs"
            type="button"
            variant={slot === value ? "secondary" : "ghost"}
          >
            {t(`settings:projectInfo.serverInfoSlots.${value}`)}
          </Button>
        ))}
      </div>

      {/* Keyed so switching tabs starts each editor from its own saved value
          instead of carrying the other slot's draft across. */}
      <ServerInfoEditor
        canEdit={canEdit}
        key={slot}
        project={project}
        slot={slot}
        workspaceId={workspaceId}
      />
    </div>
  );
}

function ServerInfoEditor({
  canEdit,
  project,
  slot,
  workspaceId,
}: ProjectServerInfoSettingsProps & { slot: ServerInfoSlot }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { mutateAsync: updateProject, isPending } = useUpdateProject();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const savedValue =
    (slot === "test" ? project.serverInfoTest : project.serverInfoProduction) ??
    "";

  // `null` means "no local edits": the editor mirrors the server value, so a
  // background refetch shows through instead of being mistaken for a draft.
  const [draft, setDraft] = useState<string | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const value = draft ?? savedValue;
  const isDirty = draft !== null && draft !== savedValue;

  const handleSave = async () => {
    try {
      await updateProject({
        id: project.id,
        name: project.name,
        slug: project.slug,
        icon: project.icon ?? "Layout",
        description: project.description ?? "",
        isPublic: Boolean(project.isPublic),
        // Only the edited slot is sent; the other keeps whatever is stored.
        ...(slot === "test"
          ? { serverInfoTest: value }
          : { serverInfoProduction: value }),
      });

      setDraft(null);
      await queryClient.invalidateQueries({
        queryKey: ["projects", workspaceId, project.id],
      });
      toast.success(t("settings:projectInfo.toast.serverInfoSaved"));
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t("settings:projectInfo.toast.serverInfoSaveError"),
      );
    }
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;

    try {
      const text = await file.text();
      // Replacing rather than appending keeps the imported document faithful to
      // the file; the user can still undo by leaving without saving.
      setDraft(text);
      setIsPreviewing(false);
      toast.success(t("settings:projectInfo.toast.serverInfoImported"));
    } catch {
      toast.error(t("settings:projectInfo.toast.serverInfoImportError"));
    }
  };

  const handleCopy = async () => {
    const copied = await copyToClipboard(value);
    if (!copied) {
      toast.error(t("settings:projectInfo.toast.copyFailed"));
      return;
    }

    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1500);
  };

  const handleDownload = () => {
    const blob = new Blob([value], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${project.slug || project.name || "project"}-${slot}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-3 rounded-md border border-border bg-sidebar p-4">
      <div className="flex justify-end">
        <Button
          disabled={!value}
          onClick={() => setIsPreviewing((current) => !current)}
          size="sm"
          type="button"
          variant="outline"
        >
          {isPreviewing ? (
            <PencilLine className="size-3.5" />
          ) : (
            <Eye className="size-3.5" />
          )}
          {isPreviewing
            ? t("settings:projectInfo.actions.edit")
            : t("settings:projectInfo.actions.preview")}
        </Button>
      </div>

      {isPreviewing ? (
        <div className="min-h-40 rounded-md border border-border bg-background p-3">
          <MarkdownRenderer content={value} />
        </div>
      ) : (
        <Textarea
          className="min-h-64 font-mono text-xs"
          disabled={!canEdit}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={t("settings:projectInfo.placeholders.serverInfo")}
          value={value}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <input
            accept=".md,.markdown,text/markdown,text/plain"
            className="hidden"
            onChange={(event) => {
              void handleImportFile(event.target.files?.[0]);
              // Reset so picking the same file twice fires change again.
              event.target.value = "";
            }}
            ref={fileInputRef}
            type="file"
          />
          <Button
            disabled={!canEdit}
            onClick={() => fileInputRef.current?.click()}
            size="sm"
            type="button"
            variant="outline"
          >
            <Upload className="size-3.5" />
            {t("settings:projectInfo.actions.importMarkdown")}
          </Button>
          <Button
            disabled={!canEdit || Boolean(value)}
            onClick={() => setDraft(MARKDOWN_TEMPLATE)}
            size="sm"
            type="button"
            variant="ghost"
          >
            {t("settings:projectInfo.actions.insertTemplate")}
          </Button>
          <Button
            disabled={!value}
            onClick={handleCopy}
            size="sm"
            type="button"
            variant="ghost"
          >
            {isCopied ? (
              <Check className="size-3.5" />
            ) : (
              <Copy className="size-3.5" />
            )}
            {t("settings:projectInfo.actions.copyMarkdown")}
          </Button>
          <Button
            disabled={!value}
            onClick={handleDownload}
            size="sm"
            type="button"
            variant="ghost"
          >
            <Download className="size-3.5" />
            {t("settings:projectInfo.actions.downloadMarkdown")}
          </Button>
        </div>

        <Button
          disabled={!canEdit || isPending || !isDirty}
          onClick={handleSave}
          size="sm"
          type="button"
        >
          {t("settings:projectInfo.actions.save")}
        </Button>
      </div>
    </div>
  );
}

export default ProjectServerInfoSettings;
