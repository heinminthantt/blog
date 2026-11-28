"use client";
import { useCallback, useEffect, useState } from "react";
import { LogOut, FileText, MessageCircle, Mail, LayoutDashboard, Plus, EyeOff, Trash2, Check, Pencil, Tag, Hash } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import MarkdownEditor from "@/components/MarkdownEditor";

const inputCls =
  "w-full rounded-[12px] border border-[#E2DDCE] bg-[#FAF8F2] px-3.5 py-2.5 text-[14.5px] text-[#141511] outline-none transition placeholder:text-[#A9AB9C] focus:border-[#111]";
const labelCls = "mb-1.5 block text-[12px] font-bold uppercase tracking-wide text-[#55584E]";
const cardCls = "rounded-[24px] border border-[#E2DDCE] bg-white p-6 shadow-[0_10px_28px_rgba(20,21,17,0.06)]";
const btnDark =
  "inline-flex items-center gap-2 rounded-full bg-[#111] px-4.5 py-2.5 text-[13px] font-bold text-white transition hover:bg-[#2a2a2a] disabled:opacity-60";
const btnGhost =
  "inline-flex items-center gap-1.5 rounded-full border border-[#E2DDCE] bg-white px-3.5 py-2 text-[12.5px] font-bold text-[#55584E] transition hover:border-[#111] hover:text-[#111] disabled:opacity-60";

function slugify(text = "") {
  return String(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");
}

const EMPTY_POST = {
  id: null,
  slug: "",
  title: "",
  summary: "",
  content: "",
  title_my: "",
  summary_my: "",
  content_my: "",
  categories: [],
  tags: [],
  status: "draft",
  published_at: "",
};

export default function AdminApp() {
  const supabase = getSupabase();
  const [phase, setPhase] = useState("loading"); // loading | login | notAdmin | admin
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("dashboard");

  const verifyAdmin = useCallback(
    async (sessionUser) => {
      if (!supabase || !sessionUser) {
        setPhase("login");
        return;
      }
      const { data } = await supabase
        .from("admins")
        .select("email")
        .eq("email", sessionUser.email)
        .maybeSingle();
      setUser(sessionUser);
      setPhase(data ? "admin" : "notAdmin");
    },
    [supabase]
  );

  useEffect(() => {
    if (!supabase) {
      setPhase("login");
      return;
    }
    supabase.auth.getSession().then(({ data }) => verifyAdmin(data.session?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      verifyAdmin(session?.user ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, [supabase, verifyAdmin]);

  if (!supabase) {
    return (
      <main className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6">
        <div className={cardCls}>
          <h1 className="text-[22px] font-extrabold text-[#111]">Admin</h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-[#55584E]">
            Supabase is not configured on this deployment yet (the NEXT_PUBLIC_SUPABASE_URL and
            NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY env vars are missing), so sign-in is unavailable.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-4 pt-10 sm:px-6 sm:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[12.5px] font-bold uppercase tracking-[0.18em] text-[#6B93A8]">Private</p>
          <h1 className="mt-2 text-[clamp(2rem,5vw,3.2rem)] font-extrabold uppercase leading-none tracking-[-0.03em] text-[#111]">
            Blog admin
          </h1>
        </div>
        {phase === "admin" && user && (
          <div className="flex items-center gap-3">
            <span className="text-[13px] font-semibold text-[#55584E]">{user.email}</span>
            <button type="button" className={btnGhost} onClick={() => supabase.auth.signOut()}>
              <LogOut size={14} aria-hidden /> Sign out
            </button>
          </div>
        )}
      </div>

      {phase === "loading" && <p className="mt-10 text-[14.5px] text-[#7A7D6F]">Checking your session...</p>}

      {phase === "login" && <LoginForm supabase={supabase} />}

      {phase === "notAdmin" && (
        <div className={`mt-10 ${cardCls}`}>
          <h2 className="text-[18px] font-extrabold text-[#111]">This account is not the blog admin</h2>
          <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-[#55584E]">
            You are signed in as {user?.email}, which is not on the admins list for this blog. Sign out and use the
            admin email instead.
          </p>
          <button type="button" className={`${btnDark} mt-5`} onClick={() => supabase.auth.signOut()}>
            <LogOut size={14} aria-hidden /> Sign out
          </button>
        </div>
      )}

      {phase === "admin" && (
        <>
          <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
            {[
              { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
              { id: "posts", label: "Posts", icon: FileText },
              { id: "categories", label: "Categories", icon: Tag },
              { id: "tags", label: "Tags", icon: Hash },
              { id: "comments", label: "Comments", icon: MessageCircle },
              { id: "subscribers", label: "Subscribers", icon: Mail },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-2 rounded-full px-4.5 py-2.5 text-[13px] font-bold transition ${
                  tab === id ? "bg-[#111] text-white shadow-[0_8px_20px_rgba(0,0,0,0.2)]" : "border border-[#E2DDCE] bg-white text-[#55584E] hover:border-[#111] hover:text-[#111]"
                }`}
              >
                <Icon size={15} aria-hidden /> {label}
              </button>
            ))}
          </div>

          <div className="mt-8">
            {tab === "dashboard" && <Dashboard supabase={supabase} go={setTab} />}
            {tab === "posts" && <PostsManager supabase={supabase} go={setTab} />}
            {tab === "categories" && (
              <RegistryManager
                supabase={supabase}
                table="categories"
                singular="category"
                plural="categories"
                intro="Categories live in the database. Posts only store the slug; the names below are what readers see on category chips and filters."
              />
            )}
            {tab === "tags" && (
              <RegistryManager
                supabase={supabase}
                table="tags"
                singular="tag"
                plural="tags"
                intro="Tags live in the database, separate from categories. Posts only store the slug; the names below are what readers see on tag pills."
              />
            )}
            {tab === "comments" && <CommentsManager supabase={supabase} />}
            {tab === "subscribers" && <Subscribers supabase={supabase} />}
          </div>
        </>
      )}
    </main>
  );
}

function LoginForm({ supabase }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (signInError) setError(signInError.message);
  }

  return (
    <form onSubmit={handleSubmit} className={`mx-auto mt-10 max-w-md ${cardCls}`}>
      <h2 className="text-[19px] font-extrabold text-[#111]">Sign in</h2>
      <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#55584E]">Only the blog admin can get past this door.</p>
      <label className="mt-5 block">
        <span className={labelCls}>Email</span>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} autoComplete="email" />
      </label>
      <label className="mt-4 block">
        <span className={labelCls}>Password</span>
        <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} autoComplete="current-password" />
      </label>
      {error && (
        <p className="mt-3 text-[13.5px] font-semibold text-[#B3261E]" role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className={`${btnDark} mt-6 w-full justify-center`}>
        {busy ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}

function Dashboard({ supabase, go }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    (async () => {
      const [postsRes, viewsRes, pendingRes, subsRes] = await Promise.all([
        supabase.from("posts").select("id", { count: "exact", head: true }),
        supabase.from("posts").select("view_count"),
        supabase.from("comments").select("id", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("newsletter_subscribers").select("id", { count: "exact", head: true }),
      ]);
      const totalViews = (viewsRes.data || []).reduce((sum, row) => sum + (row.view_count || 0), 0);
      setStats({
        posts: postsRes.count ?? 0,
        views: totalViews,
        pending: pendingRes.count ?? 0,
        subscribers: subsRes.count ?? 0,
      });
    })();
  }, [supabase]);

  const cards = [
    { label: "Posts (all, incl. drafts)", value: stats?.posts, tab: "posts", bg: "#BFE3F5" },
    { label: "Total views", value: stats?.views, tab: "posts", bg: "#FFF3B0" },
    { label: "Comments waiting", value: stats?.pending, tab: "comments", bg: "#F5B8D0" },
    { label: "Newsletter subscribers", value: stats?.subscribers, tab: "subscribers", bg: "#C8F0D8" },
  ];

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => (
        <button
          key={c.label}
          type="button"
          onClick={() => go(c.tab)}
          className="rounded-[22px] p-6 text-left shadow-[0_10px_26px_rgba(20,21,17,0.08)] transition hover:-translate-y-0.5"
          style={{ backgroundColor: c.bg }}
        >
          <span className="block text-[36px] font-extrabold leading-none tabular text-[#111]">
            {stats ? c.value : "..."}
          </span>
          <span className="mt-2 block text-[13px] font-bold uppercase tracking-wide text-[#3f4438]">{c.label}</span>
        </button>
      ))}
    </div>
  );
}

// Toggle-chip picker for one slug registry (categories or tags) in the
// post editor. Selected slugs not present in the registry stay visible
// as "(unregistered)" chips so saving a post never silently drops one.
function SlugPicker({ title, items, selected, onToggle, go, manageTab, manageLabel, emptyText, noteText }) {
  return (
    <div className="mt-5">
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <span className={labelCls}>{title}</span>
        {go && (
          <button type="button" className={btnGhost} onClick={() => go(manageTab)}>
            <Plus size={13} aria-hidden /> {manageLabel}
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => {
          const active = selected.includes(item.slug);
          return (
            <button
              key={item.slug}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(item.slug)}
              className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-bold transition ${
                active
                  ? "bg-[#111] text-white shadow-[0_6px_16px_rgba(0,0,0,0.25)]"
                  : "border border-[#E2DDCE] bg-white text-[#55584E] hover:border-[#111] hover:text-[#111]"
              }`}
            >
              {item.name_en}
              {item.name_my ? (
                <>
                  {" · "}
                  <span lang="my">{item.name_my}</span>
                </>
              ) : null}
            </button>
          );
        })}
        {selected
          .filter((slug) => !items.some((item) => item.slug === slug))
          .map((slug) => (
            <button
              key={slug}
              type="button"
              aria-pressed={true}
              onClick={() => onToggle(slug)}
              className="rounded-full bg-[#111] px-3.5 py-1.5 text-[12.5px] font-bold text-white shadow-[0_6px_16px_rgba(0,0,0,0.25)] transition"
              title="This slug is not in the registry; click to remove it from the post"
            >
              {slug} (unregistered)
            </button>
          ))}
      </div>
      <p className="mt-2 text-[12.5px] leading-relaxed text-[#7A7D6F]">{items.length === 0 ? emptyText : noteText}</p>
    </div>
  );
}

function PostsManager({ supabase, go }) {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tagsRegistry, setTagsRegistry] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null = list, object = form
  const [formOrigin, setFormOrigin] = useState(null); // values as loaded, for Discard draft
  const [draftRestored, setDraftRestored] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("posts")
      .select("id, slug, title, summary, content, title_my, summary_my, content_my, categories, tags, status, published_at, view_count, created_at")
      .order("created_at", { ascending: false });
    setPosts(data || []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    (async () => {
      const [catsRes, tagsRes] = await Promise.all([
        supabase.from("categories").select("id, slug, name_en, name_my").order("name_en", { ascending: true }),
        supabase.from("tags").select("id, slug, name_en, name_my").order("name_en", { ascending: true }),
      ]);
      setCategories(catsRes.data || []);
      setTagsRegistry(tagsRes.data || []);
    })();
  }, [supabase]);

  // Draft safety: the in-progress form autosaves to localStorage on
  // this device (keyed by post id, or "new"), is offered back when the
  // same form reopens with different values, and is cleared on a
  // successful save or an explicit discard.
  const draftKey = (id) => `blog-admin-draft:${id ?? "new"}`;

  function openForm(base) {
    setError("");
    let initial = base;
    let restored = false;
    try {
      const raw = window.localStorage.getItem(draftKey(base.id));
      if (raw) {
        const draft = JSON.parse(raw);
        if (draft && typeof draft === "object" && JSON.stringify(draft) !== JSON.stringify(base)) {
          initial = { ...base, ...draft };
          restored = true;
        }
      }
    } catch {
      /* storage unavailable: just open the loaded values */
    }
    setFormOrigin(base);
    setEditing(initial);
    setDraftRestored(restored);
  }

  function closeForm() {
    setEditing(null);
    setFormOrigin(null);
    setDraftRestored(false);
  }

  function discardDraft() {
    if (!editing) return;
    try {
      window.localStorage.removeItem(draftKey(editing.id));
    } catch {
      /* ignore */
    }
    if (formOrigin) setEditing(formOrigin);
    setDraftRestored(false);
  }

  useEffect(() => {
    if (!editing) return;
    const timer = setTimeout(() => {
      try {
        if (formOrigin && JSON.stringify(editing) === JSON.stringify(formOrigin)) {
          window.localStorage.removeItem(draftKey(editing.id));
        } else {
          window.localStorage.setItem(draftKey(editing.id), JSON.stringify(editing));
        }
      } catch {
        /* storage full/blocked: draft safety is best-effort */
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [editing, formOrigin]);

  function toggleSlug(field, slug) {
    setEditing((current) => {
      if (!current) return current;
      const list = current[field].includes(slug)
        ? current[field].filter((t) => t !== slug)
        : [...current[field], slug];
      return { ...current, [field]: list };
    });
  }

  function startEdit(post) {
    openForm({
      id: post.id,
      slug: post.slug,
      title: post.title || "",
      summary: post.summary || "",
      content: post.content || "",
      title_my: post.title_my || "",
      summary_my: post.summary_my || "",
      content_my: post.content_my || "",
      categories: [...(post.categories || [])],
      tags: [...(post.tags || [])],
      status: post.status,
      published_at: post.published_at ? String(post.published_at).slice(0, 16) : "",
    });
  }

  async function handleSave(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const slug = editing.slug.trim() || slugify(editing.title || editing.title_my);
    const payload = {
      slug,
      title: editing.title.trim(),
      summary: editing.summary,
      content: editing.content,
      title_my: editing.title_my.trim() || null,
      summary_my: editing.summary_my,
      content_my: editing.content_my,
      categories: editing.categories,
      tags: editing.tags,
      status: editing.status,
      published_at: editing.published_at ? new Date(editing.published_at).toISOString() : null,
    };
    const result = editing.id
      ? await supabase.from("posts").update(payload).eq("id", editing.id)
      : await supabase.from("posts").insert(payload);
    setBusy(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    try {
      window.localStorage.removeItem(draftKey(editing.id));
    } catch {
      /* ignore */
    }
    closeForm();
    load();
  }

  async function handleDelete(post) {
    if (!window.confirm(`Delete "${post.title || post.title_my || post.slug}" permanently?`)) return;
    await supabase.from("posts").delete().eq("id", post.id);
    load();
  }

  const langSections = [
    {
      key: "en",
      heading: "English",
      titleField: "title",
      contentField: "content",
      bg: "#BFE3F5",
      editorLang: "en",
      titlePlaceholder: "Post title",
      editorPlaceholder: "Write in Markdown...\n\n## A heading\n\nYour words here.",
    },
    {
      key: "my",
      heading: "မြန်မာ · Burmese",
      titleField: "title_my",
      contentField: "content_my",
      bg: "#F5B8D0",
      editorLang: "my",
      titlePlaceholder: "ခေါင်းစဉ်",
      editorPlaceholder: "Markdown နဲ့ ဒီမှာ ရေးပါ...",
    },
  ];

  if (editing) {
    return (
      <form onSubmit={handleSave}>
        <h2 className="text-[22px] font-extrabold text-[#111]">{editing.id ? "Edit post" : "New post"}</h2>
        <p className="mt-1 max-w-xl text-[13.5px] leading-relaxed text-[#55584E]">
          One post, two language versions; a version only appears on the site when its content is non-empty.
          Write in Markdown with the toolbar or shortcuts; the preview renders like the published article.
          Drafts autosave on this device as you type.
        </p>

        {draftRestored && (
          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-[16px] border border-[#E3D44A] bg-[#FFF3B0]/70 px-4 py-3">
            <p className="text-[13px] font-semibold leading-relaxed text-[#55584E]">
              Draft restored: unsaved changes from your last visit on this device.
            </p>
            <button type="button" className={btnGhost} onClick={discardDraft}>
              Discard draft
            </button>
          </div>
        )}

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
          {/* Main writing column: one card per language version. */}
          <div className="min-w-0 space-y-6">
            {langSections.map((section) => {
              const isMySection = section.key === "my";
              return (
                <fieldset key={section.key} className={cardCls} lang={isMySection ? "my" : undefined}>
                  <legend
                    className="rounded-full px-3.5 py-1.5 text-[12.5px] font-extrabold uppercase tracking-wide text-[#111]"
                    style={{ backgroundColor: section.bg }}
                  >
                    {section.heading}
                  </legend>
                  <label className="block">
                    <span className={labelCls}>Title</span>
                    <input
                      value={editing[section.titleField]}
                      onChange={(e) => setEditing({ ...editing, [section.titleField]: e.target.value })}
                      className={`${inputCls} px-4 py-3 text-[20px] font-extrabold tracking-[-0.01em]`}
                      placeholder={section.titlePlaceholder}
                    />
                  </label>
                  <div className="mt-5">
                    <span className={labelCls}>Content</span>
                    <MarkdownEditor
                      value={editing[section.contentField]}
                      onChange={(next) => setEditing({ ...editing, [section.contentField]: next })}
                      lang={section.editorLang}
                      rows={18}
                      placeholder={section.editorPlaceholder}
                    />
                  </div>
                </fieldset>
              );
            })}
          </div>

          {/* Publishing sidebar: sticky, holds everything that is not prose. */}
          <aside className="space-y-5 lg:sticky lg:top-6">
            <div className={cardCls}>
              <h3 className="text-[15px] font-extrabold text-[#111]">Publish</h3>
              <button type="submit" disabled={busy} className={`${btnDark} mt-4 w-full justify-center`}>
                <Check size={15} aria-hidden /> {busy ? "Saving..." : editing.id ? "Save post" : "Create post"}
              </button>
              <button type="button" className={`${btnGhost} mt-2.5 w-full justify-center`} onClick={closeForm}>
                Cancel
              </button>
              {error && (
                <p className="mt-3 text-[13.5px] font-semibold text-[#B3261E]" role="alert">
                  {error}
                </p>
              )}
              <div className="mt-5 space-y-4 border-t border-dashed border-[#E2DDCE] pt-5">
                <label className="block">
                  <span className={labelCls}>Status</span>
                  <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })} className={inputCls}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </label>
                <label className="block">
                  <span className={labelCls}>Published at</span>
                  <input type="datetime-local" value={editing.published_at} onChange={(e) => setEditing({ ...editing, published_at: e.target.value })} className={inputCls} />
                </label>
                <label className="block">
                  <span className={labelCls}>Slug</span>
                  <input value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} className={`${inputCls} font-mono`} placeholder="auto from title" />
                  <span className="mt-1.5 block font-mono text-[11.5px] text-[#7A7D6F]">/article/{editing.slug || "..."}</span>
                </label>
              </div>
            </div>

            <div className={cardCls}>
              <h3 className="text-[15px] font-extrabold text-[#111]">Summaries</h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#7A7D6F]">
                Short teasers shown on post cards and in search results.
              </p>
              <label className="mt-4 block">
                <span className={labelCls}>Summary (English)</span>
                <textarea value={editing.summary} onChange={(e) => setEditing({ ...editing, summary: e.target.value })} rows={3} className={inputCls} />
              </label>
              <label className="mt-4 block">
                <span className={labelCls}>Summary (Burmese)</span>
                <textarea value={editing.summary_my} onChange={(e) => setEditing({ ...editing, summary_my: e.target.value })} rows={3} className={inputCls} lang="my" />
              </label>
            </div>

            <div className={cardCls}>
              <h3 className="text-[15px] font-extrabold text-[#111]">Categories &amp; tags</h3>
              <SlugPicker
                title="Categories"
                items={categories}
                selected={editing.categories}
                onToggle={(slug) => toggleSlug("categories", slug)}
                go={go}
                manageTab="categories"
                manageLabel="Manage categories"
                emptyText="No categories loaded. Add some in the Categories tab, then come back."
                noteText="Tap to add or remove. Categories live in the database (Categories tab), not in the post."
              />
              <SlugPicker
                title="Tags"
                items={tagsRegistry}
                selected={editing.tags}
                onToggle={(slug) => toggleSlug("tags", slug)}
                go={go}
                manageTab="tags"
                manageLabel="Manage tags"
                emptyText="No tags loaded. Add some in the Tags tab, then come back."
                noteText="Tap to add or remove. Tags live in the database (Tags tab), separate from categories."
              />
            </div>
          </aside>
        </div>
      </form>
    );
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-[14px] font-semibold text-[#55584E]">
          {loading ? "Loading..." : `${posts.length} ${posts.length === 1 ? "post" : "posts"}`}
        </p>
        <button type="button" className={btnDark} onClick={() => openForm({ ...EMPTY_POST, categories: [], tags: [] })}>
          <Plus size={15} aria-hidden /> New post
        </button>
      </div>
      <div className="space-y-3">
        {posts.map((post) => (
          <div key={post.id} className="flex flex-wrap items-center gap-3 rounded-[18px] border border-[#E2DDCE] bg-white px-5 py-4 shadow-[0_6px_18px_rgba(20,21,17,0.05)]">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15.5px] font-extrabold text-[#111]" lang={!post.title && post.title_my ? "my" : undefined}>
                {post.title || post.title_my || post.slug}
              </p>
              <p className="mt-0.5 font-mono text-[12px] text-[#7A7D6F]">
                /article/{post.slug} · {post.view_count ?? 0} views
              </p>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${post.status === "published" ? "bg-[#C8F0D8] text-[#111]" : "bg-[#FFF3B0] text-[#111]"}`}>
              {post.status}
            </span>
            {post.content?.trim() && (
              <span className="rounded-full bg-[#111] px-2.5 py-1 text-[11px] font-bold text-white">EN</span>
            )}
            {post.content_my?.trim() && (
              <span lang="my" className="rounded-full bg-[#111] px-2.5 py-1 text-[11px] font-bold text-white">မြန်မာ</span>
            )}
            <button type="button" className={btnGhost} onClick={() => startEdit(post)}>
              <Pencil size={13} aria-hidden /> Edit
            </button>
            <button type="button" className={btnGhost} onClick={() => handleDelete(post)}>
              <Trash2 size={13} aria-hidden /> Delete
            </button>
          </div>
        ))}
        {!loading && posts.length === 0 && <p className="text-[14px] text-[#7A7D6F]">No posts in the database yet.</p>}
      </div>
    </div>
  );
}

// One slug registry manager, used for both public.categories and
// public.tags: list, create (slug auto-derived from the English name
// unless typed), edit names, delete. Deleting an entry never touches
// posts; a post that references the slug just shows the slug as-is.
function RegistryManager({ supabase, table, singular, plural, intro }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState({ slug: "", name_en: "", name_my: "" });
  const [slugTouched, setSlugTouched] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editNames, setEditNames] = useState({ name_en: "", name_my: "" });

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: loadError } = await supabase
      .from(table)
      .select("id, slug, name_en, name_my, created_at")
      .order("name_en", { ascending: true });
    if (loadError) setError(loadError.message);
    setEntries(data || []);
    setLoading(false);
  }, [supabase, table]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const slug = (draft.slug.trim() || slugify(draft.name_en)).toLowerCase();
    if (!slug || !draft.name_en.trim()) {
      setBusy(false);
      setError(`A ${singular} needs at least an English name (the slug is derived from it).`);
      return;
    }
    const { error: insertError } = await supabase
      .from(table)
      .insert({ slug, name_en: draft.name_en.trim(), name_my: draft.name_my.trim() });
    setBusy(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setDraft({ slug: "", name_en: "", name_my: "" });
    setSlugTouched(false);
    load();
  }

  function startEditNames(entry) {
    setError("");
    setEditId(entry.id);
    setEditNames({ name_en: entry.name_en || "", name_my: entry.name_my || "" });
  }

  async function handleSaveNames(entry) {
    if (!editNames.name_en.trim()) {
      setError("The English name cannot be empty.");
      return;
    }
    setBusy(true);
    setError("");
    const { error: updateError } = await supabase
      .from(table)
      .update({ name_en: editNames.name_en.trim(), name_my: editNames.name_my.trim() })
      .eq("id", entry.id);
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setEditId(null);
    load();
  }

  async function handleDelete(entry) {
    if (
      !window.confirm(
        `Delete the ${singular} "${entry.name_en}" (${entry.slug})?\n\nPosts that use this slug keep it as plain text and stay published; only the registered name goes away.`
      )
    )
      return;
    setError("");
    const { error: deleteError } = await supabase.from(table).delete().eq("id", entry.id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    load();
  }

  return (
    <div>
      <form onSubmit={handleCreate} className={cardCls}>
        <h2 className="text-[17px] font-extrabold capitalize text-[#111]">New {singular}</h2>
        <p className="mt-1 text-[13.5px] leading-relaxed text-[#55584E]">{intro}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className={labelCls}>Name (English)</span>
            <input
              value={draft.name_en}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  name_en: e.target.value,
                  slug: slugTouched ? draft.slug : slugify(e.target.value),
                })
              }
              className={inputCls}
              placeholder="Web Development"
            />
          </label>
          <label className="block">
            <span className={labelCls}>Name (Burmese, optional)</span>
            <input
              value={draft.name_my}
              onChange={(e) => setDraft({ ...draft, name_my: e.target.value })}
              className={inputCls}
              lang="my"
            />
          </label>
          <label className="block">
            <span className={labelCls}>Slug</span>
            <input
              value={draft.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setDraft({ ...draft, slug: e.target.value });
              }}
              className={`${inputCls} font-mono`}
              placeholder="auto from name"
            />
          </label>
        </div>
        {error && (
          <p className="mt-3 text-[13.5px] font-semibold text-[#B3261E]" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className={`${btnDark} mt-5`}>
          <Plus size={15} aria-hidden /> {busy ? "Adding..." : `Add ${singular}`}
        </button>
      </form>

      <p className="mb-3 mt-8 text-[14px] font-semibold text-[#55584E]">
        {loading ? "Loading..." : `${entries.length} ${entries.length === 1 ? singular : plural}`}
      </p>
      <div className="space-y-3">
        {entries.map((entry) => (
          <div key={entry.id} className="rounded-[18px] border border-[#E2DDCE] bg-white px-5 py-4 shadow-[0_6px_18px_rgba(20,21,17,0.05)]">
            {editId === entry.id ? (
              <div className="flex flex-wrap items-end gap-3">
                <label className="block min-w-[180px] flex-1">
                  <span className={labelCls}>Name (English)</span>
                  <input
                    value={editNames.name_en}
                    onChange={(e) => setEditNames({ ...editNames, name_en: e.target.value })}
                    className={inputCls}
                  />
                </label>
                <label className="block min-w-[180px] flex-1">
                  <span className={labelCls}>Name (Burmese)</span>
                  <input
                    value={editNames.name_my}
                    onChange={(e) => setEditNames({ ...editNames, name_my: e.target.value })}
                    className={inputCls}
                    lang="my"
                  />
                </label>
                <span className="pb-2.5 font-mono text-[12px] text-[#7A7D6F]">/{entry.slug}</span>
                <button type="button" disabled={busy} className={btnGhost} onClick={() => handleSaveNames(entry)}>
                  <Check size={13} aria-hidden /> Save
                </button>
                <button type="button" className={btnGhost} onClick={() => setEditId(null)}>
                  Cancel
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15.5px] font-extrabold text-[#111]">
                    {entry.name_en}
                    {entry.name_my ? (
                      <>
                        {" · "}
                        <span lang="my" className="font-bold text-[#55584E]">{entry.name_my}</span>
                      </>
                    ) : null}
                  </p>
                  <p className="mt-0.5 font-mono text-[12px] text-[#7A7D6F]">slug: {entry.slug}</p>
                </div>
                <button type="button" className={btnGhost} onClick={() => startEditNames(entry)}>
                  <Pencil size={13} aria-hidden /> Edit names
                </button>
                <button type="button" className={btnGhost} onClick={() => handleDelete(entry)}>
                  <Trash2 size={13} aria-hidden /> Delete
                </button>
              </div>
            )}
          </div>
        ))}
        {!loading && entries.length === 0 && (
          <p className="text-[14px] text-[#7A7D6F]">No {plural} in the database yet. Add the first one above.</p>
        )}
      </div>
    </div>
  );
}

function CommentsManager({ supabase }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("comments")
      .select("id, author_name, body, status, created_at, posts ( title, slug )")
      .order("created_at", { ascending: false });
    setComments(data || []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(comment, status) {
    await supabase.from("comments").update({ status }).eq("id", comment.id);
    load();
  }

  async function remove(comment) {
    if (!window.confirm("Delete this comment permanently?")) return;
    await supabase.from("comments").delete().eq("id", comment.id);
    load();
  }

  const groups = [
    { status: "pending", title: "Waiting for approval", bg: "#FFF3B0" },
    { status: "approved", title: "Approved (live)", bg: "#C8F0D8" },
    { status: "hidden", title: "Hidden", bg: "#ECE8DC" },
  ];

  return (
    <div className="space-y-8">
      {loading && <p className="text-[14px] text-[#7A7D6F]">Loading comments...</p>}
      {groups.map((group) => {
        const items = comments.filter((c) => c.status === group.status);
        return (
          <section key={group.status}>
            <h2 className="mb-3 flex items-center gap-2 text-[16px] font-extrabold text-[#111]">
              <span className="rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide" style={{ backgroundColor: group.bg }}>
                {items.length}
              </span>
              {group.title}
            </h2>
            {items.length === 0 ? (
              <p className="text-[13.5px] text-[#7A7D6F]">None.</p>
            ) : (
              <ul className="space-y-3">
                {items.map((c) => (
                  <li key={c.id} className="rounded-[18px] border border-[#E2DDCE] bg-white px-5 py-4 shadow-[0_6px_18px_rgba(20,21,17,0.05)]">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="text-[14.5px] font-extrabold text-[#111]">{c.author_name}</span>
                      <span className="text-[12.5px] text-[#7A7D6F]">
                        on {c.posts?.title || "a deleted post"} · {String(c.created_at).slice(0, 10)}
                      </span>
                    </div>
                    <p className="mt-1.5 whitespace-pre-wrap text-[14.5px] leading-relaxed text-[#3f4438]">{c.body}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {c.status !== "approved" && (
                        <button type="button" className={btnGhost} onClick={() => setStatus(c, "approved")}>
                          <Check size={13} aria-hidden /> Approve
                        </button>
                      )}
                      {c.status !== "hidden" && (
                        <button type="button" className={btnGhost} onClick={() => setStatus(c, "hidden")}>
                          <EyeOff size={13} aria-hidden /> Hide
                        </button>
                      )}
                      <button type="button" className={btnGhost} onClick={() => remove(c)}>
                        <Trash2 size={13} aria-hidden /> Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}

function Subscribers({ supabase }) {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("newsletter_subscribers")
        .select("id, email, created_at, unsubscribed_at")
        .order("created_at", { ascending: false });
      setSubs(data || []);
      setLoading(false);
    })();
  }, [supabase]);

  return (
    <div className={cardCls}>
      <h2 className="text-[17px] font-extrabold text-[#111]">
        {loading ? "Loading..." : `${subs.length} ${subs.length === 1 ? "subscriber" : "subscribers"}`}
      </h2>
      <ul className="mt-4 divide-y divide-dashed divide-[#E2DDCE]">
        {subs.map((s) => (
          <li key={s.id} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
            <span className="text-[14.5px] font-semibold text-[#141511]">{s.email}</span>
            <span className="font-mono text-[12px] text-[#7A7D6F]">
              {String(s.created_at).slice(0, 10)}
              {s.unsubscribed_at ? " · unsubscribed" : ""}
            </span>
          </li>
        ))}
      </ul>
      {!loading && subs.length === 0 && <p className="mt-2 text-[14px] text-[#7A7D6F]">No subscribers yet.</p>}
    </div>
  );
}
