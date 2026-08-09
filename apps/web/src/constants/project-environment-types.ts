export const PROJECT_ENVIRONMENT_TYPES = [
  "development",
  "test",
  "staging",
  "production",
  "other",
] as const;

export type ProjectEnvironmentType = (typeof PROJECT_ENVIRONMENT_TYPES)[number];

export function isProjectEnvironmentType(
  value: string,
): value is ProjectEnvironmentType {
  return (PROJECT_ENVIRONMENT_TYPES as readonly string[]).includes(value);
}
