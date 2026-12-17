(function () {
  "use strict";

  const PERIODS = {
    june: {
      index: 0,
      label: "Июнь",
      warm: 92,
      hot: 9,
      warmGrowth: "База (июнь)",
      hotGrowth: "База (июнь)",
      isBase: true,
      ratio: "10,2 : 1",
      ratioText: "1 горячая заявка на 10,2 тёплого контакта",
      warmSub: "Июнь 2026 · стартовый уровень наблюдения",
      hotSub: "Исходная база для расчёта роста за 3 месяца",
      peakSub: "Среднее / максимум новых, горячих до 86/день (×9,6 к июню)"
    },
    july: {
      index: 1,
      label: "Июль",
      warm: 127,
      hot: 14,
      warmGrowth: "+38% к июню",
      hotGrowth: "+56% к июню",
      isBase: false,
      ratio: "9,1 : 1",
      ratioText: "1 горячая заявка на 9,1 тёплого контакта",
      warmSub: "Июль 2026 · ускорение входящего потока",
      hotSub: "Прирост +5 горячих заявок в день к июню",
      peakSub: "Среднее / максимум новых, горячих до 86/день (×6,1 к июлю)"
    },
    august: {
      index: 2,
      label: "Август",
      warm: 176,
      hot: 18,
      warmGrowth: "+91% к июню",
      hotGrowth: "+100% к июню",
      isBase: false,
      ratio: "9,8 : 1",
      ratioText: "1 горячая заявка на 9,8 тёплого контакта",
      warmSub: "Август 2026 · поток вырос почти вдвое",
      hotSub: "Рост ровно в 2 раза относительно июня",
      peakSub: "Среднее / максимум новых, горячих до 86/день (×4,8 к августу)"
    }
  };

  const FUNNELS = {
    warm: {
      title: "Тёплые контакты (на 100 обращений)",
      subtitle: "Длинное догревание после вебинара: до полной оплаты за 14 дней доходят 7 из 100 контактов.",
      badge: "7% в оплату",
      steps: [
        { name: "Новые тёплые контакты", value: 100, stepNote: "База 100%" },
        { name: "Начали диалог", value: 64, stepNote: "64% от входа" },
        { name: "Оформили заказ или внесли деньги", value: 18, stepNote: "28% от диалога" },
        { name: "Полностью оплатили за 14 дней", value: 7, stepNote: "39% от заказа" }
      ]
    },
    hot: {
      title: "Горячие заявки (на 100 обращений)",
      subtitle: "Максимальный вклад в выручку: 43 из 100 заявок полностью оплачивают за 14 дней.",
      badge: "43% в оплату",
      steps: [
        { name: "Входящие горячие заявки", value: 100, stepNote: "База 100%" },
        { name: "Начали диалог", value: 82, stepNote: "82% от входа" },
        { name: "Оформили заказ или внесли деньги", value: 61, stepNote: "74% от диалога" },
        { name: "Полностью оплатили за 14 дней", value: 43, stepNote: "70% от заказа" }
      ]
    }
  };

  let activePeriod = "august";
  let flowChart = null;

  function formatRuDecimal(num, digits) {
    return num.toFixed(digits).replace(".", ",");
  }

  /* 1. График и переключатель периода */
  function buildChartColors(activeIndex) {
    const warmColors = [0, 1, 2].map((i) => (i === activeIndex ? "#2563EB" : "#CBD5E1"));
    const hotColors = [0, 1, 2].map((i) => (i === activeIndex ? "#0F172A" : "#94A3B8"));
    return { warmColors, hotColors };
  }

  function renderFallbackChart(activeIndex) {
    const container = document.getElementById("flowChartFallback");
    const canvas = document.getElementById("flowChart");
    if (!container || !canvas) return;

    canvas.hidden = true;
    container.hidden = false;
    const months = [PERIODS.june, PERIODS.july, PERIODS.august];
    const maxVal = 190;

    container.innerHTML = months
      .map((m, idx) => {
        const isAct = idx === activeIndex;
        const warmH = Math.round((m.warm / maxVal) * 180);
        const hotH = Math.max(18, Math.round((m.hot / maxVal) * 180));
        return `
          <div style="display:flex;flex-direction:column;align-items:center;gap:8px;flex:1;">
            <div style="display:flex;align-items:flex-end;gap:6px;height:190px;">
              <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                <span style="font-size:12px;font-weight:600;">${m.warm}</span>
                <div style="width:28px;height:${warmH}px;border-radius:6px 6px 0 0;background:${isAct ? "#2563EB" : "#CBD5E1"};"></div>
              </div>
              <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                <span style="font-size:12px;font-weight:600;">${m.hot}</span>
                <div style="width:28px;height:${hotH}px;border-radius:6px 6px 0 0;background:${isAct ? "#0F172A" : "#94A3B8"};"></div>
              </div>
            </div>
            <span style="font-size:13px;font-weight:${isAct ? "700" : "500"};color:${isAct ? "#0F172A" : "#64748B"};">${m.label}</span>
          </div>
        `;
      })
      .join("");
  }

  function initFlowChart() {
    const canvas = document.getElementById("flowChart");
    if (!canvas) return;

    if (typeof window.Chart === "undefined") {
      renderFallbackChart(PERIODS[activePeriod].index);
      return;
    }

    const { warmColors, hotColors } = buildChartColors(PERIODS[activePeriod].index);
    flowChart = new window.Chart(canvas.getContext("2d"), {
      type: "bar",
      data: {
        labels: ["Июнь", "Июль", "Август"],
        datasets: [
          {
            label: "Тёплые контакты / день",
            data: [92, 127, 176],
            backgroundColor: warmColors,
            borderRadius: 6,
            maxBarThickness: 44
          },
          {
            label: "Горячие заявки / день",
            data: [9, 14, 18],
            backgroundColor: hotColors,
            borderRadius: 6,
            maxBarThickness: 44
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 220 },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#0F172A",
            padding: 10,
            cornerRadius: 8
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: "#475569",
              font: { family: "Inter, sans-serif", size: 13, weight: 600 }
            }
          },
          y: {
            beginAtZero: true,
            suggestedMax: 200,
            grid: { color: "#E2E8F0" },
            ticks: {
              stepSize: 40,
              color: "#64748B",
              font: { family: "Inter, sans-serif", size: 12 }
            }
          }
        }
      }
    });
  }

  function updatePeriod(periodKey) {
    const data = PERIODS[periodKey];
    if (!data) return;
    activePeriod = periodKey;

    document.getElementById("kpi-warm").textContent = String(data.warm);
    document.getElementById("kpi-hot").textContent = String(data.hot);
    document.getElementById("kpi-ratio").textContent = data.ratio;
    document.getElementById("kpi-warm-sub").textContent = data.warmSub;
    document.getElementById("kpi-hot-sub").textContent = data.hotSub;
    document.getElementById("kpi-ratio-sub").textContent = data.ratioText;
    document.getElementById("kpi-peak-sub").textContent = data.peakSub;

    const warmBadge = document.getElementById("kpi-warm-growth");
    const hotBadge = document.getElementById("kpi-hot-growth");
    warmBadge.textContent = data.warmGrowth;
    hotBadge.textContent = data.hotGrowth;
    warmBadge.classList.toggle("is-base", data.isBase);
    hotBadge.classList.toggle("is-base", data.isBase);

    document.querySelectorAll("[data-period]").forEach((btn) => {
      const active = btn.dataset.period === periodKey;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (flowChart) {
      const { warmColors, hotColors } = buildChartColors(data.index);
      flowChart.data.datasets[0].backgroundColor = warmColors;
      flowChart.data.datasets[1].backgroundColor = hotColors;
      flowChart.update();
    } else {
      renderFallbackChart(data.index);
    }
  }

  /* 2. Переключатель воронки */
  function updateFunnel(funnelKey) {
    const data = FUNNELS[funnelKey];
    if (!data) return;

    document.getElementById("funnel-title").textContent = data.title;
    document.getElementById("funnel-subtitle").textContent = data.subtitle;
    document.getElementById("funnel-final-rate").textContent = data.badge;

    const container = document.getElementById("funnel-steps");
    container.innerHTML = data.steps
      .map(
        (step) => `
          <div class="funnel-step">
            <div class="funnel-step-head">
              <span class="funnel-step-name">${step.name}</span>
              <span class="funnel-step-vals">
                <strong>${step.value}%</strong>
                <span class="funnel-step-conv">(${step.value} из 100 · ${step.stepNote})</span>
              </span>
            </div>
            <div class="funnel-bar-bg">
              <div class="funnel-bar-fill" style="width: ${step.value}%"></div>
            </div>
          </div>
        `
      )
      .join("");

    document.querySelectorAll("[data-funnel]").forEach((btn) => {
      const active = btn.dataset.funnel === funnelKey;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
  }

  /* 3. Калькулятор штата */
  function updateCalculator(shiftCount) {
    const n = Math.max(4, Math.min(12, Number(shiftCount) || 7));
    const loadHours = 48 / n;
    const loadPct = Math.round((loadHours / 7) * 100);
    const baseHeadcount = Math.ceil((n * 7) / 5);
    const reserveMin = Math.ceil(baseHeadcount * 1.2);
    const reserveMax = Math.ceil(baseHeadcount * 1.25);

    let statusText = "Баланс";
    let statusClass = "status-balance";
    let barClass = "bar-ok";
    let comment =
      "Оптимальная загрузка: смена закрывает 48 полезных часов в пределах дневной нормы 7 ч на менеджера без накопления очереди.";

    if (n < 7) {
      statusText = "Дефицит";
      statusClass = "status-deficit";
      barClass = "bar-danger";
      comment =
        "Перегрузка смены: на одного менеджера приходится больше 7 полезных часов. Очередь вечерних заявок будет переноситься на следующий день.";
    } else if (n >= 9) {
      statusText = "Резерв";
      statusClass = "status-reserve";
      barClass = "bar-warn";
      comment =
        "Запас мощности: сниженная дневная загрузка позволяет без просадки SLA переваривать отпуска, болезни и 2-дневные пики запусков.";
    }

    document.getElementById("shiftSlider").value = String(n);
    document.getElementById("calc-n-value").textContent = String(n);
    document.getElementById("calc-hours").textContent = `${formatRuDecimal(loadHours, 2)} ч/день`;
    document.getElementById("calc-pct").textContent = `${loadPct}% от нормы 7 ч`;
    document.getElementById("calc-headcount").textContent = `${baseHeadcount} чел.`;
    document.getElementById("calc-reserve").textContent =
      reserveMin === reserveMax
        ? `С резервом (+20-25%): ${reserveMin} чел.`
        : `С резервом (+20-25%): ${reserveMin}-${reserveMax} чел.`;

    const statusBadge = document.getElementById("calc-status-badge");
    statusBadge.textContent = statusText;
    statusBadge.className = `status-pill ${statusClass}`;

    const gaugeWidth = Math.min(100, Math.round((loadPct / 150) * 100));
    const gaugeBar = document.getElementById("calc-gauge-bar");
    gaugeBar.style.width = `${gaugeWidth}%`;
    gaugeBar.className = `progress-bar ${barClass}`;
    document.getElementById("calc-gauge-label").textContent = `${loadPct}%`;
    document.getElementById("calc-comment").textContent = comment;

    document.querySelectorAll("[data-shift]").forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.dataset.shift) === n);
    });
  }

  /* 4. Модальное окно рекомендации */
  function initModal() {
    const modal = document.getElementById("recommendationModal");
    const closeBtn = document.getElementById("closeModalBtn");
    const doneBtn = document.getElementById("modalDoneBtn");
    const toCalcLink = document.getElementById("modalToCalc");
    let lastTrigger = null;

    function openModal(trigger) {
      lastTrigger = trigger || null;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    }

    function closeModal() {
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    }

    document.querySelectorAll("[data-open-recommendation]").forEach((btn) => {
      btn.addEventListener("click", () => openModal(btn));
    });

    closeBtn.addEventListener("click", closeModal);
    doneBtn.addEventListener("click", closeModal);
    toCalcLink.addEventListener("click", closeModal);

    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) closeModal();
    });
  }

  /* Инициализация */
  document.addEventListener("DOMContentLoaded", () => {
    initFlowChart();
    updatePeriod("august");
    updateFunnel("hot");
    updateCalculator(7);
    initModal();

    document.querySelectorAll("[data-period]").forEach((btn) => {
      btn.addEventListener("click", () => updatePeriod(btn.dataset.period));
    });

    document.querySelectorAll("[data-funnel]").forEach((btn) => {
      btn.addEventListener("click", () => updateFunnel(btn.dataset.funnel));
    });

    const slider = document.getElementById("shiftSlider");
    slider.addEventListener("input", () => updateCalculator(slider.value));

    document.querySelectorAll("[data-shift]").forEach((btn) => {
      btn.addEventListener("click", () => updateCalculator(btn.dataset.shift));
    });
  });
})();
