"use client";
// src/components/MarkdownEditor.js
//
// Writer-grade markdown editor for the blog admin: a formatting
// toolbar that wraps/indents the current selection, keyboard
// shortcuts (Ctrl/Cmd+B, +I, +K, Tab/Shift+Tab indent), three view
// modes (Edit / Split / Preview) whose preview renders through the
// same markdown pipeline as the public article page (see
// src/lib/markdownPreview.js), and a status bar with word count,
// character count and estimated reading time.
//
// Used for both language fields: pass lang="my" for the Burmese
// editor to get the MiSans Myanmar writing surface.

import { useMemo, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Strikethrough,
  Heading2,
  Heading3,
  Quote,
  Code,
  Braces,
  Link2,
  Image as ImageIcon,
  List,
  ListOrdered,
  Minus,
  PenLine,
  Columns2,
  Eye,
} from "lucide-react";
import { renderMarkdownPreview } from "@/lib/markdownPreview";

const toolBtnCls =
  "inline-flex h-8 w-8 items-center justify-center rounded-[9px] text-[#55584E] transition hover:bg-[#ECE8DC] hover:text-[#111] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent";
const dividerCls = "mx-1 h-5 w-px shrink-0 bg-[#E2DDCE]";

function ToolButton({ title, onClick, disabled, children }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      // Keep the textarea's selection alive: without this, mousedown
      // would move focus and collapse the selection before the click
      // handler reads it.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={toolBtnCls}
    >
      {children}
    </button>
  );
}

function wordStats(text = "") {
  const words = String(text).split(/\s+/).filter(Boolean).length;
  return {
    words,
    chars: String(text).length,
    minutes: words === 0 ? 0 : Math.max(1, Math.round(words / 200)),
  };
}

export default function MarkdownEditor({ value, onChange, lang = "en", rows = 16, placeholder = "" }) {
  const [mode, setMode] = useState("edit"); // edit | split | preview
  const areaRef = useRef(null);
  const isMy = lang === "my";

  const stats = useMemo(() => wordStats(value), [value]);
  const preview = useMemo(
    () => (mode === "edit" ? null : renderMarkdownPreview(value)),
    [mode, value]
  );

  // Apply a new value, then restore focus and the intended selection
  // once React has re-rendered the controlled textarea.
  function commit(next, selStart, selEnd) {
    onChange(next);
    requestAnimationFrame(() => {
      const ta = areaRef.current;
      if (!ta) return;
      ta.focus();
      try {
        ta.setSelectionRange(selStart, selEnd);
      } catch {
        /* selection is a nicety, never an error */
      }
    });
  }

  function selection() {
    const ta = areaRef.current;
    if (!ta) return null;
    return { start: ta.selectionStart ?? 0, end: ta.selectionEnd ?? 0 };
  }

  /** Wrap the selection in markers (or insert a wrapped placeholder). */
  function wrap(before, after, placeholderText) {
    const sel = selection();
    if (!sel) return;
    const inner = value.slice(sel.start, sel.end) || placeholderText;
    const next = value.slice(0, sel.start) + before + inner + after + value.slice(sel.end);
    commit(next, sel.start + before.length, sel.start + before.length + inner.length);
  }

  /** Transform every line the selection touches (headings, lists, quotes). */
  function mapLines(transform) {
    const sel = selection();
    if (!sel) return;
    const lineStart = value.lastIndexOf("\n", sel.start - 1) + 1;
    let lineEnd = value.indexOf("\n", sel.end);
    if (lineEnd === -1) lineEnd = value.length;
    const block = value.slice(lineStart, lineEnd);
    const nextBlock = block.split("\n").map(transform).join("\n");
    const next = value.slice(0, lineStart) + nextBlock + value.slice(lineEnd);
    commit(next, lineStart, lineStart + nextBlock.length);
  }

  function stripHeading(line) {
    return line.replace(/^#{1,6}\s+/, "");
  }

  function insertLink() {
    const sel = selection();
    if (!sel) return;
    const selected = value.slice(sel.start, sel.end);
    if (/^https?:\/\//.test(selected)) {
      // A URL is selected: make it the target, select the label slot.
      const next = value.slice(0, sel.start) + "[link text](" + selected + ")" + value.slice(sel.end);
      commit(next, sel.start + 1, sel.start + 1 + "link text".length);
      return;
    }
    const label = selected || "link text";
    const next = value.slice(0, sel.start) + "[" + label + "](url)" + value.slice(sel.end);
    const urlStart = sel.start + 1 + label.length + 2;
    commit(next, urlStart, urlStart + 3);
  }

  function insertImage() {
    const sel = selection();
    if (!sel) return;
    const alt = value.slice(sel.start, sel.end) || "alt text";
    const next = value.slice(0, sel.start) + "![" + alt + "](image-url)" + value.slice(sel.end);
    const urlStart = sel.start + 2 + alt.length + 2;
    commit(next, urlStart, urlStart + "image-url".length);
  }

  function insertCodeBlock() {
    const sel = selection();
    if (!sel) return;
    const inner = value.slice(sel.start, sel.end) || "code";
    const lead = sel.start > 0 && value[sel.start - 1] !== "\n" ? "\n" : "";
    const next =
      value.slice(0, sel.start) + lead + "```\n" + inner + "\n```" + value.slice(sel.end);
    const innerStart = sel.start + lead.length + 4;
    commit(next, innerStart, innerStart + inner.length);
  }

  function insertRule() {
    const sel = selection();
    if (!sel) return;
    const beforeText = value.slice(0, sel.start);
    const afterText = value.slice(sel.end);
    const lead = beforeText === "" || beforeText.endsWith("\n\n") ? "" : beforeText.endsWith("\n") ? "\n" : "\n\n";
    const trail = afterText === "" || afterText.startsWith("\n") ? "" : "\n\n";
    const next = beforeText + lead + "---" + trail + afterText;
    const cursor = sel.start + lead.length + 3;
    commit(next, cursor, cursor);
  }

  function indentLines(outdent) {
    mapLines((line) => {
      if (outdent) return line.replace(/^\t/, "").replace(/^ {1,2}/, "");
      return line === "" ? line : "  " + line;
    });
  }

  function handleKeyDown(e) {
    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey) {
      const key = e.key.toLowerCase();
      if (key === "b") {
        e.preventDefault();
        wrap("**", "**", "bold text");
        return;
      }
      if (key === "i") {
        e.preventDefault();
        wrap("*", "*", "italic text");
        return;
      }
      if (key === "k") {
        e.preventDefault();
        insertLink();
        return;
      }
    }
    if (e.key === "Tab") {
      e.preventDefault();
      indentLines(e.shiftKey);
    }
  }

  const modes = [
    { id: "edit", label: "Edit", icon: PenLine },
    { id: "split", label: "Split", icon: Columns2 },
    { id: "preview", label: "Preview", icon: Eye },
  ];

  const formatDisabled = mode === "preview";

  const textarea = (
    <textarea
      ref={areaRef}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
      rows={mode === "edit" ? rows : undefined}
      placeholder={placeholder}
      lang={isMy ? "my" : undefined}
      spellCheck={!isMy}
      className={
        mode === "edit"
          ? "w-full resize-y bg-[#FDFCF8] px-4.5 py-4 text-[#141511] outline-none placeholder:text-[#A9AB9C]"
          : "h-full w-full resize-none bg-[#FDFCF8] px-4.5 py-4 text-[#141511] outline-none placeholder:text-[#A9AB9C]"
      }
      style={
        isMy
          ? { fontFamily: '"MiSans Myanmar", var(--font-geist-sans), ui-sans-serif, sans-serif', fontSize: "15px", lineHeight: 1.9 }
          : { fontFamily: "var(--font-geist-mono), ui-monospace, monospace", fontSize: "14px", lineHeight: 1.85 }
      }
    />
  );

  return (
    <div className="overflow-hidden rounded-[16px] border border-[#E2DDCE] bg-white transition focus-within:border-[#111]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 border-b border-[#E2DDCE] bg-[#FAF8F2] px-2.5 py-2">
        <ToolButton title="Bold (Ctrl+B)" disabled={formatDisabled} onClick={() => wrap("**", "**", "bold text")}>
          <Bold size={15} aria-hidden />
        </ToolButton>
        <ToolButton title="Italic (Ctrl+I)" disabled={formatDisabled} onClick={() => wrap("*", "*", "italic text")}>
          <Italic size={15} aria-hidden />
        </ToolButton>
        <ToolButton title="Strikethrough" disabled={formatDisabled} onClick={() => wrap("~~", "~~", "struck text")}>
          <Strikethrough size={15} aria-hidden />
        </ToolButton>
        <span className={dividerCls} aria-hidden />
        <ToolButton title="Heading 2" disabled={formatDisabled} onClick={() => mapLines((line) => "## " + stripHeading(line))}>
          <Heading2 size={15} aria-hidden />
        </ToolButton>
        <ToolButton title="Heading 3" disabled={formatDisabled} onClick={() => mapLines((line) => "### " + stripHeading(line))}>
          <Heading3 size={15} aria-hidden />
        </ToolButton>
        <ToolButton
          title="Quote"
          disabled={formatDisabled}
          onClick={() => mapLines((line) => (line.trim() ? "> " + line : line))}
        >
          <Quote size={15} aria-hidden />
        </ToolButton>
        <span className={dividerCls} aria-hidden />
        <ToolButton title="Inline code" disabled={formatDisabled} onClick={() => wrap("`", "`", "code")}>
          <Code size={15} aria-hidden />
        </ToolButton>
        <ToolButton title="Code block" disabled={formatDisabled} onClick={insertCodeBlock}>
          <Braces size={15} aria-hidden />
        </ToolButton>
        <ToolButton title="Link (Ctrl+K)" disabled={formatDisabled} onClick={insertLink}>
          <Link2 size={15} aria-hidden />
        </ToolButton>
        <ToolButton title="Image" disabled={formatDisabled} onClick={insertImage}>
          <ImageIcon size={15} aria-hidden />
        </ToolButton>
        <span className={dividerCls} aria-hidden />
        <ToolButton
          title="Bullet list"
          disabled={formatDisabled}
          onClick={() => mapLines((line) => (line.trim() ? "- " + line.replace(/^[-*]\s+/, "") : line))}
        >
          <List size={15} aria-hidden />
        </ToolButton>
        <ToolButton
          title="Numbered list"
          disabled={formatDisabled}
          onClick={() => {
            let n = 0;
            mapLines((line) => {
              if (!line.trim()) return line;
              n += 1;
              return `${n}. ` + line.replace(/^\d+\.\s+/, "");
            });
          }}
        >
          <ListOrdered size={15} aria-hidden />
        </ToolButton>
        <ToolButton title="Horizontal rule" disabled={formatDisabled} onClick={insertRule}>
          <Minus size={15} aria-hidden />
        </ToolButton>

        <div className="ml-auto flex rounded-full border border-[#E2DDCE] bg-white p-1" role="group" aria-label="Editor view mode">
          {modes.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              onClick={() => setMode(id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold transition ${
                mode === id ? "bg-[#111] text-white" : "text-[#55584E] hover:text-[#111]"
              }`}
            >
              <Icon size={13} aria-hidden /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Writing surface / preview */}
      {mode === "edit" && textarea}
      {mode === "preview" && (
        <div className="h-[540px] overflow-y-auto px-5 py-4">
          {value.trim() ? (
            <div className="prose-blog">{preview}</div>
          ) : (
            <p className="text-[14px] text-[#A9AB9C]">Nothing to preview yet. Switch to Edit and start writing.</p>
          )}
        </div>
      )}
      {mode === "split" && (
        <div className="grid h-[540px] md:grid-cols-2">
          <div className="min-h-0 border-b border-[#E2DDCE] md:border-b-0 md:border-r">{textarea}</div>
          <div className="min-h-0 overflow-y-auto px-5 py-4">
            {value.trim() ? (
              <div className="prose-blog">{preview}</div>
            ) : (
              <p className="text-[14px] text-[#A9AB9C]">Preview appears here as you write.</p>
            )}
          </div>
        </div>
      )}

      {/* Status bar */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#E2DDCE] bg-[#FAF8F2] px-4 py-2 text-[12px] font-semibold text-[#7A7D6F]">
        <span className="tabular">{stats.words} words</span>
        <span className="tabular">{stats.chars} characters</span>
        <span className="tabular">{stats.minutes} min read</span>
        <span className="ml-auto hidden font-normal sm:block">Markdown · Ctrl+B bold · Ctrl+I italic · Ctrl+K link · Tab indents</span>
      </div>
    </div>
  );
}
