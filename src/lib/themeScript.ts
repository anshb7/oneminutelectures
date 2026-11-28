/**
 * Theme: dark by default; "light" only if the reader switched to it (remembered on this device).
 * <html data-theme="dark"> is server-rendered, and THEME_SCRIPT applies a saved light choice before first paint.
 * (Kept apart from theme.ts so the server layout can import these without client code.)
 */
export type Theme = "light" | "dark";

export const DEFAULT_THEME: Theme = "dark";

export const THEME_KEY = "offsyllabus:theme";

/** Light and dark page colors, for the browser's theme-color (status bar, tab strip). */
export const THEME_COLORS = { light: "#f6f1e7", dark: "#161513" } as const;

/** Runs inline in <head> before the page paints, so there is no flash of the wrong theme. */
export const THEME_SCRIPT = `(function(){try{
var c=${JSON.stringify(THEME_COLORS)};
window.__applyTheme=function(){var s=null;try{s=localStorage.getItem(${JSON.stringify(THEME_KEY)})}catch(e){}
var t=s==="light"||s==="dark"?s:${JSON.stringify(DEFAULT_THEME)};document.documentElement.dataset.theme=t;
var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",c[t]);};
window.__applyTheme();
}catch(e){}})();`;
