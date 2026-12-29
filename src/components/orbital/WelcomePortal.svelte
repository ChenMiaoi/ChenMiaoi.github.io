<script lang="ts">
import { siteConfig } from "../../config";
import type { Locale } from "../../constants/locales";
import type { Section } from "../../lib/content/navigation";
import { createTranslations } from "../../features/orbital/i18n";
import { vnProgress } from "../../features/orbital/vn-progress";
import MusicToggle from "./MusicToggle.svelte";
import TerminalIcon from "./TerminalIcon.svelte";

interface Props {
	lang: Locale;
	localePrefix: string;
	authorName: string;
	authorAvatar: string;
	theme: "daylight" | "astral";
	motionEnabled: boolean;
	onEnterSection: (section: Section) => void;
	onContinue?: (url: string) => void;
	onToggleTheme: () => void;
	onToggleMotion: () => void;
	onOpenConfig: () => void;
}

const {
	lang,
	localePrefix,
	authorName,
	authorAvatar,
	theme,
	motionEnabled,
	onEnterSection,
	onContinue,
	onToggleTheme,
	onToggleMotion,
	onOpenConfig,
}: Props = $props();

const t = $derived(createTranslations(lang).t);
const progress = $derived($vnProgress);
const hasContinue = $derived(Boolean(progress.lastRead));

function openSection(event: MouseEvent, target: Section) {
	if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
	event.preventDefault();
	onEnterSection(target);
}

function handleContinue() {
	if (progress.lastRead && onContinue) {
		onContinue(progress.lastRead.url);
	} else {
		onEnterSection("articles");
	}
}
</script>

<section class="welcome-portal yuzu-title-screen" aria-label={siteConfig.title}>
	<!-- Center: Ornate Yuzusoft Ribbon Title Logo + Galgame Start Menu (NO 看板娘!) -->
	<div class="yuzu-title-center">
		<div class="yuzu-title-emblem">
			<svg
				class="yuzu-logo-svg"
				viewBox="0 0 640 165"
				role="img"
				aria-label={siteConfig.title}
			>
				<defs>
					<linearGradient id="yuzuTitleFillDay" x1="0%" y1="0%" x2="100%" y2="100%">
						<stop offset="0%" stop-color="#69b8f8" />
						<stop offset="48%" stop-color="#8b8cf2" />
						<stop offset="100%" stop-color="#f284b2" />
					</linearGradient>
					<linearGradient id="yuzuTitleFillNight" x1="0%" y1="0%" x2="100%" y2="100%">
						<stop offset="0%" stop-color="#fff4d2" />
						<stop offset="52%" stop-color="#ffd0a0" />
						<stop offset="100%" stop-color="#ffa8cc" />
					</linearGradient>
					<linearGradient id="yuzuBowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
						<stop offset="0%" stop-color="#ffe7b0" />
						<stop offset="55%" stop-color="#f8b684" />
						<stop offset="100%" stop-color="#f48cb8" />
					</linearGradient>
				</defs>

				<!-- Decorative Star Sparkles -->
				<g fill={theme === "astral" ? "#ffe7a8" : "#ffcf7d"}>
					<path d="M98 34 L102 22 L106 34 L118 38 L106 42 L102 54 L98 42 L86 38 Z" />
					<path d="M538 30 L541 20 L544 30 L554 33 L544 36 L541 46 L538 36 L528 33 Z" />
					<path d="M48 86 L50 80 L52 86 L58 88 L52 90 L50 96 L48 90 L42 88 Z" opacity="0.85" />
					<path d="M588 80 L590 74 L592 80 L598 82 L592 84 L590 90 L588 84 L582 82 Z" opacity="0.85" />
				</g>

				<!-- Main Title Wordmark with Crisp White Halo Outline -->
				<text
					x="320"
					y="102"
					text-anchor="middle"
					font-family="'Source Serif 4 Variable', 'Noto Serif SC Variable', Georgia, serif"
					font-size="88"
					font-weight="800"
					letter-spacing="2"
					stroke="#ffffff"
					stroke-width="11"
					stroke-linejoin="round"
					paint-order="stroke"
					fill={theme === "astral" ? "url(#yuzuTitleFillNight)" : "url(#yuzuTitleFillDay)"}
				>
					{siteConfig.title}
				</text>

				<!-- Ornate Golden Flourish & Center Satin Bow Underneath -->
				<g stroke="url(#yuzuBowGrad)" stroke-width="2.4" fill="none" stroke-linecap="round">
					<path d="M134 134 C194 126 244 134 294 134" />
					<path d="M506 134 C446 126 396 134 346 134" />
					<path d="M158 144 C188 148 214 142 232 136" opacity="0.72" stroke-width="1.6" />
					<path d="M482 144 C452 148 426 142 408 136" opacity="0.72" stroke-width="1.6" />
				</g>
				<g transform="translate(320, 134)">
					<path d="M-4 -2 C-18 -14 -34 -10 -32 0 C-30 9 -16 8 -4 2 Z" fill="url(#yuzuBowGrad)" stroke="#ffffff" stroke-width="1.8" />
					<path d="M4 -2 C18 -14 34 -10 32 0 C30 9 16 8 4 2 Z" fill="url(#yuzuBowGrad)" stroke="#ffffff" stroke-width="1.8" />
					<path d="M-3 3 L-18 22 L-10 21 L-2 8 Z" fill="#f7a4be" stroke="#ffffff" stroke-width="1.2" />
					<path d="M3 3 L18 22 L10 21 L2 8 Z" fill="#f7a4be" stroke="#ffffff" stroke-width="1.2" />
					<ellipse cx="0" cy="0" rx="6" ry="5" fill="#fff5d6" stroke="#ffffff" stroke-width="1.8" />
				</g>
			</svg>

			<p class="yuzu-title-tagline">
				{t("翻开这一页，让代码与星光交织成物语。")}
			</p>
		</div>

		<nav class="yuzu-title-menu" aria-label={t("主导航")}>
			{#if hasContinue && progress.lastRead}
				<button
					type="button"
					class="yuzu-menu-btn is-primary"
					onclick={handleContinue}
				>
					<span class="yuzu-menu-spark" aria-hidden="true">✦</span>
					<span class="yuzu-menu-label">
						<span class="yuzu-menu-en" aria-hidden="true">{"CONTINUE"}</span>
						<span aria-hidden="true">·</span>
						<span class="yuzu-menu-zh">{t("读取上次进度")}</span>
					</span>
					<span class="yuzu-menu-spark" aria-hidden="true">✦</span>
				</button>
				<div class="yuzu-title-resume-note" title={progress.lastRead.title}>
					{progress.lastRead.title}
				</div>
			{/if}

			<a
				href={`${localePrefix}/articles/`}
				class="yuzu-menu-btn portal-enter"
				class:is-primary={!hasContinue}
				onclick={(e) => openSection(e, "articles")}
			>
				<span class="yuzu-menu-spark" aria-hidden="true">✦</span>
				<span class="yuzu-menu-label">
					<span class="yuzu-menu-en" aria-hidden="true">{"START"}</span>
					<span aria-hidden="true">·</span>
					<span class="yuzu-menu-zh">{t("开始物语")}</span>
				</span>
				<span class="yuzu-menu-spark" aria-hidden="true">✦</span>
			</a>

			<a
				href={`${localePrefix}/series/`}
				class="yuzu-menu-btn"
				onclick={(e) => openSection(e, "series")}
			>
				<span class="yuzu-menu-spark" aria-hidden="true">✦</span>
				<span class="yuzu-menu-label">
					<span class="yuzu-menu-en" aria-hidden="true">{"CHAPTERS"}</span>
					<span aria-hidden="true">·</span>
					<span class="yuzu-menu-zh">{t("剧情路线")}</span>
				</span>
				<span class="yuzu-menu-spark" aria-hidden="true">✦</span>
			</a>

			<a
				href={`${localePrefix}/graph/`}
				class="yuzu-menu-btn"
				onclick={(e) => openSection(e, "graph")}
			>
				<span class="yuzu-menu-spark" aria-hidden="true">✦</span>
				<span class="yuzu-menu-label">
					<span class="yuzu-menu-en" aria-hidden="true">{"FLOWCHART"}</span>
					<span aria-hidden="true">·</span>
					<span class="yuzu-menu-zh">{t("分支星图")}</span>
				</span>
				<span class="yuzu-menu-spark" aria-hidden="true">✦</span>
			</a>

			<a
				href={`${localePrefix}/contribution/`}
				class="yuzu-menu-btn"
				onclick={(e) => openSection(e, "code")}
			>
				<span class="yuzu-menu-spark" aria-hidden="true">✦</span>
				<span class="yuzu-menu-label">
					<span class="yuzu-menu-en" aria-hidden="true">{"EXTRA"}</span>
					<span aria-hidden="true">·</span>
					<span class="yuzu-menu-zh">{t("开源委托")}</span>
				</span>
				<span class="yuzu-menu-spark" aria-hidden="true">✦</span>
			</a>

			<a
				href={`${localePrefix}/about/`}
				class="yuzu-menu-btn"
				onclick={(e) => openSection(e, "about")}
			>
				<span class="yuzu-menu-spark" aria-hidden="true">✦</span>
				<span class="yuzu-menu-label">
					<span class="yuzu-menu-en" aria-hidden="true">{"CHARACTER"}</span>
					<span aria-hidden="true">·</span>
					<span class="yuzu-menu-zh">{t("角色档案")}</span>
				</span>
				<span class="yuzu-menu-spark" aria-hidden="true">✦</span>
			</a>

			<button type="button" class="yuzu-menu-btn" onclick={onOpenConfig}>
				<span class="yuzu-menu-spark" aria-hidden="true">✦</span>
				<span class="yuzu-menu-label">
					<span class="yuzu-menu-en" aria-hidden="true">{"CONFIG"}</span>
					<span aria-hidden="true">·</span>
					<span class="yuzu-menu-zh">{t("系统设定")}</span>
				</span>
				<span class="yuzu-menu-spark" aria-hidden="true">✦</span>
			</button>
		</nav>
	</div>

	<!-- Bottom Corners: Clean Author Signature + Theme & Motion Controls -->
	<div class="yuzu-title-footer">
		<button
			type="button"
			class="yuzu-title-credit"
			onclick={() => onEnterSection("about")}
			aria-label={t("关于作者：{v0}", { v0: authorName })}
		>
			<img src={authorAvatar} alt="" width="36" height="36" />
			<div>
				<strong>{authorName}</strong>
				<span>{t("让我驱动你的世界。")}</span>
			</div>
		</button>

		<div class="yuzu-title-dock">
			<MusicToggle />
			<button
				type="button"
				class="yuzu-ctrl-pill"
				onclick={onToggleTheme}
				aria-label={theme === "astral" ? t("切换到晴空主题") : t("切换到星夜主题")}
			>
				{#if theme === "astral"}
					<TerminalIcon name="moon" size={14} />
					<span>{t("星夜")}</span>
				{:else}
					<TerminalIcon name="sun" size={14} />
					<span>{t("晴空")}</span>
				{/if}
			</button>
			<button
				type="button"
				class="yuzu-ctrl-pill"
				onclick={onToggleMotion}
				aria-pressed={motionEnabled}
				aria-label={motionEnabled ? t("暂停演出特效") : t("恢复演出特效")}
			>
				<TerminalIcon name={motionEnabled ? "pause" : "play"} size={13} />
				<span>{motionEnabled ? t("演出开启") : t("演出暂停")}</span>
			</button>
		</div>
	</div>
</section>
