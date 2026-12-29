<script module lang="ts">
const loadedStageUrls = new Set<string>();
</script>

<script lang="ts">
import { stageImages } from "../../features/orbital/stage";
import { onMount } from "svelte";
import YuzuNowLoading from "./YuzuNowLoading.svelte";

interface Props {
	scene: "title" | "rooftop" | "classroom" | "cafe" | "flowchart";
	theme: "daylight" | "astral";
	motionEnabled?: boolean;
	loadingLabel?: string;
}

const {
	scene,
	theme,
	motionEnabled = true,
	loadingLabel = "",
}: Props = $props();

const images = $derived(stageImages(scene));
const activeImageUrl = $derived(images ? images[theme] : "");

let canvas: HTMLCanvasElement | undefined = $state();
let cameraEl: HTMLDivElement | undefined = $state();
let pageVisible = $state(true);
let systemReducedMotion = $state(false);
let sceneLoading = $state(false);

$effect(() => {
	const url = activeImageUrl;
	if (!url || typeof window === "undefined" || loadedStageUrls.has(url)) {
		sceneLoading = false;
		return;
	}
	let active = true;
	const timer = window.setTimeout(() => {
		if (active) sceneLoading = true;
	}, 120);
	const img = new Image();
	const finish = () => {
		loadedStageUrls.add(url);
		window.clearTimeout(timer);
		if (active) sceneLoading = false;
	};
	img.onload = finish;
	img.onerror = finish;
	img.src = url;
	if (img.complete) finish();
	return () => {
		active = false;
		window.clearTimeout(timer);
		img.onload = null;
		img.onerror = null;
	};
});

const shouldAnimate = $derived(
	motionEnabled && !systemReducedMotion && pageVisible,
);

type Petal = {
	x: number;
	y: number;
	vx: number;
	vy: number;
	size: number;
	rot: number;
	vrot: number;
	flip: number;
	vflip: number;
	alpha: number;
	depth: number;
	variant: 0 | 1;
};

type Spark = {
	x: number;
	y: number;
	r: number;
	phase: number;
	speed: number;
	vx: number;
	vy: number;
	color: string;
};

type Meteor = {
	x: number;
	y: number;
	vx: number;
	vy: number;
	life: number;
	maxLife: number;
};

function createPetalSprite(hue: number): HTMLCanvasElement {
	const sprite = document.createElement("canvas");
	const size = 32;
	sprite.width = size;
	sprite.height = size;
	const sctx = sprite.getContext("2d");
	if (!sctx) return sprite;
	const half = size / 2;
	const r = size * 0.42;
	sctx.translate(half, half);
	const grad = sctx.createRadialGradient(-r * 0.2, -r * 0.2, 0.5, 0, 0, r);
	grad.addColorStop(0, "#fff5f9");
	grad.addColorStop(0.55, `hsl(${hue}, 94%, 84%)`);
	grad.addColorStop(1, `hsl(${hue}, 82%, 72%)`);
	sctx.fillStyle = grad;
	sctx.beginPath();
	sctx.moveTo(0, -r * 0.8);
	sctx.bezierCurveTo(r * 0.78, -r * 0.65, r * 0.9, r * 0.45, 0, r * 0.85);
	sctx.bezierCurveTo(-r * 0.9, r * 0.45, -r * 0.78, -r * 0.65, 0, -r * 0.8);
	sctx.fill();
	return sprite;
}

function drawFourStar(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	r: number,
	alpha: number,
	color: string,
) {
	ctx.save();
	ctx.translate(x, y);
	ctx.globalAlpha = alpha;
	ctx.fillStyle = color;
	ctx.beginPath();
	ctx.moveTo(0, -r * 2.2);
	ctx.quadraticCurveTo(r * 0.28, -r * 0.28, r * 2.2, 0);
	ctx.quadraticCurveTo(r * 0.28, r * 0.28, 0, r * 2.2);
	ctx.quadraticCurveTo(-r * 0.28, r * 0.28, -r * 2.2, 0);
	ctx.quadraticCurveTo(-r * 0.28, -r * 0.28, 0, -r * 2.2);
	ctx.fill();
	ctx.restore();
}

let targetX = 0;
let targetY = 0;
let currentX = 0;
let currentY = 0;
let width = 1280;
let height = 720;
let dpr = 1;
const petals: Petal[] = [];
const sparks: Spark[] = [];
let petalSprites: [HTMLCanvasElement, HTMLCanvasElement] | null = null;
let meteor: Meteor | null = null;
let meteorCooldown = 140;

function seedParticles() {
	petals.length = 0;
	sparks.length = 0;
	const petalCount = width >= 1920 ? 44 : 30;
	for (let i = 0; i < petalCount; i++) {
		const depth = i % 5 === 0 ? 1.55 : i % 3 === 0 ? 0.65 : 1;
		petals.push({
			x: Math.random() * width,
			y: Math.random() * height,
			vx: (0.45 + Math.random() * 0.65) * depth,
			vy: (0.55 + Math.random() * 0.75) * depth,
			size: (7 + Math.random() * 7) * depth,
			rot: Math.random() * Math.PI * 2,
			vrot: (Math.random() - 0.5) * 0.025,
			flip: Math.random() * Math.PI * 2,
			vflip: 0.02 + Math.random() * 0.03,
			alpha: depth > 1.2 ? 0.45 : 0.65 + Math.random() * 0.25,
			depth,
			variant: Math.random() > 0.3 ? 0 : 1,
		});
	}
	const sparkCount = width >= 1920 ? 64 : 44;
	for (let i = 0; i < sparkCount; i++) {
		sparks.push({
			x: Math.random() * width,
			y: Math.random() * height,
			r: 1.2 + Math.random() * 2.4,
			phase: Math.random() * Math.PI * 2,
			speed: 0.014 + Math.random() * 0.024,
			vx: (Math.random() - 0.5) * 0.16,
			vy: -0.1 - Math.random() * 0.22,
			color: i % 3 === 0 ? "#ffe6a3" : i % 3 === 1 ? "#ffc2db" : "#bfe2ff",
		});
	}
}

function drawPetal(ctx: CanvasRenderingContext2D, p: Petal, alphaScale = 1) {
	if (!petalSprites) return;
	const sprite = petalSprites[p.variant];
	const drawSize = p.size * 2.2;
	ctx.save();
	ctx.translate(
		p.x + currentX * 0.45 * p.depth,
		p.y + currentY * 0.45 * p.depth,
	);
	ctx.rotate(p.rot);
	const scaleY = 0.42 + Math.abs(Math.cos(p.flip)) * 0.58;
	ctx.scale(1, scaleY);
	ctx.globalAlpha = p.alpha * alphaScale;
	ctx.drawImage(sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
	ctx.restore();
}

onMount(() => {
	petalSprites = [createPetalSprite(344), createPetalSprite(352)];
	const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
	systemReducedMotion = reducedQuery.matches;
	pageVisible = !document.hidden;

	const onReducedChange = (event: MediaQueryListEvent) => {
		systemReducedMotion = event.matches;
	};
	const onVisibilityChange = () => {
		pageVisible = !document.hidden;
	};
	const onPointerMove = (event: PointerEvent) => {
		if (!shouldAnimate || window.innerWidth <= 860) return;
		const nx = event.clientX / Math.max(window.innerWidth, 1) - 0.5;
		const ny = event.clientY / Math.max(window.innerHeight, 1) - 0.5;
		targetX = -nx * 24;
		targetY = -ny * 14;
	};
	const onPointerLeave = () => {
		targetX = 0;
		targetY = 0;
	};
	const resize = () => {
		width = window.innerWidth;
		height = window.innerHeight;
		dpr = Math.min(window.devicePixelRatio || 1, 2);
		if (canvas) {
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
		}
		seedParticles();
	};

	resize();
	reducedQuery.addEventListener("change", onReducedChange);
	document.addEventListener("visibilitychange", onVisibilityChange);
	window.addEventListener("pointermove", onPointerMove, { passive: true });
	window.addEventListener("pointerleave", onPointerLeave, { passive: true });
	window.addEventListener("resize", resize);

	return () => {
		reducedQuery.removeEventListener("change", onReducedChange);
		document.removeEventListener("visibilitychange", onVisibilityChange);
		window.removeEventListener("pointermove", onPointerMove);
		window.removeEventListener("pointerleave", onPointerLeave);
		window.removeEventListener("resize", resize);
	};
});

$effect(() => {
	const active = shouldAnimate;
	const currentTheme = theme;
	const currentScene = scene;
	const el = canvas;
	if (!el) return;
	const ctx = el.getContext("2d");
	if (!ctx) return;

	if (!active) {
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, width, height);
		targetX = 0;
		targetY = 0;
		currentX = 0;
		currentY = 0;
		if (cameraEl) cameraEl.style.transform = "translate3d(0px, 0px, 0)";
		return;
	}

	let rafId = 0;
	const tick = () => {
		const dx = targetX - currentX;
		const dy = targetY - currentY;
		if (Math.abs(dx) > 0.02 || Math.abs(dy) > 0.02) {
			currentX += dx * 0.06;
			currentY += dy * 0.06;
			if (cameraEl) {
				cameraEl.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
			}
		}

		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, width, height);

		if (currentTheme === "daylight") {
			for (const s of sparks) {
				s.phase += s.speed;
				s.x += s.vx;
				s.y += s.vy;
				if (s.y < -12) {
					s.y = height + 12;
					s.x = Math.random() * width;
				}
				const alpha =
					(0.18 + Math.sin(s.phase) * 0.22) *
					(currentScene === "flowchart" ? 0.55 : 0.9);
				if (alpha > 0.05) {
					drawFourStar(ctx, s.x, s.y, s.r, alpha, s.color);
				}
			}
			for (const p of petals) {
				p.x += p.vx + Math.sin(p.flip * 0.7) * 0.35;
				p.y += p.vy;
				p.rot += p.vrot;
				p.flip += p.vflip;
				if (p.x > width + 40) p.x = -30;
				if (p.y > height + 40) {
					p.y = -30;
					p.x = Math.random() * width;
				}
				drawPetal(ctx, p, 1);
			}
		} else {
			for (const s of sparks) {
				s.phase += s.speed * 1.15;
				s.x += s.vx * 0.8;
				s.y += s.vy * 0.7;
				if (s.y < -12) {
					s.y = height + 12;
					s.x = Math.random() * width;
				}
				const twinkle = 0.25 + (Math.sin(s.phase) * 0.5 + 0.5) * 0.65;
				drawFourStar(
					ctx,
					s.x + currentX * 0.2,
					s.y + currentY * 0.2,
					s.r * 1.1,
					twinkle,
					s.color,
				);
			}
			for (let i = 0; i < petals.length; i += 2) {
				const p = petals[i];
				p.x += p.vx * 0.65;
				p.y += p.vy * 0.6;
				p.rot += p.vrot * 0.8;
				p.flip += p.vflip * 0.8;
				if (p.x > width + 40) p.x = -30;
				if (p.y > height + 40) {
					p.y = -30;
					p.x = Math.random() * width;
				}
				drawPetal(ctx, p, 0.42);
			}
			if (!meteor) {
				meteorCooldown -= 1;
				if (meteorCooldown <= 0) {
					meteor = {
						x: width * (0.25 + Math.random() * 0.65),
						y: height * (0.04 + Math.random() * 0.22),
						vx: -11 - Math.random() * 5,
						vy: 5.5 + Math.random() * 3,
						life: 0,
						maxLife: 38,
					};
					meteorCooldown = 190 + Math.floor(Math.random() * 240);
				}
			} else {
				meteor.x += meteor.vx;
				meteor.y += meteor.vy;
				meteor.life += 1;
				const t = meteor.life / meteor.maxLife;
				const alpha = Math.sin(t * Math.PI);
				const grad = ctx.createLinearGradient(
					meteor.x,
					meteor.y,
					meteor.x - meteor.vx * 8,
					meteor.y - meteor.vy * 8,
				);
				grad.addColorStop(0, `rgba(255, 248, 224, ${alpha})`);
				grad.addColorStop(0.4, `rgba(247, 199, 138, ${alpha * 0.65})`);
				grad.addColorStop(1, "rgba(247, 199, 138, 0)");
				ctx.strokeStyle = grad;
				ctx.lineWidth = 2.2;
				ctx.lineCap = "round";
				ctx.beginPath();
				ctx.moveTo(meteor.x, meteor.y);
				ctx.lineTo(meteor.x - meteor.vx * 8, meteor.y - meteor.vy * 8);
				ctx.stroke();
				drawFourStar(ctx, meteor.x, meteor.y, 2.5, alpha, "#fff9e6");
				if (meteor.life >= meteor.maxLife) meteor = null;
			}
		}

		rafId = requestAnimationFrame(tick);
	};

	rafId = requestAnimationFrame(tick);
	return () => cancelAnimationFrame(rafId);
});
</script>

<div
	class="yuzu-stage-backdrop"
	class:is-flowchart={scene === "flowchart"}
	class:is-motion={shouldAnimate}
	data-scene={scene}
	data-theme={theme}
	aria-hidden="true"
>
	{#if images}
		<div class="yuzu-stage-camera" bind:this={cameraEl}>
			{#key images.daylight}
				<div
					class="yuzu-stage-cg"
					style:--stage-day={`url("${images.daylight}")`}
					style:--stage-night={`url("${images.astral}")`}
				></div>
			{/key}
		</div>
	{/if}

	<div class="yuzu-stage-atmosphere"></div>
	<div class="yuzu-stage-godrays"></div>
	<div class="yuzu-stage-bokeh">
		<span></span>
		<span></span>
		<span></span>
		<span></span>
		<span></span>
	</div>
	<canvas class="yuzu-stage-particles" bind:this={canvas}></canvas>
	<div class="yuzu-stage-vignette"></div>
</div>

{#if sceneLoading && loadingLabel}
	<YuzuNowLoading
		variant="corner"
		label={loadingLabel}
		heroine="kanna"
		motionEnabled={shouldAnimate}
	/>
{/if}
