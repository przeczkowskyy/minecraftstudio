import { useRef, useLayoutEffect, useState } from "react";
import { miniMessageToHtml } from "../utils/miniMessage";

// Named MC colors shown in the toolbar palette.
const PALETTE = [
  { name: "gold",         hex: "#ffaa00" },
  { name: "yellow",       hex: "#ffff55" },
  { name: "green",        hex: "#55ff55" },
  { name: "dark_green",   hex: "#00aa00" },
  { name: "aqua",         hex: "#55ffff" },
  { name: "dark_aqua",    hex: "#00aaaa" },
  { name: "blue",         hex: "#5555ff" },
  { name: "dark_blue",    hex: "#0000aa" },
  { name: "light_purple", hex: "#ff55ff" },
  { name: "dark_purple",  hex: "#aa00aa" },
  { name: "red",          hex: "#ff5555" },
  { name: "dark_red",     hex: "#aa0000" },
  { name: "white",        hex: "#ffffff" },
  { name: "gray",         hex: "#aaaaaa" },
  { name: "dark_gray",    hex: "#555555" },
];

interface Props {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  /** Show live MiniMessage preview below the input. Default: true */
  preview?: boolean;
}

export function RichTextEditor({ value, onChange, placeholder, preview = true }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const nextCursor = useRef<number | null>(null);

  const [hexColor, setHexColor]   = useState("#ff5500");
  const [gradFrom, setGradFrom]   = useState("#aa00aa");
  const [gradTo, setGradTo]       = useState("#5555ff");
  const [showGrad, setShowGrad]   = useState(false);

  // After React re-renders the controlled input, restore cursor position.
  useLayoutEffect(() => {
    if (nextCursor.current !== null && inputRef.current) {
      inputRef.current.setSelectionRange(nextCursor.current, nextCursor.current);
      nextCursor.current = null;
    }
  });

  function getSelection(): { start: number; end: number; selected: string } {
    const el = inputRef.current;
    const start = el?.selectionStart ?? value.length;
    const end   = el?.selectionEnd   ?? value.length;
    return { start, end, selected: value.slice(start, end) };
  }

  function wrap(open: string, close: string) {
    const { start, end, selected } = getSelection();
    const newValue = value.slice(0, start) + open + selected + close + value.slice(end);
    // If there was a selection → cursor after close tag; else → between open and close.
    nextCursor.current = selected
      ? start + open.length + selected.length + close.length
      : start + open.length;
    onChange(newValue);
    inputRef.current?.focus();
  }

  function insertAt(text: string) {
    const { start } = getSelection();
    const newValue = value.slice(0, start) + text + value.slice(start);
    nextCursor.current = start + text.length;
    onChange(newValue);
    inputRef.current?.focus();
  }

  function applyColor(name: string) { wrap(`<${name}>`, `</${name}>`); }
  function applyHex()  { wrap(`<${hexColor}>`, `</${hexColor}>`); }
  function applyGrad() {
    wrap(`<gradient:${gradFrom}:${gradTo}>`, "</gradient>");
    setShowGrad(false);
  }

  return (
    <div className="rte">
      {/* ── Toolbar ── */}
      <div className="rte-toolbar">
        {/* Named color palette */}
        <div className="rte-palette">
          {PALETTE.map((c) => (
            <button
              key={c.name}
              className="rte-chip"
              style={{ background: c.hex }}
              title={c.name}
              onClick={() => applyColor(c.name)}
              type="button"
            />
          ))}
        </div>

        <div className="rte-sep" />

        {/* Hex color picker */}
        <label className="rte-hex" title="Custom hex color">
          <span className="rte-chip" style={{ background: hexColor }} />
          <input
            type="color"
            value={hexColor}
            onChange={(e) => setHexColor(e.target.value)}
            style={{ position: "absolute", opacity: 0, width: 0, height: 0, pointerEvents: "none" }}
          />
          <span
            className="rte-hex-apply"
            onClick={applyHex}
            title="Apply hex color to selection"
          >
            #
          </span>
        </label>

        <div className="rte-sep" />

        {/* Format buttons */}
        <button className="rte-fmt" title="Bold <bold>" onClick={() => wrap("<bold>", "</bold>")} type="button"><b>B</b></button>
        <button className="rte-fmt" title="Italic <italic>" onClick={() => wrap("<italic>", "</italic>")} type="button"><i>I</i></button>
        <button className="rte-fmt" title="Underline <underlined>" onClick={() => wrap("<underlined>", "</underlined>")} type="button" style={{ textDecoration: "underline" }}>U</button>
        <button className="rte-fmt" title="Strikethrough <strikethrough>" onClick={() => wrap("<strikethrough>", "</strikethrough>")} type="button" style={{ textDecoration: "line-through" }}>S</button>
        <button className="rte-fmt" title="Obfuscated <obfuscated>" onClick={() => wrap("<obfuscated>", "</obfuscated>")} type="button">✱</button>

        <div className="rte-sep" />

        {/* Gradient */}
        <div className="rte-grad-wrap">
          <button
            className="rte-fmt rte-grad-btn"
            title="Gradient"
            onClick={() => setShowGrad((v) => !v)}
            type="button"
          >
            ∿ Grad
          </button>
          {showGrad && (
            <div className="rte-grad-pop">
              <label>
                From
                <input type="color" value={gradFrom} onChange={(e) => setGradFrom(e.target.value)} />
              </label>
              <label>
                To
                <input type="color" value={gradTo} onChange={(e) => setGradTo(e.target.value)} />
              </label>
              <div
                className="rte-grad-preview"
                style={{ background: `linear-gradient(to right, ${gradFrom}, ${gradTo})` }}
              />
              <button className="btn btn-primary btn-sm" onClick={applyGrad} type="button">Apply</button>
            </div>
          )}
        </div>

        {/* Reset */}
        <button className="rte-fmt" title="Reset formatting <reset>" onClick={() => insertAt("<reset>")} type="button" style={{ color: "var(--text-muted)" }}>⟳</button>
      </div>

      {/* ── Input ── */}
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="rte-input"
        spellCheck={false}
      />

      {/* ── Live preview ── */}
      {preview && value && (
        <div
          className="rte-preview"
          dangerouslySetInnerHTML={{ __html: miniMessageToHtml(value) || "&nbsp;" }}
        />
      )}
    </div>
  );
}
