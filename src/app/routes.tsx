import { createBrowserRouter, redirect } from "react-router";
import { Login } from "./pages/Login";
import { Setup } from "./pages/Setup";
import { MainMenu } from "./pages/MainMenu";
import { PostOperativeCare } from "./pages/PostOperativeCare";
import { PainControl } from "./pages/PainControl";
import { WarningSign } from "./pages/WarningSigns";
import { Checklist } from "./pages/Checklist";
import { EmergencyContact } from "./pages/EmergencyContact";
import { SwipeLayout } from "./components/SwipeLayout";

interface Profile { id: string; nome: string }
function getExistingProfile(): Profile | null {
  try {
    const parsed = JSON.parse(localStorage.getItem("profiles") || "[]");
    if (!Array.isArray(parsed)) return null;
    const profiles: Profile[] = parsed.filter(p => p && typeof p.id === "string" && p.id.trim() !== "");
    return profiles.find(p => p.id === localStorage.getItem("active_profile")) || profiles[0] || null;
  } catch { return null; }
}
function requireProfile() {
  const profile = getExistingProfile();
  if (!profile) { localStorage.removeItem("active_profile"); return redirect("/setup"); }
  localStorage.setItem("active_profile", profile.id);
  return null;
}
function preventNewProfile() {
  const profile = getExistingProfile();
  if (profile) { localStorage.setItem("active_profile", profile.id); return redirect("/menu"); }
  localStorage.removeItem("active_profile");
  return null;
}
export const router = createBrowserRouter([
  { path: "/", Component: Login },
  { path: "/setup", Component: Setup, loader: preventNewProfile },
  { Component: SwipeLayout, children: [
    { path: "/menu", Component: MainMenu, loader: requireProfile },
    { path: "/dor", Component: PainControl, loader: requireProfile },
    { path: "/checklist", Component: Checklist, loader: requireProfile },
    { path: "/emergencia", Component: EmergencyContact, loader: requireProfile },
  ] },
  { path: "/cuidados", Component: PostOperativeCare, loader: requireProfile },
  { path: "/alertas", Component: WarningSign, loader: requireProfile },
  { path: "*", loader: () => redirect("/") },
]);
