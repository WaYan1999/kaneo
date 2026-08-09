-- Preserve documents written before server info was split per environment.
-- The old single field held one document covering every environment, so it is
-- carried over whole into the test slot rather than guessed apart; splitting it
-- is left to whoever wrote it.
UPDATE "project"
SET "server_info_test" = "server_info"
WHERE "server_info" IS NOT NULL
  AND "server_info_test" IS NULL;
--> statement-breakpoint
ALTER TABLE "project" DROP COLUMN "server_info";
