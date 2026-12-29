<script lang="ts">
import { onDestroy } from "svelte";
import { useTranslations } from "../../features/orbital/i18n/context";
import TerminalIcon from "./TerminalIcon.svelte";
import BrandIcon from "./BrandIcon.svelte";
import LanguageSwitcher from "./LanguageSwitcher.svelte";

const { t } = useTranslations();
const configKicker = "CONFIG // SYSTEM";

export let theme: "astral" | "daylight" = "astral";
export let onSelectTheme: (next: "astral" | "daylight") => void = () => {};
export let reducedMotion = true;
export let systemReducedMotion = true;
export let toggleMotion: () => void = () => {};
export let query = "";
export let onSearch: (value: string, submitted?: boolean) => void = () => {};
export let localePrefix = "";

let dialog: HTMLDialogElement;
let searchField: HTMLInputElement;

export function open(focusSearch = false) {
	if (!dialog) return;
	if (!dialog.open) dialog.showModal();
	if (focusSearch) {
		requestAnimationFrame(() => searchField?.focus());
	}
}

export function close() {
	if (dialog?.open) dialog.close();
}

function closeOnBackdrop(event: MouseEvent) {
	if (event.target !== dialog) return;
	const bounds = dialog.getBoundingClientRect();
	if (
		event.clientX < bounds.left ||
		event.clientX > bounds.right ||
		event.clientY < bounds.top ||
		event.clientY > bounds.bottom
	) {
		dialog.close();
	}
}

function submitSearch(event: SubmitEvent) {
	event.preventDefault();
	onSearch(query, true);
	close();
}

onDestroy(() => dialog?.close());
</script>

<dialog
  bind:this={dialog}
  class="vn-config-dialog"
  aria-labelledby="vn-config-title"
  onclick={closeOnBackdrop}
  onkeydown={(event) => event.stopPropagation()}
>
  <header class="vn-config-header">
    <div>
      <span class="vn-config-kicker" aria-hidden="true">{configKicker}</span>
      <h2 id="vn-config-title">{t("系统设定")}</h2>
    </div>
    <button
      class="vn-config-close"
      type="button"
      aria-label={t("关闭系统设定")}
      onclick={close}
    >
      <TerminalIcon name="close" size={18} />
    </button>
  </header>

  <div class="vn-config-body">
    <section class="vn-config-group">
      <h3>{t("剧情检索")}</h3>
      <form class="vn-config-search" role="search" onsubmit={submitSearch}>
        <TerminalIcon name="search" size={16} />
        <input
          bind:this={searchField}
          value={query}
          oninput={(event) => onSearch(event.currentTarget.value)}
          type="search"
          aria-label={t("剧情检索")}
          placeholder={t("检索章节标题、标签或路线…")}
          autocomplete="off"
        />
        <kbd>Ctrl K</kbd>
      </form>
    </section>

    <section class="vn-config-group">
      <h3>{t("场景时段")}</h3>
      <div class="vn-theme-grid">
        <button
          type="button"
          class="vn-theme-card"
          class:is-active={theme === "astral"}
          aria-pressed={theme === "astral"}
          onclick={() => onSelectTheme("astral")}
        >
          <span class="vn-theme-swatch vn-swatch-astral" aria-hidden="true">
            <TerminalIcon name="moon" size={16} />
          </span>
          <strong>{t("星夜物语")}</strong>
        </button>
        <button
          type="button"
          class="vn-theme-card"
          class:is-active={theme === "daylight"}
          aria-pressed={theme === "daylight"}
          onclick={() => onSelectTheme("daylight")}
        >
          <span class="vn-theme-swatch vn-swatch-daylight" aria-hidden="true">
            <TerminalIcon name="sun" size={16} />
          </span>
          <strong>{t("晴空白昼")}</strong>
        </button>
      </div>
    </section>

    <section class="vn-config-group vn-config-row">
      <div>
        <h3>{t("界面语言")}</h3>
      </div>
      <LanguageSwitcher {reducedMotion} />
    </section>

    <section class="vn-config-group vn-config-row">
      <div>
        <h3>{t("演出特效")}</h3>
      </div>
      <button
        type="button"
        class="vn-config-pill"
        aria-label={systemReducedMotion ? t("系统已减少动态效果") : reducedMotion ? t("恢复演出特效") : t("暂停演出特效")}
        aria-pressed={!reducedMotion}
        disabled={systemReducedMotion}
        onclick={toggleMotion}
      >
        <TerminalIcon name={reducedMotion ? "play" : "pause"} size={13} />
        <span>{reducedMotion ? t("演出暂停") : t("演出开启")}</span>
      </button>
    </section>
  </div>

  <footer class="vn-config-footer">
    <a class="vn-config-link" href="https://github.com/ChenMiaoi" target="_blank" rel="noreferrer">
      <BrandIcon name="github" size={16} framed={false} />
      <span>GitHub</span>
    </a>
    <a class="vn-config-link" href={localePrefix === "/en" ? "/en/rss.xml" : "/rss.xml"}>
      <span>{t("追更订阅")}</span>
    </a>
  </footer>
</dialog>
