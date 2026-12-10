// Hire me page (/services/ and /servicos/): contact form, optional booking link
// and App Store links for the work examples.
//
// SETUP: replace the placeholder below with the endpoint of a Formspree form
// (formspree.io > New form > copy the "https://formspree.io/f/..." URL).
// To show a "Book a call" link, set bookingUrl to a Cal.com or Calendly link.
const SERVICES_CONFIG = {
  formEndpoint: "https://formspree.io/f/xkjbozgw",
  bookingUrl: ""
};

(() => {
  const language = document.documentElement.lang === "pt-BR" ? "pt-BR" : "en";
  const messages = {
    en: {
      sending: "Sending…",
      success: "Thanks! Your message was sent. I'll reply by email.",
      invalid: "Please fill in your name, a valid email, what you need and a short description.",
      error: "Sorry, the message could not be sent. Please try again in a moment, or message me on LinkedIn.",
      unconfigured: "The contact form is not set up yet. Please message me on LinkedIn for now."
    },
    "pt-BR": {
      sending: "Enviando…",
      success: "Obrigado! Sua mensagem foi enviada. Vou responder por e-mail.",
      invalid: "Preencha seu nome, um e-mail válido, do que você precisa e uma breve descrição.",
      error: "Desculpe, não foi possível enviar a mensagem. Tente de novo em instantes, ou me chame no LinkedIn.",
      unconfigured: "O formulário de contato ainda não está configurado. Por enquanto, me chame no LinkedIn."
    }
  }[language];

  const track = (name, params) => {
    if (typeof SiteAnalytics !== "undefined") SiteAnalytics.trackEvent(name, params);
  };

  // Optional booking link stays hidden until a real URL is configured.
  const booking = document.querySelector("[data-booking]");
  if (booking && /^https:\/\//.test(SERVICES_CONFIG.bookingUrl)) {
    const link = booking.querySelector("[data-booking-link]");
    link.href = SERVICES_CONFIG.bookingUrl;
    link.addEventListener("click", () => track("contact_click", { contact_method: "booking", link_placement: "content" }));
    booking.hidden = false;
  }

  // Work examples use the same App Store campaign as the apps catalog.
  for (const link of document.querySelectorAll("a[data-app-id]")) {
    if (typeof appStoreCampaignUrl === "function") link.href = appStoreCampaignUrl(link.href);
    link.addEventListener("click", () => track("app_download_click", {
      app_id: link.dataset.appId,
      app_name: link.dataset.appName,
      link_placement: "services_work",
      campaign_token: typeof appStoreCampaignToken === "string" ? appStoreCampaignToken : "github_io",
      destination_url: link.href
    }));
  }

  const form = document.querySelector("[data-contact-form]");
  if (!form) return;
  const status = form.querySelector("[data-form-status]");
  const submit = form.querySelector('button[type="submit"]');
  const configured = /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(SERVICES_CONFIG.formEndpoint)
    && !SERVICES_CONFIG.formEndpoint.endsWith("FORMSPREE_FORM_ID");

  function showStatus(text, state) {
    status.textContent = text;
    status.dataset.state = state;
    if (state !== "sending") status.focus();
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      showStatus(messages.invalid, "error");
      form.querySelector(":invalid")?.focus();
      return;
    }
    // Only bounded values reach analytics, never what the visitor typed.
    const projectType = form.elements.project_type.value || "unknown";
    if (!configured) {
      showStatus(messages.unconfigured, "error");
      track("contact_form_submit", { form_result: "error", error_code: "not_configured", project_type: projectType });
      return;
    }

    submit.disabled = true;
    showStatus(messages.sending, "sending");
    try {
      const response = await fetch(SERVICES_CONFIG.formEndpoint, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      });
      if (!response.ok) throw Object.assign(new Error("rejected"), { code: "rejected" });
      form.reset();
      showStatus(messages.success, "success");
      track("contact_form_submit", { form_result: "success", project_type: projectType });
    } catch (error) {
      showStatus(messages.error, "error");
      track("contact_form_submit", { form_result: "error", error_code: error.code === "rejected" ? "rejected" : "network", project_type: projectType });
    } finally {
      submit.disabled = false;
    }
  });
})();
