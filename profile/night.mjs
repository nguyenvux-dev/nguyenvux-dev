// Pixel coordinates in a 100 × 40 room.
export function night() {
  const palette = {
    k: "#170f30",
    b: "#30204f",
    v: "#533783",
    p: "#8f65df",
    l: "#c6a4ff",
    w: "#fff1de",
    r: "#fa8fbe",
    s: "#ffbd91",
    o: "#bc627c",
    a: "#78e3ec",
  };
  const rect = (x, y, w, h, c) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${palette[c] || c}"/>`;
  const sprite = (x, y, rows) =>
    rows
      .split("/")
      .map((row, j) =>
        [...row]
          .map((c, i) => (c === "." ? "" : rect(x + i, y + j, 1, 1, c)))
          .join(""),
      )
      .join("");
  const loop = (name, body, delay = 0) =>
    `<g style="animation-delay:${delay}s" class="${name}">${body}</g>`;
  let room = `<defs>
    <linearGradient id="dusk" x2="0" y2="1">
      <stop stop-color="#312067"/><stop offset=".62" stop-color="#9559da"/>
      <stop offset="1" stop-color="#ff9fbd"/>
    </linearGradient>
    <clipPath id="room"><rect width="100" height="40" rx="2"/></clipPath>
  </defs>
  <style>@media(prefers-reduced-motion:no-preference){
    g.star{animation:twinkle 3s ease-in-out infinite alternate}
    g.steam{animation:rise 3s ease-out infinite}
    g.blink{animation:blink 4s steps(1) infinite}
    g.note{animation:rise 4s ease-out infinite}
    @keyframes twinkle{from{opacity:.25}to{opacity:1}}
    @keyframes rise{0%{opacity:0;transform:translateY(2px)}45%{opacity:1}100%{opacity:0;transform:translateY(-3px)}}
    @keyframes blink{0%,95%{opacity:1}96%,100%{opacity:0}}
  }</style><g transform="translate(646 25) scale(6)" clip-path="url(#room)" shape-rendering="crispEdges">`;
  room += rect(0, 0, 100, 40, "b") + rect(3, 0, 94, 28, "url(#dusk)");
  room += sprite(
    77,
    3,
    "..www../.ww..../ww...../ww...../www...w/.wwwww./..www..",
  );
  for (let i = 0; i < 22; i++) {
    const x = 5 + ((i * 31) % 89),
      y = 1 + ((i * i * 3 + i) % 12);
    if (x >= 75 && x <= 85) continue;
    room += loop(
      "star",
      i % 5 ? rect(x, y, 1, 1, "l") : sprite(x, y, ".w./www/.w."),
      -i * 0.7,
    );
  }
  for (let i = 0; i < 19; i++) {
    const x = 3 + i * 5,
      h = 4 + ((i * 7) % 11);
    room += rect(x, 28 - h, 5, h, i % 2 ? "v" : "b");
    for (let j = 1; j < h - 1; j += 3)
      room +=
        rect(x + 1, 28 - h + j, 1, 1, i % 3 ? "r" : "p") +
        rect(x + 3, 28 - h + j, 1, 1, j % 2 ? "p" : "l");
  }
  for (const x of [3, 26, 70, 95]) room += rect(x, 0, 2, 28, "k");
  room += rect(0, 27, 100, 2, "k") + rect(0, 29, 100, 1, "p");
  // Monitor and code editor.
  room +=
    rect(31, 11, 30, 18, "k") +
    rect(32, 12, 28, 15, "b") +
    rect(32, 12, 28, 2, "v");
  for (let i = 0; i < 3; i++)
    room += rect(33 + i * 2, 12, 1, 1, ["r", "s", "a"][i]);
  for (let i = 0; i < 5; i++) {
    const x = 34 + (i % 3) * 2;
    room +=
      rect(x, 16 + i * 2, 4, 1, i % 2 ? "a" : "r") +
      rect(x + 5, 16 + i * 2, 4 + i, 1, "l");
  }
  room +=
    loop("blink", rect(49, 24, 1, 1, "w")) +
    rect(44, 29, 4, 3, "v") +
    rect(40, 31, 12, 1, "l");
  room +=
    rect(0, 32, 100, 1, "r") +
    rect(0, 33, 100, 2, "v") +
    rect(0, 35, 100, 5, "k");
  // Mug, books and cat.
  room +=
    rect(4, 30, 10, 2, "p") + rect(5, 28, 8, 2, "s") + rect(4, 26, 9, 2, "r");
  room += sprite(19, 27, "wwwww../wllwlww/wllwl.w/wllwlww/.lll...");
  room += loop("steam", sprite(20, 22, "..w/.w./..w/.w."));
  room += sprite(
    80,
    20,
    "w.......w../ww.....ww../wrwwwwwrw../wwwwwwwww../wwwwwwwww../wwwrwwwww../.wwwwwww.../..llllww.../..wwwwww..w/..wlwwlw..w/..wlwwlwww./..llwwll...",
  );
  room += loop("blink", rect(82, 24, 1, 1, "k") + rect(86, 24, 1, 1, "k"));
  // Developer in a hoodie, facing the monitor.
  room += sprite(
    51,
    12,
    ".....kkkkkkkk...../...kkbbbbbbbbkk.../..kbbkkkkkkkkbbk../.kbkkvvvvvvkkkbbk./.kkvvbbbbbbvvkkbk./.kvbbkkkkkkbbvkkk./kkvbkkkkkkkkbbvkkk/kkpkkkkkkkkkkkpkkk/ssplkkkkkkkkkklppk/ssplkkkkkkkkkklppk/.splkkkkkkkkkklppk/.sppkkkkkkkkkkppk./..ssskkkkkkkkkkk../...ssskkkkkkkk..../.....oosssssso....",
  );
  room += sprite(
    48,
    26,
    "......pppppppppp....../....ppllllllllllpp..../...pllvvvvvvvvvvllp.../..plvppppppppppppvlp../.plvppvvvvvvvvvvppvlp./plvppvvvvvvvvvvvvppvlp/plvppbbbbbbbbbbbbppvlp/pvvvbbbbbbbbbbbbbbvvvp/pvvvbbbbbbbbbbbbbbvvvp/pvvvbbbbbbbbbbbbbbvvvp/pvvvbbbbbbbbbbbbbbvvvp/pvvvbbbbbbbbbbbbbbvvvp/pvvvbbbbbbbbbbbbbbvvvp/pvvvbbbbbbbbbbbbbbvvvp",
  );
  room +=
    rect(51, 33, 16, 7, "k") +
    rect(52, 32, 14, 1, "p") +
    rect(52, 33, 14, 1, "v");
  room +=
    loop("note", sprite(21, 10, ".rrr/.r.r/.r.r/rr.r/...r"), -1) +
    loop("note", sprite(72, 13, ".www/.w../.w../ww.."), -2);
  return room + "</g>";
}
