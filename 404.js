(() => {
  const saved = localStorage.getItem("slicesec_lang");
  const navLangs = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || "en"];
  const isPt = saved
    ? saved === "pt"
    : String(navLangs[0] || "").toLowerCase().startsWith("pt");
  if (!isPt) {
    document.documentElement.lang = "en";
    document.title = "404 — slicesec.me | Record Not Found";
    const t = document.getElementById("err-title");
    const d = document.getElementById("err-desc");
    const c = document.getElementById("err-cta");
    if (t) t.textContent = "Record not found";
    if (d) d.textContent = "The requested path does not exist in this archive. Return to the main page to continue.";
    if (c) c.textContent = "← Return to slicesec.me";
  }
})();
