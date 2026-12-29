import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createGitHubApi } from "./api.mjs";
import { syncContributions } from "./sync.mjs";
import { openStore } from "./store.mjs";
import { createContributionService } from "./service.mjs";

const date = "2026-10-04T00:00:00.000Z";
const nextDate = "2026-10-05T00:00:00.000Z";
const config = { account: "writer", repositories: ["example/public"] };
const url = "https://github.com/example/public/pull/1";
const detail = {
	url,
	kind: "pr",
	title: "Public change",
	body: "Hello<script>bad()</script>",
	author: "writer",
	updatedAt: date,
	state: "open",
	sha: null,
	files: [],
	filesComplete: true,
	comments: [],
	commentsTotal: 0,
	references: [],
	stats: { files: 0, additions: 0, deletions: 0 },
};
const seed = {
	version: 1,
	activity: {
		...config,
		syncedAt: date,
		items: [
			{
				repository: "example/public",
				number: 1,
				title: detail.title,
				url,
				kind: "pr",
				draft: false,
				updatedAt: date,
				relations: ["author"],
			},
		],
	},
	details: { syncedAt: date, activitySyncedAt: date, records: [detail] },
};
const quiet = { info() {}, error() {} };
async function temporary(t) {
	const path = await mkdtemp(join(tmpdir(), "orbital-contributions-"));
	t.after(() => rm(path, { recursive: true, force: true }));
	return path;
}

test("seeding is one-time, restart preserves updates, invalid generations do not replace disk or memory", async (t) => {
	const path = await temporary(t);
	const store = await openStore(path, seed);
	const updated = structuredClone(seed);
	updated.activity.syncedAt =
		updated.details.activitySyncedAt =
		updated.details.syncedAt =
			nextDate;
	await store.replace(updated);
	const restarted = await openStore(path, seed);
	assert.equal(restarted.get().activity.syncedAt, nextDate);
	await assert.rejects(
		restarted.replace({ ...seed, details: { ...seed.details, records: [] } }),
		/Missing/,
	);
	assert.equal(restarted.get().activity.syncedAt, nextDate);
	assert.equal(
		JSON.parse(await readFile(join(path, "snapshot.json"), "utf8")).activity
			.syncedAt,
		nextDate,
	);
});

test("tracked PR remains after merge and unchanged detail is not downloaded again", async () => {
	const calls = [];
	const api = async (path) => {
		if (path.includes("/check-runs?"))
			return [{ total_count: 0, check_runs: [] }];
		if (/\/commits\/[^/]+\/status\?/.test(path))
			return [
				{
					total_count: 0,
					sha: path.split("/commits/")[1].split("/")[0],
					statuses: [],
				},
			];
		calls.push(path);
		if (path === "repos/example/public") return { private: false };
		if (path.startsWith("search/"))
			return { total_count: 0, incomplete_results: false, items: [] };
		if (
			path.includes("/files") ||
			path.includes("/reviews?") ||
			path.includes("/commits?")
		)
			return [[]];
		if (path.endsWith("/pulls/1"))
			return {
				html_url: url,
				number: 1,
				title: detail.title,
				updated_at: nextDate,
				state: "closed",
				merged_at: nextDate,
				body: "",
				user: { login: "writer" },
				changed_files: 0,
				additions: 0,
				deletions: 0,
				comments: 0,
				review_comments: 0,
				commits: 0,
				head: { sha: "a".repeat(40) },
				base: { sha: "b".repeat(40) },
			};
		throw new Error(`Unexpected endpoint ${path}`);
	};
	const before = JSON.stringify(seed);
	const result = await syncContributions({
		config,
		projects: [],
		previous: seed,
		api,
		now: () => nextDate,
	});
	assert.equal(JSON.stringify(seed), before);
	assert.equal(result.activity.items[0].state, "merged");
	assert.equal(result.details.records[0].state, "merged");
	calls.length = 0;
	await syncContributions({ config, projects: [], previous: result, api });
	assert.ok(!calls.some((path) => path.includes("/files")));
});

test("partial search, private repositories and failed detail requests preserve previous generation", async () => {
	const before = JSON.stringify(seed);
	for (const scenario of ["incomplete", "private", "detail"]) {
		const api = async (path) => {
			if (path.includes("/check-runs?"))
				return [{ total_count: 0, check_runs: [] }];
			if (/\/commits\/[^/]+\/status\?/.test(path))
				return [
					{
						total_count: 0,
						sha: path.split("/commits/")[1].split("/")[0],
						statuses: [],
					},
				];
			if (path === "repos/example/public")
				return { private: scenario === "private" };
			if (path.startsWith("search/"))
				return {
					total_count: 0,
					incomplete_results: scenario === "incomplete",
					items: [],
				};
			throw new Error("unavailable");
		};
		await assert.rejects(
			syncContributions({ config, projects: [], previous: seed, api }),
		);
		assert.equal(JSON.stringify(seed), before);
	}
});

test("a newly merged authored PR imports one upstream squash commit and reuses it on subsequent cycles", async () => {
	const sha = "d".repeat(40);
	const head = "a".repeat(40);
	const base = "b".repeat(40);
	const calls = [];
	let failCommit = false;
	const merged = {
		html_url: url,
		number: 1,
		title: detail.title,
		user: { login: "writer" },
		body: "",
		updated_at: nextDate,
		state: "closed",
		merged_at: nextDate,
		merge_commit_sha: sha,
		changed_files: 0,
		additions: 0,
		deletions: 0,
		comments: 0,
		review_comments: 0,
		commits: 5,
		head: { sha: head },
		base: { sha: base },
	};
	const api = async (path) => {
		calls.push(path);
		if (path === "repos/example/public") return { private: false };
		if (path.startsWith("search/"))
			return { total_count: 0, incomplete_results: false, items: [] };
		if (path.endsWith("/pulls/1")) return merged;
		if (path === `repos/example/public/commits/${sha}?per_page=100`) {
			if (failCommit) throw new Error("Upstream commit unavailable");
			return [
				{
					sha,
					html_url: `https://github.com/example/public/commit/${sha}`,
					author: { login: "writer" },
					commit: {
						message: "Squashed change (#1)",
						author: { name: "Writer" },
						committer: { date: nextDate },
					},
					stats: { additions: 0, deletions: 0 },
					files: [],
				},
			];
		}
		if (path.includes("/check-runs?"))
			return [{ total_count: 0, check_runs: [] }];
		if (/\/commits\/[^/]+\/status\?/.test(path))
			return [{ total_count: 0, sha: head, statuses: [] }];
		if (
			path.includes("/files?") ||
			path.includes("/reviews?") ||
			path.includes("/commits?")
		)
			return [[]];
		throw new Error(`Unexpected endpoint ${path}`);
	};
	const result = await syncContributions({
		config,
		projects: [],
		previous: seed,
		api,
		now: () => nextDate,
	});
	assert.equal(result.activity.items[0].state, "merged");
	assert.equal(result.details.records[0].mergeCommitSha, sha);
	assert.equal(result.details.records[0].mergedAt, nextDate);
	assert.equal(
		result.details.records.filter((record) => record.kind === "commit").length,
		1,
	);
	assert.equal(result.details.records[1].sha, sha);
	calls.length = 0;
	const reused = await syncContributions({
		config,
		projects: [],
		previous: result,
		api,
	});
	assert.equal(reused.details.records.length, 2);
	assert.ok(
		!calls.some(
			(path) => path.includes("/files?") || path.includes(`/commits/${sha}?`),
		),
	);
	// Persisted merged PRs from the prior schema gain their merge SHA without redownloading the diff.
	const oldFormat = structuredClone(result);
	delete oldFormat.details.records[0].mergeCommitSha;
	delete oldFormat.details.records[0].mergedAt;
	oldFormat.details.records = oldFormat.details.records.filter(
		(record) => record.kind !== "commit",
	);
	const upgraded = await syncContributions({
		config,
		projects: [],
		previous: oldFormat,
		api,
	});
	assert.equal(upgraded.details.records[1].sha, sha);
	const before = JSON.stringify(oldFormat);
	failCommit = true;
	await assert.rejects(
		syncContributions({ config, projects: [], previous: oldFormat, api }),
		/Upstream commit unavailable/,
	);
	assert.equal(JSON.stringify(oldFormat), before);
});

test("unchanged open work validates head/base but reuses full details", async () => {
	const upgraded = structuredClone(seed);
	Object.assign(upgraded.details.records[0], {
		detailVersion: 3,
		fetchedAt: new Date().toISOString(),
		headSha: "a".repeat(40),
		baseSha: "b".repeat(40),
	});
	const api = async (path) => {
		if (path.includes("/reviews?")) return [[]];
		if (path.includes("/check-runs?"))
			return [{ total_count: 0, check_runs: [] }];
		if (/\/commits\/[^/]+\/status\?/.test(path))
			return [
				{
					total_count: 0,
					sha: path.split("/commits/")[1].split("/")[0],
					statuses: [],
				},
			];
		if (path === "repos/example/public") return { private: false };
		if (path.startsWith("search/"))
			return {
				total_count: 1,
				incomplete_results: false,
				items: [
					{
						number: 1,
						html_url: url,
						title: detail.title,
						updated_at: date,
						pull_request: {},
						draft: false,
					},
				],
			};
		if (path.endsWith("/pulls/1"))
			return {
				html_url: url,
				updated_at: date,
				state: "open",
				title: detail.title,
				head: { sha: "a".repeat(40) },
				base: { sha: "b".repeat(40) },
			};
		throw new Error(`Unnecessary request ${path}`);
	};
	const result = await syncContributions({
		config,
		projects: [],
		previous: upgraded,
		api,
	});
	assert.equal(result.activity.items[0].state, "open");
	assert.equal(result.details.records[0].body, detail.body);
});

test("discover an issue once and merge author, assignee and commenter relations", async () => {
	const issueUrl = "https://github.com/example/public/issues/2";
	const api = async (path) => {
		if (path.includes("/check-runs?"))
			return [{ total_count: 0, check_runs: [] }];
		if (/\/commits\/[^/]+\/status\?/.test(path))
			return [
				{
					total_count: 0,
					sha: path.split("/commits/")[1].split("/")[0],
					statuses: [],
				},
			];
		if (path === "repos/example/public") return { private: false };
		if (path.startsWith("search/"))
			return {
				total_count: decodeURIComponent(path).includes("is:issue") ? 1 : 0,
				incomplete_results: false,
				items: decodeURIComponent(path).includes("is:issue")
					? [
							{
								number: 2,
								html_url: issueUrl,
								title: "Issue",
								updated_at: nextDate,
							},
						]
					: [],
			};
		if (path.includes("/timeline")) return [[]];
		if (path.endsWith("/issues/2"))
			return {
				html_url: issueUrl,
				title: "Issue",
				updated_at: nextDate,
				state: "open",
				user: { login: "writer" },
				body: "",
				comments: 0,
			};
		throw new Error(`Unexpected endpoint ${path}`);
	};
	const result = await syncContributions({
		config,
		projects: [],
		previous: { ...seed, activity: { ...seed.activity, items: [] } },
		api,
	});
	assert.equal(result.activity.items.length, 1);
	assert.deepEqual(result.activity.items[0].relations, [
		"author",
		"assignee",
		"commenter",
	]);
});

test("discover an issue by another author only through discussion participation", async () => {
	const issueUrl = "https://github.com/example/public/issues/3";
	const queries = [];
	const api = async (path) => {
		if (path === "repos/example/public") return { private: false };
		if (path.startsWith("search/")) {
			const query = new URL(path, "https://api.github.com/").searchParams.get(
				"q",
			);
			// Reproduce the 422 constraint enforced by token-authenticated GitHub search.
			assert.match(query, /\bis:(issue|pr)\b/);
			queries.push(query);
			return {
				total_count: query.includes("is:issue commenter:writer") ? 1 : 0,
				incomplete_results: false,
				items: query.includes("is:issue commenter:writer")
					? [
							{
								number: 3,
								html_url: issueUrl,
								title: "Discussion",
								updated_at: nextDate,
							},
						]
					: [],
			};
		}
		if (path.includes("/timeline")) return [[]];
		if (path.endsWith("/issues/3"))
			return {
				html_url: issueUrl,
				title: "Discussion",
				updated_at: nextDate,
				state: "open",
				user: { login: "someone-else" },
				assignees: [],
				body: "",
				comments: 0,
			};
		throw new Error(`Unexpected endpoint ${path}`);
	};
	const result = await syncContributions({
		config,
		projects: [],
		previous: { ...seed, activity: { ...seed.activity, items: [] } },
		api,
	});
	assert.deepEqual(queries, [
		"repo:example/public is:open is:issue author:writer",
		"repo:example/public is:open is:pr author:writer",
		"repo:example/public is:open is:issue assignee:writer",
		"repo:example/public is:open is:pr assignee:writer",
		"repo:example/public is:open is:issue commenter:writer",
		"repo:example/public is:open is:pr commenter:writer",
		"repo:example/public is:open is:pr reviewed-by:writer",
	]);
	assert.equal(result.activity.items.length, 1);
	assert.equal(result.activity.items[0].url, issueUrl);
	assert.deepEqual(result.activity.items[0].relations, ["commenter"]);
	assert.equal(result.details.records[0].author, "someone-else");
});

for (const [qualifiers, relations] of [
	[["commenter:writer"], ["commenter"]],
	[["reviewed-by:writer"], ["reviewer"]],
	[
		["commenter:writer", "reviewed-by:writer"],
		["commenter", "reviewer"],
	],
]) {
	test(`discover another author's PR through ${relations.join(" and ")}`, async () => {
		const cached = structuredClone(detail);
		Object.assign(cached, {
			author: "someone-else",
			detailVersion: 3,
			fetchedAt: nextDate,
			headSha: "a".repeat(40),
			baseSha: "b".repeat(40),
		});
		const api = async (path) => {
			if (path === "repos/example/public") return { private: false };
			if (path.startsWith("search/")) {
				const query = new URL(path, "https://api.github.com/").searchParams.get(
					"q",
				);
				const matches =
					query.includes("is:pr") &&
					qualifiers.some((qualifier) => query.includes(qualifier));
				return {
					total_count: matches ? 1 : 0,
					incomplete_results: false,
					items: matches
						? [
								{
									number: 1,
									html_url: url,
									title: detail.title,
									updated_at: date,
									pull_request: {},
								},
							]
						: [],
				};
			}
			if (path.endsWith("/pulls/1"))
				return {
					html_url: url,
					updated_at: date,
					state: "open",
					title: detail.title,
					user: { login: "someone-else" },
					head: { sha: cached.headSha },
					base: { sha: cached.baseSha },
				};
			if (path.includes("/reviews?")) return [[]];
			if (path.includes("/check-runs?"))
				return [{ total_count: 0, check_runs: [] }];
			if (path.includes("/status?"))
				return [
					{
						total_count: 0,
						sha: path.split("/commits/")[1].split("/")[0],
						statuses: [],
					},
				];
			throw new Error(`Unexpected endpoint ${path}`);
		};
		const result = await syncContributions({
			config,
			projects: [],
			api,
			now: () => nextDate,
			previous: {
				...seed,
				activity: { ...seed.activity, items: [] },
				details: { ...seed.details, records: [cached] },
			},
		});
		assert.equal(result.activity.items.length, 1);
		assert.deepEqual(result.activity.items[0].relations, relations);
		assert.equal(result.details.records[0].author, "someone-else");
	});
}

for (const qualifier of ["commenter", "reviewed-by"]) {
	test(`incomplete ${qualifier} discovery keeps the previous snapshot intact`, async () => {
		const before = JSON.stringify(seed);
		const api = async (path) => {
			if (path === "repos/example/public") return { private: false };
			if (path.startsWith("search/"))
				return {
					total_count: 0,
					items: [],
					incomplete_results: decodeURIComponent(path).includes(
						`${qualifier}:writer`,
					),
				};
			throw new Error(`Unexpected endpoint ${path}`);
		};
		await assert.rejects(
			syncContributions({ config, projects: [], previous: seed, api }),
			/Incomplete GitHub search/,
		);
		assert.equal(JSON.stringify(seed), before);
	});
}

test("HTTP feed is sanitized, validates cache, tracks updates and keeps last-good data after failure", async (t) => {
	const store = await openStore(await temporary(t), seed);
	let fail = false;
	let count = 0;
	const service = createContributionService({
		store,
		release: "test-release",
		logger: quiet,
		sync: async () => {
			count++;
			if (fail) throw new Error("offline");
			const value = structuredClone(seed);
			value.activity.syncedAt =
				value.details.syncedAt =
				value.details.activitySyncedAt =
					nextDate;
			return value;
		},
	});
	await new Promise((resolve) =>
		service.server.listen(0, "127.0.0.1", resolve),
	);
	t.after(() => service.stop());
	const base = `http://127.0.0.1:${service.server.address().port}`;
	const first = await fetch(`${base}/contributions.json`);
	const etag = first.headers.get("etag");
	const body = await first.json();
	const summary = await fetch(`${base}/contributions-summary.json`);
	assert.match(summary.headers.get("cache-control"), /s-maxage=300/);
	assert.notEqual(summary.headers.get("etag"), etag);
	const compact = await summary.json();
	assert.deepEqual(compact.activity, body.activity);
	assert.equal(compact.records[0].bodyHtml, "");
	assert.equal(body.activity.syncedAt, date);
	assert.doesNotMatch(body.records[0].bodyHtml, /script|bad\(\)/);
	assert.equal(
		(
			await fetch(`${base}/contributions.json`, {
				headers: { "If-None-Match": etag },
			})
		).status,
		304,
	);
	await Promise.all([service.refresh(), service.refresh()]);
	assert.equal(count, 1);
	fail = true;
	await service.refresh();
	const refreshed = await fetch(`${base}/contributions-summary.json`);
	assert.equal((await refreshed.json()).activity.syncedAt, nextDate);
	const latest = await fetch(`${base}/contributions.json`);
	assert.notEqual(latest.headers.get("etag"), etag);
	assert.equal((await latest.json()).activity.syncedAt, nextDate);
	const health = await (await fetch(`${base}/api/contributions/health`)).json();
	assert.equal(health.release, "test-release");
	assert.equal(health.syncFailed, true);
	assert.equal(
		(await fetch(`${base}/contributions.json`, { method: "POST" })).status,
		405,
	);
	assert.equal((await fetch(`${base}/runtime/server.mjs`)).status, 404);
});

test("GitHub throttling honors reset time and rejects pagination to another host", async () => {
	let time = 1000;
	let calls = 0;
	const api = createGitHubApi({
		clock: () => time,
		fetcher: async () => {
			calls++;
			return new Response("{}", {
				status: 403,
				headers: { "x-ratelimit-remaining": "0", "x-ratelimit-reset": "120" },
			});
		},
	});
	await assert.rejects(api("repos/example/public"), /403/);
	await assert.rejects(api("repos/example/public"), /cooldown/);
	assert.equal(calls, 1);
	time = 122000;
	await assert.rejects(api("repos/example/public"), /403/);
	assert.equal(calls, 2);
	const paged = createGitHubApi({
		fetcher: async () =>
			new Response("[]", {
				headers: { link: '<https://other.invalid/steal>; rel="next"' },
			}),
	});
	await assert.rejects(paged("repos/example/public/issues", true), /origin/);
});
