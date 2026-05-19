// Minimal MiniMessage → HTML converter for live preview.
// Only handles color tags used in typical item names/lore.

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

/**
 * Converts a MiniMessage string to a simple HTML span tree.
 * Supports: named colors, hex (#rrggbb), bold, italic, underline, strikethrough.
 */
export function miniMessageToHtml(input: string): string {
  // Stack of open tags for proper nesting.
  const parts: string[] = [];
  let remaining = input;

  // Replace escape sequences
  remaining = remaining.replace(/\\</g, "&lt;");

  // Tokenize: split on < ... >
  const tokenRegex = /<([^>]+)>/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  tokenRegex.lastIndex = 0;
  while ((match = tokenRegex.exec(remaining)) !== null) {
    // Text before tag
    if (match.index > lastIndex) {
      parts.push(escapeHtml(remaining.slice(lastIndex, match.index)));
    }
    lastIndex = tokenRegex.lastIndex;

    const tag = match[1].toLowerCase();
    const isClose = tag.startsWith("/");
    const tagName = isClose ? tag.slice(1) : tag;

    if (isClose) {
      parts.push("</span>");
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
      // Unknown tag — pass through as text
      parts.push(escapeHtml(match[0]));
    }
  }

  // Remaining text
  if (lastIndex < remaining.length) {
    parts.push(escapeHtml(remaining.slice(lastIndex)));
  }

  return parts.join("");
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
