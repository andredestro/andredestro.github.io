const setupContainer = document.querySelector("#setup-products");

function createSection(section, productsById) {
  const products = section.products
    .map((productId) => productsById.get(productId))
    .filter((product) => product && ProductUI.hasLinks(product));

  if (products.length === 0) {
    return null;
  }

  const sectionElement = document.createElement("section");
  sectionElement.className = "setup-section";

  const title = document.createElement("h2");
  title.className = "setup-section-title";
  title.textContent = section.title;

  const grid = document.createElement("div");
  grid.className = "products-grid";
  grid.append(...products.map(ProductUI.createProductCard));

  sectionElement.append(title, grid);
  return sectionElement;
}

async function renderSetup() {
  try {
    const [productsResponse, setupResponse] = await Promise.all([
      fetch("/data/products.json"),
      fetch("/data/setup.json")
    ]);

    if (!productsResponse.ok || !setupResponse.ok) {
      throw new Error("Could not load products.");
    }

    const [productsData, setupData] = await Promise.all([
      productsResponse.json(),
      setupResponse.json()
    ]);
    const productsById = ProductUI.indexProducts(productsData.products);
    const sections = setupData.sections
      .map((section) => createSection(section, productsById))
      .filter(Boolean);
    setupContainer.replaceChildren(...sections);
    SiteAnalytics.trackLoadState("products", "products_load_success", {
      section_count: sections.length,
      product_count: setupContainer.querySelectorAll(".product-card").length
    });
  } catch (error) {
    setupContainer.textContent = "Unable to load the setup right now.";
    SiteAnalytics.trackLoadState("products", "products_load_error", { error_code: "setup_load_failed" });
    console.error(error);
  }
}

renderSetup();

// Viewers who lost a video's description link land here; list every video product page first.
const videosSection = document.querySelector("#setup-videos");

async function renderVideoLinks() {
  try {
    const response = await fetch("/data/videos.json");
    if (!response.ok) return;
    const { videos } = await response.json();
    const items = Object.entries(videos).map(([slug, video]) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.className = "video-link";
      link.href = `/produtos/${slug}/`;
      const title = document.createElement("strong");
      title.textContent = video.title;
      const arrow = document.createElement("span");
      arrow.className = "video-link-arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
      link.append(title, arrow);
      item.append(link);
      return item;
    });
    if (!items.length) return;
    videosSection.querySelector(".video-links").replaceChildren(...items);
    videosSection.hidden = false;
  } catch (error) {
    console.warn("Video pages unavailable.", error);
  }
}

if (videosSection) {
  renderVideoLinks();
}
