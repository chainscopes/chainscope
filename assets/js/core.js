const CS = {
  apiBase: "https://api.coingecko.com/api/v3",
  money(n) {
    return Number.isFinite(n)
      ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 1 ? 5 : 2 }).format(n)
      : "—";
  },
  compact(n) {
    return Number.isFinite(n)
      ? new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(n)
      : "—";
  },
  change(n) {
    return Number.isFinite(n) ? `${n >= 0 ? "+" : ""}${n.toFixed(2)}%` : "—";
  },
  async json(url, options = {}) {
    const timeoutMs = options.timeoutMs || 12000;
    const retries = options.retries ?? 1;
    let lastError;

    for (let attempt = 0; attempt <= retries; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetch(url, { signal: controller.signal, cache: "no-store" });
        if (!response.ok) {
          const error = new Error(`Data provider returned ${response.status}`);
          error.status = response.status;
          throw error;
        }
        return await response.json();
      } catch (error) {
        lastError = error;
        const retryable = !error.status || error.status === 429 || error.status >= 500;
        if (attempt >= retries || !retryable) break;
        await new Promise(resolve => setTimeout(resolve, 600 * (attempt + 1)));
      } finally {
        clearTimeout(timer);
      }
    }
    throw lastError || new Error("Market data request failed");
  },
  async market() {
    const requests = await Promise.allSettled([
      this.json(`${this.apiBase}/global`),
      this.json(`${this.apiBase}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=true&price_change_percentage=24h,7d`)
    ]);

    const global = requests[0].status === "fulfilled" && requests[0].value?.data
      ? requests[0].value.data
      : null;
    const coins = requests[1].status === "fulfilled" && Array.isArray(requests[1].value)
      ? requests[1].value
      : null;

    if (!global && !coins) {
      const reasons = requests
        .filter(item => item.status === "rejected")
        .map(item => item.reason?.message)
        .filter(Boolean);
      throw new Error(reasons.join("; ") || "Market data is temporarily unavailable");
    }

    return {
      global,
      coins,
      updated: new Date(),
      errors: requests.map(item => item.status === "rejected" ? item.reason : null)
    };
  }
};

document.addEventListener("DOMContentLoaded", () => {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const menu = document.getElementById("mobileMenu");
  if (menu) {
    menu.addEventListener("click", () => {
      document.getElementById("nav")?.classList.toggle("open");
    });
  }
});
