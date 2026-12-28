import { writable } from "svelte/store";

export type LastReadRecord = {
	slug: string;
	title: string;
	url: string;
	seriesTitle: string;
	timestamp: number;
};

export type VnProgressState = {
	readSlugs: string[];
	lastRead: LastReadRecord | null;
};

const STORAGE_KEY = "orbital:vn-progress";

function loadInitial(): VnProgressState {
	if (typeof window === "undefined") {
		return { readSlugs: [], lastRead: null };
	}
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return { readSlugs: [], lastRead: null };
		const parsed = JSON.parse(raw) as Partial<VnProgressState>;
		const readSlugs = Array.isArray(parsed.readSlugs)
			? parsed.readSlugs.filter(
					(item): item is string => typeof item === "string",
				)
			: [];
		const lastRead =
			parsed.lastRead &&
			typeof parsed.lastRead.slug === "string" &&
			typeof parsed.lastRead.title === "string" &&
			typeof parsed.lastRead.url === "string"
				? {
						slug: parsed.lastRead.slug,
						title: parsed.lastRead.title,
						url: parsed.lastRead.url,
						seriesTitle:
							typeof parsed.lastRead.seriesTitle === "string"
								? parsed.lastRead.seriesTitle
								: "",
						timestamp:
							typeof parsed.lastRead.timestamp === "number"
								? parsed.lastRead.timestamp
								: Date.now(),
					}
				: null;
		return { readSlugs, lastRead };
	} catch {
		return { readSlugs: [], lastRead: null };
	}
}

export const vnProgress = writable<VnProgressState>({
	readSlugs: [],
	lastRead: null,
});

export function hydrateVnProgress() {
	vnProgress.set(loadInitial());
}

export function recordArticleRead(post: {
	slug: string;
	title: string;
	url: string;
	seriesTitle: string;
}) {
	vnProgress.update((state) => {
		const readSlugs = state.readSlugs.includes(post.slug)
			? state.readSlugs
			: [...state.readSlugs, post.slug];
		const next: VnProgressState = {
			readSlugs,
			lastRead: {
				slug: post.slug,
				title: post.title,
				url: post.url,
				seriesTitle: post.seriesTitle,
				timestamp: Date.now(),
			},
		};
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
		} catch {
			/* Storage may be unavailable in private browsing. */
		}
		return next;
	});
}
