var oldBdSom,
  appPaused = false;
var pwaInstallPrompt = null;
var pwaInstalled =
  (window.matchMedia &&
    window.matchMedia("(display-mode: standalone)").matches) ||
  navigator.standalone === true;
window.addEventListener("beforeinstallprompt", function (event) {
  event.preventDefault();
  pwaInstallPrompt = event;
  document.dispatchEvent(new Event("pwa-install-state-change"));
});
window.addEventListener("appinstalled", function () {
  pwaInstalled = true;
  pwaInstallPrompt = null;
  document.dispatchEvent(new Event("pwa-install-state-change"));
});
if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker
      .register("./service-worker.js")
      .catch(function (error) {
        console.error("Service worker registration failed:", error);
      });
  });
}
var appNativo = !!(
  window.Capacitor && window.Capacitor.isNativePlatform()
);
if (!appNativo && navigator.standalone === true) {
  function atualizarViewportIOS() {
    var landscape = Math.abs(window.orientation) === 90;
    var fit = landscape ? "cover" : "auto";
    var viewport = document.querySelector('meta[name="viewport"]');
    var content =
      "width=device-width, initial-scale=1, user-scalable=no, viewport-fit=" +
      fit;
    if (viewport.getAttribute("content") !== content) {
      viewport.setAttribute("content", content);
    }
    window.scrollTo(0, 0);
  }
  atualizarViewportIOS();
  window.addEventListener("orientationchange", function () {
    atualizarViewportIOS();
    setTimeout(function () {
      atualizarViewportIOS();
      window.dispatchEvent(new Event("resize"));
    }, 300);
    setTimeout(function () {
      atualizarViewportIOS();
      window.dispatchEvent(new Event("resize"));
    }, 600);
  });
}
window.addEventListener("DOMContentLoaded", () => {
  if (window.Capacitor) {
    document.addEventListener(
      "pause",
      () => {
        if (appPaused) return;
        appPaused = true;
        oldBdSom = BD.som;
        BD.som = false;
        paused = true;
        stopSom("intro");
      },
      false,
    );
    document.addEventListener(
      "resume",
      () => {
        if (!appPaused) return;
        appPaused = false;
        BD.som = oldBdSom;
        paused = false;
      },
      false,
    );
    startPhonegap = true;
    init();
  } else {
    init();
  }
});
