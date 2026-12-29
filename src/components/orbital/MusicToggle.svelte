<script lang="ts">
import { useTranslations } from "../../features/orbital/i18n/context";
import { useMusic } from "./music";
import TerminalIcon from "./TerminalIcon.svelte";

const { reader = false }: { reader?: boolean } = $props();
const { t } = useTranslations();
const music = useMusic();
const volumeId = $props.id();
const volumeLabel = t("背景音乐音量");
const label = $derived(
	music.failed
		? t("播放失败，点击重试")
		: music.playing
			? t("暂停背景音乐")
			: t("播放背景音乐"),
);
</script>

<button
	type="button"
	class={reader ? "vn-nvl-icon-btn" : "yuzu-ctrl-pill music-toggle"}
	aria-label={label + " · Starry Serenade"}
	title={label + " · Starry Serenade"}
	aria-pressed={music.playing}
	data-music-toggle
	onclick={music.toggle}
>
	{#if reader}
		<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
			<path d="M9 18V5l12-2v13M9 9l12-2"/>
			<ellipse cx="6" cy="18" rx="3" ry="2.5"/>
			<ellipse cx="18" cy="16" rx="3" ry="2.5"/>
			{#if !music.playing}<path d="M2 2l20 20"/>{/if}
		</svg>
	{:else}
		<TerminalIcon name={music.playing ? "pause" : "play"} size={13} />
		<span>{music.failed ? "BGM !" : "BGM"}</span>
	{/if}
</button>

<button
	type="button"
	class={reader ? "vn-nvl-icon-btn" : "yuzu-ctrl-pill volume-button"}
	popovertarget={volumeId}
	style:anchor-name={reader ? "--reader-volume" : "--site-volume"}
	aria-label={volumeLabel}
	title={`${volumeLabel} · ${music.volume}%`}
>
	<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<path d="M3 9h4l5-4v14l-5-4H3z" />
		{#if music.volume === 0}
			<path d="m16 10 5 5m0-5-5 5" />
		{:else}
			<path d="M16 9a5 5 0 0 1 0 6" />
			{#if music.volume > 50}<path d="M19 6a9 9 0 0 1 0 12" />{/if}
		{/if}
	</svg>
</button>
<div style:position-anchor={reader ? "--reader-volume" : "--site-volume"} id={volumeId} popover="auto" class="music-volume">
	<label>
		<span>{volumeLabel}</span>
		<strong>{music.volume}%</strong>
		<input
			type="range"
			min="0"
			max="100"
			value={music.volume}
			aria-label={volumeLabel}
			aria-valuetext={music.volume + "%"}
			oninput={(event) => music.setVolume(event.currentTarget.valueAsNumber)}
		/>
	</label>
</div>

<style>
	.volume-button {
		padding: 0;
		width: 34px;
		justify-content: center;
	}
	.music-volume {
		position: fixed;
		inset: 0;
		margin: auto;
		width: min(220px, 90vw);
		padding: 12px 16px 6px;
		color: var(--yuzu-ink-strong);
		background: var(--yuzu-panel);
		backdrop-filter: blur(20px);
		border: 1.5px solid var(--yuzu-border);
		border-radius: 16px;
		box-shadow: var(--yuzu-shadow);
		font-size: 13px;
	}
	@supports (top: anchor(bottom)) {
		.music-volume {
			inset: calc(anchor(bottom) + 8px) auto auto clamp(8px, anchor(center) - 110px, 100vw - 228px);
			margin: 0;
			position-try-fallbacks: flip-block;
		}
	}
	label {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
	}
	input {
		grid-column: 1 / -1;
		width: 100%;
		height: 32px;
		accent-color: var(--yuzu-pink);
		cursor: pointer;
	}
</style>
