<script lang="ts">
import type { Snippet } from "svelte";

interface Props {
	variant?: "card" | "adv" | "slot" | "sheet" | "bubble" | "guild";
	ribbon?: "none" | "corner-pink" | "bow-top-left" | "bow-dual";
	class?: string;
	style?: string;
	children?: Snippet;
}

const {
	variant = "card",
	ribbon = "none",
	class: className = "",
	style = "",
	children,
}: Props = $props();
</script>

<div class={`yuzu-frame yuzu-frame--${variant} ${className}`} {style}>
	<span class="yuzu-frame-inner" aria-hidden="true"></span>

	<!-- Four ornate Yuzusoft botanical & star filigree corner ornaments -->
	<svg class="yuzu-filigree yuzu-filigree--tl" viewBox="0 0 44 44" aria-hidden="true">
		<path d="M3 28 C3 11 11 3 28 3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
		<path d="M7 20 C7 12 12 7 20 7" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" opacity="0.65" />
		<path d="M12 12 L14 8 L16 12 L20 14 L16 16 L14 20 L12 16 L8 14 Z" fill="currentColor" opacity="0.72" />
		<circle cx="28" cy="3" r="1.8" fill="currentColor" opacity="0.8" />
		<circle cx="3" cy="28" r="1.8" fill="currentColor" opacity="0.8" />
	</svg>
	<svg class="yuzu-filigree yuzu-filigree--tr" viewBox="0 0 44 44" aria-hidden="true">
		<path d="M3 28 C3 11 11 3 28 3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
		<path d="M7 20 C7 12 12 7 20 7" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" opacity="0.65" />
		<path d="M12 12 L14 8 L16 12 L20 14 L16 16 L14 20 L12 16 L8 14 Z" fill="currentColor" opacity="0.72" />
		<circle cx="28" cy="3" r="1.8" fill="currentColor" opacity="0.8" />
		<circle cx="3" cy="28" r="1.8" fill="currentColor" opacity="0.8" />
	</svg>
	<svg class="yuzu-filigree yuzu-filigree--bl" viewBox="0 0 44 44" aria-hidden="true">
		<path d="M3 28 C3 11 11 3 28 3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
		<path d="M7 20 C7 12 12 7 20 7" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" opacity="0.65" />
		<path d="M12 12 L14 8 L16 12 L20 14 L16 16 L14 20 L12 16 L8 14 Z" fill="currentColor" opacity="0.72" />
		<circle cx="28" cy="3" r="1.8" fill="currentColor" opacity="0.8" />
		<circle cx="3" cy="28" r="1.8" fill="currentColor" opacity="0.8" />
	</svg>
	<svg class="yuzu-filigree yuzu-filigree--br" viewBox="0 0 44 44" aria-hidden="true">
		<path d="M3 28 C3 11 11 3 28 3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
		<path d="M7 20 C7 12 12 7 20 7" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" opacity="0.65" />
		<path d="M12 12 L14 8 L16 12 L20 14 L16 16 L14 20 L12 16 L8 14 Z" fill="currentColor" opacity="0.72" />
		<circle cx="28" cy="3" r="1.8" fill="currentColor" opacity="0.8" />
		<circle cx="3" cy="28" r="1.8" fill="currentColor" opacity="0.8" />
	</svg>

	{#if ribbon === "corner-pink" || ribbon === "bow-dual"}
		<span class="yuzu-corner-sash yuzu-corner-sash--tl" aria-hidden="true"></span>
	{/if}
	{#if ribbon === "bow-dual"}
		<span class="yuzu-corner-sash yuzu-corner-sash--br" aria-hidden="true"></span>
	{/if}
	{#if ribbon === "bow-top-left"}
		<svg class="yuzu-satin-bow" viewBox="0 0 64 46" aria-hidden="true">
			<path d="M29 22 C19 8 4 11 6 22 C8 31 20 30 29 24 Z" fill="#ffb3ce" stroke="#e46897" stroke-width="1.6" />
			<path d="M35 22 C45 8 60 11 58 22 C56 31 44 30 35 24 Z" fill="#ffc4da" stroke="#e46897" stroke-width="1.6" />
			<path d="M29 25 C22 33 17 40 13 43 L22 41 L28 31 Z" fill="#f798bc" stroke="#e46897" stroke-width="1.3" />
			<path d="M35 25 C42 33 47 40 51 43 L42 41 L36 31 Z" fill="#f798bc" stroke="#e46897" stroke-width="1.3" />
			<ellipse cx="32" cy="23" rx="5.5" ry="5" fill="#ffd9e8" stroke="#e46897" stroke-width="1.6" />
		</svg>
	{/if}

	{#if children}
		{@render children()}
	{/if}
</div>
