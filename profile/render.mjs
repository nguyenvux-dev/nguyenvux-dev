import { night } from "./night.mjs";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import * as icons from "simple-icons";
const findBySlug = (slug) => Object.values(icons).find((i) => i.slug === slug);
import subset from "subset-font";

const read = (file) => readFileSync("profile/" + file, "utf8");
const c = JSON.parse(read("config.json"));
const portrait = read("portrait.txt").replace(/\s/g, "");
const data =
  existsSync("profile/data/github.json") &&
  JSON.parse(read("data/github.json"));
const font = readFileSync(
  "node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2",
);
const vn = readFileSync(
  "node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-vietnamese-600-normal.woff2",
);
mkdirSync("profile/cards", { recursive: true });
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const glyphs = {
  N: [17, 25, 25, 21, 19, 19, 17],
  G: [14, 17, 16, 23, 17, 17, 14],
  U: [17, 17, 17, 17, 17, 17, 14],
  Y: [17, 17, 10, 4, 4, 4, 4],
  E: [31, 16, 16, 30, 16, 16, 31],
};
const rows = [];
for (const dark of [false, true]) {
  const mode = dark ? "dark" : "light";
  const [bg, line, ink, muted, ...colors] = (
    dark
      ? "161126 40315e f7f3ff c7b9e4 2b2144 513580 8152cc a779ff d0acff"
      : "faf8ff e1d6fc 26193e 675582 eee7ff d7c3ff b291ff 8950f5 6930cb"
  )
    .split(" ")
    .map((x) => "#" + x);
  const accent = colors[4];
  const box = (x, y, w, h, fill, r = 3) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const t = (x, y, s, size = 25, color = ink, anchor = "start") =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${esc(s)}</text>`;
  const anim = (body, delay = 0, type = "pop") =>
    `<g class="${type}" style="animation-delay:${Math.round(delay)}ms">${body}</g>`;
  const title = (label) => box(36, 35, 15, 15, accent) + t(68, 53, label, 29);
  const card = async (id, h, body, alt, w = 1280, url = "") => {
    const chars =
      [...body.matchAll(/<text [^>]*>(.*?)<\/text>/g)]
        .map((m) => m[1])
        .join("") + "&<>";
    const face = async (name, buf) =>
      `@font-face{font-family:${name};src:url(data:font/woff2;base64,${(await subset(buf, chars, { targetFormat: "woff2" })).toString("base64")}) format("woff2")}`;
    const css =
      (await face("JB", font)) +
      (/[^\x00-\xff]/.test(chars) ? await face("VN", vn) : "");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<title>${esc(alt)}</title><style>${css}
text{font-family:JB,VN,monospace;white-space:pre}
@media(prefers-reduced-motion:no-preference){
g[class]{transform-box:fill-box;transform-origin:center;animation:pop 12s infinite both}
g.portrait{animation-name:portrait}@keyframes portrait{0%,99%,100%{opacity:.7;transform:scale(.92)}5%,94%{opacity:1;transform:scale(1)}}g.flip{animation-name:flip}g.drop{animation-name:drop}g.glow{animation-name:glow}
@keyframes pop{0%,99%,100%{opacity:.38;transform:scale(.8)}4%,94%{opacity:1;transform:scale(1)}}
@keyframes flip{0%,99%,100%{opacity:0;transform:scaleX(0)}5%,94%{opacity:1;transform:scaleX(1)}}
@keyframes drop{0%,99%,100%{opacity:0;transform:translateY(-24px)}5%,94%{opacity:1;transform:none}}
@keyframes glow{0%,99%,100%{opacity:.3}3%,94%{opacity:1}7%{filter:brightness(1.7)}15%{filter:none}}
}</style>
<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="25" fill="${bg}" stroke="${line}" stroke-width="2"/>${body}</svg>`;
    writeFileSync(`profile/cards/${id}-${mode}.svg`, svg);
    if (!dark) rows.push({ id, alt, w, url });
  };
  const shades = (
    dark
      ? "462579 6434aa 864ce5 a471ff c399ff e2caff f8ebff"
      : "381274 5021a0 6b31ce 8348ee a073ff c5a6ff e2cfff"
  ).split(" ");
  let header = seq(1600, (i) => {
    const x = i % 40,
      y = Math.floor(i / 40);
    const cell = box(
      34 + x * 9,
      30 + y * 9,
      8,
      8,
      portrait[i] === "." ? colors[0] : "#" + shades[portrait[i]],
      1.6,
    );
    return portrait[i] === "." ? cell : anim(cell, 14 * (x + y), "portrait");
  });
  header +=
    t(444, 77, c.name, 34) + t(1236, 77, "@" + c.user, 24, muted, "end");
  const pitch = Math.min(22, 790 / (6 * c.headline.length - 1));
  header += seq(c.headline.length * 6 - 1, (x) =>
    seq(7, (y) => {
      const lit = glyphs[c.headline[Math.floor(x / 6)]][y] & (16 >> x % 6);
      const cell = (color) =>
        box(444 + x * pitch, 117 + y * pitch, pitch - 3, pitch - 3, color, 3);
      return (
        cell(colors[(x * 17 + y * 23 + x * y) % 11 < 2 ? 1 : 0]) +
        (lit
          ? anim(cell(y < 4 ? colors[3] : accent), 200 + x * 33, "glow")
          : "")
      );
    }),
  );
  header += t(444, 329, c.role, 31) + t(444, 375, c.location, 25, muted);
  await card(
    "fullstack-header",
    420,
    header,
    c.name + " — " + c.role + " · " + c.location,
  );
  let log =
    title("git log --graph") + t(1235, 53, "HEAD → main", 24, accent, "end");
  c.log.forEach(([date, msg], i) => {
    const y = 110 + i * 57,
      x = i === 1 ? 87 : 46;
    const hash = createHash("sha1").update(msg).digest("hex").slice(0, 7);
    const path =
      i === 1
        ? "M46 110v12q0 13 15 13h10q16 0 16 16v16"
        : i === 2
          ? "M87 167v13q0 14 -16 14H60q-14 0 -14 16v14"
          : i === 3
            ? "M46 224v57"
            : "";
    log += anim(
      (path
        ? `<path d="${path}" fill="none" stroke="${colors[2]}" stroke-width="5"/>`
        : "") +
        box(x - 9, y - 9, 18, 18, accent) +
        t(120, y + 8, hash, 23, accent) +
        t(249, y + 8, msg, 24) +
        t(1238, y + 8, date, 22, muted, "end"),
      i * 300,
      "drop",
    );
  });
  await card("fullstack-about", 329, log, c.log.map((l) => l[1]).join(" "));
  function icon(label, x, y, size) {
    const slug =
      {
        "Node.js": "nodedotjs",
        Actions: "githubactions",
        Email: "gmail",
        Portfolio: "netlify",
      }[label] || label.toLowerCase().replace(/[ .]/g, "");
    const path = findBySlug(slug)?.path;
    const fallback = {
      Java: "M4 11h14v4a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6zM18 12h2a3 3 0 0 1-3 5M9 9c-6-5 5-4 2-8M14 9c-4-3 3-4 2-6",
      LinkedIn: "M3 9v12M3 3v2M9 21V9m0 6a6 6 0 0 1 12 0v6",
    };
    return `<path transform="translate(${x} ${y}) scale(${size / 24})" ${path ? 'fill="' + accent + '"' : 'fill="none" stroke="' + accent + '" stroke-width="2.5"'} d="${path || fallback[label] || "M2 2h20v20H2z"}"/>`;
  }
  await card(
    "fullstack-stack",
    394,
    title("Tech stack") +
      c.stack
        .map((s, i) => {
          const x = 36 + (i % 8) * 153,
            y = 85 + Math.floor(i / 8) * 143;
          return anim(
            box(x, y, 137, 130, colors[0], 16) +
              icon(s, x + 41, y + 20, 54) +
              t(x + 68, y + 108, s, 19, ink, "middle"),
            85 * i,
            "flip",
          );
        })
        .join(""),
    c.stack.join(", "),
  );

  if (data) {
    const { days, stats, langs } = data;
    let bars = title("GitHub activity");
    Object.entries(stats).forEach(([key, v], i) => {
      const x = 83 + i * 116,
        n = Math.round(
          (10 * Math.log1p(v)) /
            Math.log1p(Math.max(1, ...Object.values(stats))),
        );
      bars += seq(n, (j) =>
        anim(
          box(
            x - 35,
            292 - 18 * j,
            70,
            14,
            colors[1 + Math.floor((j * 4) / n)],
          ),
          100 * i + 90 * j,
          "drop",
        ),
      );
      bars +=
        t(x, 285 - 18 * n, v, 30, ink, "middle") +
        t(x, 345, key, 20, muted, "middle");
    });
    await card(
      "stats",
      384,
      bars,
      Object.entries(stats)
        .map((e) => e.join(": "))
        .join(", "),
      630,
    );
    const totals = Object.entries(langs).sort((a, b) => b[1] - a[1]);
    const sum = (list) => list.reduce((a, b) => a + b[1], 0);
    const groups = totals.slice(0, 5);
    if (totals.length > 5) groups.push(["Other", sum(totals.slice(5))]);
    let grid = title("Code by language"),
      pos = 0;
    const palette = [
      accent,
      colors[2],
      dark ? "#89a7ff" : "#6886e8",
      dark ? "#ed8edf" : "#c761bf",
      dark ? "#f7e6ff" : "#48316e",
      muted,
    ];
    const legend = groups.map(([name], i) => {
      const end = Math.round((100 * sum(groups.slice(0, i + 1))) / sum(totals)),
        pct = end - pos;
      const y = 115 + i * 43;
      grid +=
        box(322, y - 17, 18, 18, palette[i]) +
        t(354, y, name, 22) +
        t(594, y, pct + "%", 22, ink, "end");
      for (; pos < end; pos++)
        grid += anim(
          box(
            36 + (pos % 10) * 26,
            92 + Math.floor(pos / 10) * 26,
            22,
            22,
            palette[i],
          ),
          pos * 14,
        );
      return name + " " + pct + "%";
    });
    await card("languages", 384, grid, legend.join(", "), 630);
    const year = days.slice(-365);
    let run = 0,
      best = 0,
      end = -1,
      current = 0;
    year.forEach(({ count }, i) => {
      run = count ? run + 1 : 0;
      if (run > best) {
        best = run;
        end = i;
      }
      if (i < 364 || count) current = run;
    });
    const total = year.reduce((s, d) => s + d.count, 0);
    const offset = new Date(year[0].date).getUTCDay();
    const range = best
      ? year[end - best + 1].date + " / " + year[end].date
      : "";
    let graph =
      title("365 days of contributions") +
      t(1237, 52, year[0].date + " / " + year.at(-1).date, 22, muted, "end");
    year.forEach(({ date, level }, i) => {
      const week = Math.floor((i + offset) / 7),
        x = 37 + 17 * week,
        y = 126 + 17 * ((i + offset) % 7);
      if (date.endsWith("-01") && week < 51)
        graph += t(
          x,
          110,
          new Date(date).toLocaleString("en", {
            month: "short",
            timeZone: "UTC",
          }),
          18,
          muted,
        );
      graph += anim(box(x, y, 14, 14, colors[level]), week * 18);
      if (i <= end && i > end - best)
        graph += anim(
          box(x, y, 14, 14, dark ? "#f8d5ff" : "#3f147e"),
          1050 + (750 * (i - end + best)) / best,
          "glow",
        );
    });
    [
      ["Total", total],
      ["Current", current + "d"],
      ["Longest", best + "d"],
    ].forEach(([key, val], i) => {
      graph +=
        t(983, 126 + i * 53, key, 24, muted) +
        t(1237, 126 + i * 53, val, 30, i === 2 ? accent : ink, "end");
    });
    graph += t(37, 294, "Longest streak  /  " + range, 22, muted);
    await card(
      "activity",
      330,
      graph,
      `${total} contributions in 365 days. Current streak: ${current} days. Longest: ${best} days, ${range}.`,
    );
  } else {
    for (const id of ["stats", "languages", "activity"]) {
      if (!existsSync("profile/cards/" + id + "-" + mode + ".svg"))
        throw Error("Run npm run fetch with GITHUB_TOKEN first");
      if (!dark)
        rows.push({
          id,
          alt: read("cards/" + id + "-light.svg").match(
            /<title>(.*?)<\/title>/,
          )[1],
          w: id === "activity" ? 1280 : 630,
        });
    }
  }
  const marker = (x, y, state) => {
    if (state === "Practiced") return box(x, y, 20, 20, accent);
    if (state === "Next")
      return box(x, y, 20, 20, muted) + box(x + 3, y + 3, 14, 14, bg);
    return anim(
      box(x - 4, y - 4, 28, 28, accent, 6) +
        box(x, y, 20, 20, bg) +
        box(x + 4, y + 4, 12, 12, accent),
      750,
      "glow",
    );
  };
  let map = title("Full-Stack Roadmap");
  ["Practiced", "Learning", "Next"].forEach((state, i) => {
    const x = [720, 924, 1120][i];
    map += marker(x, 32, state) + t(x + 35, 51, state, 22, muted);
  });
  const points = c.roadmap.map((_, i) => {
    const row = Math.floor(i / 3);
    return [36 + (row % 2 ? 2 - (i % 3) : i % 3) * 429, 90 + row * 106];
  });
  c.roadmap.forEach(([label, state], i) => {
    const [x, y] = points[i];
    if (i) {
      const [px, py] = points[i - 1];
      const dir = Math.sign(x - px);
      const start = dir ? px + 175 + dir * 183 : x + 175;
      map += seq(dir ? 7 : 4, (j) =>
        anim(
          box(
            start + j * dir * 10 - 3,
            (dir ? y + 32 : py + 73 + j * 9) - 3,
            7,
            7,
            state === "Next" ? muted : colors[2],
            1,
          ),
          i * 190 + j * 25,
        ),
      );
    }
    const fill = state === "Next" ? bg : colors[0];
    map += anim(
      box(x, y, 350, 64, state === "Learning" ? accent : line, 12) +
        box(x + 2, y + 2, 346, 60, fill, 10) +
        marker(x + 24, y + 22, state) +
        t(x + 65, y + 41, label, 26, state === "Learning" ? accent : ink),
      i * 190,
      "drop",
    );
  });
  await card(
    "roadmap",
    84 + 106 * Math.ceil(c.roadmap.length / 3),
    map,
    "Full-Stack Roadmap. " +
      c.roadmap.map(([name, state]) => name + " (" + state + ")").join(", "),
  );
  await card(
    "beyond",
    290,
    title("Beyond Coding") +
      c.beyond
        .map((line, i) => t(36, 117 + i * 48, line, 25, i === 2 ? accent : ink))
        .join("") +
      night(),
    "Beyond Coding. " + c.beyond.join(" "),
  );
  for (const [label, url] of Object.entries(c.links)) {
    await card(
      label.toLowerCase(),
      100,
      anim(icon(label, 39, 30, 40), 200, "flip") + t(100, 60, label, 28),
      label,
      294,
      url,
    );
  }
  await card(
    "footer",
    110,
    t(36, 65, "$ git push origin main", 25) +
      seq(29, (i) =>
        anim(box(400 + i * 18, 47, 14, 18, colors[2 + (i % 3)]), i * 52),
      ) +
      anim(
        t(1238, 65, "Everything up-to-date", 23, accent, "end"),
        1660,
        "glow",
      ),
    "git push origin main · Everything up-to-date",
  );
}
function markup(preview) {
  return rows
    .map(({ id, alt, w, url }, i) => {
      const path = "profile/cards/" + id;
      const width = w === 1280 ? 100 : w === 630 ? 49 : 23;
      const pic = `<picture><source media="(prefers-color-scheme: dark)" srcset="${path}-dark.svg"><img src="${path}-light.svg" width="${width}%" alt="${esc(alt)}"></picture>`;
      const item = url ? `<a href="${esc(url)}">${pic}</a>` : pic;
      const start = rows[i - 1]?.w !== w || w === 1280;
      return (start && i ? (preview ? "</p><p>" : "\n\n") : "") + item;
    })
    .join(" ")
    .replaceAll(" \n", "\n");
}
writeFileSync(
  "README.md",
  "<!-- Generated from profile/config.json with npm run build -->\n\n" +
    markup(false) +
    "\n",
);
const html = "<p>" + markup(true) + "</p>";
writeFileSync(
  "preview.html",
  `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Nguyên · GitHub profile</title><style>body{margin:0;background:#888}section{padding:24px 12px;background:white}section+section{background:#0d1117}p{max-width:830px;display:flex;justify-content:space-between;margin:0 auto 12px}picture,a{display:contents}img{height:auto;display:block}</style><section>${html.replaceAll("prefers-color-scheme: dark", "max-width: 0px")}</section><section>${html.replaceAll("-light.svg", "-dark.svg")}</section>`,
);
