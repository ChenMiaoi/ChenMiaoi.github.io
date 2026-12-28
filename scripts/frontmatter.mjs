import { dump, load } from "js-yaml";

const FRONTMATTER_RE =
	/^(?:\uFEFF)?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;
const EMPTY_FRONTMATTER_RE = /^(?:\uFEFF)?---[ \t]*\r?\n---[ \t]*(?:\r?\n|$)/;

/**
 * Parse YAML frontmatter from a Markdown string using js-yaml's safe default schema.
 * Executable tags such as !!js/function are rejected by default.
 */
export function parseFrontmatter(source) {
	const text = String(source ?? "");
	const emptyMatch = EMPTY_FRONTMATTER_RE.exec(text);
	if (emptyMatch) {
		return { data: {}, content: text.slice(emptyMatch[0].length) };
	}
	const match = FRONTMATTER_RE.exec(text);
	if (!match) {
		return { data: {}, content: text };
	}
	const parsed = load(match[1]);
	const data =
		parsed && typeof parsed === "object" && !Array.isArray(parsed)
			? parsed
			: {};
	return { data, content: text.slice(match[0].length) };
}

/**
 * Serialize content and frontmatter object into Markdown with YAML frontmatter.
 */
export function stringifyFrontmatter(content, data) {
	const body = String(content ?? "");
	const keys = data && typeof data === "object" ? Object.keys(data) : [];
	if (keys.length === 0) return body;
	const yaml = dump(data, { lineWidth: -1, noRefs: true });
	const normalizedBody = body.startsWith("\n") ? body : `\n${body}`;
	return `---\n${yaml}---${normalizedBody}`;
}
