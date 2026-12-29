<script lang="ts">
import type { Locale } from "../../constants/locales";
import type { ArchivePost, ArchiveSeries } from "./types";
import { createTranslations } from "../../features/orbital/i18n";
import {
	collectSeriesPostSlugs,
	splitSeriesTitle,
} from "../../features/orbital/series-utils";
import { heroineForSeries } from "../../features/orbital/yuzusoft-cast";
import { vnProgress } from "../../features/orbital/vn-progress";
import YuzuFiligreeFrame from "../yuzusoft/YuzuFiligreeFrame.svelte";
import TerminalIcon from "./TerminalIcon.svelte";

interface Props {
	lang: Locale;
	series: ArchiveSeries[];
	posts: ArchivePost[];
	selectedSlug: string;
	onSelect: (slug: string) => void;
	onOpenPost: (post: ArchivePost) => void;
	onOpenInArchive: (series: ArchiveSeries) => void;
	onOpenInGraph?: (series: ArchiveSeries) => void;
}

const {
	lang,
	series,
	posts,
	selectedSlug,
	onSelect,
	onOpenPost,
	onOpenInArchive,
	onOpenInGraph,
}: Props = $props();

const t = $derived(createTranslations(lang).t);
let showEmpty = $state(false);
let selectedBranch = $state("");

function collectPostSlugs(slug: string): string[] {
	return collectSeriesPostSlugs(series, slug);
}

const roots = $derived(series.filter((entry) => !entry.parent));
const hasEmptyRoots = $derived(
	roots.some((entry) => collectPostSlugs(entry.slug).length === 0),
);
const visibleRoots = $derived(
	showEmpty
		? roots
		: roots.filter((entry) => collectPostSlugs(entry.slug).length > 0),
);
const activeRoot = $derived(
	visibleRoots.find((entry) => entry.slug === selectedSlug) ??
		series.find((entry) => entry.slug === selectedSlug) ??
		visibleRoots[0] ??
		roots[0],
);
const activeRootIndex = $derived(
	Math.max(
		0,
		visibleRoots.findIndex((entry) => entry.slug === activeRoot?.slug),
	),
);
const activeHeroine = $derived(
	heroineForSeries(activeRoot?.slug || activeRoot?.title, activeRootIndex),
);

const children = $derived(
	activeRoot
		? series.filter(
				(entry) =>
					entry.parent === activeRoot.slug &&
					collectPostSlugs(entry.slug).length > 0,
			)
		: [],
);

$effect(() => {
	const _ = activeRoot?.slug;
	selectedBranch = "";
});

const postMap = $derived(new Map(posts.map((post) => [post.slug, post])));
const activeSeries = $derived(
	(selectedBranch && children.find((child) => child.slug === selectedBranch)) ||
		activeRoot,
);
const readingOrder = $derived(
	(activeSeries ? collectPostSlugs(activeSeries.slug) : [])
		.map((slug) => postMap.get(slug))
		.filter((post): post is ArchivePost => Boolean(post)),
);

const readSet = $derived(new Set($vnProgress.readSlugs));
const completedCount = $derived(
	readingOrder.filter((post) => readSet.has(post.slug)).length,
);
const routePercent = $derived(
	readingOrder.length
		? Math.round((completedCount / readingOrder.length) * 100)
		: 0,
);
const nextUnread = $derived(
	readingOrder.find((post) => !readSet.has(post.slug)) ?? readingOrder[0],
);

function seriesLabel(title: string) {
	return splitSeriesTitle(title).label;
}

function seriesSubtitle(title: string) {
	return splitSeriesTitle(title).subtitle;
}
</script>

<div class="yuzu-routes-view">
	<div class="yuzu-route-pill-row" role="group" aria-label={t("剧情路线")}>
		{#each visibleRoots as entry, idx (entry.slug)}
			{@const isSelected = activeRoot?.slug === entry.slug}
			{@const allSlugs = collectPostSlugs(entry.slug)}
			{@const routeCompleted = allSlugs.filter((slug) =>
				readSet.has(slug),
			).length}
			<button
				class={`path-option yuzu-route-oval${isSelected ? " is-active" : ""}`}
				type="button"
				aria-pressed={isSelected}
				aria-label={t("查看系列：{v0}", { v0: entry.title })}
				onclick={() => onSelect(entry.slug)}
			>
				<span class="yuzu-oval-code" aria-hidden="true">
					{`ROUTE ${String(idx + 1).padStart(2, "0")}`}
				</span>
				<strong>{seriesLabel(entry.title)}</strong>
				<span class="yuzu-oval-count" aria-hidden="true">
					{`★ ${routeCompleted}/${allSlugs.length}`}
				</span>
			</button>
		{/each}

		{#if hasEmptyRoots}
			<button
				type="button"
				class="yuzu-empty-toggle"
				class:is-on={showEmpty}
				aria-pressed={showEmpty}
				onclick={() => (showEmpty = !showEmpty)}
			>
				{t("待开启路线")}
			</button>
		{/if}
	</div>

	{#if activeRoot}
		<div class="yuzu-routes-stage">
			<div class="yuzu-route-heroine-col" aria-hidden="true">
				{#key activeHeroine.id}
					<img
						class="yuzu-route-heroine-img yuzu-live-sprite"
						src={activeHeroine.sprite}
						alt=""
						decoding="async"
					/>
				{/key}
				<div class="yuzu-route-chibi-float">
					<img
						class="yuzu-live-chibi"
						src={activeHeroine.chibi}
						alt=""
						width="92"
						height="92"
						decoding="async"
					/>
					<span class="yuzu-route-chibi-bubble">
						{`ROUTE ${String(activeRootIndex + 1).padStart(2, "0")} · `}{t("攻略中!")}
					</span>
				</div>
			</div>

			<section
				class="yuzu-route-right"
				style={`--heroine-accent:${activeHeroine.accent}; --heroine-soft:${activeHeroine.accentSoft};`}
			>
				<YuzuFiligreeFrame variant="card" ribbon="bow-dual" class="yuzu-route-card">
					<div class="yuzu-route-progress">
						<span class="yuzu-route-progress-label">
							{`ROUTE ${String(activeRootIndex + 1).padStart(2, "0")} · ${routePercent}%`}
						</span>
						<div class="yuzu-heart-meter" aria-hidden="true">
							<span class="yuzu-heart-glyph">♥</span>
							<span class="yuzu-meter-track">
								<span
									class="yuzu-meter-fill"
									style={`width:${Math.max(8, routePercent)}%;`}
								></span>
							</span>
						</div>
						<span class="yuzu-heroine-chip">
							{`${activeHeroine.name} · ${activeHeroine.work}`}
						</span>
					</div>

					<h2>{seriesLabel(activeRoot.title)}</h2>
					{#if seriesSubtitle(activeRoot.title)}
						<p class="yuzu-route-subtitle">{seriesSubtitle(activeRoot.title)}</p>
					{/if}
					<p class="yuzu-route-desc">
						{activeRoot.description || activeHeroine.quote}
					</p>

					{#if children.length}
						<div class="yuzu-branch-row" role="group" aria-label={t("子路线")}>
							<button
								type="button"
								class="yuzu-branch-chip"
								class:is-active={selectedBranch === ""}
								onclick={() => (selectedBranch = "")}
							>
								<span>{t("全部")}</span>
								<span>{collectPostSlugs(activeRoot.slug).length}</span>
							</button>
							{#each children as branch}
								<button
									type="button"
									class="yuzu-branch-chip"
									class:is-active={selectedBranch === branch.slug}
									onclick={() => (selectedBranch = branch.slug)}
								>
									<span>{seriesLabel(branch.title)}</span>
									<span>{collectPostSlugs(branch.slug).length}</span>
								</button>
							{/each}
						</div>
					{/if}

					<div class="yuzu-route-actions">
						{#if nextUnread}
							<button
								type="button"
								class="yuzu-btn-pink"
								onclick={() => onOpenPost(nextUnread)}
							>
								<span>{completedCount > 0 ? t("继续攻略") : t("开启路线")}</span>
								<TerminalIcon name="play" size={13} />
							</button>
						{/if}
						{#if onOpenInGraph}
							<button
								type="button"
								class="yuzu-btn-blue"
								onclick={() => onOpenInGraph(activeSeries ?? activeRoot)}
							>
								<span>{t("查看分支图")}</span>
								<TerminalIcon name="graph" size={13} />
							</button>
						{/if}
						<button
							type="button"
							class="yuzu-btn-cream"
							onclick={() => onOpenInArchive(activeSeries ?? activeRoot)}
						>
							<span>{t("在回想中查看")}</span>
							<TerminalIcon name="arrow-up-right" size={13} />
						</button>
					</div>
				</YuzuFiligreeFrame>

				{#if readingOrder.length}
					<div
						class="yuzu-filmstrip"
						role="region"
						aria-label={t("{v0}的阅读目录", { v0: activeRoot.title })}
					>
						{#each readingOrder as post, index (post.slug)}
							{@const isRead = readSet.has(post.slug)}
							{@const isNext = nextUnread?.slug === post.slug}
							<button
								type="button"
								class="yuzu-chapter-card"
								class:is-next={isNext}
								onclick={() => onOpenPost(post)}
								aria-label={t("阅读：{v0}", { v0: post.title })}
							>
								<svg class="yuzu-chapter-bow" viewBox="0 0 42 28" aria-hidden="true">
									<path d="M19 13 C12 3 2 6 4 14 C6 20 13 19 19 15 Z" fill="#ffb3ce" stroke="#e46897" stroke-width="1.4" />
									<path d="M23 13 C30 3 40 6 38 14 C36 20 29 19 23 15 Z" fill="#ffc4da" stroke="#e46897" stroke-width="1.4" />
									<path d="M19 15 L11 26 L16 25 L20 18 Z" fill="#f798bc" stroke="#e46897" stroke-width="1" />
									<path d="M23 15 L31 26 L26 25 L22 18 Z" fill="#f798bc" stroke="#e46897" stroke-width="1" />
									<circle cx="21" cy="14" r="3.6" fill="#ffe2ee" stroke="#e46897" stroke-width="1.4" />
								</svg>

								{#if isRead}
									<span class="yuzu-chapter-badge" aria-hidden="true">{"CLEAR ★"}</span>
								{:else if isNext}
									<span class="yuzu-chapter-badge is-active" aria-hidden="true">{"ACTIVE"}</span>
								{/if}

								<span class="yuzu-chapter-num" aria-hidden="true">
									{`CH.${String(index + 1).padStart(2, "0")}`}
								</span>
								<h3>{seriesLabel(post.title)}</h3>
								<small>{post.seriesTitle || activeRoot.title}</small>
							</button>
						{/each}
					</div>
				{/if}
			</section>
		</div>
	{:else}
		<YuzuFiligreeFrame variant="card" class="yuzu-adv-frame" style="max-width:520px; margin:2rem auto; text-align:center;">
			<p class="yuzu-briefing-summary">{t("暂无可攻略路线，敬请期待下一段物语。")}</p>
		</YuzuFiligreeFrame>
	{/if}
</div>
