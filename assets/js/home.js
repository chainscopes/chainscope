const HOME_CACHE_KEY = "chainscope.home.market.v1";

function homeNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function homeEscape(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function readHomeCache() {
  try {
    const raw = localStorage.getItem(HOME_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function writeHomeCache(data) {
  try {
    localStorage.setItem(HOME_CACHE_KEY, JSON.stringify(data));
  } catch (_) {
    // Storage can be disabled or full; live data remains usable.
  }
}

function renderHomeMarket(data) {
  if (!data) return;

  const g = data.global;
  if (g) {
    const cap = homeNumber(g.total_market_cap?.usd);
    const volume = homeNumber(g.total_volume?.usd);
    const btc = homeNumber(g.market_cap_percentage?.btc);
    const assets = homeNumber(g.active_cryptocurrencies);
    const change = homeNumber(g.market_cap_change_percentage_24h_usd);

    if (cap !== null) document.getElementById("globalCap").textContent = "$" + CS.compact(cap);
    if (volume !== null) document.getElementById("globalVolume").textContent = "$" + CS.compact(volume);
    if (btc !== null) document.getElementById("btcDominance").textContent = btc.toFixed(1) + "%";
    if (assets !== null) document.getElementById("assetCount").textContent = CS.compact(assets);

    if (change !== null) {
      const changeNode = document.getElementById("marketChange");
      changeNode.textContent = `${CS.change(change)} in 24 hours`;
      changeNode.className = change >= 0 ? "positive" : "negative";
    }
  }

  if (Array.isArray(data.coins) && data.coins.length) {
    const rows = data.coins.slice(0, 7).map(coin => {
      const name = homeEscape(coin.name || "Unknown asset");
      const symbol = homeEscape((coin.symbol || "—").toUpperCase());
      const image = homeEscape(coin.image || "");
      const price = homeNumber(coin.current_price);
      const change24 = homeNumber(coin.price_change_percentage_24h);
      const marketCap = homeNumber(coin.market_cap);
      const change7 = homeNumber(coin.price_change_percentage_7d_in_currency);
      return `<tr>
        <td><div class="asset-cell"><img src="${image}" alt="" loading="lazy"><div><strong>${name}</strong><small>${symbol}</small></div></div></td>
        <td>${CS.money(price)}</td>
        <td class="${change24 === null ? "" : change24 >= 0 ? "positive" : "negative"}">${CS.change(change24)}</td>
        <td>${marketCap === null ? "—" : "$" + CS.compact(marketCap)}</td>
        <td class="${change7 === null ? "" : change7 >= 0 ? "positive" : "negative"}">${CS.change(change7)}</td>
      </tr>`;
    }).join("");
    document.getElementById("assetRows").innerHTML = rows;
  }

  if (data.updated) {
    const updated = new Date(data.updated);
    if (!Number.isNaN(updated.getTime())) {
      document.getElementById("updated").textContent = updated.toLocaleTimeString("en-US", {
        hour: "2-digit", minute: "2-digit"
      });
    }
  }
}

async function loadHome() {
  const status = document.getElementById("dataStatus");
  if (loadHome.running) return;
  loadHome.running = true;

  try {
    const data = await CS.market();
    const previous = readHomeCache() || {};
    const merged = {
      global: data.global || previous.global || null,
      coins: data.coins || previous.coins || null,
      updated: data.global || data.coins ? data.updated.toISOString() : previous.updated || null
    };

    renderHomeMarket(merged);
    writeHomeCache(merged);

    if (data.global && data.coins) {
      status.textContent = "LIVE DATA";
    } else {
      status.textContent = "PARTIAL DATA · LAST VALUES RETAINED";
    }
  } catch (error) {
    const cached = readHomeCache();
    if (cached) renderHomeMarket(cached);
    status.textContent = cached
      ? "DATA DELAYED · LAST VALUES RETAINED"
      : "DATA TEMPORARILY UNAVAILABLE";
  } finally {
    loadHome.running = false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("assetRows")) return;

  const cached = readHomeCache();
  if (cached) {
    renderHomeMarket(cached);
    document.getElementById("dataStatus").textContent = "CACHED DATA · REFRESHING";
  }

  loadHome();
  setInterval(loadHome, 180000);
});
