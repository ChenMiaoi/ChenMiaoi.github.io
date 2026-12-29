const preferenceKey = "orbital:music-enabled";

export function createSoundtrack(
	audio: HTMLAudioElement,
	onFailure: (failed: boolean) => void,
) {
	let waitingForGesture = false;
	let attempt = 0;

	async function play() {
		const current = ++attempt;
		waitingForGesture = false;
		onFailure(false);
		if (!audio.src) audio.src = "/audio/starry-serenade.mp3";
		else if (audio.error) audio.load();
		try {
			await audio.play();
		} catch (error) {
			if (current !== attempt) return;
			if (error instanceof DOMException && error.name === "NotAllowedError") {
				waitingForGesture = true;
			} else if (
				!(error instanceof DOMException && error.name === "AbortError")
			) {
				onFailure(true);
			}
		}
	}

	function resume(event: MouseEvent | KeyboardEvent) {
		if (!waitingForGesture || !event.isTrusted) return;
		if (event instanceof KeyboardEvent) {
			if (
				event.repeat ||
				event.ctrlKey ||
				event.altKey ||
				event.metaKey ||
				["Escape", "Shift", "Control", "Alt", "Meta"].includes(event.key)
			)
				return;
		}
		// The playback button handles its own click, including keyboard activation.
		if (
			event.target instanceof Element &&
			event.target.closest("[data-music-toggle]")
		)
			return;
		void play();
	}

	function toggle() {
		const enable = audio.paused;
		try {
			localStorage.setItem(preferenceKey, enable ? "on" : "off");
		} catch {}
		if (enable) void play();
		else {
			attempt++;
			waitingForGesture = false;
			audio.pause();
		}
	}

	let enabled = true;
	try {
		enabled = localStorage.getItem(preferenceKey) !== "off";
	} catch {}
	if (enabled) void play();
	window.addEventListener("click", resume);
	window.addEventListener("keydown", resume);

	return {
		toggle,
		destroy() {
			attempt++;
			window.removeEventListener("click", resume);
			window.removeEventListener("keydown", resume);
			audio.pause();
		},
	};
}
