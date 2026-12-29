import type { Section } from "../../lib/content/navigation";

export function stageScene(welcome: boolean, section: Section) {
	if (welcome) return "title";
	if (section === "graph") return "flowchart";
	if (section === "articles") return "classroom";
	if (section === "code") return "cafe";
	return "rooftop";
}

export function stageImages(scene: ReturnType<typeof stageScene>) {
	if (scene === "flowchart") return null;
	const day = scene === "cafe" ? "classroom" : scene;
	const night = scene === "classroom" ? "cafe" : scene;
	return {
		daylight: `/images/yuzusoft/bg-${day}-day.webp`,
		astral: `/images/yuzusoft/bg-${night}-night.webp`,
	};
}
