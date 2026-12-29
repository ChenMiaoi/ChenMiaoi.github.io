<script lang="ts">
import {
	HEROINE_CAST,
	type HeroineId,
} from "../../features/orbital/yuzusoft-cast";
import YuzuFiligreeFrame from "./YuzuFiligreeFrame.svelte";

interface Props {
	label: string;
	variant?: "card" | "corner";
	heroine?: HeroineId;
	motionEnabled?: boolean;
}

const {
	label,
	variant = "card",
	heroine = "kanna",
	motionEnabled = true,
}: Props = $props();

const letters = [..."Now Loading..."];
const cast = $derived(HEROINE_CAST[heroine] ?? HEROINE_CAST.kanna);
</script>

{#if variant === "corner"}
	<div
		class="yuzu-loading-corner"
		class:is-static={!motionEnabled}
		role="status"
		aria-live="polite"
		style:--loading-accent={cast.accent}
	>
		<div class="yuzu-loading-chibi-wrap" aria-hidden="true">
			<img
				class="yuzu-loading-chibi"
				src={cast.chibi}
				alt=""
				width="54"
				height="54"
				decoding="async"
			/>
			<span class="yuzu-loading-shadow"></span>
		</div>
		<div class="yuzu-loading-copy">
			<div class="yuzu-loading-wave" aria-hidden="true">
				<span class="yuzu-loading-star">✦</span>
				{#each letters as ch, i}
					<span
						class="yuzu-loading-char"
						class:is-space={ch === " "}
						style:--char-i={i}
					>
						{ch === " " ? "\u00a0" : ch}
					</span>
				{/each}
				<span class="yuzu-loading-star is-delayed">✦</span>
			</div>
			<div class="yuzu-loading-track" aria-hidden="true">
				<span class="yuzu-loading-bar"></span>
			</div>
			<span class="yuzu-loading-sub">{label}</span>
		</div>
	</div>
{:else}
	<YuzuFiligreeFrame
		variant="card"
		ribbon="bow-top-left"
		class={`yuzu-loading-card${motionEnabled ? "" : " is-static"}`}
	>
		<div
			class="yuzu-loading-inner"
			role="status"
			aria-live="polite"
			style:--loading-accent={cast.accent}
		>
			<div class="yuzu-loading-chibi-wrap" aria-hidden="true">
				<img
					class="yuzu-loading-chibi"
					src={cast.chibi}
					alt=""
					width="86"
					height="86"
					decoding="async"
				/>
				<span class="yuzu-loading-shadow"></span>
			</div>
			<div class="yuzu-loading-copy">
				<div class="yuzu-loading-wave" aria-hidden="true">
					<span class="yuzu-loading-star">✦</span>
					{#each letters as ch, i}
						<span
							class="yuzu-loading-char"
							class:is-space={ch === " "}
							style:--char-i={i}
						>
							{ch === " " ? "\u00a0" : ch}
						</span>
					{/each}
					<span class="yuzu-loading-star is-delayed">✦</span>
				</div>
				<div class="yuzu-loading-track" aria-hidden="true">
					<span class="yuzu-loading-bar"></span>
				</div>
				<p class="yuzu-loading-label">{label}</p>
			</div>
		</div>
	</YuzuFiligreeFrame>
{/if}
