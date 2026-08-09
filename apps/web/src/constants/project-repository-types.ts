export const PROJECT_REPOSITORY_TYPES = ["git", "svn"] as const;

export type ProjectRepositoryType = (typeof PROJECT_REPOSITORY_TYPES)[number];

export function isProjectRepositoryType(
  value: string | null | undefined,
): value is ProjectRepositoryType {
  return (PROJECT_REPOSITORY_TYPES as readonly string[]).includes(value ?? "");
}

export function normalizeRepositoryType(
  value: string | null | undefined,
): ProjectRepositoryType {
  return isProjectRepositoryType(value) ? value : "git";
}

// Accepted URL schemes per VCS. SVN is commonly served over plain HTTP(S) as
// well as its own protocols, and Git repositories are just as often written in
// the scp-like `git@host:org/repo.git` form as with an explicit scheme.
const GIT_URL_PATTERN =
  /^(https?|git|ssh|git\+ssh):\/\/|^[\w.-]+@[\w.-]+:(?!\/\/)/i;
const SVN_URL_PATTERN = /^(https?|svn|svn\+ssh):\/\//i;

export function isValidRepositoryUrl(
  value: string,
  type: ProjectRepositoryType,
) {
  if (value === "") return true;

  return type === "svn"
    ? SVN_URL_PATTERN.test(value)
    : GIT_URL_PATTERN.test(value);
}
