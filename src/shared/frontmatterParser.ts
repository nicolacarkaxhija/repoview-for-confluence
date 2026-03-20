import yaml from 'js-yaml';

export interface FrontmatterResult {
  /** Parsed YAML frontmatter key-value pairs. Empty object if none present or malformed. */
  data: Record<string, unknown>;
  /** Markdown body with the frontmatter block stripped. */
  body: string;
}

/**
 * Split YAML frontmatter from Markdown body.
 *
 * Rules:
 * - File must begin exactly with `---\n` or `---\r\n`
 * - The closing `---` must appear at the start of a line
 * - Empty frontmatter block is allowed (returns `data: {}`)
 * - Malformed YAML returns `{ data: {}, body: raw }` (no throw)
 */
export function parseFrontmatter(raw: string): FrontmatterResult {
  // Must start exactly with --- on the first line
  if (!raw.startsWith('---\n') && !raw.startsWith('---\r\n')) {
    return { data: {}, body: raw };
  }

  // Position immediately after the opening ---\n (or ---\r\n)
  const afterOpening = raw.indexOf('\n') + 1;

  // Find the closing --- at the start of any subsequent line
  const closingMatch = /^---[ \t]*(\r?\n|$)/m.exec(raw.slice(afterOpening));
  if (!closingMatch) {
    return { data: {}, body: raw };
  }

  const yamlText = raw.slice(afterOpening, afterOpening + closingMatch.index);
  const body = raw.slice(afterOpening + closingMatch.index + closingMatch[0].length);

  // Empty frontmatter block — return empty data, not an error
  if (!yamlText.trim()) {
    return { data: {}, body };
  }

  try {
    const parsed = yaml.load(yamlText);
    const data =
      parsed !== null && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    return { data, body };
  } catch {
    // Malformed YAML — degrade gracefully, treat whole file as body
    return { data: {}, body: raw };
  }
}
