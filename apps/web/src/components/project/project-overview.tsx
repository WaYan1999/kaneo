import {
  Check,
  Copy,
  ExternalLink,
  GitBranch,
  HardDrive,
  Server,
} from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { MarkdownRenderer } from "@/components/public-project/markdown-renderer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsPanel, TabsTrigger } from "@/components/ui/tabs";
import icons from "@/constants/project-icons";
import { normalizeRepositoryType } from "@/constants/project-repository-types";
import useGetProject from "@/hooks/queries/project/use-get-project";
import useGetProjectEnvironments from "@/hooks/queries/project/use-get-project-environments";
import { copyToClipboard } from "@/lib/copy-to-clipboard";
import { toast } from "@/lib/toast";

type ProjectOverviewProps = {
  projectId: string;
  workspaceId: string;
};

function ProjectOverview({ projectId, workspaceId }: ProjectOverviewProps) {
  const { t } = useTranslation();
  const { data: project } = useGetProject({ id: projectId, workspaceId });
  const { data: environments, isLoading: isLoadingEnvironments } =
    useGetProjectEnvironments({ projectId });

  const repositoryType = normalizeRepositoryType(project?.repositoryType);
  const isSvn = repositoryType === "svn";
  const ProjectIcon =
    icons[(project?.icon ?? "Layout") as keyof typeof icons] || icons.Layout;

  const repositoryUrl = project?.repositoryUrl ?? "";
  const repositorySshUrl = isSvn ? "" : (project?.repositorySshUrl ?? "");
  // Branch and trunk path occupy the same column; only the label differs.
  const repositoryRef = project?.repositoryBranch ?? "";
  const repositoryRemote = isSvn ? "" : (project?.repositoryRemoteName ?? "");

  // The toggle offers only test vs production, while an environment can also be
  // development/staging/other. Grouping everything non-production under "test"
  // keeps those rows reachable instead of silently hiding them.
  const environmentsBySlot = {
    test: (environments ?? []).filter((row) => row.type !== "production"),
    production: (environments ?? []).filter((row) => row.type === "production"),
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 p-5 sm:p-6">
      <Card>
        <CardHeader className="gap-3">
          <div className="flex items-start gap-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border bg-muted/60 text-foreground">
              <ProjectIcon className="size-5" />
            </span>
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="truncate">{project?.name}</CardTitle>
                {project?.slug ? (
                  <Badge size="sm" variant="outline">
                    {project.slug}
                  </Badge>
                ) : null}
                <Badge size="sm" variant="secondary">
                  {t(`settings:projectInfo.repositoryTypes.${repositoryType}`)}
                </Badge>
              </div>
              {repositoryUrl ? (
                <div className="flex min-w-0 items-center gap-2">
                  <GitBranch className="size-3.5 shrink-0 text-muted-foreground" />
                  <CopyableValue isLink value={repositoryUrl} />
                  {repositoryRef ? (
                    <Badge size="sm" variant="outline">
                      {repositoryRef}
                    </Badge>
                  ) : null}
                  {repositoryRemote ? (
                    <Badge size="sm" variant="outline">
                      {repositoryRemote}
                    </Badge>
                  ) : null}
                </div>
              ) : null}

              {repositorySshUrl ? (
                <div className="flex min-w-0 items-center gap-2">
                  <span className="w-3.5 shrink-0" />
                  <CopyableValue isMonospace value={repositorySshUrl} />
                </div>
              ) : null}

              <CardDescription className="whitespace-pre-wrap">
                {project?.description ||
                  t("settings:projectInfo.overview.descriptionEmpty")}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Tabs defaultValue="test">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">
              {t("settings:projectInfo.environmentsTitle")}
            </CardTitle>
            <CardAction className="-my-1 items-center">
              <TabsList className="gap-2 bg-sidebar">
                {(["test", "production"] as const).map((slot) => (
                  <TabsTrigger
                    className="[&[data-state=active]]:rounded-md [&[data-state=active]]:border [&[data-state=active]]:border-border [&[data-state=active]]:bg-card"
                    key={slot}
                    value={slot}
                  >
                    {t(`settings:projectInfo.serverInfoSlots.${slot}`)}
                  </TabsTrigger>
                ))}
              </TabsList>
            </CardAction>
          </CardHeader>
          <CardContent className="px-0">
            {isLoadingEnvironments ? (
              <p className="px-6 text-xs text-muted-foreground">
                {t("settings:projectInfo.loading")}
              </p>
            ) : (
              (["test", "production"] as const).map((slot) => (
                <TabsPanel key={slot} value={slot}>
                  <EnvironmentTable rows={environmentsBySlot[slot]} />
                </TabsPanel>
              ))
            )}
          </CardContent>
        </Card>
      </Tabs>

      {/* Tabs wraps the Card rather than sitting inside it: CardHeader's and
          CardPanel's compact spacing keys off `[data-slot=card] > …`, so any
          wrapper between them and the Card restores the loose default padding. */}
      <Tabs defaultValue="test">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">
              {t("settings:projectInfo.serverInfoTitle")}
            </CardTitle>
            <CardDescription className="text-xs">
              {t("settings:projectInfo.overview.serverInfoCopyHint")}
            </CardDescription>
            {/* CardAction drives CardHeader's grid into `1fr auto`, which is how
                this design system parks a control on the header's right edge. */}
            <CardAction className="-my-1 items-center">
              <TabsList className="gap-2 bg-sidebar">
                {(["test", "production"] as const).map((slot) => (
                  <TabsTrigger
                    className="[&[data-state=active]]:rounded-md [&[data-state=active]]:border [&[data-state=active]]:border-border [&[data-state=active]]:bg-card"
                    key={slot}
                    value={slot}
                  >
                    {t(`settings:projectInfo.serverInfoSlots.${slot}`)}
                  </TabsTrigger>
                ))}
              </TabsList>
            </CardAction>
          </CardHeader>
          <CardContent>
            <TabsPanel value="test">
              <ServerInfoPane content={project?.serverInfoTest ?? ""} />
            </TabsPanel>
            <TabsPanel value="production">
              <ServerInfoPane content={project?.serverInfoProduction ?? ""} />
            </TabsPanel>
          </CardContent>
        </Card>
      </Tabs>
    </div>
  );
}

type ProjectEnvironmentRow = {
  id: string;
  name: string;
  url: string | null;
  username: string | null;
  password: string | null;
  note: string | null;
};

function EnvironmentTable({ rows }: { rows: ProjectEnvironmentRow[] }) {
  const { t } = useTranslation();

  if (rows.length === 0) {
    return (
      <div className="px-6">
        <InlineEmpty
          description={t("settings:projectInfo.overview.environmentsEmptyHint")}
          icon={<Server />}
          title={t("settings:projectInfo.overview.environmentsEmpty")}
        />
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="pl-6 font-medium text-foreground">
            {t("settings:projectInfo.fields.environmentName")}
          </TableHead>
          <TableHead className="font-medium text-foreground">
            {t("settings:projectInfo.fields.environmentUrl")}
          </TableHead>
          <TableHead className="font-medium text-foreground">
            {t("settings:projectInfo.fields.environmentUsername")}
          </TableHead>
          <TableHead className="pr-6 font-medium text-foreground">
            {t("settings:projectInfo.fields.environmentPassword")}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell className="max-w-40 pl-6 align-top">
              <span className="block truncate font-medium">{row.name}</span>
              {row.note ? (
                <p className="mt-1 whitespace-pre-wrap text-[11px] leading-relaxed text-muted-foreground">
                  {row.note}
                </p>
              ) : null}
            </TableCell>
            <TableCell className="max-w-56 align-top">
              <CopyableValue isLink value={row.url ?? ""} />
            </TableCell>
            <TableCell className="max-w-36 align-top">
              <CopyableValue value={row.username ?? ""} />
            </TableCell>
            <TableCell className="max-w-44 pr-6 align-top">
              <CopyableValue isMonospace value={row.password ?? ""} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function ServerInfoPane({ content }: { content: string }) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);

  // The document is rendered Markdown, so there is no element of our own to hang
  // a copy button on. The listener is attached to the container imperatively
  // rather than as a JSX handler: this augments renderer-produced DOM instead of
  // turning the wrapper into a widget, and it keeps the text selectable so
  // Ctrl/Cmd+C stays the equivalent path for keyboard users.
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      // Links keep their navigation; copying would swallow the click.
      if (!target || target.closest("a")) return;

      // Resolve to the smallest sensible unit: an inline code span when there is
      // one (that is how credentials are written), otherwise the whole cell.
      const unit = target.closest("code") ?? target.closest("td");
      const text = unit?.textContent?.trim();
      if (!text) return;

      void copyToClipboard(text).then((copied) => {
        if (copied) toast.success(t("settings:projectInfo.toast.valueCopied"));
      });
    };

    node.addEventListener("click", handleClick);
    return () => node.removeEventListener("click", handleClick);
  }, [t]);

  if (!content) {
    return (
      <InlineEmpty
        description={t("settings:projectInfo.overview.serverInfoEmptyHint")}
        icon={<HardDrive />}
        title={t("settings:projectInfo.overview.serverInfoEmpty")}
      />
    );
  }

  return (
    <div
      className="[&_code]:cursor-pointer [&_code]:transition-colors hover:[&_code]:bg-accent [&_td]:cursor-pointer [&_td]:transition-colors hover:[&_td]:bg-accent/40"
      ref={containerRef}
    >
      <MarkdownRenderer content={content} />
    </div>
  );
}

function InlineEmpty({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Empty className="rounded-xl border border-dashed p-8 md:p-8">
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle className="text-sm">{title}</EmptyTitle>
        <EmptyDescription className="text-xs">{description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

function CopyableValue({
  value,
  isLink = false,
  isMonospace = false,
}: {
  value: string;
  isLink?: boolean;
  isMonospace?: boolean;
}) {
  const { t } = useTranslation();
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    const copied = await copyToClipboard(value);
    if (!copied) return;

    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1500);
  };

  if (!value) {
    return (
      <span className="text-xs text-muted-foreground">
        {t("settings:projectInfo.notSet")}
      </span>
    );
  }

  const linkable = isLink && /^https?:\/\//i.test(value);

  return (
    // `group` keeps the copy affordance out of the way until the row is hovered,
    // so a dense table does not read as a wall of icons.
    <span className="group/value flex min-w-0 items-center gap-1">
      {linkable ? (
        <a
          className="min-w-0 truncate text-sm text-foreground decoration-border underline-offset-4 hover:underline"
          href={value}
          rel="noreferrer noopener"
          target="_blank"
          title={value}
        >
          {value}
        </a>
      ) : (
        <span
          className={
            isMonospace
              ? "min-w-0 truncate font-mono text-sm text-foreground"
              : "min-w-0 truncate text-sm text-foreground"
          }
          title={value}
        >
          {value}
        </span>
      )}
      {linkable ? (
        <ExternalLink className="size-3 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/value:opacity-100" />
      ) : null}
      <Button
        aria-label={t("settings:projectInfo.actions.copy")}
        className="shrink-0 opacity-0 transition-opacity focus-visible:opacity-100 group-hover/value:opacity-100"
        onClick={handleCopy}
        size="icon-xs"
        type="button"
        variant="ghost"
      >
        {isCopied ? <Check className="size-3" /> : <Copy className="size-3" />}
      </Button>
    </span>
  );
}

export default ProjectOverview;
