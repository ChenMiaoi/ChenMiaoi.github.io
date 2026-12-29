import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { text } from "node:stream/consumers";
import { validateSnapshot } from "../server/contributions/store.mjs";
import { contributionSyncConfig } from "../src/lib/contributions/config.ts";

const { activity, details } = validateSnapshot(
	JSON.parse(await text(process.stdin)),
);
const { account, repositories } = contributionSyncConfig;
if (
	activity.account !== account ||
	activity.repositories.some((repo) => !repositories.includes(repo)) ||
	activity.items.some((item) => !repositories.includes(item.repository)) ||
	details.records.some(
		(record) =>
			!repositories.some((repo) =>
				record.url.startsWith(`https://github.com/${repo}/`),
			),
	)
) {
	throw new Error("Unexpected account or repository in snapshot");
}
const paths = [
	"src/data/contribution-activity.json",
	"src/data/contribution-details.json",
];
const previous = await Promise.all(paths.map((path) => readFile(path, "utf8")));
const pending = paths.map((path) => `${path}.${process.pid}.tmp`);
try {
	for (const [index, snapshot] of [activity, details].entries()) {
		if (
			Date.parse(snapshot.syncedAt) <
			Date.parse(JSON.parse(previous[index]).syncedAt)
		) {
			throw new Error("Refusing to replace newer local data");
		}
		await writeFile(
			pending[index],
			`${JSON.stringify(snapshot, null, "\t")}\n`,
			{ flag: "wx" },
		);
	}
	await rename(pending[1], paths[1]);
	try {
		await rename(pending[0], paths[0]);
	} catch (error) {
		await writeFile(paths[1], previous[1]);
		throw error;
	}
} finally {
	await Promise.all(pending.map((path) => rm(path, { force: true })));
}
console.log(
	`Imported ${activity.items.length} activities and ${details.records.length} records from ${activity.syncedAt}`,
);
