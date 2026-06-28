import React from "react";

const EXT_COLOR: Record<string, string> = {
  ts: "#3178c6",
  tsx: "#3178c6",
  js: "#f1e05a",
  jsx: "#f1e05a",
  py: "#3572a5",
  html: "#e34c26",
  css: "#563d7c",
  scss: "#c6538c",
  sass: "#c6538c",
  json: "#cbcb41",
  jsonc: "#cbcb41",
  md: "#519aba",
  mdx: "#519aba",
  sh: "#4eaa25",
  bash: "#4eaa25",
  zsh: "#4eaa25",
  rs: "#dea584",
  go: "#00add8",
  java: "#b07219",
  kt: "#7f52ff",
  cpp: "#f34b7d",
  cc: "#f34b7d",
  c: "#555555",
  h: "#a074c4",
  rb: "#701516",
  php: "#4f5d95",
  sql: "#e38c00",
  yaml: "#6a737d",
  yml: "#6a737d",
  toml: "#9c4221",
  env: "#ecd53f",
  svg: "#ffb13b",
  png: "#6d8fa8",
  jpg: "#6d8fa8",
  jpeg: "#6d8fa8",
  gif: "#6d8fa8",
  webp: "#6d8fa8",
  vue: "#41b883",
  svelte: "#ff3e00",
  graphql: "#e10098",
  gql: "#e10098",
  prisma: "#0c344b",
  xml: "#0060ac",
  dockerfile: "#384d54",
  lock: "#6a737d",
  txt: "#6a737d",
  csv: "#27ae60",
  tf: "#5c4ee5",
  dart: "#00b4ab",
  lua: "#000080",
  r: "#198ce7",
  swift: "#ffac45",
  cs: "#178600",
};

interface FileIconProps {
  name: string;
  size?: number;
}

export function FileIcon({ name, size = 14 }: FileIconProps) {
  const ext = name.includes(".") ? name.split(".").pop()?.toLowerCase() ?? "" : "";
  const isConfig =
    name === ".env" ||
    name === ".gitignore" ||
    name === ".eslintrc" ||
    name === "Dockerfile" ||
    name === "Makefile";

  const color = isConfig
    ? "#6a737d"
    : EXT_COLOR[ext] ?? "#8b8b8b";

  const cornerSize = Math.round(size * 0.3);
  const w = size;
  const h = Math.round(size * 1.2);

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "inline-block", flexShrink: 0 }}
    >
      <path
        d={`M1 0 H${w - cornerSize} L${w} ${cornerSize} V${h - 1} Q${w} ${h} ${w - 1} ${h} H1 Q0 ${h} 0 ${h - 1} V1 Q0 0 1 0 Z`}
        fill={`${color}22`}
        stroke={color}
        strokeWidth="1"
      />
      <path
        d={`M${w - cornerSize} 0 L${w} ${cornerSize} H${w - cornerSize + 1} Q${w - cornerSize} ${cornerSize} ${w - cornerSize} ${cornerSize - 1} Z`}
        fill={color}
        opacity="0.6"
      />
      <rect
        x="2.5"
        y={Math.round(h * 0.55)}
        width={w - 5}
        height="1"
        rx="0.5"
        fill={color}
        opacity="0.5"
      />
      <rect
        x="2.5"
        y={Math.round(h * 0.7)}
        width={w - 7}
        height="1"
        rx="0.5"
        fill={color}
        opacity="0.35"
      />
    </svg>
  );
}

export function FolderIcon({ open = false, size = 14 }: { open?: boolean; size?: number }) {
  const color = "#dcb67a";
  const h = Math.round(size * 0.85);

  return (
    <svg
      width={size}
      height={h}
      viewBox={`0 0 ${size} ${h}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "inline-block", flexShrink: 0 }}
    >
      {open ? (
        <>
          <path
            d={`M0 3 Q0 2 1 2 H5 L6.5 0.5 Q7 0 7.5 0 H${size - 1} Q${size} 0 ${size} 1 V2 H2 Q1 2 0.5 3 Z`}
            fill={color}
          />
          <path
            d={`M0.5 3 Q0 3 0.2 4 L1.5 ${h} H${size - 0.5} L${size - 0.5} 3 Z`}
            fill={`${color}cc`}
          />
        </>
      ) : (
        <>
          <path
            d={`M0 2 Q0 1 1 1 H5.5 L7 0 H${size - 1} Q${size} 0 ${size} 1 V2 Z`}
            fill={color}
          />
          <rect
            x="0"
            y="2"
            width={size}
            height={h - 2}
            rx="1"
            fill={`${color}cc`}
          />
        </>
      )}
    </svg>
  );
}
