const providers = [
  {
    id: "openai",
    name: "OpenAI / Codex",
    role: "Reasoning brain",
    scores: {
      accuracy: 5,
      speed: 4,
      cost: 3,
      tools: 5,
      voice: 5,
      coding: 5,
      brand: 5,
      privacy: 4,
      reliability: 5
    }
  },
  {
    id: "nexos",
    name: "nexos.ai",
    role: "Cost gateway",
    scores: {
      accuracy: 4,
      speed: 4,
      cost: 5,
      tools: 4,
      voice: 3,
      coding: 3,
      brand: 4,
      privacy: 5,
      reliability: 4
    }
  },
  {
    id: "groq",
    name: "Groq",
    role: "Speed lane",
    scores: {
      accuracy: 3,
      speed: 5,
      cost: 5,
      tools: 3,
      voice: 2,
      coding: 3,
      brand: 3,
      privacy: 3,
      reliability: 4
    }
  },
  {
    id: "xai",
    name: "xAI / Grok",
    role: "Signal scanner",
    scores: {
      accuracy: 3,
      speed: 4,
      cost: 3,
      tools: 3,
      voice: 3,
      coding: 3,
      brand: 4,
      privacy: 3,
      reliability: 3
    }
  },
  {
    id: "local",
    name: "Local RTX",
    role: "Private lab",
    scores: {
      accuracy: 3,
      speed: 4,
      cost: 4,
      tools: 3,
      voice: 2,
      coding: 3,
      brand: 4,
      privacy: 5,
      reliability: 3
    }
  }
];

const metrics = [
  { key: "accuracy", label: "Accuracy" },
  { key: "speed", label: "Speed" },
  { key: "cost", label: "Cost" },
  { key: "tools", label: "Tools" },
  { key: "voice", label: "Voice" },
  { key: "coding", label: "Coding" },
  { key: "brand", label: "Brand" },
  { key: "privacy", label: "Privacy" },
  { key: "reliability", label: "Reliability" }
];

const storageKey = "bull-berg-ai-stack-scores-v1";
const leaderboard = document.querySelector("#leaderboard");
const scoreboard = document.querySelector("#scoreboard");
const resetScoresButton = document.querySelector("#resetScoresButton");
const downloadBriefButton = document.querySelector("#downloadBriefButton");
const tabButtons = document.querySelectorAll(".tab-button");
const scenarioCards = document.querySelectorAll(".scenario-card");

function cloneDefaultScores() {
  return providers.reduce((accumulator, provider) => {
    accumulator[provider.id] = { ...provider.scores };
    return accumulator;
  }, {});
}

function loadScores() {
  const defaults = cloneDefaultScores();

  try {
    const stored = JSON.parse(window.localStorage.getItem(storageKey));
    if (!stored || typeof stored !== "object") return defaults;

    providers.forEach((provider) => {
      metrics.forEach((metric) => {
        const storedValue = Number(stored?.[provider.id]?.[metric.key]);
        if (storedValue >= 1 && storedValue <= 5) {
          defaults[provider.id][metric.key] = storedValue;
        }
      });
    });
  } catch {
    return defaults;
  }

  return defaults;
}

let scoreState = loadScores();

function saveScores() {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(scoreState));
  } catch {
    // Local scoring still works for the current session when storage is unavailable.
  }
}

function getProviderTotal(providerId) {
  return metrics.reduce((total, metric) => total + Number(scoreState[providerId][metric.key]), 0);
}

function getRankedProviders() {
  return providers
    .map((provider) => ({
      ...provider,
      total: getProviderTotal(provider.id)
    }))
    .sort((a, b) => b.total - a.total);
}

function renderLeaderboard() {
  if (!leaderboard) return;

  const ranked = getRankedProviders();
  leaderboard.innerHTML = ranked
    .map((provider, index) => {
      const label = index === 0 ? "Current leader" : `Rank ${index + 1}`;
      return `
        <article class="leader-card">
          <b>${label}</b>
          <span>${provider.name}</span>
          <small>${provider.role} - ${provider.total}/45</small>
        </article>
      `;
    })
    .join("");
}

function renderScoreboard() {
  if (!scoreboard) return;

  scoreboard.innerHTML = providers
    .map((provider) => {
      const total = getProviderTotal(provider.id);
      const metricRows = metrics
        .map((metric) => {
          const value = scoreState[provider.id][metric.key];
          const inputId = `${provider.id}-${metric.key}`;
          return `
            <div class="metric-row">
              <label for="${inputId}">${metric.label}</label>
              <input
                id="${inputId}"
                type="range"
                min="1"
                max="5"
                step="1"
                value="${value}"
                data-provider="${provider.id}"
                data-metric="${metric.key}"
                aria-label="${provider.name} ${metric.label} score"
              />
              <span class="metric-value" data-value-for="${inputId}">${value}</span>
            </div>
          `;
        })
        .join("");

      return `
        <article class="score-card">
          <header>
            <h3>${provider.name}</h3>
            <p>${provider.role}</p>
            <span class="score-total" data-total-for="${provider.id}">${total}/45</span>
          </header>
          ${metricRows}
        </article>
      `;
    })
    .join("");
}

function updateProviderScore(providerId, metricKey, value) {
  scoreState[providerId][metricKey] = Number(value);
  saveScores();

  const inputId = `${providerId}-${metricKey}`;
  const valueElement = document.querySelector(`[data-value-for="${inputId}"]`);
  const totalElement = document.querySelector(`[data-total-for="${providerId}"]`);

  if (valueElement) valueElement.textContent = value;
  if (totalElement) totalElement.textContent = `${getProviderTotal(providerId)}/45`;

  renderLeaderboard();
}

function resetScores() {
  scoreState = cloneDefaultScores();
  saveScores();
  renderLeaderboard();
  renderScoreboard();
}

function buildDecisionBrief() {
  const ranked = getRankedProviders();
  const lines = [
    "# Bull Berg AI Horde - 30-Day AI Stack Brief",
    "",
    `Generated: ${new Date().toLocaleString()}`,
    "",
    "## Current Ranking",
    ...ranked.map((provider, index) => `${index + 1}. ${provider.name}: ${provider.total}/45 (${provider.role})`),
    "",
    "## Operating Map",
    "- OpenAI / Codex: reasoning-heavy work, coding, agent design, brand strategy, product architecture, long-context planning.",
    "- nexos.ai: cost-control gateway, routing, fallback, model comparison, governance, cheap bulk jobs.",
    "- Groq: instant classification, routing, short replies, and command parsing.",
    "- xAI / Grok: X/social/news/culture-aware research.",
    "- Local RTX: private memory, document indexing, local test agents, image/video experiments, offline fallback.",
    "",
    "## Trust Rule",
    "Use the least expensive model only when the task is low-risk and the reliability threshold is already proven. High-risk actions require human approval."
  ];

  return lines.join("\n");
}

function downloadBrief() {
  const brief = buildDecisionBrief();
  const blob = new Blob([brief], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "bull-berg-ai-stack-brief.md";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function bindScoreboard() {
  if (!scoreboard) return;

  scoreboard.addEventListener("input", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (target.type !== "range") return;

    updateProviderScore(target.dataset.provider, target.dataset.metric, target.value);
  });
}

function bindScenarioFilters() {
  tabButtons.forEach((button) => {
    button.setAttribute("aria-pressed", button.classList.contains("is-active") ? "true" : "false");

    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      tabButtons.forEach((tab) => {
        const active = tab === button;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-pressed", active ? "true" : "false");
      });
      scenarioCards.forEach((card) => {
        const shouldShow = filter === "all" || card.dataset.scenario === filter;
        card.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });
}

if (resetScoresButton) {
  resetScoresButton.addEventListener("click", resetScores);
}

if (downloadBriefButton) {
  downloadBriefButton.addEventListener("click", downloadBrief);
}

renderLeaderboard();
renderScoreboard();
bindScoreboard();
bindScenarioFilters();

const canvas = document.querySelector("#neuralCanvas");
const ctx = canvas?.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const colors = ["#38e8ff", "#84ff4f", "#ffd166", "#ff4fd8", "#7aa7ff", "#ff5a6f"];

let width = 0;
let height = 0;
let particles = [];

function resizeCanvas() {
  if (!canvas || !ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  seedParticles();
}

function seedParticles() {
  const count = width < 760 ? 48 : 86;
  particles = Array.from({ length: count }, (_, index) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.62,
    vy: (Math.random() - 0.5) * 0.62,
    size: Math.random() * 1.8 + 0.7,
    color: colors[index % colors.length],
    pulse: Math.random() * Math.PI * 2
  }));
}

function drawNeuralField() {
  if (!ctx || reduceMotion) return;

  ctx.clearRect(0, 0, width, height);
  ctx.globalCompositeOperation = "lighter";

  particles.forEach((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.pulse += 0.03;

    if (particle.x < -20) particle.x = width + 20;
    if (particle.x > width + 20) particle.x = -20;
    if (particle.y < -20) particle.y = height + 20;
    if (particle.y > height + 20) particle.y = -20;

    const glow = Math.sin(particle.pulse) * 0.35 + 0.75;
    ctx.beginPath();
    ctx.fillStyle = particle.color;
    ctx.shadowColor = particle.color;
    ctx.shadowBlur = 14;
    ctx.arc(particle.x, particle.y, particle.size * glow, 0, Math.PI * 2);
    ctx.fill();
  });

  for (let i = 0; i < particles.length; i += 1) {
    for (let j = i + 1; j < particles.length; j += 1) {
      const a = particles[i];
      const b = particles[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 130) {
        const alpha = (1 - distance / 130) * 0.2;
        const gradient = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        gradient.addColorStop(0, a.color);
        gradient.addColorStop(1, b.color);
        ctx.strokeStyle = gradient;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  }

  ctx.globalCompositeOperation = "source-over";
  window.requestAnimationFrame(drawNeuralField);
}

if (canvas && ctx && !reduceMotion) {
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  drawNeuralField();
}
