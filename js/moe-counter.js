(() => {
  const script = document.currentScript;
  const { moeUrl, moePageId, moeTotalId, moeRecordPage } = script.dataset;
  const baseURL = moeUrl.replace(/\/+$/, "");
  const pageBadges = document.querySelectorAll('[data-moe-counter="page"]');
  const totalBadges = document.querySelectorAll('[data-moe-counter="total"]');
  const pageViews = document.querySelectorAll("[data-moe-page-views]");

  const request = async (path) => {
    const response = await fetch(`${baseURL}${path}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`Moe-Counter: HTTP ${response.status}`);
    return response.json();
  };

  const showBadges = (badges, name, count) => {
    for (const badge of badges) {
      const image = badge.querySelector("img");
      const placeholder = badge.querySelector("span");
      const textBlock = badge.closest("[data-moe-total-text]");
      if (count === 0) {
        placeholder.textContent = "0";
        if (textBlock) textBlock.hidden = false;
        continue;
      }

      const url = new URL(`${baseURL}/@${name}`);
      for (const [key, value] of Object.entries({
        theme: badge.dataset.moeTheme,
        scale: badge.dataset.moeScale,
        padding: "0",
        offset: "0",
        align: "center",
        pixelated: "0",
        darkmode: "auto",
        num: String(count),
      })) {
        url.searchParams.set(key, value);
      }
      image.addEventListener("load", () => {
        image.hidden = false;
        placeholder.hidden = true;
        if (textBlock) textBlock.hidden = false;
      }, { once: true });
      image.addEventListener("error", () => {
        image.hidden = true;
        placeholder.hidden = false;
      }, { once: true });
      image.src = url.href;
    }
  };

  const validCount = (value) => Number.isSafeInteger(value) && value >= 0;
  if (moeRecordPage === "true") {
    request(`/record/@${moePageId}`)
      .then(() => request(`/api/stats/series/${moePageId}`))
      .then(({ total }) => {
        if (!validCount(total)) return;
        for (const element of pageViews) element.textContent = total;
        showBadges(pageBadges, moePageId, total);
      })
      .catch((error) => console.warn(error));

    request(`/record/@${moeTotalId}`)
      .then(({ num }) => {
        if (validCount(num)) showBadges(totalBadges, moeTotalId, num);
      })
      .catch((error) => console.warn(error));
  } else if (totalBadges.length) {
    request(`/api/stats/series/${moeTotalId}`)
      .then(({ total }) => {
        if (validCount(total)) showBadges(totalBadges, moeTotalId, total);
      })
      .catch((error) => console.warn(error));
  }
})();
