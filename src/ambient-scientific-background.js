const ambientSymbols = [
  "ambient-microscope", "i-lab", "ambient-dna", "ambient-molecule", "i-flask", "ambient-petri",
  "ambient-pipette", "ambient-bacteria", "ambient-cell", "ambient-sample", "i-network",
  "ambient-neuron", "ambient-chip", "ambient-brain", "ambient-database", "ambient-automation",
  "i-chat", "i-chart", "ambient-heartbeat", "ambient-cross", "ambient-research", "ambient-bulb",
  "ambient-workflow", "ambient-analytics", "i-shield", "ambient-droplet", "ambient-algorithm",
  "ambient-helix", "ambient-plate", "ambient-pulse",
];

const placements = [
  [3, 8, 22, "float"], [5, 94, 18, "diagonal"], [8, 3, 26, "drift"], [10, 96, 16, "orbit"],
  [13, 89, 20, "figure-eight"], [16, 6, 17, "drift"], [19, 97, 24, "float"], [22, 4, 15, "diagonal"],
  [25, 93, 22, "orbit"], [28, 2, 19, "figure-eight"], [31, 96, 16, "float"], [34, 7, 23, "drift"],
  [37, 91, 18, "diagonal"], [40, 3, 25, "figure-eight"], [43, 97, 16, "orbit"], [46, 5, 20, "float"],
  [49, 94, 24, "drift"], [52, 2, 16, "figure-eight"], [55, 97, 19, "diagonal"], [58, 6, 22, "orbit"],
  [61, 92, 15, "float"], [64, 3, 26, "drift"], [67, 97, 18, "figure-eight"], [70, 5, 21, "diagonal"],
  [73, 94, 16, "orbit"], [76, 2, 24, "float"], [79, 96, 19, "drift"], [83, 4, 17, "figure-eight"],
  [89, 94, 23, "diagonal"], [96, 7, 18, "orbit"],
];

export function initAmbientScientificBackground() {
  const layer = document.querySelector(".ambient-science");
  if (!layer) return;

  const visibleItems = ambientSymbols.flatMap((symbol, index) => {
    const [top, left, size, motion] = placements[index];
    const innerLeft = left < 50 ? left + 13 : left - 13;
    return [
      { symbol, top, left, size, motion },
      {
        symbol: ambientSymbols[(index + 11) % ambientSymbols.length],
        top: Math.min(top + 1.35, 98),
        left: innerLeft,
        size: Math.round(size * 0.88),
        motion: ["orbit", "float", "figure-eight", "diagonal", "drift"][index % 5],
      },
    ];
  });

  const icons = visibleItems.map(({ symbol, top, left, size, motion }, index) => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.classList.add("ambient-icon", `ambient-motion-${motion}`);
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("focusable", "false");
    svg.style.top = `${top}%`;
    svg.style.left = `${left}%`;
    svg.style.width = `${size}px`;
    svg.style.height = `${size}px`;
    svg.style.animationDuration = `${9 + (index * 7 % 12)}s`;
    svg.style.animationDelay = `${-(index * 5 % 19)}s`;
    svg.style.setProperty("--ambient-tilt", `${index % 2 ? 10 : -10}deg`);

    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", `#${symbol}`);
    svg.append(use);
    layer.append(svg);
    return svg;
  });

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const active = entry.isIntersecting && !document.hidden && !reducedMotion.matches;
      entry.target.style.animationPlayState = active ? "running" : "paused";
      entry.target.classList.toggle("is-moving", active);
    }
  }, { rootMargin: "80px 0px", threshold: 0 });
  if (!reducedMotion.matches) icons.forEach((svg) => observer.observe(svg));

  reducedMotion.addEventListener("change", ({ matches }) => {
    if (matches) {
      observer.disconnect();
      for (const svg of icons) {
        svg.style.animationPlayState = "paused";
        svg.classList.remove("is-moving");
      }
    } else {
      icons.forEach((svg) => observer.observe(svg));
    }
  });

  document.addEventListener("visibilitychange", () => {
    for (const svg of icons) {
      const rect = svg.getBoundingClientRect();
      const active = !reducedMotion.matches && !document.hidden && rect.bottom >= -80 && rect.top <= innerHeight + 80;
      svg.style.animationPlayState = active ? "running" : "paused";
      svg.classList.toggle("is-moving", active);
    }
  });
}
