// Minimal MiniMessage → HTML converter for live preview.

const COLOR_MAP: Record<string, string> = {
  black:        "#000000",
  dark_blue:    "#0000aa",
  dark_green:   "#00aa00",
  dark_aqua:    "#00aaaa",
  dark_red:     "#aa0000",
  dark_purple:  "#aa00aa",
  gold:         "#ffaa00",
  gray:         "#aaaaaa",
  dark_gray:    "#555555",
  blue:         "#5555ff",
  green:        "#55ff55",
  aqua:         "#55ffff",
  red:          "#ff5555",
  light_purple: "#ff55ff",
  yellow:       "#ffff55",
  white:        "#ffffff",
};

function resolveColor(c: string): string {
  return c.startsWith("#") ? c : (COLOR_MAP[c] ?? "#ffffff");
}

/**
 * Converts a MiniMessage string to a simple HTML span tree.
 * Supports: named colors, hex (#rrggbb), bold, italic, underline,
 * strikethrough, obfuscated, reset, gradient.
 */
export function miniMessageToHtml(input: string): string {
  const parts: string[] = [];
  let remaining = input.replace(/\\</g, "\x00");

  const tokenRegex = /<([^>]+)>/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  tokenRegex.lastIndex = 0;
  while ((match = tokenRegex.exec(remaining)) !== null) {
    if (match.index > lastIndex) {
      parts.push(escapeHtml(remaining.slice(lastIndex, match.index)));
    }
    lastIndex = tokenRegex.lastIndex;

    const tag = match[1].toLowerCase();
    const isClose = tag.startsWith("/");
    const tagName = isClose ? tag.slice(1) : tag;

    if (isClose) {
      parts.push("</span>");
    } else if (tagName.startsWith("gradient:")) {
      // <gradient:#color1:#color2> or <gradient:name1:name2>
      const segs = tagName.slice("gradient:".length).split(":");
      const c1 = resolveColor(segs[0] ?? "#ffffff");
      const c2 = resolveColor(segs[1] ?? "#aaaaaa");
      parts.push(
        `<span style="background:linear-gradient(to right,${c1},${c2});` +
        `-webkit-background-clip:text;-webkit-text-fill-color:transparent;display:inline-block">`
      );
    } else if (tagName.startsWith("#")) {
      parts.push(`<span style="color:${tagName}">`);
    } else if (COLOR_MAP[tagName]) {
      parts.push(`<span style="color:${COLOR_MAP[tagName]}">`);
    } else if (tagName === "bold" || tagName === "b") {
      parts.push(`<span style="font-weight:bold">`);
    } else if (tagName === "italic" || tagName === "i" || tagName === "em") {
      parts.push(`<span style="font-style:italic">`);
    } else if (tagName === "underlined" || tagName === "u") {
      parts.push(`<span style="text-decoration:underline">`);
    } else if (tagName === "strikethrough" || tagName === "st") {
      parts.push(`<span style="text-decoration:line-through">`);
    } else if (tagName === "obfuscated") {
      parts.push(`<span class="obfuscated">`);
    } else if (tagName === "reset") {
      parts.push(`</span>`);
    } else {
      parts.push(escapeHtml(match[0]));
    }
  }

  if (lastIndex < remaining.length) {
    parts.push(escapeHtml(remaining.slice(lastIndex)));
  }

  return parts.join("").replace(/\x00/g, "&lt;");
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
