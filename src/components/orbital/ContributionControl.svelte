<script lang="ts">
import type { Locale } from "../../constants/locales";
import type { ContributionProject } from "../../types/config";
import type {
	ContributionActivitySnapshot,
	ContributionDetailsSnapshot,
} from "../../lib/contributions/types";
import { createTranslations } from "../../features/orbital/i18n";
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

function repoSlug(repositoryUrl: string) {
	return repositoryUrl.replace(/^https:\/\/github\.com\//, "").toLowerCase();
}

const detailByUrl = $derived(
	new Map((details.records ?? []).map((rec) => [rec.url, rec])),
);

const activeProject = $derived(
	projects.find((p) => p.id === selectedProjectId) ?? projects[0],
);

const records = $derived.by<UnifiedRecord[]>(() => {
	const out: UnifiedRecord[] = [];
	const targetProjects = activeProject ? [activeProject] : projects;

	for (const project of targetProjects) {
		const slug = repoSlug(project.repository);
		const actItems = (activity.items ?? []).filter(
			(item) => item.repository.toLowerCase() === slug,
		);

		if (mode === "activity") {
			for (const item of actItems) {
				const kind = item.kind.toLowerCase().includes("issue") ? "issue" : "pr";
				const detail = detailByUrl.get(item.url);
				out.push({
					key: `act:${project.id}:${item.number}`,
					projectId: project.id,
					projectName: project.name,
					kind,
					title: item.title,
					refLabel: `#${item.number}`,
					dateLabel: (item.updatedAt || "").slice(0, 10),
					stateLabel:
						item.state === "merged"
							? t("已合并")
							: item.state === "closed"
								? t("已关闭")
								: t("进行中"),
					isMerged: item.state === "merged" || item.state === "closed",
					url: item.url,
					summary: detail?.trailers || "",
				});
			}
		}

		if (mode === "archive" || out.length === 0) {
			for (const item of project.items ?? []) {
				const sha = item.sha.slice(0, 8);
				const url =
					item.pullRequest?.url ||
					item.mailingListUrl ||
					`${project.repository}/commit/${item.sha}`;
				const detail = detailByUrl.get(url);
				out.push({
					key: `commit:${project.id}:${sha}`,
					projectId: project.id,
					projectName: project.name,
					kind: item.pullRequest ? "pr" : "commit",
					title: item.title,
					refLabel: item.pullRequest ? `#${item.pullRequest.number}` : sha,
					dateLabel: item.date.slice(0, 10),
					stateLabel: t("已合并"),
					isMerged: true,
					url,
					summary: detail?.trailers || "",
				});
			}
		}
	}

	const seen = new Set<string>();
	return out.filter((item) => {
		if (seen.has(item.key)) return false;
		seen.add(item.key);
		return true;
	});
});

const filteredRecords = $derived(
	kindFilter === "all"
		? records
		: records.filter((item) => item.kind === kindFilter),
);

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
	const slug = repoSlug(project.repository);
	const actItems = (activity.items ?? []).filter(
		(item) => item.repository.toLowerCase() === slug,
	);
	const prCount = actItems.filter(
		(i) => !i.kind.toLowerCase().includes("issue"),
	).length;
	const issueCount = actItems.filter((i) =>
		i.kind.toLowerCase().includes("issue"),
	).length;
	const commitCount = project.items?.length ?? 0;
	return { prCount, issueCount, commitCount };
}
</script>

<div class="source-dock">
	<section class="mission-control" aria-label={t("开源任务")}>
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
							{t("当前协作")}
						</button>
						<button
							type="button"
							role="tab"
							class="yuzu-seg-btn"
							class:is-pink-active={mode === "archive"}
							aria-selected={mode === "archive"}
							onclick={() => onModeChange("archive")}
						>
							{t("历史档案")}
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
						<p class="yuzu-briefing-summary">{t("当前筛选下没有记录。")}</p>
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
						<span class="yuzu-briefing-kicker">{t("委托详情")}</span>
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
						{#if activeProject}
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
