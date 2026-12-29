<script lang="ts">
import type { Locale } from "../../constants/locales";
import type { ProfileConfig } from "../../types/config";
import { createTranslations } from "../../features/orbital/i18n";
import {
	HEROINE_CAST,
	HEROINE_LIST,
	type HeroineId,
} from "../../features/orbital/yuzusoft-cast";
import YuzuFiligreeFrame from "../yuzusoft/YuzuFiligreeFrame.svelte";
import TerminalIcon from "./TerminalIcon.svelte";

interface Props {
	lang: Locale;
	profile: ProfileConfig;
	onReadArticles: () => void;
	onOpenSeries: (seriesSlug?: string) => void;
	onOpenContributions: () => void;
}

const {
	lang,
	profile,
	onReadArticles,
	onOpenSeries,
	onOpenContributions,
}: Props = $props();

const t = $derived(createTranslations(lang).t);

let selectedHeroineId = $state<HeroineId>("kanna");
const activeHeroine = $derived(HEROINE_CAST[selectedHeroineId]);

const honors = $derived(profile.honors ?? []);
const timeline = $derived(profile.timeline ?? []);
const profileHandle = $derived(profile.handle ?? "");

function formatPeriod(start?: string, end?: string) {
	if (!start) return "";
	const s = start.replace("-", "/");
	const e = end ? end.replace("-", "/") : t("至今");
	return `${s} – ${e}`;
}
</script>

<div class="yuzu-character-view">
	<span class="yuzu-char-watermark" aria-hidden="true">{profile.name}</span>

	<div class="yuzu-char-left">
		<div class="yuzu-char-stage">
			<span class="yuzu-char-halo" aria-hidden="true"></span>
			{#key activeHeroine.id}
				<img
					class="yuzu-char-sprite yuzu-live-sprite"
					src={activeHeroine.sprite}
					alt={`${activeHeroine.name} (${activeHeroine.work})`}
					decoding="async"
				/>
			{/key}
		</div>

		<div class="yuzu-char-quote-ribbon">
			{`「${t("让我驱动你的世界。")}」`}
		</div>

		<div class="yuzu-cast-carousel">
			<div class="yuzu-cast-strip" role="group" aria-label={t("切换看板娘")}>
				{#each HEROINE_LIST as heroine (heroine.id)}
					<button
						type="button"
						class="yuzu-cast-btn"
						class:is-active={selectedHeroineId === heroine.id}
						aria-pressed={selectedHeroineId === heroine.id}
						title={`${heroine.name} · ${heroine.work}`}
						onclick={() => (selectedHeroineId = heroine.id)}
					>
						<img
							src={heroine.chibi}
							alt={heroine.name}
							width="44"
							height="44"
							loading="lazy"
							decoding="async"
						/>
						<span>{heroine.name}</span>
					</button>
				{/each}
			</div>
		</div>

		<button type="button" class="yuzu-btn-pink" onclick={onReadArticles}>
			<span>{t("翻开故事回想")}</span>
			<TerminalIcon name="arrow-up-right" size={14} />
		</button>
	</div>

	<YuzuFiligreeFrame variant="sheet" ribbon="bow-top-left" class="yuzu-char-sheet">
		<img
			class="yuzu-sheet-chibi yuzu-live-chibi"
			src={activeHeroine.chibi}
			alt=""
			width="112"
			height="112"
			decoding="async"
		/>

		<div class="yuzu-sheet-scroll">
			<header class="yuzu-sheet-header">
				<div class="yuzu-sheet-name-row">
					<h1>{profile.name}</h1>
					{#if profileHandle}
						<span class="yuzu-sheet-handle">{profileHandle}</span>
					{/if}
				</div>
				<span class="yuzu-sheet-heroine-tag">
					{`${activeHeroine.name} · ${activeHeroine.work} — 「${activeHeroine.quote}」`}
				</span>
				<p class="yuzu-sheet-bio">{profile.bio}</p>
			</header>

			{#if profile.affiliations?.length}
				<section class="yuzu-sheet-section">
					<h2 class="yuzu-sheet-sec-title">
						<span aria-hidden="true">★</span>
						<span aria-hidden="true">{"AFFILIATION"}</span>
						<span>{t("个人经历")}</span>
					</h2>
					<div class="yuzu-aff-grid">
						{#each profile.affiliations as aff}
							<div class="yuzu-aff-card">
								<strong>{aff.institution}</strong>
								<span>
									{aff.role}{aff.department || aff.institutionAbbreviation
										? ` · [${aff.department || aff.institutionAbbreviation}]`
										: ""}
								</span>
								{#if aff.start}
									<time>{formatPeriod(aff.start, aff.end)}</time>
								{/if}
							</div>
						{/each}
					</div>
				</section>
			{/if}

			{#if honors.length || timeline.length}
				<section class="yuzu-sheet-section">
					<h2 class="yuzu-sheet-sec-title">
						<span aria-hidden="true">★</span>
						<span aria-hidden="true">{"TITLES & HONORS"}</span>
						<span>{t("开源贡献与项目经历")}</span>
					</h2>
					{#if honors.length}
						<div class="yuzu-tag-list">
							{#each honors as honor}
								<span class="yuzu-honor-pill">{honor}</span>
							{/each}
						</div>
					{/if}
					{#if timeline.length}
						<ul class="yuzu-timeline-list">
							{#each timeline as entry}
								<li>
									<span>
										<span class="yuzu-timeline-year">{entry.year}</span>
										<strong>{entry.title}</strong>
									</span>
									<span class="yuzu-timeline-sub">{entry.sub}</span>
								</li>
							{/each}
						</ul>
					{/if}
				</section>
			{/if}

			<section class="yuzu-sheet-section">
				<h2 class="yuzu-sheet-sec-title">
					<span aria-hidden="true">★</span>
					<span aria-hidden="true">{"ROUTES & LINKS"}</span>
					<span>{t("主线方向与传送门")}</span>
				</h2>
				<div class="yuzu-tag-list">
					<button
						type="button"
						class="yuzu-link-pill"
						onclick={() => onOpenSeries("linux-memory-management")}
					>
						<TerminalIcon name="terminal" size={13} />
						<span>{t("操作系统")}</span>
					</button>
					<button
						type="button"
						class="yuzu-link-pill"
						onclick={() => onOpenSeries("riscv-hardware-languages")}
					>
						<TerminalIcon name="cpu" size={13} />
						<span>{t("硬件与底层架构")}</span>
					</button>
					<button type="button" class="yuzu-link-pill" onclick={onOpenContributions}>
						<TerminalIcon name="code" size={13} />
						<span>{t("开源委托")}</span>
					</button>
				</div>

				<div class="yuzu-tag-list">
					{#each profile.links as link}
						<a
							href={link.url}
							target={link.url.startsWith("http") ? "_blank" : undefined}
							rel={link.url.startsWith("http") ? "noreferrer" : undefined}
							class="yuzu-link-pill"
						>
							<TerminalIcon
								name={link.name.toLowerCase().includes("github")
									? "github"
									: link.name.toLowerCase().includes("mail") ||
											link.name.includes("邮")
										? "mail"
										: "arrow-up-right"}
								size={13}
							/>
							<span>{link.name}</span>
						</a>
					{/each}
				</div>
			</section>
		</div>
	</YuzuFiligreeFrame>
</div>
