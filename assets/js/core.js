const CS = {
  apiBase: "https://api.coingecko.com/api/v3",
  money(n){return n==null?"—":new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:n<1?5:2}).format(n)},
  compact(n){return n==null?"—":new Intl.NumberFormat("en-US",{notation:"compact",maximumFractionDigits:2}).format(n)},
  change(n){return n==null?"—":`${n>=0?"+":""}${n.toFixed(2)}%`},
  async json(url){const r=await fetch(url);if(!r.ok)throw new Error(`Data provider returned ${r.status}`);return r.json()},
  async market(){const [g,c]=await Promise.all([this.json(`${this.apiBase}/global`),this.json(`${this.apiBase}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=true&price_change_percentage=24h,7d`)]);return {global:g.data,coins:c,updated:new Date()}}
};
document.addEventListener("DOMContentLoaded",()=>{const y=document.getElementById("year");if(y)y.textContent=new Date().getFullYear();const menu=document.getElementById("mobileMenu");if(menu)menu.addEventListener("click",()=>document.getElementById("nav")?.classList.toggle("open"));});
