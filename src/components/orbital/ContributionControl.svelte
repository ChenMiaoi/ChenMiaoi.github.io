<script lang="ts">
import type { Locale } from "../../constants/locales";
import type { ContributionProject } from "../../types/config";
import type {
	ContributionActivitySnapshot,
	ContributionDetailsSnapshot,
} from "../../lib/contributions/types";
import { createTranslations } from "../../features/orbital/i18n";
import { contributionQueue } from "../../lib/contributions/overview";
import { projectRecords } from "../../lib/contributions/projects";
import {
	HEROINE_CAST,
	heroineForProject,
} from "../../features/orbital/yuzusoft-cast";
import YuzuFiligreeFrame from "../yuzusoft/YuzuFiligreeFrame.svelte";
import TerminalIcon from "./TerminalIcon.svelte";

interface Props {
	lang: Locale;
	projects: ContributionProject[];
	activity: ContributionActivitySnapshot;
	details: ContributionDetailsSnapshot;
	selectedProjectId: string;
	mode: "activity" | "archive";
	onSelectProject: (projectId: string) => void;
	onModeChange: (mode: "activity" | "archive") => void;
}

const {
	lang,
	projects,
	activity,
	details,
	selectedProjectId,
	mode,
	onSelectProject,
	onModeChange,
}: Props = $props();

const t = $derived(createTranslations(lang).t);

let kindFilter = $state<"all" | "pr" | "issue" | "commit">("all");
let selectedRecordKey = $state("");

type UnifiedRecord = {
	key: string;
	projectId: string;
	projectName: string;
	kind: "pr" | "issue" | "commit";
	title: string;
	refLabel: string;
	dateLabel: string;
	stateLabel: string;
	isMerged: boolean;
	url: string;
	summary: string;
};

function repoSlug(repositoryUrl?: string) {
	return (repositoryUrl ?? "")
		.replace(/^https:\/\/github\.com\//, "")
		.replace(/\/$/, "")
		.toLowerCase();
}

const detailByUrl = $derived(
	new Map((details.records ?? []).map((rec) => [rec.url, rec])),
);

const activeProject = $derived(
	projects.find((p) => p.id === selectedProjectId) ?? projects[0],
);

const projectSourceRecords = $derived(
	activeProject ? projectRecords(activeProject, activity, details) : [],
);

const activeQueue = $derived(
	contributionQueue(
		projectSourceRecords,
		mode === "activity" ? "active" : "archive",
		kindFilter,
	),
);

const archiveCount = $derived(
	contributionQueue(projectSourceRecords, "archive").counts.all,
);

const filteredRecords = $derived.by<UnifiedRecord[]>(() => {
	if (!activeProject) return [];
	return activeQueue.records.map((item) => {
		const detail = item.url ? detailByUrl.get(item.url) : undefined;
		const url =
			item.url ||
			item.discussionUrl ||
			(activeProject.repository && item.sha
				? `${activeProject.repository}/commit/${item.sha}`
				: activeProject.repository || "#");
		const stateLabel =
			item.kind === "commit" || item.state === "merged"
				? t("已合并")
				: item.state === "closed"
					? t("已关闭")
					: t("进行中");
		return {
			key: `${activeProject.id}:${item.id}`,
			projectId: activeProject.id,
			projectName: activeProject.name,
			kind: item.kind,
			title: item.title,
			refLabel:
				item.kind === "commit"
					? (item.sha ?? item.reference).slice(0, 8)
					: `#${item.number ?? item.reference}`,
			dateLabel: (item.date || "").slice(0, 10),
			stateLabel,
			isMerged:
				item.kind === "commit" ||
				item.state === "merged" ||
				item.state === "closed",
			url,
			summary: detail?.trailers || "",
		};
	});
});

$effect(() => {
	if (
		selectedRecordKey &&
		filteredRecords.some((r) => r.key === selectedRecordKey)
	) {
		return;
	}
	selectedRecordKey = filteredRecords[0]?.key ?? "";
});

const activeRecord = $derived(
	filteredRecords.find((r) => r.key === selectedRecordKey) ??
		filteredRecords[0],
);

function projectTopic(id: string) {
	if (id.includes("llvm")) return "llvm";
	if (id.includes("cargo")) return "cargo";
	return "linux";
}

function projectStats(project: ContributionProject) {
	const all = projectRecords(project, activity, details);
	let prCount = 0;
	let issueCount = 0;
	let commitCount = 0;
	for (const item of all) {
		if (item.kind === "pr") prCount += 1;
		else if (item.kind === "issue") issueCount += 1;
		else commitCount += 1;
	}
	return { prCount, issueCount, commitCount };
}
</script>

<div class="source-dock">
	<section class="mission-control" aria-label={t("开源委托")}>
		<div class="yuzu-guild-grid" role="tablist" aria-label={t("开源仓库")}>
			{#each projects as project, idx (project.id)}
				{@const topic = projectTopic(project.id)}
				{@const heroine = heroineForProject(project.id)}
				{@const stats = projectStats(project)}
				{@const isSelected = activeProject?.id === project.id}
				<button
					type="button"
					role="tab"
					class="yuzu-guild-banner"
					class:is-selected={isSelected}
					data-topic={topic}
					aria-selected={isSelected}
					onclick={() => {
						onSelectProject(project.id);
						kindFilter = "all";
					}}
				>
					{#if isSelected}
						<span class="yuzu-guild-ribbon" aria-hidden="true">{"ACTIVE ★"}</span>
					{/if}

					<div class="yuzu-guild-info">
						<div class="yuzu-guild-top">
							<span class="yuzu-guild-num" aria-hidden="true">
								{String(idx + 1).padStart(2, "0")}
							</span>
							<span class="yuzu-guild-cat">{heroine.name} · {heroine.work}</span>
						</div>
						<div class="yuzu-guild-main">
							<span class="yuzu-guild-icon" aria-hidden="true">
								<TerminalIcon
									name={topic === "llvm" ? "cpu" : topic === "cargo" ? "package" : "terminal"}
									size={22}
								/>
							</span>
							<div class="yuzu-guild-copy">
								<strong>{project.name}</strong>
								<div class="yuzu-guild-counts">
									{#if stats.prCount}
										<span>{`${stats.prCount} PR`}</span>
									{/if}
									{#if stats.issueCount}
										<span>{`${stats.issueCount} Issue`}</span>
									{/if}
									{#if stats.commitCount}
										<span>{`${stats.commitCount} Commits`}</span>
									{/if}
								</div>
							</div>
						</div>
					</div>

					<img
						class="yuzu-guild-chibi yuzu-live-chibi"
						src={heroine.chibi}
						alt=""
						width="104"
						height="104"
						decoding="async"
					/>
				</button>
			{/each}
		</div>

		<div class="yuzu-quest-workspace">
			<YuzuFiligreeFrame variant="card" class="yuzu-quest-log">
				<div class="yuzu-quest-header">
					<span class="yuzu-quest-title" aria-hidden="true">{"QUEST LOG"}</span>

					<div class="yuzu-seg-group" role="tablist" aria-label={t("记录模式")}>
						<button
							type="button"
							role="tab"
							class="yuzu-seg-btn"
							class:is-pink-active={mode === "activity"}
							aria-selected={mode === "activity"}
							onclick={() => onModeChange("activity")}
						>
							{t("进行中委托")}
						</button>
						<button
							type="button"
							role="tab"
							class="yuzu-seg-btn"
							class:is-pink-active={mode === "archive"}
							aria-selected={mode === "archive"}
							onclick={() => onModeChange("archive")}
						>
							{t("已结委托")}
						</button>
					</div>

					<div class="yuzu-seg-group" role="group" aria-label={t("筛选类型")}>
						{#each [
							["all", t("全部")],
							["pr", "PR"],
							["issue", "Issue"],
							["commit", "Commit"],
						] as const as [val, label]}
							<button
								type="button"
								class="yuzu-seg-btn"
								class:is-blue-active={kindFilter === val}
								aria-pressed={kindFilter === val}
								onclick={() => (kindFilter = val)}
							>
								{label}
							</button>
						{/each}
					</div>
				</div>

				<div class="yuzu-quest-list" role="list">
					{#each filteredRecords as item (item.key)}
						{@const isSelected = activeRecord?.key === item.key}
						<button
							type="button"
							role="listitem"
							class="yuzu-quest-row"
							class:is-selected={isSelected}
							onclick={() => (selectedRecordKey = item.key)}
						>
							<div class="yuzu-quest-row-main">
								<span class="yuzu-quest-row-title">{item.title}</span>
								<span class="yuzu-quest-row-meta">
									<span>{item.projectName}</span>
									<span>{item.refLabel}</span>
									{#if item.dateLabel}
										<time>{item.dateLabel}</time>
									{/if}
								</span>
							</div>
							<span
								class="yuzu-quest-stamp"
								class:is-merged={item.isMerged}
							>
								{item.stateLabel}
							</span>
						</button>
					{:else}
						<p class="yuzu-briefing-summary">{t("当前条件下暂无委托记录。")}</p>
						{#if mode === "activity" && archiveCount > 0}
							<button
								type="button"
								class="yuzu-btn-cream"
								onclick={() => {
									onModeChange("archive");
									kindFilter = "all";
								}}
							>
								<span>{t("已结委托")}</span>
								<TerminalIcon name="chevron-right" size={13} />
							</button>
						{/if}
					{/each}
				</div>
			</YuzuFiligreeFrame>

			<YuzuFiligreeFrame variant="card" class="yuzu-briefing-card">
				<img
					class="yuzu-briefing-chibi yuzu-live-chibi"
					src={HEROINE_CAST.kurumi.chibi}
					alt=""
					width="104"
					height="104"
					decoding="async"
				/>

				{#if activeRecord}
					<div class="yuzu-briefing-head">
						<span class="yuzu-briefing-kicker" aria-hidden="true">{"BRIEFING // "}</span>
						<span class="yuzu-briefing-kicker">{t("委托简报")}</span>
						<h2>{activeRecord.title}</h2>
					</div>

					<div class="yuzu-briefing-body">
						<dl class="yuzu-briefing-grid">
							<div>
								<dt>{t("所属项目")}</dt>
								<dd>{activeRecord.projectName}</dd>
							</div>
							<div>
								<dt>{t("编号")}</dt>
								<dd>{activeRecord.refLabel}</dd>
							</div>
							<div>
								<dt>{t("当前状态")}</dt>
								<dd>{activeRecord.stateLabel}</dd>
							</div>
							<div>
								<dt>{t("更新日期")}</dt>
								<dd>{activeRecord.dateLabel || "—"}</dd>
							</div>
						</dl>

						<p class="yuzu-briefing-summary">
							{activeRecord.summary || HEROINE_CAST.kurumi.quote}
						</p>
					</div>

					<div class="yuzu-briefing-foot">
						<a
							href={activeRecord.url}
							target="_blank"
							rel="noreferrer"
							class="yuzu-btn-pink"
						>
							<span>{t("查看这条记录")}</span>
							<TerminalIcon name="arrow-up-right" size={14} />
						</a>
						{#if activeProject?.repository}
							<a
								href={activeProject.repository}
								target="_blank"
								rel="noreferrer"
								class="yuzu-btn-cream"
							>
								<span>{repoSlug(activeProject.repository)}</span>
								<TerminalIcon name="arrow-up-right" size={13} />
							</a>
						{/if}
					</div>
				{:else}
					<div class="yuzu-briefing-head">
						<span class="yuzu-briefing-kicker" aria-hidden="true">{"BRIEFING"}</span>
						<h2>{activeProject?.name ?? t("开源任务")}</h2>
					</div>
					<p class="yuzu-briefing-summary">{HEROINE_CAST.kurumi.quote}</p>
				{/if}
			</YuzuFiligreeFrame>
		</div>
	</section>
</div>
