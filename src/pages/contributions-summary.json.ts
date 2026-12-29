import {
	contributionActivity,
	contributionDetails,
} from "../lib/contributions/snapshots";
import { contributionSummary } from "../lib/contributions/summary";

export function GET() {
	return Response.json({
		version: 1,
		activity: contributionActivity,
		...contributionSummary(contributionDetails),
	});
}
