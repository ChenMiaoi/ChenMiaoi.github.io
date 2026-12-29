<script lang="ts">
import type { Locale } from "../../constants/locales";
import { welcomePath, type Section } from "../../lib/content/navigation";
import { createTranslations } from "../../features/orbital/i18n";
import { siteConfig } from "../../config";
import TerminalIcon from "../orbital/TerminalIcon.svelte";

interface Props {
	lang: Locale;
	localePrefix: string;
	section: Section;
	motionEnabled: boolean;
	rssHref: string;
	authorName: string;
	onNavigateSection: (event: MouseEvent, target: Section) => void;
	onReturnTitle: (event: MouseEvent) => void;
	onOpenConfig: () => void;
	onToggleMotion: () => void;
	sectionHref: (target: Section) => string;
}

const {
	lang,
	localePrefix,
	section,
	motionEnabled,
	rssHref,
	authorName,
	onNavigateSection,
	onReturnTitle,
	onOpenConfig,
	onToggleMotion,
	sectionHref,
}: Props = $props();

const t = $derived(createTranslations(lang).t);

const icons = {
	code: "code",
	articles: "article",
	series: "series",
	graph: "graph",
	about: "about",
};
const navItems = $derived<Array<{ id: Section; en: string; label: string }>>([
	{ id: "code", en: "EXTRA", label: t("特别事件") },
	{ id: "articles", en: "LOAD", label: t("文章回想") },
	{ id: "series", en: "ROUTES", label: t("剧情路线") },
	{ id: "graph", en: "FLOWCHART", label: t("分支星图") },
	{ id: "about", en: "PROFILE", label: t("角色档案") },
]);
</script>

<footer class="yuzu-bottom-hud">
	<button
		type="button"
		class="yuzu-hud-brand"
		onclick={(e) => onNavigateSection(e, "about")}
		aria-label={t("关于作者：{v0}", { v0: authorName })}
	>
		<img src="/images/yuzusoft/site-emblem.webp" alt="" width="24" height="24" />
		<span>{siteConfig.title}</span>
	</button>

	<nav class="yuzu-hud-nav" aria-label={t("主导航")}>
		<a
			href={`${localePrefix}${welcomePath}`}
			class="yuzu-hud-link"
			onclick={onReturnTitle}
		>
			<span class="yuzu-hud-en" aria-hidden="true">{"TITLE"}</span>
			<span>{t("标题")}</span>
		</a>
		<span class="yuzu-hud-dot" aria-hidden="true">·</span>
		{#each navItems as item, idx}
			<a
				href={sectionHref(item.id)}
				class="yuzu-hud-link hud-section"
				class:is-active={section === item.id}
				aria-current={section === item.id ? "page" : undefined}
				onclick={(e) => onNavigateSection(e, item.id)}
			>
				<TerminalIcon name={icons[item.id]} size={19} />
				<span class="yuzu-hud-en" aria-hidden="true">{item.en}</span>
				<span>{item.label}</span>
			</a>
			{#if idx < navItems.length - 1}
				<span class="yuzu-hud-dot" aria-hidden="true">·</span>
			{/if}
		{/each}
		<span class="yuzu-hud-dot" aria-hidden="true">·</span>
		<button type="button" class="yuzu-hud-link" onclick={onOpenConfig}>
			<span class="yuzu-hud-en" aria-hidden="true">{"CONFIG"}</span>
			<span>{t("设定")}</span>
		</button>
	</nav>

	<div class="yuzu-hud-right">
		<button
			type="button"
			class="yuzu-hud-motion"
			onclick={onToggleMotion}
			aria-pressed={motionEnabled}
			aria-label={motionEnabled ? t("暂停演出特效") : t("恢复演出特效")}
		>
			<TerminalIcon name={motionEnabled ? "pause" : "play"} size={12} />
			<span>{motionEnabled ? t("演出开启") : t("演出暂停")}</span>
		</button>
		<a href={rssHref} class="yuzu-hud-rss" aria-label={t("追更订阅")}>
			<TerminalIcon name="rss" size={12} />
			<span>{t("追更订阅")}</span>
		</a>
	</div>
</footer>
