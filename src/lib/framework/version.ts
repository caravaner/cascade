/**
 * The framework version is pinned into every risk profile.
 *
 * Stored profiles remain interpretable after the question set or rule set
 * changes: a profile records which version of the framework produced it, so a
 * rating from an older version is never silently re-read under new rules.
 *
 * Bump the minor version when questions or rules change; bump the major
 * version when a change would alter the meaning of an existing rating.
 */
export const FRAMEWORK_VERSION = '1.0.0';
