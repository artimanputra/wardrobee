"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Download, Lock, LogOut } from "lucide-react";
import { initials, useSetUser, useUser } from "@/components/app/UserContext";
import FashionPreferences from "@/components/profile/FashionPreferences";
import { api, type Profile } from "@/lib/api";

const inputClass =
  "w-full rounded-lg border border-line bg-white px-3.5 py-3 text-sm text-ink placeholder:text-muted/70 outline-none focus:border-rose focus:ring-2 focus:ring-rose/20";
const secondary = "shrink-0 rounded-lg border border-line bg-white px-4 py-2.5 text-xs font-semibold text-ink hover:border-rose/50 disabled:opacity-60";

const SECTIONS = [
  { id: "details", label: "Profile details" },
  { id: "preferences", label: "Fashion preferences" },
  { id: "security", label: "Account & security" },
  { id: "privacy", label: "Privacy & wardrobe data" },
];

function Card({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="relative scroll-mt-24 rounded-2xl border border-line bg-white p-5 sm:p-7">
      <h2 id={`${id}-title`} className="font-serif text-2xl text-ink sm:text-[1.9rem]">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Note({ kind, text }: { kind: "ok" | "error"; text: string }) {
  return (
    <p role={kind === "error" ? "alert" : "status"} className={`mt-4 text-xs ${kind === "error" ? "text-red-600" : "text-sage-dark"}`}>
      {text}
    </p>
  );
}

export default function ProfilePage() {
  const user = useUser();
  const setUser = useSetUser();
  const router = useRouter();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [form, setForm] = useState({ full_name: "", email: "", location: "" });
  const [detailsMsg, setDetailsMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const [pwOpen, setPwOpen] = useState(false);
  const [pw, setPw] = useState({ current: "", next: "" });
  const [pwMsg, setPwMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const [deleting, setDeleting] = useState(false);
  const [deletePw, setDeletePw] = useState("");
  const [privacyMsg, setPrivacyMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .getProfile()
      .then((p) => {
        setProfile(p);
        setForm({ full_name: p.full_name, email: p.email, location: p.location ?? "" });
      })
      .catch((err) => setDetailsMsg({ kind: "error", text: err instanceof Error ? err.message : "Couldn’t load your profile." }));
  }, []);

  const saveDetails = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.full_name.trim()) return setDetailsMsg({ kind: "error", text: "Please enter your name." });
    setSaving(true);
    setDetailsMsg(null);
    try {
      const p = await api.updateProfile({ full_name: form.full_name, email: form.email, location: form.location || null });
      setProfile(p);
      setUser({ ...user, full_name: p.full_name, email: p.email });
      setDetailsMsg({ kind: "ok", text: "Saved." });
    } catch (err) {
      setDetailsMsg({ kind: "error", text: err instanceof Error ? err.message : "Couldn’t save your details." });
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (pw.next.length < 8 || !/\d/.test(pw.next)) return setPwMsg({ kind: "error", text: "Use at least 8 characters, including a number." });
    setBusy(true);
    try {
      await api.changePassword(pw.current, pw.next);
      setPw({ current: "", next: "" });
      setPwOpen(false);
      setPwMsg({ kind: "ok", text: "Password updated." });
    } catch (err) {
      setPwMsg({ kind: "error", text: err instanceof Error ? err.message : "Couldn’t change your password." });
    } finally {
      setBusy(false);
    }
  };

  const toggleNewsletter = async () => {
    if (!profile) return;
    const next = !profile.newsletter_opt_in;
    setProfile({ ...profile, newsletter_opt_in: next });
    try {
      setProfile(await api.updateProfile({ newsletter_opt_in: next }));
    } catch {
      setProfile({ ...profile, newsletter_opt_in: !next });
    }
  };

  const download = async () => {
    setBusy(true);
    setPrivacyMsg(null);
    try {
      await api.exportData();
      setPrivacyMsg({ kind: "ok", text: "Your data has been downloaded as wardrobee-data.json." });
    } catch (err) {
      setPrivacyMsg({ kind: "error", text: err instanceof Error ? err.message : "Download failed." });
    } finally {
      setBusy(false);
    }
  };

  const deleteAccount = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.deleteAccount(deletePw);
      router.replace("/");
    } catch (err) {
      setPrivacyMsg({ kind: "error", text: err instanceof Error ? err.message : "Couldn’t delete your account." });
      setBusy(false);
    }
  };

  const logout = async () => {
    await api.logout().catch(() => undefined);
    router.replace("/login");
  };

  return (
    <>
      <h1 className="font-serif text-[2rem] leading-tight text-ink sm:text-[2.6rem]">Your space. Your preferences.</h1>
      <p className="mt-3 text-sm text-muted sm:text-[15px]">A personal wardrobe should feel personal in every way.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[270px_1fr] lg:gap-7">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-2xl border border-line bg-white p-6">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-blush font-serif text-3xl text-ink">{initials(user.full_name)}</span>
            <p className="mt-5 font-serif text-[1.75rem] leading-tight text-ink">{user.full_name}</p>
            <p className="mt-3 break-all text-xs text-muted">{user.email}</p>
            <span className="mt-4 inline-block rounded-full bg-sage px-3 py-1.5 text-[11px] text-ink/80">Personal wardrobe</span>
            {profile && (
              <p className="mt-4 text-[11px] leading-relaxed text-muted">
                {profile.stats.pieces} wardrobe pieces · {profile.stats.saved_outfits} saved outfits · {profile.stats.favourite_outfits} favourites
              </p>
            )}
          </div>
          <nav aria-label="Profile sections" className="mt-6 hidden lg:block">
            <ul className="space-y-4 text-xs">
              {SECTIONS.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className={i === 0 ? "text-rose" : "text-ink/80 hover:text-rose"}>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-6 flex items-center gap-2 text-[11px] text-muted">
              <Lock className="h-3.5 w-3.5" aria-hidden /> Only you can see your wardrobe.
            </p>
          </nav>
        </aside>

        <div className="space-y-6">
          <Card id="details" title="Profile details">
            <form onSubmit={saveDetails} className="mt-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="full-name" className="mb-2 block text-xs font-semibold text-ink">
                    Full name
                  </label>
                  <input id="full-name" value={form.full_name} maxLength={120} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="location" className="mb-2 block text-xs font-semibold text-ink">
                    Location · optional
                  </label>
                  <input
                    id="location"
                    value={form.location}
                    maxLength={80}
                    placeholder="Mumbai, India"
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="email" className="mb-2 block text-xs font-semibold text-ink">
                    Email address
                  </label>
                  <input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} />
                </div>
              </div>
              <button
                type="submit"
                disabled={saving || !profile}
                className="mt-5 rounded-lg bg-rose px-5 py-3 text-sm font-semibold text-ink hover:bg-rose-dark hover:text-white disabled:opacity-60"
              >
                {saving ? "Saving…" : "Save Changes"}
              </button>
              {detailsMsg && <Note {...detailsMsg} />}
            </form>
          </Card>

          <Card id="preferences" title="Fashion preferences">
            <FashionPreferences />
          </Card>

          <Card id="security" title="Account & security">
            <div className="mt-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-ink">Password</p>
                <p className="mt-1 text-[11px] text-muted">Choose a strong, unique password.</p>
              </div>
              <button type="button" onClick={() => setPwOpen((o) => !o)} aria-expanded={pwOpen} className={secondary}>
                {pwOpen ? "Cancel" : "Change Password"}
              </button>
            </div>
            {pwOpen && (
              <form onSubmit={changePassword} className="mt-4 grid gap-4 rounded-xl bg-ivory p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                <div>
                  <label htmlFor="pw-current" className="mb-2 block text-xs font-semibold text-ink">
                    Current password
                  </label>
                  <input
                    id="pw-current"
                    type="password"
                    autoComplete="current-password"
                    value={pw.current}
                    onChange={(e) => setPw({ ...pw, current: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="pw-new" className="mb-2 block text-xs font-semibold text-ink">
                    New password
                  </label>
                  <input
                    id="pw-new"
                    type="password"
                    autoComplete="new-password"
                    value={pw.next}
                    onChange={(e) => setPw({ ...pw, next: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <button type="submit" disabled={busy || !pw.current || !pw.next} className="rounded-lg bg-rose px-4 py-3 text-sm font-semibold text-ink disabled:opacity-60">
                  Update
                </button>
              </form>
            )}
            {pwMsg && <Note {...pwMsg} />}

            <div className="mt-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-ink">Style inspiration emails</p>
                <p className="mt-1 text-[11px] text-muted">Occasional ideas, only if you want them.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={!!profile?.newsletter_opt_in}
                aria-label="Style inspiration emails"
                disabled={!profile}
                onClick={toggleNewsletter}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${profile?.newsletter_opt_in ? "bg-rose" : "bg-line"}`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${profile?.newsletter_opt_in ? "translate-x-[22px]" : "translate-x-0.5"}`}
                />
              </button>
            </div>
          </Card>

          <Card id="privacy" title="Privacy & wardrobe data">
            <p className="mt-4 text-sm text-muted">
              Your wardrobe is private to your account. Your photos, preferences and saved outfits are not shown to other members.
            </p>
            <div className="mt-5 flex items-start justify-between gap-4 border-b border-line pb-5">
              <div>
                <p className="text-xs font-semibold text-ink">Take your wardrobe with you</p>
                <p className="mt-1 text-[11px] text-muted">A copy of your profile, item details and saved outfits.</p>
              </div>
              <button type="button" onClick={download} disabled={busy} className={`${secondary} inline-flex items-center gap-2`}>
                <Download className="h-4 w-4" aria-hidden /> Download Personal Data
              </button>
            </div>
            <div className="mt-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-red-700">Delete your account</p>
                <p className="mt-1 text-[11px] text-muted">Permanently remove your profile, wardrobe and outfits. This cannot be undone.</p>
              </div>
              {!deleting && (
                <button type="button" onClick={() => setDeleting(true)} className={`${secondary} hover:border-red-300 hover:text-red-600`}>
                  Delete Account
                </button>
              )}
            </div>
            {deleting && (
              <form onSubmit={deleteAccount} className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
                <label htmlFor="delete-pw" className="block text-xs font-semibold text-ink">
                  Enter your password to delete everything for good
                </label>
                <input
                  id="delete-pw"
                  type="password"
                  autoComplete="current-password"
                  value={deletePw}
                  onChange={(e) => setDeletePw(e.target.value)}
                  className={`${inputClass} mt-2`}
                />
                <div className="mt-3 flex gap-2">
                  <button type="button" onClick={() => setDeleting(false)} className={secondary}>
                    Keep my account
                  </button>
                  <button type="submit" disabled={busy || !deletePw} className="rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-60">
                    Delete Forever
                  </button>
                </div>
              </form>
            )}
            {privacyMsg && <Note {...privacyMsg} />}
          </Card>

          <button type="button" onClick={logout} className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-5 py-3 text-sm font-semibold text-ink hover:border-rose/50">
            <LogOut className="h-4 w-4" aria-hidden /> Logout
          </button>
        </div>
      </div>
    </>
  );
}
