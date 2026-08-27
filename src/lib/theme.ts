// Feature 5 (part 1): auto theme based on IST login time.
// 10:00-12:00 IST -> light, else dark. Call this right after successful login,
// then persist the returned theme onto the user profile (see backend/routes below
// for the field to save it in).

export function getAutoTheme(): "light" | "dark" {
  const istString = new Date().toLocaleString("en-US", {
    timeZone: "Asia/Kolkata",
  });
  const istHour = new Date(istString).getHours();
  return istHour >= 10 && istHour < 12 ? "light" : "dark";
}

export function applyTheme(theme: "light" | "dark") {
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  localStorage.setItem("theme", theme);
}

// Call once on app load (e.g. in _app.tsx useEffect) to restore a saved
// preference, falling back to the time-based theme for first-time visits.
export function initTheme(savedTheme?: "light" | "dark" | null) {
  const theme = savedTheme ?? getAutoTheme();
  applyTheme(theme);
  return theme;
}
