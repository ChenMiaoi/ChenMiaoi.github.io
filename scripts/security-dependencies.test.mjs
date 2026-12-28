import assert from "node:assert/strict";
import test from "node:test";
import { parseFrontmatter, stringifyFrontmatter } from "./frontmatter.mjs";

test("front matter retains Unicode, scalar values and Markdown through a round trip", () => {
	const data = {
		title: "安全更新 · 観測記録",
		published: "2026-10-22",
		draft: false,
		tags: ["Node.js", "Rust"],
	};
	const content = "\n# Example\n\nContent with **Markdown**.\n";
	const parsed = parseFrontmatter(stringifyFrontmatter(content, data));
	assert.deepEqual(parsed.data, data);
	assert.equal(parsed.content.trim(), content.trim());
	assert.throws(() =>
		parseFrontmatter("---\npayload: !!js/function 'function () {}'\n---\n"),
	);
});

test("front matter handles empty blocks, BOM and documents without front matter", () => {
	assert.deepEqual(parseFrontmatter("\uFEFF---\n---\nHello"), {
		data: {},
		content: "Hello",
	});
	assert.deepEqual(parseFrontmatter("# Plain markdown\n"), {
		data: {},
		content: "# Plain markdown\n",
	});
});
