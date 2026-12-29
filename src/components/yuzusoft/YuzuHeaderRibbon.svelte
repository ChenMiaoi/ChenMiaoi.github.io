<script lang="ts">
import type { Snippet } from "svelte";
import type { Locale } from "../../constants/locales";
import { createTranslations } from "../../features/orbital/i18n";
import { siteConfig } from "../../config";
import MusicToggle from "../orbital/MusicToggle.svelte";
import TerminalIcon from "../orbital/TerminalIcon.svelte";

interface Props {
	lang: Locale;
	code: string;
	title: string;
	theme: "daylight" | "astral";
	searchOpen?: boolean;
	onToggleTheme: () => void;
	onOpenSearch: () => void;
	onOpenConfig: () => void;
	onReturnTitle: () => void;
	center?: Snippet;
}

const {
	lang,
	code,
	title,
	theme,
	searchOpen = false,
	onToggleTheme,
	onOpenSearch,
	onOpenConfig,
	onReturnTitle,
	center,
}: Props = $props();

const t = $derived(createTranslations(lang).t);
</script>

<header class="terminal-header yuzu-ribbon-topbar">
	<div class="yuzu-ribbon-banner">
		<img
			class="yuzu-ribbon-emblem"
			src="/images/yuzusoft/site-emblem.webp"
			alt=""
			width="24"
			height="24"
		/>
		<span class="yuzu-ribbon-code">{code}</span>
		<span class="yuzu-ribbon-slash" aria-hidden="true">//</span>
		<strong class="yuzu-ribbon-title">{title}</strong>
		<span class="yuzu-ribbon-brand">{siteConfig.title}</span>
	</div>

	{#if center}
		<div class="yuzu-topbar-center">
			{@render center()}
		</div>
	{/if}

	<div class="yuzu-topbar-controls">
		<MusicToggle />
		<button
			type="button"
			class="yuzu-ctrl-pill"
			onclick={onOpenSearch}
			aria-expanded={searchOpen}
			aria-label={t("剧情检索")}
		>
			<TerminalIcon name="search" size={14} />
			<kbd>Ctrl K</kbd>
		</button>
		<button
			type="button"
			class="yuzu-ctrl-pill yuzu-ctrl-theme"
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
			onclick={onOpenConfig}
			aria-label={t("打开系统设定")}
		>
			<TerminalIcon name="settings" size={14} />
			<span>{t("设定")}</span>
		</button>
		<button
			type="button"
			class="yuzu-ctrl-pill yuzu-ctrl-back"
			onclick={onReturnTitle}
			aria-label={t("返回标题")}
		>
			<span>{t("返回标题")}</span>
			<TerminalIcon name="arrow-left" size={13} />
		</button>
	</div>
</header>
