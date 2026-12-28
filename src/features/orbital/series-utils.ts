import type { ArchiveSeries } from "../../components/orbital/types";

export function collectSeriesPostSlugs(
	series: readonly ArchiveSeries[],
	slug: string,
	visited = new Set<string>(),
): string[] {
	if (visited.has(slug)) return [];
	visited.add(slug);
	const entry = series.find((item) => item.slug === slug);
	if (!entry) return [];
	const childSlugs = series
		.filter((item) => item.parent === slug)
		.flatMap((child) => collectSeriesPostSlugs(series, child.slug, visited));
	return [...new Set([...childSlugs, ...(entry.posts ?? [])])];
}

export function splitSeriesTitle(title: string): {
	label: string;
	subtitle: string;
} {
	const parts = title.split(/[：:]/);
	return {
		label: parts[0]?.trim() || title,
		subtitle: parts.length > 1 ? parts.slice(1).join("：").trim() : "",
	};
}
