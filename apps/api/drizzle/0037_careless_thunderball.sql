CREATE TABLE "project_environment" (
	"id" text PRIMARY KEY NOT NULL,
	"project_id" text NOT NULL,
	"name" text NOT NULL,
	"type" text DEFAULT 'other' NOT NULL,
	"url" text,
	"username" text,
	"password" text,
	"note" text,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN "repository_url" text;--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN "repository_ssh_url" text;--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN "repository_remote_name" text;--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN "repository_branch" text;--> statement-breakpoint
ALTER TABLE "project_environment" ADD CONSTRAINT "project_environment_project_id_project_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
CREATE INDEX "project_environment_projectId_idx" ON "project_environment" USING btree ("project_id");