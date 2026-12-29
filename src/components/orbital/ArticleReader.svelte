<script lang="ts">
import { onDestroy, onMount, tick } from "svelte";
import { useTranslations } from "../../features/orbital/i18n/context";
import { heroineForArticle } from "../../features/orbital/yuzusoft-cast";
import { loadArticle, loadStylesheet } from "../../lib/content/article-loader";
import LanguageSwitcher from "./LanguageSwitcher.svelte";
import MusicToggle from "./MusicToggle.svelte";
import TerminalIcon from "./TerminalIcon.svelte";
import YuzuNowLoading from "../yuzusoft/YuzuNowLoading.svelte";
import { readingBeacon, revealOnView } from "./motion";
import type { ArchivePost } from "./types";

const { t, dateLocale } = useTranslations();

export let reducedMotion = false;
export let readerOpen = false;
export let onClosed: () => void = () => {};
export let stylesheet: string | undefined = undefined;
export let theme: "astral" | "daylight" = "daylight";
export let onToggleTheme: () => void = () => {};
export let posts: ArchivePost[] = [];
export let onSelectPost: (post: ArchivePost) => void = () => {};

const nvlSubtitle = "MIAO'S BLOG // TECHNICAL NVL READER";
const tocTitleEn = "CHAPTER INDEX";
const clearRibbonEn = "CHAPTER CLEAR";

let notifyOnClose = true;
let dialog: HTMLDialogElement;
let toolsHidden = false;
let readerScroll: HTMLDivElement;
let readerPost: ArchivePost | null = null;
let readerHtml = "";
let readingProgress = 0;
let activeHeading = "";
let mobileContents: HTMLDetailsElement;
let tocHidden = false;
let fontSize = 16;

$: readerHeadings =
	readerPost?.headings.filter((heading) => heading.depth <= 3) ?? [];
$: firstHeadingDepth = Math.min(
	...readerHeadings.map((heading) => heading.depth),
	3,
);

$: currentPostIndex = readerPost
	? posts.findIndex((item) => item.slug === readerPost?.slug)
	: -1;
$: prevPost = currentPostIndex > 0 ? posts[currentPostIndex - 1] : null;
$: nextPost =
	currentPostIndex >= 0 && currentPostIndex < posts.length - 1
		? posts[currentPostIndex + 1]
		: null;

$: activeHeroine = heroineForArticle(
	readerPost?.slug || readerPost?.title,
	readerPost?.series || readerPost?.seriesTitle,
	Math.max(0, currentPostIndex),
);

$: chapterTag = readerPost
	? `SCENARIO // CH.${String(Math.max(1, readerPost.seriesOrder ?? currentPostIndex + 1)).padStart(2, "0")}${readerPost.seriesTitle ? ` · ${readerPost.seriesTitle}` : ""}`
	: "SCENARIO";

$: chibiBubbleText =
	readingProgress >= 92
		? t("本章攻略完成 ★")
		: readingProgress > 2
			? t("进度 {v0}% · 加油哦！", { v0: Math.round(readingProgress) })
			: t("一起翻开这一章吧！");

let readerExit: Animation | null = null;
let headingAcquisition: Animation | null = null;
let cancelHeadingArrival: (() => void) | undefined;

function clearHeadingFeedback() {
	cancelHeadingArrival?.();
	cancelHeadingArrival = undefined;
	headingAcquisition?.cancel();
	headingAcquisition = null;
}

let copyStatus = "";
const copyFeedback = new Map<
	HTMLButtonElement,
	{ timer: ReturnType<typeof setTimeout>; animation?: Animation }
>();

function clearCopyFeedback() {
	for (const [button, feedback] of copyFeedback) {
		clearTimeout(feedback.timer);
		feedback.animation?.cancel();
		delete button.dataset.copied;
		button.setAttribute("aria-label", t("复制代码"));
		button.title = t("复制代码");
	}
	copyFeedback.clear();
	copyStatus = "";
}

$: if (reducedMotion)
	for (const feedback of copyFeedback.values()) feedback.animation?.cancel();
$: if (reducedMotion) clearHeadingFeedback();
$: if (reducedMotion && readerExit) {
	readerExit.cancel();
	readerExit = null;
	dialog?.close();
}

let loading = false;
let failed = false;
let requestId = 0;
let requestedHeading: string | undefined;
let backdropPress = false;

onMount(() => {
	try {
		const saved = Number(localStorage.getItem("orbital:reader-size"));
		if (saved >= 14 && saved <= 21) fontSize = saved;
	} catch {}
});

function adjustFontSize(delta: number) {
	fontSize = Math.min(21, Math.max(14, fontSize + delta));
	try {
		localStorage.setItem("orbital:reader-size", String(fontSize));
	} catch {}
}

function isBackdrop(event: MouseEvent) {
	if (!dialog?.open || event.target !== dialog) return false;
	const bounds = dialog.getBoundingClientRect();
	return (
		event.clientX < bounds.left ||
		event.clientX > bounds.right ||
		event.clientY < bounds.top ||
		event.clientY > bounds.bottom
	);
}

function readerPointerDown(event: PointerEvent) {
	if (!event.isPrimary) return;
	backdropPress = event.button === 0 && isBackdrop(event);
}

export async function open(post: ArchivePost, heading?: string) {
	notifyOnClose = true;
	clearCopyFeedback();
	clearHeadingFeedback();
	const currentRequest = ++requestId;
	requestedHeading = heading;
	readerExit?.cancel();
	readerExit = null;
	readerPost = post;
	readerHtml = "";
	readingProgress = 0;
	activeHeading = "";
	failed = false;
	loading = true;
	if (stylesheet) {
		try {
			await loadStylesheet(new URL(stylesheet, location.origin).href);
		} catch {
			if (currentRequest === requestId) location.assign(post.url);
			return;
		}
	}
	await tick();
	if (currentRequest !== requestId) return;
	if (!dialog.open) {
		dialog.showModal();
		readerScroll?.focus({ preventScroll: true });
	}
	toolsHidden = false;
	readerOpen = true;
	document.body.classList.add("reader-open");
	if (readerScroll) readerScroll.scrollTop = 0;
	try {
		const html = await loadArticle(post.contentUrl);
		if (currentRequest !== requestId) return;
		readerHtml = html;
		loading = false;
		await tick();
		readerScroll
			?.querySelectorAll<HTMLButtonElement>(".copy-btn")
			.forEach((button) => {
				button.setAttribute("aria-label", t("复制代码"));
				button.title = t("复制代码");
			});
		if (heading) jumpToHeading(heading);
		updateProgress();
	} catch {
		if (currentRequest === requestId) {
			failed = true;
			loading = false;
		}
	}
}

export function close(notify = true) {
	closeReader(notify);
}

function closeReader(notify = true) {
	notifyOnClose = notify;
	if (!dialog?.open || readerExit) return;
	clearHeadingFeedback();
	if (reducedMotion) {
		dialog.close();
		return;
	}
	const animation = dialog.animate(
		[
			{ opacity: 1, transform: "translateY(0) scale(1)" },
			{ opacity: 0, transform: "translateY(14px) scale(.985)" },
		],
		{ duration: 180, easing: "ease-in", fill: "forwards" },
	);
	readerExit = animation;
	animation.finished
		.then(() => {
			if (readerExit !== animation) return;
			readerExit = null;
			animation.cancel();
			dialog.close();
		})
		.catch(() => {});
}

function readerClosed() {
	backdropPress = false;
	clearCopyFeedback();
	clearHeadingFeedback();
	requestId++;
	readerExit?.cancel();
	readerExit = null;
	readerOpen = false;
	readerHtml = "";
	readerPost = null;
	document.body.classList.remove("reader-open");
	if (notifyOnClose) onClosed();
}

function jumpToHeading(slug: string) {
	if (mobileContents) mobileContents.open = false;
	const heading = readerScroll?.querySelector(`[id="${CSS.escape(slug)}"]`);
	clearHeadingFeedback();
	if (!heading) return;
	heading.scrollIntoView({
		behavior: reducedMotion ? "instant" : "smooth",
		block: "start",
	});
	if (reducedMotion) return;
	const targetHeading = heading;
	let frame = 0;
	const started = performance.now();
	let previousTop = readerScroll.scrollTop;
	let lastMovement = started;
	const cancel = () => {
		cancelAnimationFrame(frame);
		readerScroll.removeEventListener("wheel", cancel);
		readerScroll.removeEventListener("touchstart", cancel);
		readerScroll.removeEventListener("keydown", cancel);
	};
	cancelHeadingArrival = cancel;
	readerScroll.addEventListener("wheel", cancel, { passive: true });
	readerScroll.addEventListener("touchstart", cancel, { passive: true });
	readerScroll.addEventListener("keydown", cancel);
	function locate(now: number) {
		const scrollTop = readerScroll.scrollTop;
		if (Math.abs(scrollTop - previousTop) > 0.5) lastMovement = now;
		previousTop = scrollTop;
		if (now - lastMovement < 100 && now - started < 1800) {
			frame = requestAnimationFrame(locate);
			return;
		}
		cancel();
		cancelHeadingArrival = undefined;
		const bounds = targetHeading.getBoundingClientRect();
		const viewport = readerScroll.getBoundingClientRect();
		if (
			!dialog.open ||
			reducedMotion ||
			bounds.bottom <= viewport.top ||
			bounds.top >= viewport.bottom
		)
			return;
		headingAcquisition = targetHeading.animate(
			[
				{
					backgroundColor: "rgba(238, 111, 158, 0.18)",
					boxShadow: "inset 3px 0 #ee6f9e",
				},
				{
					backgroundColor: "transparent",
					boxShadow: "inset 3px 0 transparent",
				},
			],
			{ duration: 1100, easing: "ease-out" },
		);
	}
	frame = requestAnimationFrame(locate);
}

function jumpToStart() {
	clearHeadingFeedback();
	if (mobileContents) mobileContents.open = false;
	readerScroll?.scrollTo({
		top: 0,
		behavior: reducedMotion ? "instant" : "smooth",
	});
}

function toggleIndexPanel() {
	if (typeof window !== "undefined" && window.innerWidth <= 900) {
		if (mobileContents) {
			mobileContents.open = !mobileContents.open;
			if (mobileContents.open)
				mobileContents.scrollIntoView({ block: "start" });
		}
		return;
	}
	tocHidden = !tocHidden;
}

function updateProgress() {
	if (!readerScroll || !readerOpen) return;
	const range = readerScroll.scrollHeight - readerScroll.clientHeight;
	readingProgress =
		range > 0 ? Math.min(100, (readerScroll.scrollTop / range) * 100) : 100;
	const top = readerScroll.getBoundingClientRect().top;
	let current = "";
	for (const heading of readerHeadings) {
		const element = readerScroll.querySelector(
			`[id="${CSS.escape(heading.slug)}"]`,
		);
		if (element && element.getBoundingClientRect().top <= top + 110)
			current = heading.slug;
	}
	if (range > 0 && range - readerScroll.scrollTop <= 2)
		current = readerHeadings.at(-1)?.slug ?? "";
	activeHeading = current;
}

async function readerAction(event: MouseEvent) {
	const closeFromBackdrop = backdropPress && isBackdrop(event);
	backdropPress = false;
	if (closeFromBackdrop) {
		closeReader();
		return;
	}
	if (!(event.target instanceof Element) || !dialog?.open) return;
	const copyButton = event.target.closest<HTMLButtonElement>(
		".reading-dialog .copy-btn",
	);
	if (copyButton) {
		const code = [
			...(copyButton.closest("pre")?.querySelectorAll(".ec-line .code") ?? []),
		]
			.map((line) => line.textContent)
			.join("\n");
		const copyRequest = requestId;
		try {
			await navigator.clipboard.writeText(code);
			if (copyRequest !== requestId || !dialog.open || !copyButton.isConnected)
				return;
			const previous = copyFeedback.get(copyButton);
			clearTimeout(previous?.timer);
			previous?.animation?.cancel();
			copyButton.dataset.copied = "true";
			copyButton.setAttribute("aria-label", t("已复制代码"));
			copyButton.title = t("已复制代码");
			copyStatus = "";
			await tick();
			if (copyRequest !== requestId || !dialog.open) return;
			copyStatus = t("已复制代码");
			const animation = reducedMotion
				? undefined
				: copyButton.animate(
						[
							{
								boxShadow:
									"0 0 0 2px #ee6f9e, 0 0 18px rgba(238, 111, 158, 0.35)",
							},
							{ boxShadow: "0 0 0 1px transparent, 0 0 0 transparent" },
						],
						{ duration: 520, easing: "ease-out" },
					);
			const timer = setTimeout(() => {
				delete copyButton.dataset.copied;
				copyButton.setAttribute("aria-label", t("复制代码"));
				copyButton.title = t("复制代码");
				copyFeedback.delete(copyButton);
			}, 1800);
			copyFeedback.set(copyButton, { timer, animation });
		} catch {
			if (copyRequest !== requestId || !dialog.open) return;
			copyStatus = t("复制失败，请选择代码复制");
			copyButton.setAttribute("aria-label", copyStatus);
			copyButton.title = copyStatus;
		}
	}
	const anchor = event.target.closest<HTMLAnchorElement>(
		'.reader-body a[href^="#"]',
	);
	if (anchor) {
		event.preventDefault();
		jumpToHeading(decodeURIComponent(anchor.hash.slice(1)));
	}
}

onDestroy(() => {
	clearCopyFeedback();
	requestId++;
	readerExit?.cancel();
	clearHeadingFeedback();
	if (typeof document !== "undefined")
		document.body.classList.remove("reader-open");
});
</script>

<svelte:document
	onpointerdown={readerPointerDown}
	onpointercancel={() => {
		backdropPress = false;
	}}
	onclick={readerAction}
/>

<dialog
	bind:this={dialog}
	class="reading-dialog yuzu-nvl-dialog"
	class:tools-hidden={toolsHidden}
	class:motion-paused={reducedMotion}
	class:is-toc-hidden={tocHidden}
	style={`--reader-font-size:${fontSize}px;`}
	onclose={readerClosed}
	oncancel={(event) => {
		event.preventDefault();
		closeReader();
	}}
	aria-labelledby="reader-title"
>
	<span class="reader-copy-status sr-only" role="status" aria-live="polite" aria-atomic="true">
		{copyStatus}
	</span>

	{#if readerPost}
		<!-- Ornate Yuzusoft NVL Frame Chrome (4-corner floral filigree + top-left satin bow) -->
		<span class="yuzu-nvl-inner-border" aria-hidden="true"></span>
		<svg class="yuzu-nvl-filigree yuzu-nvl-filigree--tl" viewBox="0 0 44 44" aria-hidden="true">
			<path d="M3 30 C3 12 12 3 30 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
			<path d="M8 22 C8 13 13 8 22 8" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" opacity="0.65" />
			<path d="M13 13 L15 9 L17 13 L21 15 L17 17 L15 21 L13 17 L9 15 Z" fill="currentColor" opacity="0.78" />
			<circle cx="30" cy="3" r="1.9" fill="currentColor" />
			<circle cx="3" cy="30" r="1.9" fill="currentColor" />
		</svg>
		<svg class="yuzu-nvl-filigree yuzu-nvl-filigree--tr" viewBox="0 0 44 44" aria-hidden="true">
			<path d="M3 30 C3 12 12 3 30 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
			<path d="M8 22 C8 13 13 8 22 8" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" opacity="0.65" />
			<path d="M13 13 L15 9 L17 13 L21 15 L17 17 L15 21 L13 17 L9 15 Z" fill="currentColor" opacity="0.78" />
			<circle cx="30" cy="3" r="1.9" fill="currentColor" />
			<circle cx="3" cy="30" r="1.9" fill="currentColor" />
		</svg>
		<svg class="yuzu-nvl-filigree yuzu-nvl-filigree--bl" viewBox="0 0 44 44" aria-hidden="true">
			<path d="M3 30 C3 12 12 3 30 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
			<path d="M8 22 C8 13 13 8 22 8" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" opacity="0.65" />
			<path d="M13 13 L15 9 L17 13 L21 15 L17 17 L15 21 L13 17 L9 15 Z" fill="currentColor" opacity="0.78" />
			<circle cx="30" cy="3" r="1.9" fill="currentColor" />
			<circle cx="3" cy="30" r="1.9" fill="currentColor" />
		</svg>
		<svg class="yuzu-nvl-filigree yuzu-nvl-filigree--br" viewBox="0 0 44 44" aria-hidden="true">
			<path d="M3 30 C3 12 12 3 30 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
			<path d="M8 22 C8 13 13 8 22 8" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" opacity="0.65" />
			<path d="M13 13 L15 9 L17 13 L21 15 L17 17 L15 21 L13 17 L9 15 Z" fill="currentColor" opacity="0.78" />
			<circle cx="30" cy="3" r="1.9" fill="currentColor" />
			<circle cx="3" cy="30" r="1.9" fill="currentColor" />
		</svg>

		{#if theme === "daylight"}
			<svg class="yuzu-nvl-bow" viewBox="0 0 72 52" aria-hidden="true">
				<path d="M33 25 C21 9 4 12 6 25 C8 36 22 35 33 27 Z" fill="#ffb3ce" stroke="#e46897" stroke-width="1.8" />
				<path d="M39 25 C51 9 68 12 66 25 C64 36 50 35 39 27 Z" fill="#ffc7dd" stroke="#e46897" stroke-width="1.8" />
				<path d="M33 28 C25 38 19 46 14 50 L25 47 L32 35 Z" fill="#f798bc" stroke="#e46897" stroke-width="1.4" />
				<path d="M39 28 C47 38 53 46 58 50 L47 47 L40 35 Z" fill="#f798bc" stroke="#e46897" stroke-width="1.4" />
				<ellipse cx="36" cy="26" rx="6.2" ry="5.4" fill="#ffe1ee" stroke="#e46897" stroke-width="1.8" />
			</svg>
		{/if}

		<!-- Top Micro Eyebrow -->
		<div class="yuzu-nvl-eyebrow" aria-hidden="true">
			<span>{nvlSubtitle}</span>
		</div>

		<!-- Top Galgame Scenario Header Bar -->
		<header class="reader-header vn-nvl-header">
			<div class="vn-nvl-heading">
				<span class="yuzu-nvl-scenario-ribbon" aria-hidden="true">
					{chapterTag}
				</span>
				<strong class="vn-nvl-title">{readerPost.title}</strong>
			</div>

			<button type="button" class="reader-tools-toggle vn-nvl-icon-btn" aria-label={t("阅读工具")} aria-expanded={!toolsHidden} onclick={() => (toolsHidden = !toolsHidden)}>
				<TerminalIcon name="settings" size={17} />
			</button>
			<div class="vn-nvl-controls">
				<MusicToggle reader />
				<span
					class="reader-header-progress vn-progress-ring"
					style={`--progress:${Math.round(readingProgress)}%`}
					aria-label={t("阅读进度")}
				>
					<span>{`${Math.round(readingProgress)}%`}</span>
				</span>

				<div class="yuzu-nvl-size-group" role="group" aria-label={t("调整字号")}>
					<button
						type="button"
						class="vn-nvl-pill-btn"
						disabled={fontSize <= 14}
						onclick={() => adjustFontSize(-1)}
						aria-label={t("缩小字号")}
					>
						{"A-"}
					</button>
					<button
						type="button"
						class="vn-nvl-pill-btn"
						disabled={fontSize >= 21}
						onclick={() => adjustFontSize(1)}
						aria-label={t("增大字号")}
					>
						{"A+"}
					</button>
				</div>

				<button
					class="vn-nvl-icon-btn"
					type="button"
					onclick={onToggleTheme}
					aria-label={theme === "astral"
						? t("切换到晴空主题")
						: t("切换到星夜主题")}
				>
					<TerminalIcon name={theme === "astral" ? "moon" : "sun"} size={16} />
				</button>

				<LanguageSwitcher
					{reducedMotion}
					heading={loading ? undefined : activeHeading}
				/>

				<button
					class="reader-close vn-nvl-icon-btn"
					type="button"
					onclick={() => closeReader()}
					aria-label={t("合上剧本")}
				>
					<TerminalIcon name="close" size={17} />
				</button>
			</div>
		</header>

		<div class="reading-meter" aria-hidden="true">
			<span style={`width:${readingProgress}%`}></span>
		</div>

		<!-- Main Split NVL Stage: Left Bookmark Sidebar + Cheering Chibi | Right Reading Canvas -->
		<div class="reader-layout yuzu-nvl-body">
			<aside class="reader-toc yuzu-nvl-sidebar">
				<div class="yuzu-nvl-toc-head">
					<span class="yuzu-nvl-toc-title" aria-hidden="true">{tocTitleEn}</span>
					<svg class="yuzu-nvl-divider" viewBox="0 0 180 14" aria-hidden="true">
						<path d="M8 7 H72 M108 7 H172" stroke="currentColor" stroke-width="1.2" opacity="0.6" />
						<path d="M90 2 L94 7 L90 12 L86 7 Z" fill="currentColor" />
						<circle cx="78" cy="7" r="1.5" fill="currentColor" opacity="0.7" />
						<circle cx="102" cy="7" r="1.5" fill="currentColor" opacity="0.7" />
					</svg>
				</div>

				<nav
					class="yuzu-nvl-toc-list"
					aria-label={t("章节目录")}
					use:readingBeacon={{ key: activeHeading, open: readerOpen }}
				>
					<span class="toc-tracer" aria-hidden="true"></span>
					<button
						type="button"
						class:active={!activeHeading}
						aria-current={!activeHeading ? "location" : undefined}
						onclick={jumpToStart}
					>
						<span class="yuzu-toc-gem" aria-hidden="true">
							{!activeHeading ? "◆" : "◇"}
						</span>
						<span class="toc-number">{"00."}</span>
						<span class="yuzu-toc-text">{t("序幕")}</span>
					</button>
					{#each readerHeadings as heading, index}
						{@const isCurrent = activeHeading === heading.slug}
						<button
							type="button"
							class:active={isCurrent}
							class:subheading={heading.depth > firstHeadingDepth}
							aria-current={isCurrent ? "location" : undefined}
							onclick={() => jumpToHeading(heading.slug)}
						>
							<span class="yuzu-toc-gem" aria-hidden="true">
								{isCurrent ? "◆" : "◇"}
							</span>
							<span class="toc-number">
								{`${String(index + 1).padStart(2, "0")}.`}
							</span>
							<span class="yuzu-toc-text">{heading.text}</span>
						</button>
					{/each}
				</nav>

				<!-- Cheering Yuzusoft SD Chibi Reading Companion -->
				<div class="yuzu-nvl-companion" aria-hidden="true">
					<div class="yuzu-nvl-speech">
						<span>{chibiBubbleText}</span>
					</div>
					<div class="yuzu-nvl-chibi-row">
						<img
							class="yuzu-live-chibi"
							src={activeHeroine.chibi}
							alt=""
							width="116"
							height="116"
							decoding="async"
						/>
						<span class="yuzu-nvl-chibi-tag">
							{`${activeHeroine.name} · ${activeHeroine.work}`}
						</span>
					</div>
				</div>
			</aside>

			<div
				class="reader-scroll yuzu-nvl-scroll"
				bind:this={readerScroll}
				onscroll={updateProgress}
				tabindex="0"
				role="region"
				aria-label={t("文章")}
			>
				<article class="reader-article" lang={dateLocale}>
					<header class="reader-title-block">
						<div class="reader-article-meta">
							{#if readerPost.seriesTitle}
								<span class="yuzu-reader-pill is-pink">
									{readerPost.seriesTitle}
								</span>
							{/if}
							{#each readerPost.tags.slice(0, 4) as tagItem}
								<span class="yuzu-reader-pill">{tagItem}</span>
							{/each}
							<time
								class="yuzu-reader-date"
								datetime={new Date(readerPost.timestamp)
									.toISOString()
									.slice(0, 10)}
							>
								{readerPost.date}
							</time>
						</div>
						<h1 id="reader-title">{readerPost.title}</h1>
					</header>

					{#if readerPost.contentLang !== dateLocale}
						<p class="reader-language-note" lang={dateLocale}>
							{t("这篇文章暂无当前语言译文，以下为中文原文。")}
						</p>
					{/if}

					<details class="reader-mobile-contents" bind:this={mobileContents}>
						<summary>
							<span>{t("章节目录")}</span>
							<TerminalIcon name="chevron-right" size={15} />
						</summary>
						<nav aria-label={t("章节目录")}>
							<button type="button" onclick={jumpToStart}>
								{t("序幕")}
							</button>
							{#each readerHeadings as heading}
								<button
									type="button"
									class:active={activeHeading === heading.slug}
									onclick={() => jumpToHeading(heading.slug)}
								>
									{heading.text}
								</button>
							{/each}
						</nav>
					</details>

					<div
						class="reader-body"
						lang={readerPost.contentLang}
						aria-busy={loading}
						use:revealOnView={{
							key: `${readerPost.slug}|${loading}`,
							enabled: readerOpen && !loading && !reducedMotion,
							selector: "img, svg[role='img'], .mermaid",
						}}
					>
						{#if loading}
							<YuzuNowLoading
								label={t("正在展开剧情剧本…")}
								heroine={activeHeroine.id}
								motionEnabled={!reducedMotion}
							/>
						{:else if failed}
							<div role="alert" class="yuzu-reader-error">
								<p>{t("剧本读取失败，请稍后重试。")}</p>
								<button
									type="button"
									class="yuzu-btn-pink"
									onclick={() => readerPost && open(readerPost, requestedHeading)}
								>
									{t("重新读取")}
								</button>
								<p>
									<a href={readerPost.url}>{t("在新窗口展开章节 ↗")}</a>
								</p>
							</div>
						{:else}
							{@html readerHtml}
						{/if}
					</div>

					<!-- End-of-Chapter Yuzusoft CHAPTER CLEAR Ribbon & Chapter Navigation -->
					<div class="reader-end yuzu-nvl-clear">
						<div class="yuzu-clear-ribbon-banner" aria-hidden="true">
							<svg class="yuzu-clear-ribbon-svg" viewBox="0 0 340 62">
								<defs>
									<linearGradient id="yuzuClearGrad" x1="0%" y1="0%" x2="100%" y2="0%">
										<stop offset="0%" stop-color="#ffb2cd" />
										<stop offset="50%" stop-color="#ffe1a8" />
										<stop offset="100%" stop-color="#ffb2cd" />
									</linearGradient>
								</defs>
								<path d="M16 18 L52 18 L44 50 L10 54 L24 36 Z" fill="#f393b6" stroke="#d86894" stroke-width="1.3" />
								<path d="M324 18 L288 18 L296 50 L330 54 L316 36 Z" fill="#f393b6" stroke="#d86894" stroke-width="1.3" />
								<path d="M44 12 Q170 2 296 12 L292 48 Q170 38 48 48 Z" fill="url(#yuzuClearGrad)" stroke="#d86894" stroke-width="1.6" />
								<text x="170" y="33" text-anchor="middle" font-family="'Source Serif 4 Variable', Georgia, serif" font-size="16" font-weight="800" letter-spacing="2.2" fill="#8b3b5a">
									{`★ ${clearRibbonEn} ★`}
								</text>
							</svg>
						</div>

						<div class="yuzu-clear-actions">
							{#if prevPost}
								<button
									type="button"
									class="yuzu-btn-cream"
									onclick={() => prevPost && onSelectPost(prevPost)}
								>
									<TerminalIcon name="chevron-left" size={14} />
									<span>{t("上一章")}</span>
								</button>
							{/if}
							<button
								type="button"
								class="yuzu-btn-pink"
								onclick={() => closeReader()}
							>
								<span>{t("返回回想录")}</span>
								<TerminalIcon name="arrow-left" size={14} />
							</button>
							{#if nextPost}
								<button
									type="button"
									class="yuzu-btn-blue"
									onclick={() => nextPost && onSelectPost(nextPost)}
								>
									<span>{t("下一章")}</span>
									<TerminalIcon name="chevron-right" size={14} />
								</button>
							{/if}
						</div>
					</div>
				</article>
			</div>
		</div>

		<!-- Bottom Floating Classic Yuzusoft Quick-System Bar -->
		<footer class="vn-reader-dock yuzu-nvl-dock">
			<button
				type="button"
				disabled={!prevPost}
				onclick={() => prevPost && onSelectPost(prevPost)}
			>
				<span aria-hidden="true">{"◀ PREV"}</span>
			</button>
			<span class="yuzu-dock-dot" aria-hidden="true">·</span>
			<button type="button" onclick={jumpToStart}>
				<span aria-hidden="true">{"TOP"}</span>
			</button>
			<span class="yuzu-dock-dot" aria-hidden="true">·</span>
			<button type="button" onclick={toggleIndexPanel}>
				<span aria-hidden="true">{"INDEX"}</span>
			</button>
			<span class="yuzu-dock-dot" aria-hidden="true">·</span>
			<button type="button" onclick={() => adjustFontSize(fontSize >= 19 ? -3 : 1)}>
				<span aria-hidden="true">{"A-/A+"}</span>
			</button>
			<span class="yuzu-dock-dot" aria-hidden="true">·</span>
			<button type="button" onclick={onToggleTheme}>
				<span aria-hidden="true">{theme === "astral" ? "NIGHT" : "DAY"}</span>
			</button>
			<span class="yuzu-dock-dot" aria-hidden="true">·</span>
			<button
				type="button"
				disabled={!nextPost}
				onclick={() => nextPost && onSelectPost(nextPost)}
			>
				<span aria-hidden="true">{"NEXT ▶"}</span>
			</button>
			<span class="yuzu-dock-dot" aria-hidden="true">·</span>
			<button type="button" onclick={() => closeReader()}>
				<span aria-hidden="true">{"CLOSE"}</span>
			</button>
		</footer>
	{/if}
</dialog>
