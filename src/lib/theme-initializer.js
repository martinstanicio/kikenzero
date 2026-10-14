function themeInitializer() {
  try {
    const theme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;

    if (theme === "dark" || ((!theme || theme === "system") && prefersDark))
      document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  } catch {}
}

export const themeInitializerScript = `(${themeInitializer.toString()})();`;
