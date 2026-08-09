import { Hono } from "hono";
import { describeRoute, resolver, validator } from "hono-openapi";
import * as v from "valibot";
import { requireEntitlement } from "../billing/require-entitlement-middleware";
import {
  projectEnvironmentSchema,
  projectEnvironmentTypes,
  projectRepositoryTypes,
  projectSchema,
} from "../schemas";
import { requireWorkspacePermission } from "../utils/require-workspace-permission";
import { workspaceAccess } from "../utils/workspace-access-middleware";
import archiveProjectCtrl from "./controllers/archive-project";
import createProjectCtrl from "./controllers/create-project";
import createProjectEnvironmentCtrl from "./controllers/create-project-environment";
import deleteProjectCtrl from "./controllers/delete-project";
import deleteProjectEnvironmentCtrl from "./controllers/delete-project-environment";
import getProjectCtrl from "./controllers/get-project";
import getProjectEnvironmentsCtrl from "./controllers/get-project-environments";
import getProjectsCtrl from "./controllers/get-projects";
import unarchiveProjectCtrl from "./controllers/unarchive-project";
import updateProjectCtrl from "./controllers/update-project";
import updateProjectEnvironmentCtrl from "./controllers/update-project-environment";

const optionalText = v.optional(v.nullable(v.string()));

const environmentPayloadSchema = v.object({
  name: v.pipe(v.string(), v.trim(), v.minLength(1)),
  type: v.picklist(projectEnvironmentTypes),
  url: optionalText,
  username: optionalText,
  password: optionalText,
  note: optionalText,
});

const project = new Hono<{
  Variables: {
    userId: string;
    workspaceId: string;
  };
}>()
  .get(
    "/",
    describeRoute({
      operationId: "listProjects",
      tags: ["Projects"],
      description: "Get all projects in a workspace",
      responses: {
        200: {
          description: "List of projects with statistics",
          content: {
            "application/json": { schema: resolver(v.array(projectSchema)) },
          },
        },
      },
    }),
    validator(
      "query",
      v.object({
        workspaceId: v.string(),
        includeArchived: v.optional(v.string()),
      }),
    ),
    workspaceAccess.fromQuery(),
    async (c) => {
      const workspaceId = c.get("workspaceId");
      const { includeArchived } = c.req.valid("query");
      const projects = await getProjectsCtrl(
        workspaceId,
        includeArchived === "true",
      );
      return c.json(projects);
    },
  )
  .post(
    "/",
    describeRoute({
      operationId: "createProject",
      tags: ["Projects"],
      description: "Create a new project in a workspace",
      responses: {
        200: {
          description: "Project created successfully",
          content: {
            "application/json": { schema: resolver(projectSchema) },
          },
        },
      },
    }),
    validator(
      "json",
      v.object({
        name: v.string(),
        workspaceId: v.string(),
        icon: v.string(),
        slug: v.string(),
      }),
    ),
    workspaceAccess.fromBody(),
    requireWorkspacePermission({ project: ["create"] }),
    requireEntitlement,
    async (c) => {
      const { name, icon, slug } = c.req.valid("json");
      const workspaceId = c.get("workspaceId");
      const newProject = await createProjectCtrl(workspaceId, name, icon, slug);
      return c.json(newProject);
    },
  )
  .get(
    "/:id",
    describeRoute({
      operationId: "getProject",
      tags: ["Projects"],
      description: "Get a specific project by ID",
      responses: {
        200: {
          description: "Project details",
          content: {
            "application/json": { schema: resolver(projectSchema) },
          },
        },
      },
    }),
    validator("param", v.object({ id: v.string() })),
    workspaceAccess.fromProject(),
    async (c) => {
      const { id } = c.req.valid("param");
      const workspaceId = c.get("workspaceId");
      const projectData = await getProjectCtrl(id, workspaceId);
      return c.json(projectData);
    },
  )
  .put(
    "/:id",
    describeRoute({
      operationId: "updateProject",
      tags: ["Projects"],
      description: "Update an existing project",
      responses: {
        200: {
          description: "Project updated successfully",
          content: {
            "application/json": { schema: resolver(projectSchema) },
          },
        },
      },
    }),
    validator("param", v.object({ id: v.string() })),
    validator(
      "json",
      v.object({
        name: v.string(),
        icon: v.string(),
        slug: v.string(),
        description: v.string(),
        isPublic: v.boolean(),
        repositoryType: v.optional(v.picklist(projectRepositoryTypes)),
        repositoryUrl: optionalText,
        repositorySshUrl: optionalText,
        repositoryRemoteName: optionalText,
        repositoryBranch: optionalText,
        serverInfoTest: optionalText,
        serverInfoProduction: optionalText,
      }),
    ),
    workspaceAccess.fromProject(),
    requireWorkspacePermission({ project: ["update"] }),
    async (c) => {
      const { id } = c.req.valid("param");
      const payload = c.req.valid("json");
      const workspaceId = c.get("workspaceId");
      const updatedProject = await updateProjectCtrl({
        ...payload,
        id,
        workspaceId,
      });
      return c.json(updatedProject);
    },
  )
  .delete(
    "/:id",
    describeRoute({
      operationId: "deleteProject",
      tags: ["Projects"],
      description: "Delete a project by ID",
      responses: {
        200: {
          description: "Project deleted successfully",
          content: {
            "application/json": { schema: resolver(projectSchema) },
          },
        },
      },
    }),
    validator("param", v.object({ id: v.string() })),
    workspaceAccess.fromProject(),
    requireWorkspacePermission({ project: ["delete"] }),
    async (c) => {
      const { id } = c.req.valid("param");
      const workspaceId = c.get("workspaceId");
      const deletedProject = await deleteProjectCtrl(id, workspaceId);
      return c.json(deletedProject);
    },
  )
  .put(
    "/:id/archive",
    describeRoute({
      operationId: "archiveProject",
      tags: ["Projects"],
      description: "Archive a project by ID",
      responses: {
        200: {
          description: "Project archived successfully",
          content: {
            "application/json": { schema: resolver(projectSchema) },
          },
        },
      },
    }),
    validator("param", v.object({ id: v.string() })),
    workspaceAccess.fromProject(),
    requireWorkspacePermission({ project: ["update"] }),
    async (c) => {
      const { id } = c.req.valid("param");
      const workspaceId = c.get("workspaceId");
      const archivedProject = await archiveProjectCtrl(id, workspaceId);
      return c.json(archivedProject);
    },
  )
  .put(
    "/:id/unarchive",
    describeRoute({
      operationId: "unarchiveProject",
      tags: ["Projects"],
      description: "Unarchive a project by ID",
      responses: {
        200: {
          description: "Project unarchived successfully",
          content: {
            "application/json": { schema: resolver(projectSchema) },
          },
        },
      },
    }),
    validator("param", v.object({ id: v.string() })),
    workspaceAccess.fromProject(),
    requireWorkspacePermission({ project: ["update"] }),
    async (c) => {
      const { id } = c.req.valid("param");
      const workspaceId = c.get("workspaceId");
      const unarchivedProject = await unarchiveProjectCtrl(id, workspaceId);
      return c.json(unarchivedProject);
    },
  )
  .get(
    "/:id/environments",
    describeRoute({
      operationId: "listProjectEnvironments",
      tags: ["Projects"],
      description: "List the environments configured for a project",
      responses: {
        200: {
          description: "Project environments ordered by position",
          content: {
            "application/json": {
              schema: resolver(v.array(projectEnvironmentSchema)),
            },
          },
        },
      },
    }),
    validator("param", v.object({ id: v.string() })),
    workspaceAccess.fromProject(),
    async (c) => {
      const { id } = c.req.valid("param");
      const workspaceId = c.get("workspaceId");
      const environments = await getProjectEnvironmentsCtrl(id, workspaceId);
      return c.json(environments);
    },
  )
  .post(
    "/:id/environments",
    describeRoute({
      operationId: "createProjectEnvironment",
      tags: ["Projects"],
      description: "Create an environment for a project",
      responses: {
        200: {
          description: "Environment created successfully",
          content: {
            "application/json": { schema: resolver(projectEnvironmentSchema) },
          },
        },
      },
    }),
    validator("param", v.object({ id: v.string() })),
    validator("json", environmentPayloadSchema),
    workspaceAccess.fromProject(),
    requireWorkspacePermission({ project: ["update"] }),
    async (c) => {
      const { id } = c.req.valid("param");
      const payload = c.req.valid("json");
      const workspaceId = c.get("workspaceId");
      const environment = await createProjectEnvironmentCtrl(
        id,
        workspaceId,
        payload,
      );
      return c.json(environment);
    },
  )
  .put(
    "/:id/environments/:environmentId",
    describeRoute({
      operationId: "updateProjectEnvironment",
      tags: ["Projects"],
      description: "Update an environment of a project",
      responses: {
        200: {
          description: "Environment updated successfully",
          content: {
            "application/json": { schema: resolver(projectEnvironmentSchema) },
          },
        },
      },
    }),
    validator("param", v.object({ id: v.string(), environmentId: v.string() })),
    validator(
      "json",
      v.object({
        ...environmentPayloadSchema.entries,
        position: v.optional(v.number()),
      }),
    ),
    workspaceAccess.fromProject(),
    requireWorkspacePermission({ project: ["update"] }),
    async (c) => {
      const { id, environmentId } = c.req.valid("param");
      const payload = c.req.valid("json");
      const workspaceId = c.get("workspaceId");
      const environment = await updateProjectEnvironmentCtrl(
        id,
        workspaceId,
        environmentId,
        payload,
      );
      return c.json(environment);
    },
  )
  .delete(
    "/:id/environments/:environmentId",
    describeRoute({
      operationId: "deleteProjectEnvironment",
      tags: ["Projects"],
      description: "Delete an environment of a project",
      responses: {
        200: {
          description: "Environment deleted successfully",
          content: {
            "application/json": { schema: resolver(projectEnvironmentSchema) },
          },
        },
      },
    }),
    validator("param", v.object({ id: v.string(), environmentId: v.string() })),
    workspaceAccess.fromProject(),
    requireWorkspacePermission({ project: ["update"] }),
    async (c) => {
      const { id, environmentId } = c.req.valid("param");
      const workspaceId = c.get("workspaceId");
      const environment = await deleteProjectEnvironmentCtrl(
        id,
        workspaceId,
        environmentId,
      );
      return c.json(environment);
    },
  );

export default project;
