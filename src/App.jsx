import React, { useEffect, useRef, useState } from "react";
import figlet from "figlet";
import standardFont from "figlet/importable-fonts/Standard.js";
import bigFont from "figlet/importable-fonts/Big.js";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  arrayMove,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

figlet.parseFont("Standard", standardFont);
figlet.parseFont("Big", bigFont);

const THEME_DEFAULT = {
  bg: "#050607",
  fg: "#D1D5DB",
  green: "#00FF66",
  pink: "#FF5FD2",
  cyan: "#00FF9C",
  blue: "#38BDF8",
};

const DEFAULTS_DEFAULT = {
  header_text: "DEFAULT",
  username: "user",
  host: "github",
  path: "~/projects",
  prompt_cmd: "ls",
  cat_cmd: "cat",
  filename: "README.md",
  ls_name: "project",
  ls_status: "active",
  ls_tag: "short description",
};

const DEFAULT_HEADER_ASCII = "DEFAULT";

const MATRIX_BOLD_5 = {
  A: [" █████ ", "██   ██", "███████", "██   ██", "██   ██"],
  B: ["██████ ", "██   ██", "██████ ", "██   ██", "██████ "],
  C: [" ██████", "██     ", "██     ", "██     ", " ██████"],
  D: ["██████ ", "██   ██", "██   ██", "██   ██", "██████ "],
  E: ["███████", "██     ", "██████ ", "██     ", "███████"],
  F: ["███████", "██     ", "██████ ", "██     ", "██     "],
  G: [" ██████", "██     ", "██  ███", "██   ██", " ██████"],
  H: ["██   ██", "██   ██", "███████", "██   ██", "██   ██"],
  I: ["███████", "  ██   ", "  ██   ", "  ██   ", "███████"],
  J: ["   ████", "     ██", "     ██", "██   ██", " █████ "],
  K: ["██   ██", "██  ██ ", "█████  ", "██  ██ ", "██   ██"],
  L: ["██     ", "██     ", "██     ", "██     ", "███████"],
  M: ["███    ███", "████  ████", "██ ████ ██", "██  ██  ██", "██      ██"],
  N: ["███    ██", "████   ██", "██ ██  ██", "██  ██ ██", "██   ████"],
  O: [" █████ ", "██   ██", "██   ██", "██   ██", " █████ "],
  P: ["██████ ", "██   ██", "██████ ", "██     ", "██     "],
  Q: [" █████ ", "██   ██", "██   ██", "██  ██ ", " ███ ██"],
  R: ["██████ ", "██   ██", "██████ ", "██  ██ ", "██   ██"],
  S: ["███████", "██     ", "███████", "     ██", "███████"],
  T: ["███████", "  ██   ", "  ██   ", "  ██   ", "  ██   "],
  U: ["██   ██", "██   ██", "██   ██", "██   ██", " █████ "],
  V: ["██   ██", "██   ██", "██   ██", " ██ ██ ", "  ███  "],
  W: ["██     ██", "██     ██", "██  █  ██", "██ ███ ██", " ███ ███ "],
  X: ["██   ██", " ██ ██ ", "  ███  ", " ██ ██ ", "██   ██"],
  Y: ["██   ██", " ██ ██ ", "  ███  ", "  ██   ", "  ██   "],
  Z: ["███████", "    ██ ", "   ██  ", " ██    ", "███████"],
  0: [" █████ ", "██   ██", "██   ██", "██   ██", " █████ "],
  1: ["  ██   ", " ███   ", "  ██   ", "  ██   ", "██████ "],
  2: ["██████ ", "     ██", " █████ ", "██     ", "███████"],
  3: ["██████ ", "     ██", " █████ ", "     ██", "██████ "],
  4: ["██   ██", "██   ██", "███████", "     ██", "     ██"],
  5: ["███████", "██     ", "██████ ", "     ██", "██████ "],
  6: [" █████ ", "██     ", "██████ ", "██   ██", " █████ "],
  7: ["███████", "     ██", "    ██ ", "   ██  ", "  ██   "],
  8: [" █████ ", "██   ██", " █████ ", "██   ██", " █████ "],
  9: [" █████ ", "██   ██", " ██████", "     ██", " █████ "],
  " ": ["", "", "", "", ""],
  "-": ["       ", "       ", "███████", "       ", "       "],
  _: ["       ", "       ", "       ", "       ", "███████"],
};

const SHADOW_5 = {
  A: [" █████╗ ", "██╔══██╗", "███████║", "██╔══██║", "██║  ██║"],
  B: ["██████╗ ", "██╔══██╗", "██████╔╝", "██╔══██╗", "██████╔╝"],
  C: [" ██████╗", "██╔════╝", "██║     ", "██║     ", "╚██████╗"],
  D: ["██████╗ ", "██╔══██╗", "██║  ██║", "██║  ██║", "██████╔╝"],
  E: ["███████╗", "██╔════╝", "█████╗  ", "██╔══╝  ", "███████╗"],
  F: ["███████╗", "██╔════╝", "█████╗  ", "██╔══╝  ", "██║     "],
  G: [" ██████╗ ", "██╔════╝ ", "██║  ███╗", "██║   ██║", "╚██████╔╝"],
  H: ["██╗  ██╗", "██║  ██║", "███████║", "██╔══██║", "██║  ██║"],
  I: ["██╗", "██║", "██║", "██║", "██║"],
  J: ["     ██╗", "     ██║", "     ██║", "██   ██║", "╚█████╔╝"],
  K: ["██╗  ██╗", "██║ ██╔╝", "█████╔╝ ", "██╔═██╗ ", "██║  ██╗"],
  L: ["██╗     ", "██║     ", "██║     ", "██║     ", "███████╗"],
  M: ["███╗   ███╗", "████╗ ████║", "██╔████╔██║", "██║╚██╔╝██║", "██║ ╚═╝ ██║"],
  N: ["███╗   ██╗", "████╗  ██║", "██╔██╗ ██║", "██║╚██╗██║", "██║ ╚████║"],
  O: [" ██████╗ ", "██╔═══██╗", "██║   ██║", "██║   ██║", "╚██████╔╝"],
  P: ["██████╗ ", "██╔══██╗", "██████╔╝", "██╔═══╝ ", "██║     "],
  Q: [" ██████╗ ", "██╔═══██╗", "██║   ██║", "██║▄▄ ██║", "╚██████╔╝"],
  R: ["██████╗ ", "██╔══██╗", "██████╔╝", "██╔══██╗", "██║  ██║"],
  S: ["███████╗", "██╔════╝", "███████╗", "╚════██║", "███████║"],
  T: ["████████╗", "╚══██╔══╝", "   ██║   ", "   ██║   ", "   ██║   "],
  U: ["██╗   ██╗", "██║   ██║", "██║   ██║", "██║   ██║", "╚██████╔╝"],
  V: ["██╗   ██╗", "██║   ██║", "██║   ██║", "╚██╗ ██╔╝", " ╚████╔╝ "],
  W: ["██╗    ██╗", "██║    ██║", "██║ █╗ ██║", "██║███╗██║", "╚███╔███╔╝"],
  X: ["██╗  ██╗", "╚██╗██╔╝", " ╚███╔╝ ", " ██╔██╗ ", "██╔╝ ██╗"],
  Y: ["██╗   ██╗", "╚██╗ ██╔╝", " ╚████╔╝ ", "  ╚██╔╝  ", "   ██║   "],
  Z: ["███████╗", "╚══███╔╝", "  ███╔╝ ", " ███╔╝  ", "███████╗"],
  0: [" ██████╗ ", "██╔═████╗", "██║██╔██║", "████╔╝██║", "╚██████╔╝"],
  1: [" ██╗", "███║", "╚██║", " ██║", " ██║"],
  2: ["██████╗ ", "╚════██╗", " █████╔╝", "██╔═══╝ ", "███████╗"],
  3: ["██████╗ ", "╚════██╗", " █████╔╝", " ╚═══██╗", "██████╔╝"],
  4: ["██╗  ██╗", "██║  ██║", "███████║", "╚════██║", "     ██║"],
  5: ["███████╗", "██╔════╝", "███████╗", "╚════██║", "███████║"],
  6: [" ██████╗ ", "██╔════╝ ", "███████╗ ", "██╔═══██╗", "╚██████╔╝"],
  7: ["███████╗", "╚════██║", "    ██╔╝", "   ██╔╝ ", "   ██║  "],
  8: [" █████╗ ", "██╔══██╗", "╚█████╔╝", "██╔══██╗", "╚█████╔╝"],
  9: [" █████╗ ", "██╔══██╗", "╚██████║", " ╚═══██║", " █████╔╝"],
  " ": ["", "", "", "", ""],
  "-": ["", "", "█████╗", "╚════╝", ""],
  _: ["", "", "", "", "███████╗"],
};

const FIGLET_FONTS = ["Standard", "Big"];

function normalizeHex(value, fallback) {
  if (!value) return fallback;
  const s = value.trim();
  const hex = s.startsWith("#") ? s : `#${s}`;
  return /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex.toUpperCase() : fallback;
}

function pickDefaultText(defaults, key, fallback) {
  const val = defaults && defaults[key];
  if (typeof val === "string" && val.trim()) return val.trim();
  return fallback;
}

function resolveText(raw, defaults, key, fallback) {
  const rawStr = raw === undefined || raw === null ? "" : String(raw);
  if (rawStr.trim()) return rawStr;
  return pickDefaultText(defaults, key, fallback);
}

function stringOrEmpty(value) {
  return value === undefined || value === null ? "" : String(value);
}

function newId() {
  return Math.random().toString(36).slice(2, 10);
}

function defaultHeader(p, defaults) {
  return {
    id: newId(),
    type: "header",
    enabled: true,
    mode: "shadow_5",
    text: "",
    letter_spacing: 0,
    color: p.green,
    figlet_font: "Standard",
    ascii_paste: DEFAULT_HEADER_ASCII,
    font_px: null,
  };
}

function defaultPrompt(p, defaults) {
  return {
    id: newId(),
    type: "prompt",
    enabled: true,
    username: "",
    host: "",
    path: "",
    cmd: "",
    colors: {
      user_host: p.green,
      at: p.fg,
      colon: p.fg,
      path: p.pink,
      dollar: p.fg,
      cmd: p.fg,
    },
  };
}

function defaultLs(p, defaults) {
  return {
    id: newId(),
    type: "ls",
    enabled: true,
    spacing: {
      enabled: true,
      gap1: 5,
      gap2: 5,
    },
    colors: {
      brackets: p.fg,
      idx: p.cyan,
      name: p.blue,
      status: p.green,
      tag: p.pink,
    },
    rows: [
      makeLsRow(1, defaults),
      makeLsRow(2, defaults),
    ],
  };
}

function defaultCat(p, defaults) {
  return {
    id: newId(),
    type: "cat",
    enabled: true,
    username: "",
    host: "",
    path: "",
    cmd: "",
    filename: "",
    colors: {
      user_host: p.green,
      at: p.fg,
      colon: p.fg,
      path: p.pink,
      dollar: p.fg,
      cmd: p.fg,
      file: p.cyan,
      label: p.pink,
      body: p.fg,
    },
    sections: {
      stack: {
        enabled: true,
        color_by_commas: true,
        lines: [
          "Primary product highlights or headline features.",
          "Short, high-impact bullet for what makes this different.",
          "A third line for metrics, traction, or standout results.",
        ],
        cycle: [p.green, p.blue, p.cyan],
      },
      description: {
        enabled: true,
        lines: [
          "A compact README terminal-style summary for GitHub repos.",
          "Use it to show highlights, stack, and links in a single block.",
        ],
      },
      link: {
        enabled: true,
      },
    },
  };
}

function defaultSpacer() {
  return { id: newId(), type: "spacer", enabled: true, lines: 1 };
}

function moduleTitle(m, defaults) {
  if (m.type === "header") {
    return `header (${m.mode}): ${resolveText(m.text, defaults, "header_text", "DEFAULT")}`;
  }
  if (m.type === "prompt") {
    return `prompt: ${resolveText(m.cmd, defaults, "prompt_cmd", "ls")}`;
  }
  if (m.type === "ls") return `ls: ${m.rows ? m.rows.length : 0} rows`;
  if (m.type === "cat") {
    return `cat: ${resolveText(m.filename, defaults, "filename", "README.md")}`;
  }
  if (m.type === "spacer") return "spacer";
  return m.type;
}

function matrixBoldLines(text, letterSpacing) {
  const t = (text || "").toUpperCase();
  if (!t) return [];
  const glyphs = [];
  for (const ch of t) {
    const glyph = MATRIX_BOLD_5[ch] || MATRIX_BOLD_5[" "];
    const w = glyph.reduce((acc, row) => Math.max(acc, row.length), 0);
    glyphs.push(glyph.map((row) => row.padEnd(w, " ")));
  }
  const gap = " ".repeat(Math.max(0, Number(letterSpacing) || 0));
  const out = [];
  for (let r = 0; r < 5; r += 1) {
    out.push(glyphs.map((g) => g[r]).join(gap).trimEnd());
  }
  return out;
}

function shadow5Lines(text, letterSpacing) {
  const t = (text || "").toUpperCase();
  if (!t) return [];
  const glyphs = [];
  for (const ch of t) {
    const glyph = SHADOW_5[ch] || SHADOW_5[" "];
    const w = glyph.reduce((acc, row) => Math.max(acc, row.length), 0);
    const rows = glyph.map((row) => row.padEnd(w, " "));
    while (rows.length < 5) rows.push(" ".repeat(w));
    glyphs.push(rows.slice(0, 5));
  }
  const gap = " ".repeat(Math.max(0, Number(letterSpacing) || 0));
  const out = [];
  for (let r = 0; r < 5; r += 1) {
    out.push(glyphs.map((g) => g[r]).join(gap).trimEnd());
  }
  return out;
}

function renderHeader(m, palette, defaults) {
  const col = m.color || palette.green;
  const mode = m.mode || "shadow_5";
  const text = resolveText(m.text, defaults, "header_text", "DEFAULT");
  const fontPx = Number.isFinite(m.font_px) && m.font_px > 0 ? m.font_px : null;
  if (mode === "shadow_5") {
    return shadow5Lines(text, m.letter_spacing).map((ln) => ({
      segments: [[ln, col]],
      fontKind: "header",
      fontPx,
    }));
  }
  if (mode === "matrix_bold_5") {
    return matrixBoldLines(text, m.letter_spacing).map((ln) => ({
      segments: [[ln, col]],
      fontKind: "header",
      fontPx,
    }));
  }
  if (mode === "figlet") {
    const figText = text.trim();
    if (!figText) return [];
    let art = "";
    try {
      art = figlet.textSync(figText, { font: m.figlet_font || "Standard" });
    } catch (err) {
      art = figText;
    }
    return art
      .trimEnd()
      .split("\n")
      .map((ln) => ({ segments: [[ln, col]], fontKind: "header", fontPx }));
  }
  if (mode === "paste") {
    const art = (m.ascii_paste || "").trimEnd();
    if (!art.trim()) return [];
    return art.split("\n").map((ln) => ({
      segments: [[ln, col]],
      fontKind: "header",
      fontPx,
    }));
  }
  return [];
}

function renderPrompt(m, defaults) {
  const c = m.colors;
  const username = resolveText(m.username, defaults, "username", "user");
  const host = resolveText(m.host, defaults, "host", "github");
  const path = resolveText(m.path, defaults, "path", "~/projects");
  const cmd = resolveText(m.cmd, defaults, "prompt_cmd", "ls");
  return [
    {
      segments: [
        [username, c.user_host],
        ["@", c.at],
        [host, c.user_host],
        [":", c.colon],
        [path, c.path],
        ["$ ", c.dollar],
        [cmd, c.cmd],
      ],
      fontKind: "body",
    },
  ];
}

function renderLs(m, defaults) {
  const c = m.colors;
  const out = [];
  const spacing = m.spacing || {};
  const useSpacing = !!spacing.enabled;
  const gap1 = useSpacing ? Math.max(0, Number(spacing.gap1 || 0)) : 0;
  const gap2 = useSpacing ? Math.max(0, Number(spacing.gap2 || 0)) : 0;
  for (const row of m.rows || []) {
    const s1 = useSpacing ? " ".repeat(gap1) : row.spaces1 || "";
    const s2 = useSpacing ? " ".repeat(gap2) : row.spaces2 || "";
    const name = resolveText(row.name, defaults, "ls_name", "project");
    const status = resolveText(row.status, defaults, "ls_status", "active");
    const tag = resolveText(row.tag, defaults, "ls_tag", "short description");
    out.push({
      segments: [
        ["[", c.brackets],
        [String(row.idx || "").trim(), c.idx],
        ["] ", c.brackets],
        [name, c.name],
        [s1, c.brackets],
        [status, c.status],
        [s2, c.brackets],
        [tag, c.tag],
      ],
      fontKind: "body",
    });
  }
  return out;
}

function renderCat(m, palette, defaults) {
  const c = m.colors;
  const sec = m.sections || {};
  const username = resolveText(m.username, defaults, "username", "user");
  const host = resolveText(m.host, defaults, "host", "github");
  const path = resolveText(m.path, defaults, "path", "~/projects");
  const cmd = resolveText(m.cmd, defaults, "cat_cmd", "cat");
  const filename = resolveText(m.filename, defaults, "filename", "README.md");
  const out = [];
  out.push({
    segments: [
      [username, c.user_host],
      ["@", c.at],
      [host, c.user_host],
      [":", c.colon],
      [path, c.path],
      ["$ ", c.dollar],
      [cmd, c.cmd],
      [" ", c.dollar],
      [filename, c.file],
    ],
    fontKind: "body",
  });

  const label = c.label;
  const body = c.body;

  if (sec.stack?.enabled) {
    out.push({ segments: [["STACK", label]], fontKind: "body" });
    const cycle = sec.stack.cycle || [palette.green, palette.blue, palette.cyan];
    for (const ln of sec.stack.lines || []) {
      if (!ln.trim()) continue;
      if (sec.stack.color_by_commas) {
        const parts = ln.split(",").map((p) => p.trim());
        const segs = [["  ", body]];
        parts.forEach((part, i) => {
          if (!part) return;
          segs.push([part, cycle[i % cycle.length] || body]);
          if (i !== parts.length - 1) segs.push([", ", body]);
        });
        out.push({ segments: segs, fontKind: "body" });
      } else {
        out.push({ segments: [[`  ${ln}`, body]], fontKind: "body" });
      }
    }
  }

  if (sec.description?.enabled) {
    out.push({ segments: [["DESCRIPTION", label]], fontKind: "body" });
    for (const ln of sec.description.lines || []) {
      if (ln.trim()) out.push({ segments: [[`  ${ln}`, body]], fontKind: "body" });
    }
  }

  if (sec.link?.enabled) {
    out.push({ segments: [["LINK", label]], fontKind: "body" });
  }

  return out;
}

function buildLines(modules, palette, defaults) {
  const out = [];
  for (const m of modules) {
    if (!m.enabled) continue;
    if (m.type === "header") out.push(...renderHeader(m, palette, defaults));
    if (m.type === "prompt") out.push(...renderPrompt(m, defaults));
    if (m.type === "ls") out.push(...renderLs(m, defaults));
    if (m.type === "cat") out.push(...renderCat(m, palette, defaults));
    if (m.type === "spacer") {
      const n = Math.max(1, Number(m.lines || 1));
      for (let i = 0; i < n; i += 1) {
        out.push({ segments: [["", palette.fg]], fontKind: "body" });
      }
    }
  }
  while (out.length) {
    const last = out[out.length - 1];
    if (last.segments.every(([txt]) => !String(txt).trim())) out.pop();
    else break;
  }
  return out;
}

function getFontString(fontPx, scale) {
  const px = Math.max(1, Math.round(fontPx * scale));
  return `${px}px "JetBrains Mono", ui-monospace, monospace`;
}

function measureLineMetrics(ctx, segments) {
  const text = segments.map(([txt]) => (txt === undefined ? "" : String(txt))).join("");
  const hasText = text.trim().length > 0;
  const metrics = ctx.measureText(hasText ? text : "Mg");
  const ascent =
    metrics.actualBoundingBoxAscent ??
    metrics.fontBoundingBoxAscent ??
    0;
  const descent =
    metrics.actualBoundingBoxDescent ??
    metrics.fontBoundingBoxDescent ??
    0;
  return {
    width: hasText ? metrics.width : 0,
    height: ascent + descent,
  };
}

function trimCanvasBottom(canvas, bgHex, padBottom, scale) {
  if (!canvas) return 0;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas.height;
  const rgb = hexToRgb(bgHex);
  if (!rgb) return canvas.height;
  const { width, height } = canvas;
  if (!width || !height) return height;
  const data = ctx.getImageData(0, 0, width, height).data;
  const rowBytes = width * 4;
  let lastInk = -1;
  for (let y = height - 1; y >= 0; y -= 1) {
    const row = y * rowBytes;
    let hasInk = false;
    for (let x = 0; x < rowBytes; x += 4) {
      const idx = row + x;
      if (
        data[idx] !== rgb.r ||
        data[idx + 1] !== rgb.g ||
        data[idx + 2] !== rgb.b ||
        data[idx + 3] !== 255
      ) {
        hasInk = true;
        break;
      }
    }
    if (hasInk) {
      lastInk = y;
      break;
    }
  }
  if (lastInk < 0) return height;
  const bottomPad = Math.max(0, Math.ceil(padBottom * scale));
  const target = Math.max(1, lastInk + 1 + bottomPad);
  if (target >= height) return height;
  const tmp = document.createElement("canvas");
  tmp.width = width;
  tmp.height = target;
  const tctx = tmp.getContext("2d");
  if (!tctx) return height;
  tctx.drawImage(canvas, 0, 0);
  canvas.width = width;
  canvas.height = target;
  const ctx2 = canvas.getContext("2d");
  if (!ctx2) return target;
  ctx2.drawImage(tmp, 0, 0);
  return target;
}

function renderToCanvas(canvas, params) {
  if (!canvas) return { width: 0, height: 0, contentWidth: 0 };
  const {
    modules,
    palette,
    defaults,
    bodyFontPx,
    headerFontPx,
    padX,
    padTop,
    padBottom,
    lineHeight,
    autoWidth,
    fixedWidth,
    scale,
    fitPreview,
    previewWidth,
  } = params;

  const lines = buildLines(modules, palette, defaults);
  const ctx = canvas.getContext("2d");
  if (!ctx) return { width: 0, height: 0, contentWidth: 0 };

  let contentWidth = 0;
  const heights = [];
  const baseHeights = [];
  for (const line of lines) {
    const fontPx = line.fontKind === "header" ? line.fontPx || headerFontPx : bodyFontPx;
    ctx.font = getFontString(fontPx, scale);
    const metrics = measureLineMetrics(ctx, line.segments);
    contentWidth = Math.max(contentWidth, metrics.width);
    heights.push(Math.ceil(fontPx * lineHeight * scale));
    baseHeights.push(Math.ceil(metrics.height || fontPx * scale));
  }
  if (heights.length) {
    const lastIdx = heights.length - 1;
    const lastBase = baseHeights[lastIdx];
    if (lastBase > 0) heights[lastIdx] = lastBase;
  }

  const width = Math.max(
    1,
    autoWidth ? Math.ceil(contentWidth + padX * 2 * scale) : Math.ceil(fixedWidth * scale)
  );
  let height = Math.max(
    1,
    Math.ceil(padTop * scale + heights.reduce((a, b) => a + b, 0) + padBottom * scale)
  );

  canvas.width = width;
  canvas.height = height;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, width, height);
  ctx.textBaseline = "top";

  let y = padTop * scale;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const fontPx = line.fontKind === "header" ? line.fontPx || headerFontPx : bodyFontPx;
    ctx.font = getFontString(fontPx, scale);
    let x = padX * scale;
    for (const [txt, col] of line.segments) {
      if (!txt) continue;
      ctx.fillStyle = col || palette.fg;
      ctx.fillText(txt, x, y);
      x += ctx.measureText(txt).width;
    }
    y += heights[i] || Math.ceil(fontPx * lineHeight * scale);
  }

  height = trimCanvasBottom(canvas, palette.bg, padBottom, scale);
  const baseW = Math.max(1, Math.round(width / scale));
  const maxW = Math.max(0, Number(previewWidth || 0) - 2);
  const displayW = fitPreview && maxW ? Math.min(baseW, maxW) : baseW;
  const displayH = Math.max(1, Math.round(displayW * (height / width)));
  canvas.style.width = `${displayW}px`;
  canvas.style.height = `${displayH}px`;
  canvas.style.maxWidth = "100%";

  return { width, height, contentWidth };
}

function makeLsRow(n, defaults) {
  return {
    idx: String(n).padStart(2, "0"),
    name: "",
    spaces1: "     ",
    status: "",
    spaces2: "     ",
    tag: "",
  };
}

function normalizeLsRow(row, defaults) {
  const r = row && typeof row === "object" ? row : {};
  return {
    idx: r.idx === undefined ? "" : String(r.idx),
    name: r.name === undefined ? "" : String(r.name),
    spaces1: r.spaces1 === undefined ? "     " : String(r.spaces1),
    status: r.status === undefined ? "" : String(r.status),
    spaces2: r.spaces2 === undefined ? "     " : String(r.spaces2),
    tag: r.tag === undefined ? "" : String(r.tag),
  };
}

function hydrateModule(raw, palette, defaults) {
  const base = raw && typeof raw === "object" ? { ...raw } : {};
  base.id = base.id || newId();
  base.enabled = base.enabled !== false;
  if (base.type === "header") {
    const header = { ...defaultHeader(palette, defaults), ...base };
    return {
      ...header,
      text: stringOrEmpty(header.text),
      ascii_paste: stringOrEmpty(header.ascii_paste),
      color: normalizeHex(header.color, palette.green),
    };
  }
  if (base.type === "prompt") {
    const colors = base.colors || {};
    const prompt = { ...defaultPrompt(palette, defaults), ...base };
    return {
      ...prompt,
      username: stringOrEmpty(prompt.username),
      host: stringOrEmpty(prompt.host),
      path: stringOrEmpty(prompt.path),
      cmd: stringOrEmpty(prompt.cmd),
      colors: {
        user_host: normalizeHex(colors.user_host, palette.green),
        at: normalizeHex(colors.at, palette.fg),
        colon: normalizeHex(colors.colon, palette.fg),
        path: normalizeHex(colors.path, palette.pink),
        dollar: normalizeHex(colors.dollar, palette.fg),
        cmd: normalizeHex(colors.cmd, palette.fg),
      },
    };
  }
  if (base.type === "ls") {
    const colors = base.colors || {};
    const spacing = base.spacing || {};
    const rows = Array.isArray(base.rows) ? base.rows : [];
    return {
      ...defaultLs(palette, defaults),
      ...base,
      spacing: {
        enabled: !!spacing.enabled,
        gap1: Number.isFinite(spacing.gap1) ? spacing.gap1 : 5,
        gap2: Number.isFinite(spacing.gap2) ? spacing.gap2 : 5,
      },
      colors: {
        brackets: normalizeHex(colors.brackets, palette.fg),
        idx: normalizeHex(colors.idx, palette.cyan),
        name: normalizeHex(colors.name, palette.blue),
        status: normalizeHex(colors.status, palette.green),
        tag: normalizeHex(colors.tag, palette.pink),
      },
      rows: rows.length ? rows.map((r) => normalizeLsRow(r, defaults)) : [makeLsRow(1, defaults)],
    };
  }
  if (base.type === "cat") {
    const colors = base.colors || {};
    const sections = base.sections || {};
    const stack = sections.stack || {};
    const description = sections.description || {};
    const link = sections.link || {};
    const cycle = Array.isArray(stack.cycle) ? stack.cycle : [palette.green, palette.blue, palette.cyan];
    const cat = { ...defaultCat(palette, defaults), ...base };
    return {
      ...cat,
      username: stringOrEmpty(cat.username),
      host: stringOrEmpty(cat.host),
      path: stringOrEmpty(cat.path),
      cmd: stringOrEmpty(cat.cmd),
      filename: stringOrEmpty(cat.filename),
      colors: {
        user_host: normalizeHex(colors.user_host, palette.green),
        at: normalizeHex(colors.at, palette.fg),
        colon: normalizeHex(colors.colon, palette.fg),
        path: normalizeHex(colors.path, palette.pink),
        dollar: normalizeHex(colors.dollar, palette.fg),
        cmd: normalizeHex(colors.cmd, palette.fg),
        file: normalizeHex(colors.file, palette.cyan),
        label: normalizeHex(colors.label, palette.pink),
        body: normalizeHex(colors.body, palette.fg),
      },
      sections: {
        stack: {
          enabled: stack.enabled !== false,
          color_by_commas: stack.color_by_commas !== false,
          lines: Array.isArray(stack.lines) ? stack.lines : [],
          cycle: [
            normalizeHex(cycle[0] || palette.green, palette.green),
            normalizeHex(cycle[1] || palette.blue, palette.blue),
            normalizeHex(cycle[2] || palette.cyan, palette.cyan),
          ],
        },
        description: {
          enabled: description.enabled !== false,
          lines: Array.isArray(description.lines) ? description.lines : [],
        },
        link: {
          enabled: link.enabled !== false,
        },
      },
    };
  }
  if (base.type === "spacer") {
    return { ...defaultSpacer(), ...base, lines: Number(base.lines || 1) };
  }
  return base;
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function ColorWheel({ label, value, onChange, disabled }) {
  const canvasRef = useRef(null);
  const popoverRef = useRef(null);
  const fieldRef = useRef(null);
  const [hsv, setHsv] = useState({ h: 0, s: 0, v: 1 });
  const [hex, setHex] = useState(normalizeHex(value, "#00FF66"));
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const next = normalizeHex(value, hex);
    if (next !== hex) {
      const rgb = hexToRgb(next);
      if (rgb) {
        setHsv(rgbToHsv(rgb.r, rgb.g, rgb.b));
        setHex(next);
      }
    }
  }, [value]);

  useEffect(() => {
    if (open) drawWheel(canvasRef.current, hsv);
  }, [hsv, open]);

  useEffect(() => {
    if (disabled && open) setOpen(false);
  }, [disabled, open]);

  useEffect(() => {
    if (!open) return;
    function handleOutside(event) {
      if (!fieldRef.current) return;
      if (!fieldRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", handleOutside, true);
    return () => document.removeEventListener("pointerdown", handleOutside, true);
  }, [open]);

  function commitHex(nextHex) {
    const normalized = normalizeHex(nextHex, hex);
    setHex(normalized);
    if (onChange) onChange(normalized);
  }

  function handlePointer(event, commit) {
    if (disabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const dx = x - rect.width / 2;
    const dy = y - rect.height / 2;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const radius = rect.width / 2;
    if (dist > radius) return;
    const h = (Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI);
    const s = clamp(dist / radius, 0, 1);
    const next = { h, s, v: hsv.v };
    setHsv(next);
    if (commit) {
      const rgb = hsvToRgb(h, s, hsv.v);
      commitHex(rgbToHex(rgb.r, rgb.g, rgb.b));
    }
  }

  return (
    <div className={`color-field ${disabled ? "dim" : ""}`} ref={fieldRef}>
      <div className="color-label">{label}</div>
      <button
        type="button"
        className="color-swatch"
        style={{ background: hex }}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
      />
      {open ? (
        <div
          className="color-popover"
          ref={popoverRef}
          onMouseLeave={() => {
            if (!popoverRef.current) return;
            const active = document.activeElement;
            if (active && popoverRef.current.contains(active)) return;
            setOpen(false);
          }}
        >
          <div className="color-popover-row">
            <canvas
              ref={canvasRef}
              width={180}
              height={180}
              className="color-wheel"
              onPointerDown={(e) => {
                if (disabled) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                handlePointer(e, true);
              }}
              onPointerMove={(e) => {
                if (e.buttons !== 1) return;
                handlePointer(e, false);
              }}
              onPointerUp={(e) => {
                handlePointer(e, true);
              }}
            />
            <div className="color-popover-controls">
              <div className="color-preview" style={{ background: hex }} />
              <input
                type="text"
                value={hex}
                disabled={disabled}
                onChange={(e) => setHex(e.target.value)}
                onBlur={() => commitHex(hex)}
              />
              <label>
                Value
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(hsv.v * 100)}
                  disabled={disabled}
                  onChange={(e) => {
                    const v = clamp(Number(e.target.value) / 100, 0, 1);
                    const next = { ...hsv, v };
                    setHsv(next);
                    const rgb = hsvToRgb(next.h, next.s, next.v);
                    commitHex(rgbToHex(rgb.r, rgb.g, rgb.b));
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function drawWheel(canvas, hsv) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const size = canvas.width;
  const radius = size / 2;
  const img = ctx.createImageData(size, size);
  const data = img.data;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = x - radius;
      const dy = y - radius;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const idx = (y * size + x) * 4;
      if (dist <= radius) {
        const h = (Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI);
        const s = dist / radius;
        const rgb = hsvToRgb(h, s, hsv.v);
        data[idx] = rgb.r;
        data[idx + 1] = rgb.g;
        data[idx + 2] = rgb.b;
        data[idx + 3] = 255;
      } else {
        data[idx + 3] = 0;
      }
    }
  }
  ctx.putImageData(img, 0, 0);

  const angle = hsv.h * Math.PI * 2 - Math.PI;
  const r = hsv.s * radius;
  const mx = radius + Math.cos(angle) * r;
  const my = radius + Math.sin(angle) * r;
  ctx.beginPath();
  ctx.strokeStyle = "#0b0d10";
  ctx.lineWidth = 3;
  ctx.arc(mx, my, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.arc(mx, my, 6, 0, Math.PI * 2);
  ctx.stroke();
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function hsvToRgb(h, s, v) {
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  let r;
  let g;
  let b;
  switch (i % 6) {
    case 0:
      r = v;
      g = t;
      b = p;
      break;
    case 1:
      r = q;
      g = v;
      b = p;
      break;
    case 2:
      r = p;
      g = v;
      b = t;
      break;
    case 3:
      r = p;
      g = q;
      b = v;
      break;
    case 4:
      r = t;
      g = p;
      b = v;
      break;
    default:
      r = v;
      g = p;
      b = q;
      break;
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}

function rgbToHsv(r, g, b) {
  let rr = r / 255;
  let gg = g / 255;
  let bb = b / 255;
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rr) h = (gg - bb) / d;
    else if (max === gg) h = (bb - rr) / d + 2;
    else h = (rr - gg) / d + 4;
    h /= 6;
    if (h < 0) h += 1;
  }
  const s = max === 0 ? 0 : d / max;
  return { h, s, v: max };
}

function rgbToHex(r, g, b) {
  const toHex = (n) => n.toString(16).toUpperCase().padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hexToRgb(hex) {
  if (!hex) return null;
  const s = hex.startsWith("#") ? hex : `#${hex}`;
  if (!/^#[0-9A-Fa-f]{6}$/.test(s)) return null;
  return {
    r: parseInt(s.slice(1, 3), 16),
    g: parseInt(s.slice(3, 5), 16),
    b: parseInt(s.slice(5, 7), 16),
  };
}

function SortableModuleItem({ module, activeId, onSelect, defaults }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: module.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`module-card ${module.id === activeId ? "active" : ""}`}
      onClick={() => onSelect(module.id)}
    >
      <div>
        <div className="module-title">{module.type}</div>
        <div className="module-meta">{moduleTitle(module, defaults)}</div>
      </div>
      <div className="drag-handle" {...attributes} {...listeners}>
        ↕
      </div>
    </div>
  );
}

export default function App() {
  const [palette, setPalette] = useState({ ...THEME_DEFAULT });
  const [defaults, setDefaults] = useState({ ...DEFAULTS_DEFAULT });
  const [modules, setModules] = useState(() => [
    defaultHeader(THEME_DEFAULT, DEFAULTS_DEFAULT),
    defaultPrompt(THEME_DEFAULT, DEFAULTS_DEFAULT),
    defaultLs(THEME_DEFAULT, DEFAULTS_DEFAULT),
    defaultCat(THEME_DEFAULT, DEFAULTS_DEFAULT),
  ]);
  const [selectedId, setSelectedId] = useState(modules[0]?.id || "");
  const [canvasSettings, setCanvasSettings] = useState({
    autoWidth: false,
    fixedWidth: 1200,
    padX: 28,
    padTop: 24,
    padBottom: 0,
    lineHeight: 1.18,
    bodyFontPx: 18,
    headerFontPx: 26,
    scale: 2,
    fitPreview: true,
    jpgQuality: 100,
  });
  const [importError, setImportError] = useState("");
  const [renderMeta, setRenderMeta] = useState({
    width: 0,
    height: 0,
    contentWidth: 0,
  });
  const canvasRef = useRef(null);
  const previewRef = useRef(null);
  const [previewWidth, setPreviewWidth] = useState(0);

  useEffect(() => {
    if (!previewRef.current || typeof ResizeObserver === "undefined") return;
    const obs = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.contentRect) setPreviewWidth(entry.contentRect.width);
      });
    });
    obs.observe(previewRef.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!modules.length) return;
    const exists = modules.find((m) => m.id === selectedId);
    if (!exists) setSelectedId(modules[0].id);
  }, [modules, selectedId]);

  useEffect(() => {
    const meta = renderToCanvas(canvasRef.current, {
      modules,
      palette,
      defaults,
      previewWidth,
      ...canvasSettings,
    });
    setRenderMeta(meta);
  }, [modules, palette, defaults, canvasSettings, previewWidth]);

  const selectedModule = modules.find((m) => m.id === selectedId) || modules[0];

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  function updateModule(id, updater) {
    setModules((prev) =>
      prev.map((m) => (m.id === id ? updater({ ...m }) : m))
    );
  }

  function addModule(type) {
    const next =
      type === "header"
        ? defaultHeader(palette, defaults)
        : type === "prompt"
        ? defaultPrompt(palette, defaults)
        : type === "ls"
        ? defaultLs(palette, defaults)
        : type === "cat"
        ? defaultCat(palette, defaults)
        : defaultSpacer();
    setModules((prev) => [...prev, next]);
    setSelectedId(next.id);
  }

  function deleteSelected() {
    if (modules.length <= 1 || !selectedModule) return;
    const idx = modules.findIndex((m) => m.id === selectedModule.id);
    const next = modules.filter((m) => m.id !== selectedModule.id);
    setModules(next);
    const fallback = next[Math.max(0, idx - 1)] || next[0];
    if (fallback) setSelectedId(fallback.id);
  }

  function resetAll() {
    const fresh = [
      defaultHeader(palette, defaults),
      defaultPrompt(palette, defaults),
      defaultLs(palette, defaults),
      defaultCat(palette, defaults),
    ];
    setModules(fresh);
    setSelectedId(fresh[0].id);
  }

  function handleExportConfig() {
    const cfg = {
      palette,
      defaults,
      modules,
      jpg_quality: canvasSettings.jpgQuality,
    };
    const blob = new Blob([JSON.stringify(cfg, null, 2)], { type: "application/json" });
    downloadBlob(blob, "config.json");
  }

  function handleImportConfig(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(reader.result);
        if (!obj || !Array.isArray(obj.modules)) {
          throw new Error("Invalid config.json (missing modules)");
        }
        const nextPalette =
          obj.palette && typeof obj.palette === "object"
            ? { ...THEME_DEFAULT, ...obj.palette }
            : palette;
        const nextDefaults =
          obj.defaults && typeof obj.defaults === "object"
            ? { ...DEFAULTS_DEFAULT, ...obj.defaults }
            : defaults;
        const nextModules = obj.modules.map((m) => hydrateModule(m, nextPalette, nextDefaults));
        setPalette(nextPalette);
        setDefaults(nextDefaults);
        setModules(nextModules);
        setSelectedId(nextModules[0]?.id || "");
        if (typeof obj.jpg_quality === "number") {
          setCanvasSettings((prev) => ({ ...prev, jpgQuality: obj.jpg_quality }));
        }
        setImportError("");
      } catch (err) {
        setImportError(String(err.message || err));
      }
    };
    reader.readAsText(file);
  }

  function handleDownload(format) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (format === "png") {
      canvas.toBlob((blob) => {
        if (blob) downloadBlob(blob, "terminal_block.png");
      }, "image/png");
    } else {
      const quality = clamp(canvasSettings.jpgQuality / 100, 0.7, 1);
      canvas.toBlob((blob) => {
        if (blob) downloadBlob(blob, "terminal_block.jpg");
      }, "image/jpeg", quality);
    }
  }

  return (
    <div className="app">
      <div className="header">
        <h1>Terminal README Builder</h1>
        <div className="meta">Design a clean terminal block, then export PNG/JPEG.</div>
      </div>

      <aside className="panel">
        <h2>Setup</h2>
        <details>
          <summary>Layout</summary>
          <div className="section">
            <ColorWheel
              label="Background"
              value={palette.bg}
              onChange={(v) => setPalette((p) => ({ ...p, bg: v }))}
            />
            <label className="toggle">
              Auto width (tight)
              <input
                type="checkbox"
                checked={canvasSettings.autoWidth}
                onChange={(e) =>
                  setCanvasSettings((prev) => ({ ...prev, autoWidth: e.target.checked }))
                }
              />
            </label>
            <label>
              Fixed width ({canvasSettings.fixedWidth}px)
              <input
                type="range"
                min={700}
                max={2600}
                step={10}
                disabled={canvasSettings.autoWidth}
                value={canvasSettings.fixedWidth}
                onChange={(e) =>
                  setCanvasSettings((prev) => ({
                    ...prev,
                    fixedWidth: Number(e.target.value),
                  }))
                }
              />
            </label>
            <label>
              Pad X ({canvasSettings.padX}px)
              <input
                type="range"
                min={0}
                max={90}
                step={2}
                value={canvasSettings.padX}
                onChange={(e) =>
                  setCanvasSettings((prev) => ({ ...prev, padX: Number(e.target.value) }))
                }
              />
            </label>
            <label>
              Pad top ({canvasSettings.padTop}px)
              <input
                type="range"
                min={0}
                max={90}
                step={2}
                value={canvasSettings.padTop}
                onChange={(e) =>
                  setCanvasSettings((prev) => ({ ...prev, padTop: Number(e.target.value) }))
                }
              />
            </label>
            <label>
              Pad bottom ({canvasSettings.padBottom}px)
              <input
                type="range"
                min={0}
                max={60}
                step={1}
                value={canvasSettings.padBottom}
                onChange={(e) =>
                  setCanvasSettings((prev) => ({ ...prev, padBottom: Number(e.target.value) }))
                }
              />
            </label>
            <label>
              Line height ({canvasSettings.lineHeight.toFixed(2)})
              <input
                type="range"
                min={1.0}
                max={1.9}
                step={0.02}
                value={canvasSettings.lineHeight}
                onChange={(e) =>
                  setCanvasSettings((prev) => ({
                    ...prev,
                    lineHeight: Number(e.target.value),
                  }))
                }
              />
            </label>
            <label>
              Body font size ({canvasSettings.bodyFontPx}px)
              <input
                type="range"
                min={12}
                max={28}
                step={1}
                value={canvasSettings.bodyFontPx}
                onChange={(e) =>
                  setCanvasSettings((prev) => ({
                    ...prev,
                    bodyFontPx: Number(e.target.value),
                  }))
                }
              />
            </label>
            <label>
              Header font size ({canvasSettings.headerFontPx}px)
              <input
                type="range"
                min={10}
                max={64}
                step={1}
                value={canvasSettings.headerFontPx}
                onChange={(e) =>
                  setCanvasSettings((prev) => ({
                    ...prev,
                    headerFontPx: Number(e.target.value),
                  }))
                }
              />
            </label>
            <label>
              Render scale ({canvasSettings.scale}x)
              <input
                type="range"
                min={1}
                max={3}
                step={1}
                value={canvasSettings.scale}
                onChange={(e) =>
                  setCanvasSettings((prev) => ({
                    ...prev,
                    scale: Number(e.target.value),
                  }))
                }
              />
            </label>
            <label className="toggle">
              Fit preview to panel
              <input
                type="checkbox"
                checked={canvasSettings.fitPreview}
                onChange={(e) =>
                  setCanvasSettings((prev) => ({
                    ...prev,
                    fitPreview: e.target.checked,
                  }))
                }
              />
            </label>
            <label>
              JPEG quality
              <input
                type="range"
                min={70}
                max={100}
                step={1}
                value={canvasSettings.jpgQuality}
                onChange={(e) =>
                  setCanvasSettings((prev) => ({
                    ...prev,
                    jpgQuality: Number(e.target.value),
                  }))
                }
              />
            </label>
          </div>
        </details>

        <details>
          <summary>Defaults (Optional)</summary>
          <div className="section">
            <label>
              Header text
              <input
                type="text"
                value={defaults.header_text}
                onChange={(e) => setDefaults((d) => ({ ...d, header_text: e.target.value }))}
                placeholder="DEFAULT"
              />
            </label>
            <div className="row">
              <label>
                Username
                <input
                  type="text"
                  value={defaults.username}
                  onChange={(e) => setDefaults((d) => ({ ...d, username: e.target.value }))}
                  placeholder="user"
                />
              </label>
              <label>
                Host
                <input
                  type="text"
                  value={defaults.host}
                  onChange={(e) => setDefaults((d) => ({ ...d, host: e.target.value }))}
                  placeholder="github"
                />
              </label>
            </div>
            <label>
              Path
              <input
                type="text"
                value={defaults.path}
                onChange={(e) => setDefaults((d) => ({ ...d, path: e.target.value }))}
                placeholder="~/projects"
              />
            </label>
            <div className="row">
              <label>
                Prompt command
                <input
                  type="text"
                  value={defaults.prompt_cmd}
                  onChange={(e) =>
                    setDefaults((d) => ({ ...d, prompt_cmd: e.target.value }))
                  }
                  placeholder="ls"
                />
              </label>
              <label>
                Cat command
                <input
                  type="text"
                  value={defaults.cat_cmd}
                  onChange={(e) => setDefaults((d) => ({ ...d, cat_cmd: e.target.value }))}
                  placeholder="cat"
                />
              </label>
            </div>
            <label>
              Default filename
              <input
                type="text"
                value={defaults.filename}
                onChange={(e) => setDefaults((d) => ({ ...d, filename: e.target.value }))}
                placeholder="README.md"
              />
            </label>
            <label>
              LS name
              <input
                type="text"
                value={defaults.ls_name}
                onChange={(e) => setDefaults((d) => ({ ...d, ls_name: e.target.value }))}
                placeholder="project"
              />
            </label>
            <div className="row">
              <label>
                LS status
                <input
                  type="text"
                  value={defaults.ls_status}
                  onChange={(e) => setDefaults((d) => ({ ...d, ls_status: e.target.value }))}
                  placeholder="active"
                />
              </label>
              <label>
                LS tag
                <input
                  type="text"
                  value={defaults.ls_tag}
                  onChange={(e) => setDefaults((d) => ({ ...d, ls_tag: e.target.value }))}
                  placeholder="short description"
                />
              </label>
            </div>
            <div className="kicker">
              Applied live to any field left blank in a module.
            </div>
          </div>
        </details>

        <details>
          <summary>Palette</summary>
          <div className="section">
            <ColorWheel
              label="Foreground"
              value={palette.fg}
              onChange={(v) => setPalette((p) => ({ ...p, fg: v }))}
            />
            <ColorWheel
              label="Neon green"
              value={palette.green}
              onChange={(v) => setPalette((p) => ({ ...p, green: v }))}
            />
            <ColorWheel
              label="Neon pink"
              value={palette.pink}
              onChange={(v) => setPalette((p) => ({ ...p, pink: v }))}
            />
            <ColorWheel
              label="Neon cyan"
              value={palette.cyan}
              onChange={(v) => setPalette((p) => ({ ...p, cyan: v }))}
            />
            <ColorWheel
              label="Neon blue"
              value={palette.blue}
              onChange={(v) => setPalette((p) => ({ ...p, blue: v }))}
            />
          </div>
        </details>

        <div className="section">
          <h3>Modules</h3>
          <div className="row">
            <button onClick={() => addModule("header")}>Add header</button>
            <button onClick={() => addModule("prompt")}>Add prompt</button>
          </div>
          <div className="row">
            <button onClick={() => addModule("ls")}>Add list (ls)</button>
            <button onClick={() => addModule("cat")}>Add cat</button>
          </div>
          <div className="row">
            <button onClick={() => addModule("spacer")}>Add spacer</button>
            <button className="danger" onClick={resetAll}>Reset</button>
          </div>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={(event) => {
              const { active, over } = event;
              if (over && active.id !== over.id) {
                setModules((items) => {
                  const oldIndex = items.findIndex((m) => m.id === active.id);
                  const newIndex = items.findIndex((m) => m.id === over.id);
                  return arrayMove(items, oldIndex, newIndex);
                });
              }
            }}
          >
            <SortableContext items={modules.map((m) => m.id)} strategy={verticalListSortingStrategy}>
              <div className="module-list">
                {modules.map((m) => (
                  <SortableModuleItem
                    key={m.id}
                    module={m}
                    activeId={selectedId}
                    onSelect={setSelectedId}
                    defaults={defaults}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>

        <div className="section">
          <h3>Config</h3>
          <div className="row">
            <button className="primary" onClick={handleExportConfig}>Download config.json</button>
          </div>
          <label>
            Import config.json
            <input
              type="file"
              accept="application/json"
              onChange={(e) => handleImportConfig(e.target.files?.[0])}
            />
          </label>
          {importError ? <div className="notice">{importError}</div> : null}
        </div>
      </aside>

      <main className="panel">
        <h2>Editor</h2>
        {selectedModule ? (
          <div className="section">
            <label className="toggle">
              Enabled
              <input
                type="checkbox"
                checked={selectedModule.enabled}
                onChange={(e) =>
                  updateModule(selectedModule.id, (m) => ({
                    ...m,
                    enabled: e.target.checked,
                  }))
                }
              />
            </label>
            <div className="kicker">Leave a field blank to inherit Defaults.</div>

            {selectedModule.type === "header" && (
              <>
                <label>
                  Mode
                  <select
                    value={selectedModule.mode}
                    onChange={(e) =>
                      updateModule(selectedModule.id, (m) => ({
                        ...m,
                        mode: e.target.value,
                      }))
                    }
                  >
                    <option value="shadow_5">Default shadow</option>
                    <option value="figlet">Figlet</option>
                    <option value="matrix_bold_5">Matrix bold</option>
                    <option value="paste">Custom paste</option>
                  </select>
                </label>
                <label>
                  Header text
                  <input
                    type="text"
                    value={selectedModule.text ?? ""}
                    onChange={(e) =>
                      updateModule(selectedModule.id, (m) => ({
                        ...m,
                        text: e.target.value,
                      }))
                    }
                    placeholder={pickDefaultText(defaults, "header_text", "DEFAULT")}
                  />
                </label>
                <label>
                  Letter spacing
                  <input
                    type="range"
                    min={0}
                    max={6}
                    step={1}
                    value={selectedModule.letter_spacing || 0}
                    onChange={(e) =>
                      updateModule(selectedModule.id, (m) => ({
                        ...m,
                        letter_spacing: Number(e.target.value),
                      }))
                    }
                  />
                </label>
                <label className="toggle">
                  Use custom header size
                  <input
                    type="checkbox"
                    checked={!!selectedModule.font_px}
                    onChange={(e) =>
                      updateModule(selectedModule.id, (m) => ({
                        ...m,
                        font_px: e.target.checked ? canvasSettings.headerFontPx : null,
                      }))
                    }
                  />
                </label>
                {selectedModule.font_px ? (
                  <label>
                    Header size
                    <input
                      type="range"
                      min={10}
                      max={64}
                      step={1}
                      value={selectedModule.font_px}
                      onChange={(e) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          font_px: Number(e.target.value),
                        }))
                      }
                    />
                  </label>
                ) : null}
                {selectedModule.mode === "figlet" && (
                  <label>
                    Figlet font
                    <select
                      value={selectedModule.figlet_font}
                      onChange={(e) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          figlet_font: e.target.value,
                        }))
                      }
                    >
                      {FIGLET_FONTS.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {selectedModule.mode === "paste" && (
                  <label>
                    Custom ASCII
                    <textarea
                      rows={6}
                      value={selectedModule.ascii_paste}
                      onChange={(e) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          ascii_paste: e.target.value,
                        }))
                      }
                    />
                  </label>
                )}
                <ColorWheel
                  label="Header color"
                  value={selectedModule.color}
                  onChange={(v) =>
                    updateModule(selectedModule.id, (m) => ({ ...m, color: v }))
                  }
                />
              </>
            )}

            {selectedModule.type === "prompt" && (
              <>
                <label>
                  Username
                  <input
                    type="text"
                    value={selectedModule.username ?? ""}
                    onChange={(e) =>
                      updateModule(selectedModule.id, (m) => ({
                        ...m,
                        username: e.target.value,
                      }))
                    }
                    placeholder={pickDefaultText(defaults, "username", "user")}
                  />
                </label>
                <label>
                  Host
                  <input
                    type="text"
                    value={selectedModule.host ?? ""}
                    onChange={(e) =>
                      updateModule(selectedModule.id, (m) => ({
                        ...m,
                        host: e.target.value,
                      }))
                    }
                    placeholder={pickDefaultText(defaults, "host", "github")}
                  />
                </label>
                <label>
                  Path
                  <input
                    type="text"
                    value={selectedModule.path ?? ""}
                    onChange={(e) =>
                      updateModule(selectedModule.id, (m) => ({
                        ...m,
                        path: e.target.value,
                      }))
                    }
                    placeholder={pickDefaultText(defaults, "path", "~/projects")}
                  />
                </label>
                <label>
                  Command
                  <input
                    type="text"
                    value={selectedModule.cmd ?? ""}
                    onChange={(e) =>
                      updateModule(selectedModule.id, (m) => ({
                        ...m,
                        cmd: e.target.value,
                      }))
                    }
                    placeholder={pickDefaultText(defaults, "prompt_cmd", "ls")}
                  />
                </label>
                <details>
                  <summary>Advanced colors</summary>
                  <div className="section">
                    <ColorWheel
                      label="user/host"
                      value={selectedModule.colors.user_host}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, user_host: v },
                        }))
                      }
                    />
                    <ColorWheel
                      label="@"
                      value={selectedModule.colors.at}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, at: v },
                        }))
                      }
                    />
                    <ColorWheel
                      label=":"
                      value={selectedModule.colors.colon}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, colon: v },
                        }))
                      }
                    />
                    <ColorWheel
                      label="path"
                      value={selectedModule.colors.path}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, path: v },
                        }))
                      }
                    />
                    <ColorWheel
                      label="$"
                      value={selectedModule.colors.dollar}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, dollar: v },
                        }))
                      }
                    />
                    <ColorWheel
                      label="command"
                      value={selectedModule.colors.cmd}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, cmd: v },
                        }))
                      }
                    />
                  </div>
                </details>
              </>
            )}

            {selectedModule.type === "ls" && (
              <>
                <div className="section">
                  <div className="table">
                    <div className="table-header">
                      <div>idx</div>
                      <div>name</div>
                      <div>spaces1</div>
                      <div>status</div>
                      <div>spaces2</div>
                      <div>tag</div>
                      <div></div>
                    </div>
                    {(selectedModule.rows || []).map((row, i) => (
                      <div className="table-row" key={`${row.idx}-${i}`}>
                        {[
                          "idx",
                          "name",
                          "spaces1",
                          "status",
                          "spaces2",
                          "tag",
                        ].map((field) => {
                          const placeholder =
                            field === "name"
                              ? pickDefaultText(defaults, "ls_name", "project")
                              : field === "status"
                              ? pickDefaultText(defaults, "ls_status", "active")
                              : field === "tag"
                              ? pickDefaultText(defaults, "ls_tag", "short description")
                              : "";
                          return (
                            <input
                              key={field}
                              type="text"
                              value={row[field] ?? ""}
                              placeholder={placeholder}
                              disabled={
                                selectedModule.spacing?.enabled &&
                                (field === "spaces1" || field === "spaces2")
                              }
                              onChange={(e) => {
                                const val = e.target.value;
                                updateModule(selectedModule.id, (m) => {
                                  const rows = [...(m.rows || [])];
                                  rows[i] = { ...rows[i], [field]: val };
                                  return { ...m, rows };
                                });
                              }}
                            />
                          );
                        })}
                        <button
                          className="icon-btn"
                          onClick={() => {
                            updateModule(selectedModule.id, (m) => {
                              const rows = [...(m.rows || [])];
                              rows.splice(i, 1);
                              return { ...m, rows: rows.length ? rows : [makeLsRow(1, defaults)] };
                            });
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    <button
                      className="primary"
                      onClick={() =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          rows: [...(m.rows || []), makeLsRow((m.rows || []).length + 1, defaults)],
                        }))
                      }
                    >
                      Add row
                    </button>
                  </div>
                </div>
                <details>
                  <summary>Spacing</summary>
                  <div className="section">
                    <label className="toggle">
                      Use module spacing
                      <input
                        type="checkbox"
                        checked={selectedModule.spacing?.enabled}
                        onChange={(e) =>
                          updateModule(selectedModule.id, (m) => ({
                            ...m,
                            spacing: {
                              ...m.spacing,
                              enabled: e.target.checked,
                            },
                          }))
                        }
                      />
                    </label>
                    <label>
                      Gap after name
                      <input
                        type="range"
                        min={0}
                        max={14}
                        step={1}
                        value={selectedModule.spacing?.gap1 || 0}
                        onChange={(e) =>
                          updateModule(selectedModule.id, (m) => ({
                            ...m,
                            spacing: {
                              ...m.spacing,
                              gap1: Number(e.target.value),
                            },
                          }))
                        }
                      />
                    </label>
                    <label>
                      Gap after status
                      <input
                        type="range"
                        min={0}
                        max={14}
                        step={1}
                        value={selectedModule.spacing?.gap2 || 0}
                        onChange={(e) =>
                          updateModule(selectedModule.id, (m) => ({
                            ...m,
                            spacing: {
                              ...m.spacing,
                              gap2: Number(e.target.value),
                            },
                          }))
                        }
                      />
                    </label>
                    {selectedModule.spacing?.enabled ? (
                      <div className="kicker">
                        Spaces columns are ignored while module spacing is enabled.
                      </div>
                    ) : null}
                  </div>
                </details>
                <details>
                  <summary>Advanced colors</summary>
                  <div className="section">
                    <ColorWheel
                      label="[]"
                      value={selectedModule.colors.brackets}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, brackets: v },
                        }))
                      }
                    />
                    <ColorWheel
                      label="idx"
                      value={selectedModule.colors.idx}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, idx: v },
                        }))
                      }
                    />
                    <ColorWheel
                      label="name"
                      value={selectedModule.colors.name}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, name: v },
                        }))
                      }
                    />
                    <ColorWheel
                      label="status"
                      value={selectedModule.colors.status}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, status: v },
                        }))
                      }
                    />
                    <ColorWheel
                      label="tag"
                      value={selectedModule.colors.tag}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, tag: v },
                        }))
                      }
                    />
                  </div>
                </details>
              </>
            )}

            {selectedModule.type === "cat" && (
              <>
                <label>
                  Username
                  <input
                    type="text"
                    value={selectedModule.username ?? ""}
                    onChange={(e) =>
                      updateModule(selectedModule.id, (m) => ({
                        ...m,
                        username: e.target.value,
                      }))
                    }
                    placeholder={pickDefaultText(defaults, "username", "user")}
                  />
                </label>
                <label>
                  Host
                  <input
                    type="text"
                    value={selectedModule.host ?? ""}
                    onChange={(e) =>
                      updateModule(selectedModule.id, (m) => ({
                        ...m,
                        host: e.target.value,
                      }))
                    }
                    placeholder={pickDefaultText(defaults, "host", "github")}
                  />
                </label>
                <label>
                  Path
                  <input
                    type="text"
                    value={selectedModule.path ?? ""}
                    onChange={(e) =>
                      updateModule(selectedModule.id, (m) => ({
                        ...m,
                        path: e.target.value,
                      }))
                    }
                    placeholder={pickDefaultText(defaults, "path", "~/projects")}
                  />
                </label>
                <label>
                  Command
                  <input
                    type="text"
                    value={selectedModule.cmd ?? ""}
                    onChange={(e) =>
                      updateModule(selectedModule.id, (m) => ({
                        ...m,
                        cmd: e.target.value,
                      }))
                    }
                    placeholder={pickDefaultText(defaults, "cat_cmd", "cat")}
                  />
                </label>
                <label>
                  Filename
                  <input
                    type="text"
                    value={selectedModule.filename ?? ""}
                    onChange={(e) =>
                      updateModule(selectedModule.id, (m) => ({
                        ...m,
                        filename: e.target.value,
                      }))
                    }
                    placeholder={pickDefaultText(defaults, "filename", "README.md")}
                  />
                </label>
                <details open>
                  <summary>STACK</summary>
                  <div className="section">
                    <label className="toggle">
                      Show STACK
                      <input
                        type="checkbox"
                        checked={selectedModule.sections.stack.enabled}
                        onChange={(e) =>
                          updateModule(selectedModule.id, (m) => ({
                            ...m,
                            sections: {
                              ...m.sections,
                              stack: { ...m.sections.stack, enabled: e.target.checked },
                            },
                          }))
                        }
                      />
                    </label>
                    <label className="toggle">
                      Color by commas
                      <input
                        type="checkbox"
                        checked={selectedModule.sections.stack.color_by_commas}
                        onChange={(e) =>
                          updateModule(selectedModule.id, (m) => ({
                            ...m,
                            sections: {
                              ...m.sections,
                              stack: {
                                ...m.sections.stack,
                                color_by_commas: e.target.checked,
                              },
                            },
                          }))
                        }
                      />
                    </label>
                    <label>
                      Lines
                      <textarea
                        rows={4}
                        value={selectedModule.sections.stack.lines.join("\n")}
                        onChange={(e) =>
                          updateModule(selectedModule.id, (m) => ({
                            ...m,
                            sections: {
                              ...m.sections,
                              stack: {
                                ...m.sections.stack,
                                lines: e.target.value.split("\n"),
                              },
                            },
                          }))
                        }
                      />
                    </label>
                    <div className="row">
                      {[0, 1, 2].map((idx) => (
                        <ColorWheel
                          key={idx}
                          label={`cycle ${idx + 1}`}
                          value={selectedModule.sections.stack.cycle[idx]}
                          onChange={(v) =>
                            updateModule(selectedModule.id, (m) => {
                              const cycle = [...m.sections.stack.cycle];
                              cycle[idx] = v;
                              return {
                                ...m,
                                sections: {
                                  ...m.sections,
                                  stack: { ...m.sections.stack, cycle },
                                },
                              };
                            })
                          }
                        />
                      ))}
                    </div>
                  </div>
                </details>
                <details open>
                  <summary>DESCRIPTION</summary>
                  <div className="section">
                    <label className="toggle">
                      Show DESCRIPTION
                      <input
                        type="checkbox"
                        checked={selectedModule.sections.description.enabled}
                        onChange={(e) =>
                          updateModule(selectedModule.id, (m) => ({
                            ...m,
                            sections: {
                              ...m.sections,
                              description: {
                                ...m.sections.description,
                                enabled: e.target.checked,
                              },
                            },
                          }))
                        }
                      />
                    </label>
                    <label>
                      Lines
                      <textarea
                        rows={4}
                        value={selectedModule.sections.description.lines.join("\n")}
                        onChange={(e) =>
                          updateModule(selectedModule.id, (m) => ({
                            ...m,
                            sections: {
                              ...m.sections,
                              description: {
                                ...m.sections.description,
                                lines: e.target.value.split("\n"),
                              },
                            },
                          }))
                        }
                      />
                    </label>
                  </div>
                </details>
                <details>
                  <summary>LINK</summary>
                  <div className="section">
                    <label className="toggle">
                      Show LINK
                      <input
                        type="checkbox"
                        checked={selectedModule.sections.link.enabled}
                        onChange={(e) =>
                          updateModule(selectedModule.id, (m) => ({
                            ...m,
                            sections: {
                              ...m.sections,
                              link: { ...m.sections.link, enabled: e.target.checked },
                            },
                          }))
                        }
                      />
                    </label>
                  </div>
                </details>
                <details>
                  <summary>Advanced colors</summary>
                  <div className="section">
                    <ColorWheel
                      label="user/host"
                      value={selectedModule.colors.user_host}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, user_host: v },
                        }))
                      }
                    />
                    <ColorWheel
                      label="@"
                      value={selectedModule.colors.at}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, at: v },
                        }))
                      }
                    />
                    <ColorWheel
                      label=":"
                      value={selectedModule.colors.colon}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, colon: v },
                        }))
                      }
                    />
                    <ColorWheel
                      label="path"
                      value={selectedModule.colors.path}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, path: v },
                        }))
                      }
                    />
                    <ColorWheel
                      label="$"
                      value={selectedModule.colors.dollar}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, dollar: v },
                        }))
                      }
                    />
                    <ColorWheel
                      label="command"
                      value={selectedModule.colors.cmd}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, cmd: v },
                        }))
                      }
                    />
                    <ColorWheel
                      label="filename"
                      value={selectedModule.colors.file}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, file: v },
                        }))
                      }
                    />
                    <ColorWheel
                      label="labels"
                      value={selectedModule.colors.label}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, label: v },
                        }))
                      }
                    />
                    <ColorWheel
                      label="body"
                      value={selectedModule.colors.body}
                      onChange={(v) =>
                        updateModule(selectedModule.id, (m) => ({
                          ...m,
                          colors: { ...m.colors, body: v },
                        }))
                      }
                    />
                  </div>
                </details>
              </>
            )}

            {selectedModule.type === "spacer" && (
              <label>
                Blank lines
                <input
                  type="range"
                  min={1}
                  max={8}
                  step={1}
                  value={selectedModule.lines}
                  onChange={(e) =>
                    updateModule(selectedModule.id, (m) => ({
                      ...m,
                      lines: Number(e.target.value),
                    }))
                  }
                />
              </label>
            )}

            <button className="danger" onClick={deleteSelected}>
              Delete module
            </button>
          </div>
        ) : (
          <div className="kicker">Select a module to edit.</div>
        )}
      </main>

      <section className="panel">
        <h2>Preview</h2>
        <div className="canvas-wrap" ref={previewRef}>
          <canvas ref={canvasRef} />
        </div>
        {!canvasSettings.autoWidth &&
        renderMeta.contentWidth + canvasSettings.padX * 2 * canvasSettings.scale >
          canvasSettings.fixedWidth * canvasSettings.scale ? (
          <div className="notice">
            Content is wider than fixed width. Increase fixed width or reduce font size.
          </div>
        ) : null}
        <div className="row">
          <button className="primary" onClick={() => handleDownload("jpg")}>
            Download JPEG
          </button>
          <button className="primary" onClick={() => handleDownload("png")}>
            Download PNG
          </button>
        </div>
      </section>
    </div>
  );
}
