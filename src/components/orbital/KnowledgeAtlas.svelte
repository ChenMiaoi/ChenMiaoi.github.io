<script lang="ts">
import { onMount } from "svelte";
import type { Locale } from "../../constants/locales";
import type { ArchivePost, ArchiveSeries } from "./types";
import { createTranslations } from "../../features/orbital/i18n";
import {
	collectSeriesPostSlugs,
	splitSeriesTitle,
} from "../../features/orbital/series-utils";
import { siteConfig } from "../../config";
import {
	HEROINE_CAST,
	heroineForArticle,
	heroineForSeries,
} from "../../features/orbital/yuzusoft-cast";
import { vnProgress } from "../../features/orbital/vn-progress";
import YuzuFiligreeFrame from "../yuzusoft/YuzuFiligreeFrame.svelte";
import TerminalIcon from "./TerminalIcon.svelte";

interface Props {
	lang: Locale;
	posts: ArchivePost[];
	series: ArchiveSeries[];
	focusSeriesSlug?: string;
	onOpenPost: (post: ArchivePost) => void;
	onOpenSeries: (seriesSlug: string) => void;
}

type FlowNode = {
	id: string;
	kind: "root" | "series" | "post";
	label: string;
	fullTitle: string;
	kicker: string;
	accent: string;
	chibi: string;
	x: number;
	y: number;
	w: number;
	h: number;
	parentId: string | null;
	routeSlug: string;
	post?: ArchivePost;
	seriesEntry?: ArchiveSeries;
	cleared?: boolean;
};

type FlowEdge = {
	id: string;
	fromId: string;
	toId: string;
	d: string;
	accent: string;
	lit: boolean;
};

const {
	lang,
	posts,
	series,
	focusSeriesSlug = "",
	onOpenPost,
	onOpenSeries,
}: Props = $props();

const t = $derived(createTranslations(lang).t);
const readSet = $derived(new Set($vnProgress.readSlugs));

function collectPostSlugs(slug: string): string[] {
	return collectSeriesPostSlugs(series, slug);
}

const rootSeriesList = $derived(
	series.filter(
		(entry) => !entry.parent && collectPostSlugs(entry.slug).length > 0,
	),
);
const postMap = $derived(new Map(posts.map((post) => [post.slug, post])));
const seriesMap = $derived(new Map(series.map((entry) => [entry.slug, entry])));

let activeRoute = $state("");
let selectedId = $state("");

$effect(() => {
	if (focusSeriesSlug) {
		const target = seriesMap.get(focusSeriesSlug);
		if (target) {
			activeRoute = target.parent || target.slug;
		}
	}
});

function shortTitle(title: string) {
	return splitSeriesTitle(title).label;
}

const flow = $derived.by(() => {
	const nodes: FlowNode[] = [];
	const edges: FlowEdge[] = [];
	const rowGap = 76;
	const colGap = 62;
	const padX = 56;
	const padY = 48;

	const placeEdge = (from: FlowNode, to: FlowNode, accent: string) => {
		const x1 = from.x + from.w;
		const y1 = from.y + from.h / 2;
		const x2 = to.x;
		const y2 = to.y + to.h / 2;
		const cx = x1 + (x2 - x1) * 0.52;
		edges.push({
			id: `${from.id}->${to.id}`,
			fromId: from.id,
			toId: to.id,
			d: `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`,
			accent,
			lit: false,
		});
	};

	if (!activeRoute) {
		const rootW = 192;
		const rootH = 62;
		const seriesW = 218;
		const seriesH = 58;
		const leafW = 244;
		const leafH = 54;

		let cursorY = padY;
		const seriesCenters: number[] = [];
		const stagedSeries: Array<{
			entry: ArchiveSeries;
			heroine: ReturnType<typeof heroineForSeries>;
			node: FlowNode;
		}> = [];

		for (let rIdx = 0; rIdx < rootSeriesList.length; rIdx++) {
			const rootEntry = rootSeriesList[rIdx];
			const heroine = heroineForSeries(rootEntry.slug || rootEntry.title, rIdx);
			const allRootSlugs = collectPostSlugs(rootEntry.slug);
			const subSeries = series.filter(
				(item) =>
					item.parent === rootEntry.slug &&
					collectPostSlugs(item.slug).length > 0,
			);
			const directPosts = allRootSlugs
				.map((slug) => postMap.get(slug))
				.filter((p): p is ArchivePost => Boolean(p));

			const leaves: Array<{
				id: string;
				kind: "series" | "post";
				label: string;
				fullTitle: string;
				kicker: string;
				accent: string;
				chibi: string;
				post?: ArchivePost;
				seriesEntry?: ArchiveSeries;
				cleared?: boolean;
			}> = subSeries.length
				? subSeries.map((sub, sIdx) => {
						const subHeroine = heroineForSeries(sub.slug || sub.title, sIdx);
						const subSlugs = collectPostSlugs(sub.slug);
						const allCleared =
							subSlugs.length > 0 &&
							subSlugs.every((slug) => readSet.has(slug));
						return {
							id: `series:${sub.slug}`,
							kind: "series",
							label: shortTitle(sub.title),
							fullTitle: sub.title,
							kicker: `${subHeroine.name} · ${subSlugs.length}`,
							accent: subHeroine.accent,
							chibi: subHeroine.chibi,
							seriesEntry: sub,
							cleared: allCleared,
						};
					})
				: directPosts.slice(0, 4).map((post, pIdx) => {
						const postHeroine = heroineForArticle(
							post.slug || post.title,
							rootEntry.slug,
							pIdx,
						);
						return {
							id: `post:${post.slug}`,
							kind: "post",
							label: shortTitle(post.title),
							fullTitle: post.title,
							kicker: `CH.${String(pIdx + 1).padStart(2, "0")}`,
							accent: postHeroine.accent,
							chibi: postHeroine.chibi,
							post,
							cleared: readSet.has(post.slug),
						};
					});

			const startY = cursorY;
			const leafX = padX + rootW + colGap + seriesW + colGap;
			const leafNodes: FlowNode[] = [];
			for (const leaf of leaves) {
				const lNode: FlowNode = {
					...leaf,
					x: leafX,
					y: cursorY,
					w: leafW,
					h: leafH,
					parentId: `series:${rootEntry.slug}`,
					routeSlug: rootEntry.slug,
				};
				leafNodes.push(lNode);
				nodes.push(lNode);
				cursorY += rowGap;
			}
			const endY = Math.max(startY, cursorY - rowGap);
			const sY = Math.round((startY + endY) / 2);
			const sCleared =
				allRootSlugs.length > 0 &&
				allRootSlugs.every((slug) => readSet.has(slug));
			const sNode: FlowNode = {
				id: `series:${rootEntry.slug}`,
				kind: "series",
				label: shortTitle(rootEntry.title),
				fullTitle: rootEntry.title,
				kicker: `${heroine.name} · ${allRootSlugs.length}`,
				accent: heroine.accent,
				chibi: heroine.chibi,
				x: padX + rootW + colGap,
				y: sY,
				w: seriesW,
				h: seriesH,
				parentId: "root",
				routeSlug: rootEntry.slug,
				seriesEntry: rootEntry,
				cleared: sCleared,
			};
			nodes.push(sNode);
			for (const lNode of leafNodes) {
				placeEdge(sNode, lNode, lNode.accent);
			}
			stagedSeries.push({ entry: rootEntry, heroine, node: sNode });
			seriesCenters.push(sY);
			cursorY += 20;
		}

		const rootY = seriesCenters.length
			? Math.round(
					(seriesCenters[0] + seriesCenters[seriesCenters.length - 1]) / 2,
				)
			: padY;
		const rootNode: FlowNode = {
			id: "root",
			kind: "root",
			label: siteConfig.title,
			fullTitle: t("全站知识星图"),
			kicker: `★ ORIGIN · ${rootSeriesList.length}`,
			accent: "#ee6f9e",
			chibi: HEROINE_CAST.kanna.chibi,
			x: padX,
			y: rootY,
			w: rootW,
			h: rootH,
			parentId: null,
			routeSlug: "",
		};
		nodes.unshift(rootNode);
		for (const item of stagedSeries) {
			placeEdge(rootNode, item.node, item.heroine.accent);
		}
		const maxX = Math.max(...nodes.map((n) => n.x + n.w), 920) + padX;
		const maxY = Math.max(...nodes.map((n) => n.y + n.h), 520) + padY;
		return { nodes, edges, width: maxX, height: maxY };
	}

	const routeEntry =
		seriesMap.get(activeRoute) ?? rootSeriesList[0] ?? series[0];
	if (!routeEntry) return { nodes: [], edges: [], width: 900, height: 500 };

	const routeIdx = Math.max(
		0,
		rootSeriesList.findIndex((r) => r.slug === routeEntry.slug),
	);
	const routeHeroine = heroineForSeries(
		routeEntry.slug || routeEntry.title,
		routeIdx,
	);
	const allRouteSlugs = collectPostSlugs(routeEntry.slug);
	const subSeries = series.filter(
		(item) =>
			item.parent === routeEntry.slug && collectPostSlugs(item.slug).length > 0,
	);

	const rootW = 220;
	const rootH = 64;
	const branchW = 216;
	const branchH = 58;
	const postW = 248;
	const postH = 54;

	if (subSeries.length) {
		let cursorY = padY;
		const branchNodes: FlowNode[] = [];
		for (let bIdx = 0; bIdx < subSeries.length; bIdx++) {
			const sub = subSeries[bIdx];
			const bHeroine = heroineForSeries(sub.slug || sub.title, bIdx);
			const bSlugs = collectPostSlugs(sub.slug);
			const bPosts = bSlugs
				.map((slug) => postMap.get(slug))
				.filter((p): p is ArchivePost => Boolean(p));
			const startY = cursorY;
			const pNodes: FlowNode[] = [];
			const pX = padX + rootW + colGap + branchW + colGap;
			for (let pIdx = 0; pIdx < bPosts.length; pIdx++) {
				const post = bPosts[pIdx];
				const pNode: FlowNode = {
					id: `post:${post.slug}`,
					kind: "post",
					label: shortTitle(post.title),
					fullTitle: post.title,
					kicker: `CH.${String(pIdx + 1).padStart(2, "0")}`,
					accent: bHeroine.accent,
					chibi: bHeroine.chibi,
					x: pX,
					y: cursorY,
					w: postW,
					h: postH,
					parentId: `series:${sub.slug}`,
					routeSlug: routeEntry.slug,
					post,
					cleared: readSet.has(post.slug),
				};
				pNodes.push(pNode);
				nodes.push(pNode);
				cursorY += rowGap;
			}
			const endY = Math.max(startY, cursorY - rowGap);
			const bNode: FlowNode = {
				id: `series:${sub.slug}`,
				kind: "series",
				label: shortTitle(sub.title),
				fullTitle: sub.title,
				kicker: `${bHeroine.name} · ${bSlugs.length}`,
				accent: bHeroine.accent,
				chibi: bHeroine.chibi,
				x: padX + rootW + colGap,
				y: Math.round((startY + endY) / 2),
				w: branchW,
				h: branchH,
				parentId: `series:${routeEntry.slug}`,
				routeSlug: routeEntry.slug,
				seriesEntry: sub,
				cleared: bSlugs.length > 0 && bSlugs.every((slug) => readSet.has(slug)),
			};
			branchNodes.push(bNode);
			nodes.push(bNode);
			for (const pNode of pNodes) placeEdge(bNode, pNode, bHeroine.accent);
			cursorY += 18;
		}
		const rootY = Math.round(
			(branchNodes[0].y + branchNodes[branchNodes.length - 1].y) / 2,
		);
		const rNode: FlowNode = {
			id: `series:${routeEntry.slug}`,
			kind: "root",
			label: shortTitle(routeEntry.title),
			fullTitle: routeEntry.title,
			kicker: `${routeHeroine.name} · ${allRouteSlugs.length}`,
			accent: routeHeroine.accent,
			chibi: routeHeroine.chibi,
			x: padX,
			y: rootY,
			w: rootW,
			h: rootH,
			parentId: null,
			routeSlug: routeEntry.slug,
			seriesEntry: routeEntry,
		};
		nodes.unshift(rNode);
		for (const bNode of branchNodes) placeEdge(rNode, bNode, bNode.accent);
		const maxX = Math.max(...nodes.map((n) => n.x + n.w), 920) + padX;
		const maxY = Math.max(...nodes.map((n) => n.y + n.h), 520) + padY;
		return { nodes, edges, width: maxX, height: maxY };
	}

	const routePosts = allRouteSlugs
		.map((slug) => postMap.get(slug))
		.filter((p): p is ArchivePost => Boolean(p));
	const rNode: FlowNode = {
		id: `series:${routeEntry.slug}`,
		kind: "root",
		label: shortTitle(routeEntry.title),
		fullTitle: routeEntry.title,
		kicker: `${routeHeroine.name} · ${allRouteSlugs.length}`,
		accent: routeHeroine.accent,
		chibi: routeHeroine.chibi,
		x: padX,
		y: padY + Math.max(0, ((routePosts.length - 1) * rowGap) / 2),
		w: rootW,
		h: rootH,
		parentId: null,
		routeSlug: routeEntry.slug,
		seriesEntry: routeEntry,
	};
	nodes.push(rNode);
	routePosts.forEach((post, pIdx) => {
		const pNode: FlowNode = {
			id: `post:${post.slug}`,
			kind: "post",
			label: shortTitle(post.title),
			fullTitle: post.title,
			kicker: `CH.${String(pIdx + 1).padStart(2, "0")}`,
			accent: routeHeroine.accent,
			chibi: routeHeroine.chibi,
			x: padX + rootW + colGap,
			y: padY + pIdx * rowGap,
			w: postW,
			h: postH,
			parentId: rNode.id,
			routeSlug: routeEntry.slug,
			post,
			cleared: readSet.has(post.slug),
		};
		nodes.push(pNode);
		placeEdge(rNode, pNode, routeHeroine.accent);
	});
	const maxX = Math.max(...nodes.map((n) => n.x + n.w), 820) + padX;
	const maxY = Math.max(...nodes.map((n) => n.y + n.h), 420) + padY;
	return { nodes, edges, width: maxX, height: maxY };
});

const nodeMap = $derived(new Map(flow.nodes.map((node) => [node.id, node])));

$effect(() => {
	if (selectedId && nodeMap.has(selectedId)) return;
	const firstPost = flow.nodes.find((n) => n.kind === "post");
	selectedId = firstPost?.id ?? flow.nodes[0]?.id ?? "";
});

const selectedNode = $derived(
	(selectedId ? nodeMap.get(selectedId) : undefined) ?? flow.nodes[0],
);

const litPathIds = $derived.by(() => {
	const set = new Set<string>();
	let cur = selectedNode;
	while (cur) {
		set.add(cur.id);
		cur = cur.parentId ? nodeMap.get(cur.parentId) : undefined;
	}
	return set;
});

const decoratedEdges = $derived(
	flow.edges.map((edge) => ({
		...edge,
		lit: litPathIds.has(edge.fromId) && litPathIds.has(edge.toId),
	})),
);

const postNodes = $derived(flow.nodes.filter((n) => n.kind === "post"));
const currentPostIdx = $derived(
	selectedNode?.kind === "post"
		? postNodes.findIndex((n) => n.id === selectedNode.id)
		: -1,
);

let viewportEl: HTMLDivElement | undefined = $state();
let scale = $state(1);
let panX = $state(24);
let panY = $state(24);
let dragging = $state(false);
const pointers = new Map<number, { x: number; y: number }>();

function zoomTo(
	next: number,
	x = (viewportEl?.clientWidth ?? 0) / 2,
	y = (viewportEl?.clientHeight ?? 0) / 2,
) {
	const clamped = Math.max(0.2, Math.min(1.8, next));
	panX = x - ((x - panX) * clamped) / scale;
	panY = y - ((y - panY) * clamped) / scale;
	scale = clamped;
}

function focusNode() {
	if (!viewportEl || !selectedNode) return;
	scale = Math.max(0.94, scale);
	panX =
		viewportEl.clientWidth / 2 - (selectedNode.x + selectedNode.w / 2) * scale;
	panY =
		(viewportEl.clientHeight - 54) / 2 -
		(selectedNode.y + selectedNode.h / 2) * scale;
}

function fitToView() {
	if (!viewportEl || !flow.nodes.length) return;
	const { clientWidth: width, clientHeight: height } = viewportEl;
	const left = Math.min(...flow.nodes.map((n) => n.x));
	const top = Math.min(...flow.nodes.map((n) => n.y));
	const w = Math.max(...flow.nodes.map((n) => n.x + n.w)) - left;
	const h = Math.max(...flow.nodes.map((n) => n.y + n.h)) - top;
	const space = width - (width > 980 ? 340 : 0);
	scale = Math.max(0.2, Math.min(1.06, (space - 48) / w, (height - 104) / h));
	panX = (space - w * scale) / 2 - left * scale;
	panY = (height - 44 - h * scale) / 2 - top * scale;
}

function initialView() {
	fitToView();
	if (viewportEl && viewportEl.clientWidth <= 980 && scale < 0.85) focusNode();
}

onMount(() => {
	initialView();
	const ro = new ResizeObserver(initialView);
	if (viewportEl) ro.observe(viewportEl);
	return () => ro.disconnect();
});

$effect(() => {
	const _w = flow.width;
	const _h = flow.height;
	const _r = activeRoute;
	const frame = requestAnimationFrame(initialView);
	return () => cancelAnimationFrame(frame);
});

function handleWheel(event: WheelEvent) {
	if (!viewportEl) return;
	event.preventDefault();
	const rect = viewportEl.getBoundingClientRect();
	zoomTo(
		scale + (event.deltaY < 0 ? 0.1 : -0.1),
		event.clientX - rect.left,
		event.clientY - rect.top,
	);
}

function startDrag(event: PointerEvent) {
	if (
		!viewportEl ||
		event.button !== 0 ||
		(event.target as Element).closest(".yuzu-flow-zoom")
	)
		return;
	pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
	const target = (event.target as Element).closest("button") ?? viewportEl;
	target.setPointerCapture(event.pointerId);
}

function onDrag(event: PointerEvent) {
	const old = pointers.get(event.pointerId);
	if (!old || !viewportEl) return;
	const x = event.clientX;
	const y = event.clientY;
	if (!dragging && Math.hypot(x - old.x, y - old.y) < 5) return;
	dragging = true;
	viewportEl.setPointerCapture(event.pointerId);
	const other = [...pointers.values()].find((point) => point !== old);
	if (other) {
		const rect = viewportEl.getBoundingClientRect();
		const distance = Math.max(1, Math.hypot(old.x - other.x, old.y - other.y));
		zoomTo(
			(scale * Math.hypot(x - other.x, y - other.y)) / distance,
			other.x - rect.left,
			other.y - rect.top,
		);
	} else {
		panX += x - old.x;
		panY += y - old.y;
	}
	pointers.set(event.pointerId, { x, y });
}

function endDrag(event: PointerEvent) {
	pointers.delete(event.pointerId);
	if (!pointers.size) dragging = false;
}

function selectNode(id: string) {
	selectedId = id;
	if (viewportEl && viewportEl.clientWidth <= 980) focusNode();
}
</script>

<div class="yuzu-flowchart-view">
	<div class="yuzu-flow-tabs" role="tablist" aria-label={t("路线星图")}>
		<button
			type="button"
			role="tab"
			class="yuzu-flow-tab"
			class:is-active={activeRoute === ""}
			aria-selected={activeRoute === ""}
			onclick={() => {
				activeRoute = "";
				selectedId = "";
			}}
		>
			<span aria-hidden="true">★</span>
			<span>{t("全路线总览")}</span>
		</button>
		{#each rootSeriesList as entry (entry.slug)}
			<button
				type="button"
				role="tab"
				class="yuzu-flow-tab"
				class:is-active={activeRoute === entry.slug}
				aria-selected={activeRoute === entry.slug}
				onclick={() => {
					activeRoute = entry.slug;
					selectedId = "";
				}}
			>
				<span>{shortTitle(entry.title)}</span>
			</button>
		{/each}
	</div>

	<div class="yuzu-flow-shell">
		<div
			class="yuzu-flow-canvas"
			class:is-dragging={dragging}
			bind:this={viewportEl}
			onwheel={handleWheel}
			onpointerdown={startDrag}
			onpointermove={onDrag}
			onpointerup={endDrag}
			onpointercancel={endDrag}
			onlostpointercapture={(event) => { if (!viewportEl?.hasPointerCapture(event.pointerId)) endDrag(event); }}
		>
			<div
				class="yuzu-flow-stage"
				style={`width:${flow.width}px; height:${flow.height}px; transform:translate3d(${panX}px, ${panY}px, 0) scale(${scale}); transform-origin:0 0;`}
			>
				<svg
					class="yuzu-flow-svg"
					viewBox={`0 0 ${flow.width} ${flow.height}`}
					aria-hidden="true"
				>
					{#each decoratedEdges as edge (edge.id)}
						<path
							class="yuzu-flow-edge"
							class:is-lit={edge.lit}
							d={edge.d}
							style={`--line-accent:${edge.accent};`}
						/>
					{/each}
				</svg>

				{#each flow.nodes as node (node.id)}
					{@const isSelected = selectedNode?.id === node.id}
					<button
						type="button"
						class="yuzu-flow-node"
						class:is-root={node.kind === "root"}
						class:is-post={node.kind === "post"}
						class:is-selected={isSelected}
						style={`left:${node.x}px; top:${node.y}px; width:${node.w}px; height:${node.h}px; --node-accent:${node.accent};`}
						onclick={() => {
							if (isSelected && node.post) {
								onOpenPost(node.post);
							} else if (
								isSelected &&
								node.kind === "series" &&
								node.seriesEntry &&
								!activeRoute
							) {
								activeRoute = node.routeSlug;
								selectedId = "";
							} else {
								selectNode(node.id);
							}
						}}
						aria-label={node.post
							? t("预览：{v0}", { v0: node.fullTitle })
							: t("查看节点：{v0}", { v0: node.fullTitle })}
					>
						<span class="yuzu-node-port yuzu-port-in" aria-hidden="true"></span>
						<span class="yuzu-node-port yuzu-port-out" aria-hidden="true"></span>
						{#if node.cleared}
							<span class="yuzu-node-ribbon" aria-hidden="true">{"CLEAR ★"}</span>
						{/if}
						{#if isSelected}
							<img
								class="yuzu-node-chibi yuzu-live-chibi"
								src={node.chibi}
								alt=""
								width="60"
								height="60"
							/>
						{/if}
						<span class="yuzu-node-kicker" aria-hidden="true">{node.kicker}</span>
						<strong>{node.label}</strong>
					</button>
				{/each}
			</div>

			<div class="yuzu-flow-zoom" role="group" aria-label={t("分支星图")}>
				<button
					type="button"
					onclick={() => zoomTo(scale - 0.12)}
					aria-label={"-"}
				>
					{"−"}
				</button>
				<span>{`${Math.round(scale * 100)}%`}</span>
				<button
					type="button"
					onclick={() => zoomTo(scale + 0.12)}
					aria-label={"+"}
				>
					{"+"}
				</button>
				<button type="button" onclick={fitToView}>{t("全景视角")}</button>
			</div>
		</div>

		{#if selectedNode}
			<aside class="yuzu-flow-bubble-wrap">
				<YuzuFiligreeFrame variant="bubble" class="yuzu-flow-bubble">
					<img
						class="yuzu-bubble-chibi yuzu-live-chibi"
						src={selectedNode.chibi}
						alt=""
						width="96"
						height="96"
					/>
					<div class="yuzu-bubble-meta">
						<span class="yuzu-bubble-pill">
							{selectedNode.kind === "post"
								? t("章节节点")
								: selectedNode.kind === "root"
									? t("物语起点")
									: t("路线分支")}
						</span>
						{#if selectedNode.post}
							<span class="yuzu-bubble-date">{selectedNode.post.date}</span>
						{/if}
					</div>
					<h2>{selectedNode.label}</h2>
					<p>
						{selectedNode.post?.description ||
							selectedNode.post?.excerpt ||
							selectedNode.seriesEntry?.description ||
							t("点击任意路线或章节节点，即可点亮前置剧情线并预览简介。")}
					</p>

					{#if selectedNode.kind === "post" && postNodes.length > 1}
						<div class="yuzu-bubble-neighbors">
							<button
								type="button"
								disabled={currentPostIdx <= 0}
								onclick={() => {
									const prev = postNodes[currentPostIdx - 1];
									if (prev) selectNode(prev.id);
								}}
							>
								<TerminalIcon name="chevron-left" size={13} />
								<span>{t("上一章")}</span>
							</button>
							<button
								type="button"
								disabled={
									currentPostIdx < 0 || currentPostIdx >= postNodes.length - 1
								}
								onclick={() => {
									const next = postNodes[currentPostIdx + 1];
									if (next) selectNode(next.id);
								}}
							>
								<span>{t("下一章")}</span>
								<TerminalIcon name="chevron-right" size={13} />
							</button>
						</div>
					{/if}

					<div class="yuzu-bubble-actions">
						{#if selectedNode.post}
							<button
								type="button"
								class="yuzu-btn-pink"
								onclick={() => selectedNode.post && onOpenPost(selectedNode.post)}
							>
								<span>{t("开始阅读")}</span>
								<TerminalIcon name="play" size={13} />
							</button>
						{:else if selectedNode.routeSlug && !activeRoute}
							<button
								type="button"
								class="yuzu-btn-pink"
								onclick={() => {
									activeRoute = selectedNode.routeSlug;
									selectedId = "";
								}}
							>
								<span>{t("进入路线")}</span>
								<TerminalIcon name="chevron-right" size={13} />
							</button>
						{/if}

						{#if selectedNode.routeSlug}
							<button
								type="button"
								class="yuzu-btn-cream"
								onclick={() => onOpenSeries(selectedNode.routeSlug)}
							>
								<span>{t("查看路线详情")}</span>
								<TerminalIcon name="chevron-right" size={13} />
							</button>
						{/if}
					</div>
				</YuzuFiligreeFrame>
			</aside>
		{/if}
	</div>
</div>
