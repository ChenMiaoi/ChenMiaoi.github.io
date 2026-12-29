<script lang="ts">
import { stageScene } from "../../features/orbital/stage";
import {
	cachedContributionFeed,
	loadContributionFeed,
} from "../../lib/contributions/feed-cache";
import { createSoundtrack } from "./soundtrack";
import { provideMusic } from "./music";
import { onMount } from "svelte";
import type { Locale } from "../../constants/locales";
import type { Section } from "../../lib/content/navigation";
import {
	isWelcomeLocation,
	resolveOrbitalLocation,
	sectionPaths,
	welcomePath,
} from "../../lib/content/navigation";
import type {
	ContributionActivitySnapshot,
	ContributionDetailsSnapshot,
} from "../../lib/contributions/types";
import type { ContributionProject, ProfileConfig } from "../../types/config";
import type { ArchivePost, ArchiveSeries } from "./types";
import { createTranslations } from "../../features/orbital/i18n";
import { provideTranslations } from "../../features/orbital/i18n/context";
import { siteConfig } from "../../config";
import {
	hydrateVnProgress,
	recordArticleRead,
} from "../../features/orbital/vn-progress";
import { collectSeriesPostSlugs } from "../../features/orbital/series-utils";
import YuzuAnimatedStage from "../yuzusoft/YuzuAnimatedStage.svelte";
import YuzuHeaderRibbon from "../yuzusoft/YuzuHeaderRibbon.svelte";
import YuzuBottomHud from "../yuzusoft/YuzuBottomHud.svelte";
import YuzuFiligreeFrame from "../yuzusoft/YuzuFiligreeFrame.svelte";
import YuzuNowLoading from "../yuzusoft/YuzuNowLoading.svelte";
import WelcomePortal from "./WelcomePortal.svelte";
import ArticleArchive from "./ArticleArchive.svelte";
import SeriesExplorer from "./SeriesExplorer.svelte";
import KnowledgeAtlas from "./KnowledgeAtlas.svelte";
import ContributionControl from "./ContributionControl.svelte";
import ProfileDossier from "./ProfileDossier.svelte";
import ArticleReader from "./ArticleReader.svelte";
import ConfigModal from "./ConfigModal.svelte";
import TerminalIcon from "./TerminalIcon.svelte";

interface Props {
	lang: Locale;
	posts: ArchivePost[];
	series: ArchiveSeries[];
	projects: ContributionProject[];
	interfaceFonts?: string;
	profile: ProfileConfig;
	initialSection?: Section;
	initialSeries?: string;
	initialProject?: string;
	localePrefix?: string;
	notFound?: boolean;
	initialWelcome?: boolean;
	hasArticle?: boolean;
	stylesheets?: Record<string, string>;
}

const {
	lang,
	posts,
	series,
	projects,
	interfaceFonts,
	profile,
	initialSection = "articles",
	initialSeries = "",
	initialProject = "",
	localePrefix = "",
	notFound = false,
	initialWelcome = false,
	hasArticle = false,
	stylesheets = {},
}: Props = $props();

provideTranslations(lang);
const t = $derived(createTranslations(lang).t);

let welcome = $state(initialWelcome);
let section = $state<Section>(initialSection);
let theme = $state<"daylight" | "astral">("daylight");
let motionEnabled = $state(true);

let soundtrack: HTMLAudioElement;
let player: ReturnType<typeof createSoundtrack>;
let volume = $state(30);
const volumeKey = "orbital:music-volume";
let playing = $state(false);
let playbackFailed = $state(false);

provideMusic({
	get volume() {
		return volume;
	},
	setVolume(value) {
		volume = value;
		try {
			localStorage.setItem(volumeKey, String(volume));
		} catch {}
	},
	get playing() {
		return playing;
	},
	get failed() {
		return playbackFailed;
	},
	toggle() {
		player.toggle();
	},
});

let category = $state("");
let tag = $state("");
let query = $state("");
let seriesFilter = $state("");
let sort = $state<"newest" | "oldest">("newest");

let selectedPostSlug = $state(posts[0]?.slug ?? "");
let selectedSeriesSlug = $state(
	initialSeries ||
		series.find(
			(entry) =>
				!entry.parent && collectSeriesPostSlugs(series, entry.slug).length > 0,
		)?.slug ||
		series[0]?.slug ||
		"",
);
let graphFocusSeries = $state("");
let selectedProjectId = $state(initialProject || projects[0]?.id || "");
const feedUrl = "/contributions-summary.json";
let activity = $state.raw<ContributionActivitySnapshot>();
let details = $state.raw<ContributionDetailsSnapshot>();
let feedFailed = $state(false);

let configModal: ConfigModal | undefined = $state();
let articleReader: ArticleReader | undefined = $state();
let searchOpen = $state(false);
let systemReducedMotion = $state(false);
let searchInputEl: HTMLInputElement | undefined = $state();

const rssHref = $derived(lang === "en" ? "/en/rss.xml" : "/rss.xml");

const scene = $derived(stageScene(welcome, section));

const sectionBanner = $derived.by(() => {
	switch (section) {
		case "articles":
			return { code: "SCENE LOAD", title: t("文章回想") };
		case "series":
			return { code: "STORY ROUTES", title: t("剧情路线") };
		case "graph":
			return { code: "FLOWCHART", title: t("分支星图") };
		case "code":
			return { code: "EXTRA EVENTS", title: t("特别事件") };
		case "about":
			return { code: "CHARACTER", title: t("角色档案") };
	}
});

const categories = $derived.by(() => {
	const set = new Set<string>([""]);
	for (const post of posts) {
		if (post.category) set.add(post.category);
	}
	return [...set];
});

const filteredPosts = $derived.by(() => {
	const q = query.trim().toLowerCase();
	const list = posts.filter((post) => {
		if (category && post.category !== category) return false;
		if (tag && !post.tags.includes(tag)) return false;
		if (seriesFilter) {
			const matchDirect = post.series === seriesFilter;
			const matchInTree = collectSeriesPostSlugs(series, seriesFilter).includes(
				post.slug,
			);
			if (!matchDirect && !matchInTree) return false;
		}
		if (q) {
			const hay =
				`${post.title} ${post.description} ${post.excerpt} ${post.category} ${post.tags.join(" ")} ${post.seriesTitle}`.toLowerCase();
			if (!hay.includes(q)) return false;
		}
		return true;
	});
	return sort === "newest" ? list : [...list].reverse();
});

const selectedPost = $derived(
	filteredPosts.find((p) => p.slug === selectedPostSlug) ?? filteredPosts[0],
);

const filterLabel = $derived.by(() => {
	const parts: string[] = [];
	if (query.trim()) parts.push(`${t("搜索")}：${query.trim()}`);
	if (tag) parts.push(`#${tag}`);
	if (seriesFilter) {
		const found = series.find((s) => s.slug === seriesFilter);
		parts.push(found?.title || seriesFilter);
	}
	return parts.join(" · ");
});

const searchResults = $derived.by(() => {
	const q = query.trim().toLowerCase();
	if (!q) return posts.slice(0, 8);
	return posts
		.filter((post) =>
			`${post.title} ${post.description} ${post.tags.join(" ")} ${post.seriesTitle}`
				.toLowerCase()
				.includes(q),
		)
		.slice(0, 10);
});

function sectionHref(target: Section): string {
	if (target === "code" && selectedProjectId) {
		return `${localePrefix}/contribution/${selectedProjectId}/`;
	}
	return `${localePrefix}${sectionPaths[target]}`;
}

function pushUrl(url: string) {
	if (typeof window === "undefined") return;
	if (window.location.pathname + window.location.search !== url) {
		window.history.pushState({}, "", url);
	}
}

function applyTheme(next: "daylight" | "astral") {
	theme = next;
	if (typeof document !== "undefined") {
		document.documentElement.dataset.theme = next;
		const meta = document.querySelector('meta[name="theme-color"]');
		if (meta) {
			meta.setAttribute("content", next === "daylight" ? "#eef6ff" : "#18162c");
		}
	}
	try {
		localStorage.setItem("orbital:theme", next);
	} catch {}
}

function toggleTheme() {
	applyTheme(theme === "daylight" ? "astral" : "daylight");
}

function toggleMotion() {
	motionEnabled = !motionEnabled;
	try {
		localStorage.setItem("orbital:motion", motionEnabled ? "on" : "off");
	} catch {}
}

async function ensureContributionDetails() {
	feedFailed = false;
	try {
		const cached = cachedContributionFeed(feedUrl);
		if (cached?.activity) {
			activity = cached.activity;
			details = cached;
		}
		const feed = await loadContributionFeed(feedUrl);
		if (!feed.activity) throw new Error("Missing activity");
		activity = feed.activity;
		details = feed;
	} catch {
		feedFailed = true;
	}
}

$effect(() => {
	if (!welcome && section === "code") void ensureContributionDetails();
});

function navigateToSection(
	target: Section,
	options?: { series?: string; project?: string },
) {
	window.scrollTo(0, 0);
	welcome = false;
	section = target;
	if (options?.series) {
		if (target === "series") selectedSeriesSlug = options.series;
		if (target === "graph") graphFocusSeries = options.series;
	}
	if (options?.project) selectedProjectId = options.project;
	pushUrl(
		target === "code" && selectedProjectId
			? `${localePrefix}/contribution/${selectedProjectId}/`
			: `${localePrefix}${sectionPaths[target]}`,
	);
}

function handleNavClick(event: MouseEvent, target: Section) {
	if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
	event.preventDefault();
	navigateToSection(target);
}

function returnToTitle(event?: MouseEvent) {
	if (event) {
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
			return;
		event.preventDefault();
	}
	window.scrollTo(0, 0);
	welcome = true;
	pushUrl(`${localePrefix}${welcomePath}`);
}

function openPost(post: ArchivePost) {
	selectedPostSlug = post.slug;
	recordArticleRead({
		slug: post.slug,
		title: post.title,
		url: post.url,
		seriesTitle: post.seriesTitle || "",
	});
	pushUrl(post.url);
	void articleReader?.open(post);
}

function closeReader() {
	if (welcome) {
		pushUrl(`${localePrefix}${welcomePath}`);
	} else {
		pushUrl(sectionHref(section));
	}
}

function openByUrl(url: string) {
	const found = posts.find((p) => p.url === url);
	if (found) {
		welcome = false;
		section = "articles";
		openPost(found);
	} else {
		navigateToSection("articles");
	}
}

function openSeriesInArchive(entry: ArchiveSeries) {
	seriesFilter = entry.slug;
	category = "";
	tag = "";
	query = "";
	navigateToSection("articles");
}

function openSeriesInGraph(entry: ArchiveSeries) {
	graphFocusSeries = entry.parent || entry.slug;
	navigateToSection("graph", { series: entry.parent || entry.slug });
}

function resetFilters() {
	category = "";
	tag = "";
	query = "";
	seriesFilter = "";
}

onMount(() => {
	hydrateVnProgress();

	try {
		const savedVolume = localStorage.getItem(volumeKey);
		if (savedVolume && /^(100|[1-9]?\d)$/.test(savedVolume)) {
			volume = Number(savedVolume);
		}
		const savedTheme = localStorage.getItem("orbital:theme");
		applyTheme(savedTheme === "astral" ? "astral" : "daylight");
		systemReducedMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		const savedMotion = localStorage.getItem("orbital:motion");
		if (savedMotion === "off" || systemReducedMotion) motionEnabled = false;
	} catch {
		applyTheme("daylight");
	}

	if (hasArticle) {
		const currentPath =
			document.body.dataset.articlePath || window.location.pathname;
		const matched = posts.find((p) => p.url === currentPath);
		if (matched) {
			welcome = false;
			section = "articles";
			recordArticleRead({
				slug: matched.slug,
				title: matched.title,
				url: matched.url,
				seriesTitle: matched.seriesTitle || "",
			});
			void articleReader?.open(matched);
		}
	}

	const onKeyDown = (event: KeyboardEvent) => {
		if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
			event.preventDefault();
			searchOpen = !searchOpen;
			if (searchOpen) {
				requestAnimationFrame(() => searchInputEl?.focus());
			}
		} else if (event.key === "Escape" && searchOpen) {
			searchOpen = false;
		}
	};

	const onPopState = () => {
		const isWelcome = isWelcomeLocation(
			window.location.pathname,
			window.location.search,
			localePrefix,
		);
		const loc = resolveOrbitalLocation(
			window.location.pathname,
			posts,
			localePrefix,
		);
		const params = new URLSearchParams(window.location.search);
		if (loc.post) {
			welcome = false;
			void articleReader?.open(loc.post);
			return;
		}
		articleReader?.close(false);
		welcome = isWelcome;
		section = loc.section;
		if (loc.series) selectedSeriesSlug = loc.series;
		if (loc.section === "code")
			selectedProjectId = loc.contributionProject || projects[0]?.id || "";
		category = params.get("category") || "";
		tag = params.get("tag") || "";
		query = params.get("q") || "";
	};

	soundtrack.volume = volume / 100;
	player = createSoundtrack(soundtrack, (failed) => {
		playbackFailed = failed;
	});

	window.addEventListener("keydown", onKeyDown);
	window.addEventListener("popstate", onPopState);
	return () => {
		player.destroy();
		window.removeEventListener("keydown", onKeyDown);
		window.removeEventListener("popstate", onPopState);
	};
});
</script>

<svelte:head>
	{#if interfaceFonts && !welcome}
		<link rel="stylesheet" href={interfaceFonts} />
	{/if}
</svelte:head>

<audio
	bind:this={soundtrack}
	volume={volume / 100}
	preload="none"
	loop
	onplay={() => (playing = true)}
	onpause={() => (playing = false)}
	onerror={() => {
		playing = false;
		playbackFailed = true;
	}}
></audio>

<a class="skip-link" href="#yuzu-main">{t("跳到文章")}</a>

<!-- Full-Bleed Animated 2.5D Visual Novel Background Stage -->
<YuzuAnimatedStage {scene} {theme} {motionEnabled} loadingLabel={t("正在切换场景…")} />

<div class="terminal-shell yuzu-app-shell">
	{#if notFound}
		<main id="yuzu-main" class="yuzu-app-body" style="align-items:center; justify-content:center;">
			<YuzuFiligreeFrame variant="card" class="yuzu-adv-frame" style="max-width:520px; text-align:center;">
				<h1>{"404"}</h1>
				<p>{t("迷失在未知的剧情分支中")}</p>
				<button type="button" class="yuzu-btn-pink" onclick={() => returnToTitle()}>
					{t("返回标题")}
				</button>
			</YuzuFiligreeFrame>
		</main>
	{:else if welcome}
		<main id="yuzu-main" style="flex:1; display:flex; min-height:0;">
			<WelcomePortal
				{lang}
				{localePrefix}
				authorName={profile.name}
				authorAvatar={profile.avatar || "/images/orbital/author-avatar-210.webp"}
				{theme}
				{motionEnabled}
				onEnterSection={(target) => navigateToSection(target)}
				onContinue={openByUrl}
				onToggleTheme={toggleTheme}
				onToggleMotion={toggleMotion}
				onOpenConfig={() => configModal?.open()}
			/>
		</main>
	{:else}
		<YuzuHeaderRibbon
			{lang}
			code={sectionBanner.code}
			title={sectionBanner.title}
			{theme}
			{searchOpen}
			onToggleTheme={toggleTheme}
			onOpenSearch={() => {
				searchOpen = true;
				requestAnimationFrame(() => searchInputEl?.focus());
			}}
			onOpenConfig={() => configModal?.open()}
			onReturnTitle={() => returnToTitle()}
		/>

		<main id="yuzu-main" class="yuzu-app-body">
			{#if section === "articles"}
				<ArticleArchive
					{lang}
					posts={filteredPosts}
					selected={selectedPost}
					{category}
					{sort}
					{categories}
					{filterLabel}
					onSelect={(slug) => (selectedPostSlug = slug)}
					onOpen={openPost}
					onCategory={(val) => (category = val)}
					onToggleSort={() => (sort = sort === "newest" ? "oldest" : "newest")}
					onOpenSeries={(slug) => navigateToSection("series", { series: slug })}
					onResetFilters={resetFilters}
				/>
			{:else if section === "series"}
				<SeriesExplorer
					{lang}
					{series}
					{posts}
					selectedSlug={selectedSeriesSlug}
					onSelect={(slug) => {
						selectedSeriesSlug = slug;
						pushUrl(`${localePrefix}${sectionPaths.series}`);
					}}
					onOpenPost={openPost}
					onOpenInArchive={openSeriesInArchive}
					onOpenInGraph={openSeriesInGraph}
				/>
			{:else if section === "graph"}
				<KnowledgeAtlas
					{lang}
					{posts}
					{series}
					focusSeriesSlug={graphFocusSeries}
					onOpenPost={openPost}
					onOpenSeries={(slug) => navigateToSection("series", { series: slug })}
				/>
			{:else if section === "code" && activity && details}
				{#key selectedProjectId}
					<ContributionControl
						{lang}
						{projects}
						{activity}
						{details}
						selectedProjectId={selectedProjectId}
						onSelectProject={(id) => {
							selectedProjectId = id;
							pushUrl(`${localePrefix}/contribution/${id}/`);
						}}
					/>
				{/key}
			{:else if section === "code"}
				<section class="source-dock" aria-label={t("特别事件")}>
					<div class="mission-control">
						<nav class="yuzu-guild-grid" aria-label={t("开源仓库")}>
							{#each projects as project}
								<a class="yuzu-guild-banner" href={`${localePrefix}/contribution/${project.id}/`}>{project.name}</a>
							{/each}
						</nav>
						{#if feedFailed}
							<button class="yuzu-btn-cream" type="button" onclick={ensureContributionDetails}>{t("加载失败，点击重试")}</button>
						{:else}
							<YuzuNowLoading
								label={t("正在展开特别事件…")}
								heroine="kurumi"
								{motionEnabled}
							/>
						{/if}
					</div>
				</section>
			{:else if section === "about"}
				<ProfileDossier
					{lang}
					{profile}
					onReadArticles={() => navigateToSection("articles")}
					onOpenSeries={(slug) =>
						navigateToSection("series", slug ? { series: slug } : undefined)}
					onOpenContributions={() => navigateToSection("code")}
				/>
			{/if}
		</main>

		<YuzuBottomHud
			{lang}
			{localePrefix}
			{section}
			{motionEnabled}
			{rssHref}
			authorName={profile.name}
			onNavigateSection={handleNavClick}
			onReturnTitle={returnToTitle}
			onOpenConfig={() => configModal?.open()}
			onToggleMotion={toggleMotion}
			{sectionHref}
		/>
	{/if}
</div>

<!-- Search Overlay Palette (Ctrl K) -->
{#if searchOpen}
	<div
		class="yuzu-search-backdrop"
		role="presentation"
		onclick={(e) => {
			if (e.target === e.currentTarget) searchOpen = false;
		}}
	>
		<YuzuFiligreeFrame variant="card" class="yuzu-search-modal">
			<div class="yuzu-search-input-row">
				<TerminalIcon name="search" size={16} />
				<input
					bind:this={searchInputEl}
					type="search"
					bind:value={query}
					placeholder={t("检索章节标题、标签或路线…")}
					aria-label={t("剧情检索")}
				/>
				<button
					type="button"
					class="yuzu-btn-cream"
					onclick={() => (searchOpen = false)}
				>
					{"ESC"}
				</button>
			</div>

			<div class="yuzu-search-results" role="list">
				{#each searchResults as post (post.slug)}
					<button
						type="button"
						class="yuzu-search-item"
						onclick={() => {
							searchOpen = false;
							openPost(post);
						}}
					>
						<strong>{post.title}</strong>
						<time>{post.date}</time>
					</button>
				{:else}
					<p class="yuzu-briefing-summary">{t("当前还没有收录任何存档章节，静候新物语启幕。")}</p>
				{/each}
			</div>
		</YuzuFiligreeFrame>
	</div>
{/if}

<!-- System Config Modal (Always mounted so LanguageSwitcher aria-label exists on welcome!) -->
<ConfigModal
	bind:this={configModal}
	{theme}
	onSelectTheme={applyTheme}
	reducedMotion={!motionEnabled}
	{systemReducedMotion}
	toggleMotion={toggleMotion}
	{query}
	onSearch={(val, submitted) => {
		query = val;
		if (submitted && val.trim()) {
			welcome = false;
			section = "articles";
			configModal?.close();
		}
	}}
	{localePrefix}
/>

<!-- NVL Article Reader Modal -->
<ArticleReader
	bind:this={articleReader}
	reducedMotion={!motionEnabled}
	onClosed={closeReader}
	stylesheet={stylesheets?.reading}
	{theme}
	onToggleTheme={toggleTheme}
	posts={filteredPosts.length ? filteredPosts : posts}
	onSelectPost={openPost}
/>
