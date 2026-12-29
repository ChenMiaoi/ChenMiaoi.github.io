import {
	contributionBrief,
	splitContributionBody,
} from "../../utils/contribution-reader.ts";
import type { ContributionDetail, ContributionDetailsSnapshot } from "./types";

type SummaryRecord = { body?: string } & Pick<
	ContributionDetail,
	| "pullRequest"
	| "url"
	| "kind"
	| "title"
	| "author"
	| "updatedAt"
	| "state"
	| "sha"
	| "mergeCommitSha"
	| "mergedAt"
	| "commentsTotal"
	| "references"
>;

// Seed counts and record ordering without embedding descriptions, patches or discussions.
export function contributionSummary(snapshot: {
	syncedAt: string;
	records: readonly SummaryRecord[];
}): ContributionDetailsSnapshot {
	return {
		syncedAt: snapshot.syncedAt,
		records: snapshot.records.map(
			({
				url,
				kind,
				body,
				pullRequest,
				title,
				author,
				updatedAt,
				state,
				sha,
				mergeCommitSha,
				mergedAt,
				commentsTotal,
				references,
			}) => {
				const { description, trailers } = splitContributionBody(
					kind,
					body ?? "",
				);
				const review = pullRequest?.reviewSummary;
				return {
					brief: contributionBrief(description),
					reviewCounts: review
						? {
								approved: review.approved.length,
								changesRequested: review.changesRequested.length,
							}
						: undefined,
					url,
					kind,
					title,
					author,
					updatedAt,
					state,
					sha,
					mergeCommitSha,
					mergedAt,
					commentsTotal,
					references,
					bodyHtml: "",
					trailers,
					files: [],
					filesComplete: false,
					stats: null,
					comments: [],
				};
			},
		),
	};
}
