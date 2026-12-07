const appStoreProviderToken = "75035800";
const appStoreCampaignToken = "github_io";
const appsContainer = document.querySelector("#apps");

function appStoreCampaignUrl(urlString) {
  const url = new URL(urlString);
  url.searchParams.set("pt", appStoreProviderToken);
  url.searchParams.set("ct", appStoreCampaignToken);
  url.searchParams.set("mt", "8");
  return url.toString();
}

function createAppLink(app, placement) {
  const appStoreUrl = appStoreCampaignUrl(app.appStoreUrl);
  const button = document.createElement("a");
  button.className = placement === "app_featured" ? "btn" : "app-store-link";
  button.href = appStoreUrl;
  button.target = "_blank";
  button.rel = "noopener";
  button.textContent = "App Store ↗";
  button.setAttribute("aria-label", `Download ${app.name} on the App Store`);
  button.addEventListener("click", () => {
    if (typeof SiteAnalytics !== "undefined") SiteAnalytics.trackEvent("app_download_click", {
      app_id: app.id,
      link_placement: placement,
      app_name: app.name,
      campaign_token: appStoreCampaignToken,
      destination_url: appStoreUrl
    });
  });

  return button;
}

function createAppIcon(app) {
  const icon = document.createElement("img");
  icon.className = "app-icon";
  icon.src = app.iconUrl;
  icon.alt = "";
  icon.width = 64;
  icon.height = 64;
  icon.loading = "lazy";
  return icon;
}

function createAppRow(app) {
  const row = document.createElement("li");
  row.className = "app-row";
  const appInfo = document.createElement("div");
  appInfo.className = "app-info";
  const title = document.createElement("h3");
  title.className = "app-title";
  title.textContent = app.name;
  const description = document.createElement("p");
  description.className = "app-desc";
  description.textContent = app.subtitle;
  appInfo.append(title, description);
  row.append(createAppIcon(app), appInfo, createAppLink(app, "app_catalog"));
  return row;
}

function createFeaturedApp(app, index) {
  const feature = document.createElement("article");
  feature.className = "featured-app";
  feature.setAttribute("aria-labelledby", `featured-${app.id}`);
  const image = document.createElement("img");
  image.className = "featured-app-image";
  image.src = app.featured.image;
  image.alt = app.featured.imageAlt;
  image.width = app.featured.imageWidth;
  image.height = app.featured.imageHeight;
  image.loading = index === 0 ? "eager" : "lazy";
  if (index === 0) image.fetchPriority = "high";

  const content = document.createElement("div");
  content.className = "featured-app-content";
  const identity = document.createElement("div");
  identity.className = "featured-app-identity";
  const title = document.createElement("h2");
  title.id = `featured-${app.id}`;
  title.textContent = app.name;
  identity.append(createAppIcon(app), title);
  const headline = document.createElement("p");
  headline.className = "featured-app-headline";
  headline.textContent = app.featured.headline;
  const description = document.createElement("p");
  description.className = "featured-app-description";
  description.textContent = app.featured.description;
  content.append(identity, headline, description, createAppLink(app, "app_featured"));
  feature.append(content, image);
  return feature;
}

async function renderApps() {
  try {
    const response = await fetch("/apps.json");
    if (!response.ok) {
      throw new Error("Could not load apps.json");
    }

    const data = await response.json();
    const featuredApps = data.apps.filter(app => app.featured);
    const otherApps = data.apps.filter(app => !app.featured);
    const content = featuredApps.map(createFeaturedApp);
    if (otherApps.length) {
      const section = document.createElement("section");
      section.className = "app-list-section";
      section.setAttribute("aria-labelledby", "app-list-heading");
      const heading = document.createElement("h2");
      heading.id = "app-list-heading";
      heading.textContent = featuredApps.length ? "More apps" : "Available on the App Store";
      const list = document.createElement("ul");
      list.className = "app-list";
      list.append(...otherApps.map(createAppRow));
      section.append(heading, list);
      content.push(section);
    }
    appsContainer.replaceChildren(...content);
    if (!data.apps.length) appsContainer.textContent = "No apps to show right now. Please check back soon.";
    if (typeof SiteAnalytics !== "undefined") SiteAnalytics.trackLoadState("apps", "apps_load_success", {
      app_count: data.apps.length
    });
  } catch (error) {
    appsContainer.textContent = "Unable to load apps. Please refresh the page to try again.";
    if (typeof SiteAnalytics !== "undefined") SiteAnalytics.trackLoadState("apps", "apps_load_error", {
      error_code: "catalog_load_failed"
    });
    console.error(error);
  }
}

if (appsContainer) {
  renderApps();
}

// Home: replace the Apps card glyph with real app icons. The glyph stays if the catalog fails.
const appIconsSlot = document.querySelector("[data-app-icons]");

async function renderAppIcons() {
  try {
    const response = await fetch("/apps.json");
    if (!response.ok) return;
    const { apps } = await response.json();
    const icons = apps.slice(0, 4).map((app) => {
      const icon = document.createElement("img");
      icon.src = app.iconUrl;
      icon.alt = "";
      icon.width = 40;
      icon.height = 40;
      icon.decoding = "async";
      return icon;
    });
    if (!icons.length) return;
    appIconsSlot.replaceChildren(...icons);
    appIconsSlot.classList.add("hub-app-icons");
  } catch (error) {
    console.warn("App icons unavailable.", error);
  }
}

if (appIconsSlot) {
  renderAppIcons();
}
