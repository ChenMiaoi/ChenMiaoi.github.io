<script lang="ts">
import type { Locale } from "../../constants/locales";
import type { ArchivePost } from "./types";
import { createTranslations } from "../../features/orbital/i18n";
import {
	heroineForArticle,
	thumbForArticle,
} from "../../features/orbital/yuzusoft-cast";
import { vnProgress } from "../../features/orbital/vn-progress";
import YuzuFiligreeFrame from "../yuzusoft/YuzuFiligreeFrame.svelte";
import TerminalIcon from "./TerminalIcon.svelte";

interface Props {
	lang: Locale;
	posts: ArchivePost[];
	selected: ArchivePost | undefined;
	category: string;
	sort: "newest" | "oldest";
	categories: string[];
	filterLabel: string;
	onSelect: (slug: string) => void;
	onOpen: (post: ArchivePost) => void;
	onCategory: (value: string) => void;
	onToggleSort: () => void;
	onOpenSeries: (slug: string) => void;
	onResetFilters: () => void;
}

const {
	lang,
	posts,
	selected,
	category,
	sort,
	categories,
	filterLabel,
	onSelect,
	onOpen,
	onCategory,
	onToggleSort,
	onOpenSeries,
	onResetFilters,
}: Props = $props();

const t = $derived(createTranslations(lang).t);
const SLOTS_PER_PAGE = 6;
let currentPage = $state(0);

const totalPages = $derived(
	Math.max(1, Math.ceil(posts.length / SLOTS_PER_PAGE)),
);
const safePage = $derived(Math.min(currentPage, totalPages - 1));
const pagePosts = $derived(
	posts.slice(safePage * SLOTS_PER_PAGE, (safePage + 1) * SLOTS_PER_PAGE),
);
const readSet = $derived(new Set($vnProgress.readSlugs));

$effect(() => {
	if (!selected) return;
	const idx = posts.findIndex((item) => item.slug === selected.slug);
	if (idx >= 0) {
		const targetPage = Math.floor(idx / SLOTS_PER_PAGE);
		if (targetPage !== currentPage) currentPage = targetPage;
	}
});

const selectedIndex = $derived(
	selected ? posts.findIndex((item) => item.slug === selected.slug) : -1,
);

const activeHeroine = $derived(
	heroineForArticle(
		selected?.slug || selected?.title,
		selected?.series || selected?.seriesTitle,
		Math.max(0, selectedIndex),
	),
);

function stepSelected(delta: number) {
	if (!posts.length) return;
	const next =
		selectedIndex < 0
			? 0
			: Math.min(posts.length - 1, Math.max(0, selectedIndex + delta));
	onSelect(posts[next].slug);
}

function goPage(pageIndex: number) {
	currentPage = pageIndex;
	const first = posts[pageIndex * SLOTS_PER_PAGE];
	if (first) onSelect(first.slug);
}

function openWithMouse(event: MouseEvent, post: ArchivePost) {
	if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
	event.preventDefault();
	onOpen(post);
}
</script>

<div class="yuzu-load-view">
	{#if filterLabel}
		<div class="yuzu-filter-pill-bar">
			<span>{filterLabel}</span>
			<button type="button" onclick={onResetFilters}>
				<TerminalIcon name="close" size={12} />
				<span>{t("清除条件")}</span>
			</button>
		</div>
	{/if}

	<div class="yuzu-load-toolbar-inline">
		<div class="yuzu-seg-group" role="tablist" aria-label={t("存档页码")}>
			{#each Array.from({ length: totalPages }) as _, pageIdx}
				<button
					type="button"
					role="tab"
					class="yuzu-seg-btn"
					class:is-pink-active={safePage === pageIdx}
					aria-selected={safePage === pageIdx}
					aria-label={t("第 {v0} 页", { v0: pageIdx + 1 })}
					onclick={() => goPage(pageIdx)}
				>
					{`PAGE ${String(pageIdx + 1).padStart(2, "0")}`}
				</button>
			{/each}
		</div>

		<div class="yuzu-seg-group" role="group" aria-label={t("分类")}>
			{#each categories as item}
				<button
					type="button"
					class="yuzu-seg-btn"
					class:is-blue-active={category === item}
					aria-pressed={category === item}
					onclick={() => onCategory(item)}
				>
					{item || t("全部")}
				</button>
			{/each}
		</div>

		<button
			type="button"
			class="yuzu-btn-cream"
			onclick={onToggleSort}
			aria-label={sort === "newest" ? t("最新章节优先") : t("序章从头排序")}
		>
			<TerminalIcon name="sort" size={13} />
			<span>{sort === "newest" ? t("最新章节优先") : t("序章从头排序")}</span>
		</button>
	</div>

	<div class="yuzu-load-stage">
		{#if pagePosts.length}
			<div class="yuzu-slot-grid" role="list" aria-label={t("文章目录")}>
				{#each pagePosts as post, i (post.slug)}
					{@const globalIndex = safePage * SLOTS_PER_PAGE + i}
					{@const slotHeroine = heroineForArticle(
						post.slug || post.title,
						post.series || post.seriesTitle,
						globalIndex,
					)}
					{@const slotThumb = thumbForArticle(
						post.slug || post.title,
						post.series || post.seriesTitle,
						globalIndex,
					)}
					{@const isSelected = selected?.slug === post.slug}
					{@const isRead = readSet.has(post.slug)}
					<div
						class="yuzu-save-slot"
						class:is-selected={isSelected}
						role="listitem"
					>
						<YuzuFiligreeFrame variant="slot" class="yuzu-slot-frame">
							<div class="yuzu-slot-cg-wrap">
								<img
									class="yuzu-slot-cg"
									src={slotThumb}
									alt=""
									loading="lazy"
									decoding="async"
								/>
								<img
									class="yuzu-slot-chibi-badge"
									src={slotHeroine.chibi}
									alt=""
									width="38"
									height="38"
									loading="lazy"
									decoding="async"
								/>
							</div>

							<div class="yuzu-slot-meta-col">
								<div class="yuzu-slot-top">
									<span class="yuzu-slot-no" aria-hidden="true">
										{`NO.${String(globalIndex + 1).padStart(2, "0")}`}
									</span>
									<time class="yuzu-slot-date">{post.date}</time>
								</div>
								<a
									class="yuzu-slot-title-link"
									href={post.url}
									onclick={(e) => openWithMouse(e, post)}
								>
									<strong>{post.title}</strong>
								</a>
								<div class="yuzu-slot-bottom">
									<span class="yuzu-slot-series">
										{post.seriesTitle || post.category || slotHeroine.name}
									</span>
									{#if isRead}
										<span class="yuzu-clear-stamp" aria-hidden="true">{"CLEAR ★"}</span>
									{/if}
								</div>
							</div>

							<button
								type="button"
								class="yuzu-slot-hit"
								aria-label={t("预览：{v0}", { v0: post.title })}
								aria-pressed={isSelected}
								onmouseenter={() => onSelect(post.slug)}
								onfocus={() => onSelect(post.slug)}
								onclick={() => {
									if (isSelected) onOpen(post);
									else onSelect(post.slug);
								}}
							>
								{t("预览剧情")}
							</button>
						</YuzuFiligreeFrame>
					</div>
				{/each}
			</div>
		{:else}
			<YuzuFiligreeFrame variant="card" class="yuzu-adv-frame">
				<p>{t("当前还没有收录任何存档章节，静候新物语启幕。")}</p>
				<button type="button" class="yuzu-btn-pink" onclick={onResetFilters}>
					{t("重置条件")}
				</button>
			</YuzuFiligreeFrame>
		{/if}

		<div class="yuzu-load-heroine-col" aria-hidden="true">
			{#key activeHeroine.id}
				<img
					class="yuzu-load-heroine-img yuzu-live-sprite"
					src={activeHeroine.sprite}
					alt=""
					decoding="async"
				/>
			{/key}
		</div>
	</div>

	{#if selected}
		<aside
			class="yuzu-adv-anchor"
			style={`--heroine-accent:${activeHeroine.accent};`}
			aria-label={t("当前文章预览")}
		>
			<YuzuFiligreeFrame variant="adv" class="yuzu-adv-frame">
				<div class="yuzu-adv-speaker">
					<span>{activeHeroine.name}</span>
					<span aria-hidden="true">·</span>
					{#if selected.series && selected.seriesTitle}
						<button
							type="button"
							class="yuzu-adv-speaker-route"
							onclick={() => onOpenSeries(selected.series)}
						>
							{selected.seriesTitle}
						</button>
					{:else}
						<span>{activeHeroine.work}</span>
					{/if}
				</div>

				<div class="yuzu-adv-body">
					<div class="yuzu-adv-copy">
						<h2>{selected.title}</h2>
						<p>
							{`「${selected.description || selected.excerpt || activeHeroine.quote}」`}
						</p>
					</div>

					<div class="yuzu-adv-actions">
						<div class="yuzu-pager" role="group" aria-label={t("档案切换")}>
							<button
								type="button"
								disabled={selectedIndex <= 0}
								onclick={() => stepSelected(-1)}
								aria-label={t("上一存档")}
							>
								<TerminalIcon name="chevron-left" size={14} />
							</button>
							<span>
								{`${String(Math.max(1, selectedIndex + 1)).padStart(2, "0")} / ${String(posts.length).padStart(2, "0")}`}
							</span>
							<button
								type="button"
								disabled={selectedIndex < 0 || selectedIndex >= posts.length - 1}
								onclick={() => stepSelected(1)}
								aria-label={t("下一存档")}
							>
								<TerminalIcon name="chevron-right" size={14} />
							</button>
						</div>

						<button
							type="button"
							class="yuzu-btn-pink"
							onclick={() => onOpen(selected)}
						>
							<span>{t("开始阅读")}</span>
							<TerminalIcon name="play" size={13} />
						</button>
					</div>
				</div>
			</YuzuFiligreeFrame>
		</aside>
	{/if}
</div>
