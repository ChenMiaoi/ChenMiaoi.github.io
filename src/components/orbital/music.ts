import { createContext } from "svelte";

export const [useMusic, provideMusic] = createContext<{
	readonly volume: number;
	setVolume: (value: number) => void;
	readonly playing: boolean;
	readonly failed: boolean;
	toggle: () => void;
}>();
