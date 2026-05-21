"use client";
import { useState } from "react";
import { Plus, Edit2, Trash2, Eye, Search, X } from "lucide-react";
import { toast } from "sonner";
import { BLOG_POSTS, type BlogPost } from "@/lib/blog";

// ─── Types ────────────────────────────────────────────────────────────────────

type Status = "PUBLISHED" | "DRAFT";

interface PostRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  status: Status;
  date: string;
  readTime: string;
}

type ModalMode = "new" | "edit" | null;

interface FormState {
  title: string;
  slug: string;
  category: string;
  status: Status;
  excerpt: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const CATEGORIES = ["Travel", "Tips", "Events", "Corporate", "Romance", "Food", "Lifestyle", "Experiences", "Guide"];
const SC: Record<Status, { bg: string; text: string }> = {
  PUBLISHED: { bg: "rgba(16,185,129,0.15)", text: "#34d399" },
  DRAFT: { bg: "rgba(100,116,139,0.15)", text: "#94a3b8" },
};

function slugify(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function mapPost(p: BlogPost, index: number): PostRow {
  return {
    id: String(index + 1),
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    category: p.category,
    status: "PUBLISHED",
    date: p.publishedAt,
    readTime: p.readTime,
  };
}

const INITIAL_ROWS: PostRow[] = BLOG_POSTS.map(mapPost);

const EMPTY_FORM: FormState = {
  title: "",
  slug: "",
  category: "Travel",
  status: "DRAFT",
  excerpt: "",
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label
      className="block text-[11px] font-medium mb-1.5 tracking-wide"
      style={{ color: "rgba(255,255,255,0.45)", fontFamily: "var(--font-inter)" }}
    >
      {children}
      {required && <span className="ml-0.5" style={{ color: "#f87171" }}>*</span>}
    </label>
  );
}

const inputCls =
  "w-full px-3 py-2.5 rounded-xl text-[13px] outline-none transition-colors";
const inputStyle = {
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.1)",
  color: "rgba(255,255,255,0.85)",
  fontFamily: "var(--font-inter)",
};
const inputFocusStyle = {
  border: "1px solid rgba(201,169,110,0.4)",
};

function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={inputCls}
      style={focused ? { ...inputStyle, ...inputFocusStyle } : inputStyle}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    />
  );
}

function SelectInput({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  const [focused, setFocused] = useState(false);
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={inputCls}
      style={focused ? { ...inputStyle, ...inputFocusStyle } : inputStyle}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      {options.map((o) => (
        <option key={o} value={o} style={{ background: "#1a1a2e" }}>
          {o}
        </option>
      ))}
    </select>
  );
}

function TextareaInput({
  value,
  onChange,
  maxLength,
  rows = 3,
}: {
  value: string;
  onChange: (v: string) => void;
  maxLength?: number;
  rows?: number;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        maxLength={maxLength}
        className={inputCls + " resize-none"}
        style={focused ? { ...inputStyle, ...inputFocusStyle } : inputStyle}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {maxLength && (
        <p
          className="text-right text-[11px] mt-1"
          style={{ color: value.length > maxLength * 0.9 ? "#f87171" : "rgba(255,255,255,0.25)", fontFamily: "var(--font-inter)" }}
        >
          {value.length}/{maxLength}
        </p>
      )}
    </div>
  );
}

// ─── Post Modal ───────────────────────────────────────────────────────────────

function PostModal({
  mode,
  form,
  setForm,
  onClose,
  onSave,
}: {
  mode: ModalMode;
  form: FormState;
  setForm: React.Dispatch<React.SetStateAction<FormState>>;
  onClose: () => void;
  onSave: () => void;
}) {
  if (!mode) return null;

  const isNew = mode === "new";

  function handleTitleChange(v: string) {
    setForm((f) => ({
      ...f,
      title: v,
      // Auto-generate slug only for new posts while slug hasn't been manually edited
      slug: isNew ? slugify(v) : f.slug,
    }));
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-lg rounded-2xl p-6 space-y-5 relative max-h-[90vh] overflow-y-auto"
        style={{
          background: "rgba(15,15,25,0.98)",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p
              className="text-[10px] tracking-[0.2em] uppercase mb-0.5"
              style={{ color: "rgba(201,169,110,0.6)", fontFamily: "var(--font-inter)" }}
            >
              {isNew ? "Create" : "Edit"}
            </p>
            <h2
              className="text-white"
              style={{ fontFamily: "var(--font-cormorant)", fontSize: "22px", fontWeight: 300 }}
            >
              {isNew ? "New Post" : "Edit Post"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <X size={14} style={{ color: "rgba(255,255,255,0.4)" }} />
          </button>
        </div>

        {/* Fields */}
        <div className="space-y-4">
          <div>
            <FieldLabel required>Title</FieldLabel>
            <TextInput
              value={form.title}
              onChange={handleTitleChange}
              placeholder="e.g. Top 5 Yacht Experiences in Goa"
            />
          </div>

          <div>
            <FieldLabel required>Slug</FieldLabel>
            <TextInput
              value={form.slug}
              onChange={(v) => setForm((f) => ({ ...f, slug: slugify(v) }))}
              placeholder="auto-generated-from-title"
            />
            <p
              className="text-[11px] mt-1"
              style={{ color: "rgba(255,255,255,0.2)", fontFamily: "var(--font-inter)" }}
            >
              URL: /blog/{form.slug || "your-slug-here"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel>Category</FieldLabel>
              <SelectInput
                value={form.category}
                onChange={(v) => setForm((f) => ({ ...f, category: v }))}
                options={CATEGORIES}
              />
            </div>
            <div>
              <FieldLabel>Status</FieldLabel>
              <SelectInput
                value={form.status}
                onChange={(v) => setForm((f) => ({ ...f, status: v as Status }))}
                options={["PUBLISHED", "DRAFT"]}
              />
            </div>
          </div>

          <div>
            <FieldLabel>Description / Excerpt</FieldLabel>
            <TextareaInput
              value={form.excerpt}
              onChange={(v) => setForm((f) => ({ ...f, excerpt: v }))}
              maxLength={200}
              rows={3}
            />
          </div>
        </div>

        {/* Code note */}
        <div
          className="flex gap-3 p-3 rounded-xl text-[11px] leading-relaxed"
          style={{
            background: "rgba(201,169,110,0.06)",
            border: "1px solid rgba(201,169,110,0.15)",
            color: "rgba(201,169,110,0.7)",
            fontFamily: "var(--font-inter)",
          }}
        >
          <span className="shrink-0">📝</span>
          <span>
            Full post content is managed in <code className="font-mono" style={{ color: "#c9a96e" }}>lib/blog.ts</code> — publish to code when ready.
          </span>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end pt-1">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-[12px] font-medium transition-colors hover:bg-white/5"
            style={{ color: "rgba(255,255,255,0.4)", fontFamily: "var(--font-inter)" }}
          >
            Cancel
          </button>
          <button
            onClick={onSave}
            className="px-5 py-2 rounded-xl text-[12px] font-medium transition-colors"
            style={{
              background: "rgba(201,169,110,0.15)",
              border: "1px solid rgba(201,169,110,0.3)",
              color: "#c9a96e",
              fontFamily: "var(--font-inter)",
            }}
          >
            {isNew ? "Create Post" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function BlogPage() {
  const [posts, setPosts] = useState<PostRow[]>(INITIAL_ROWS);
  const [search, setSearch] = useState("");
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [editTarget, setEditTarget] = useState<PostRow | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = posts.filter(
    (p) => !search || p.title.toLowerCase().includes(search.toLowerCase())
  );

  // ── New Post ──
  function openNew() {
    setForm(EMPTY_FORM);
    setEditTarget(null);
    setModalMode("new");
  }

  // ── Edit ──
  function openEdit(p: PostRow) {
    setForm({
      title: p.title,
      slug: p.slug,
      category: p.category,
      status: p.status,
      excerpt: p.excerpt,
    });
    setEditTarget(p);
    setModalMode("edit");
  }

  // ── Save (create / update) ──
  function handleSave() {
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!form.slug.trim()) {
      toast.error("Slug is required");
      return;
    }

    if (modalMode === "new") {
      const newPost: PostRow = {
        id: String(Date.now()),
        slug: form.slug,
        title: form.title,
        excerpt: form.excerpt,
        category: form.category,
        status: form.status,
        date: new Date().toISOString().split("T")[0],
        readTime: "",
      };
      setPosts((prev) => [newPost, ...prev]);
      toast.success("Post created — add full content to lib/blog.ts to publish");
    } else if (modalMode === "edit" && editTarget) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === editTarget.id
            ? { ...p, title: form.title, slug: form.slug, category: form.category, status: form.status, excerpt: form.excerpt }
            : p
        )
      );
      toast.success("Post updated");
    }

    setModalMode(null);
    setEditTarget(null);
  }

  function handleClose() {
    setModalMode(null);
    setEditTarget(null);
  }

  // ── View ──
  function handleView(p: PostRow) {
    window.open("/blog/" + p.slug, "_blank");
  }

  // ── Delete (2-click) ──
  function handleDeleteClick(id: string) {
    if (confirmDeleteId === id) {
      setPosts((prev) => prev.filter((p) => p.id !== id));
      setConfirmDeleteId(null);
      toast.success("Post removed from this session");
    } else {
      setConfirmDeleteId(id);
      // Auto-cancel confirm after 3 s
      setTimeout(() => setConfirmDeleteId((cur) => (cur === id ? null : cur)), 3000);
    }
  }

  const published = posts.filter((p) => p.status === "PUBLISHED").length;
  const drafts = posts.filter((p) => p.status === "DRAFT").length;

  return (
    <>
      <div className="space-y-5 pb-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p
              className="text-[11px] tracking-[0.2em] uppercase mb-1"
              style={{ color: "rgba(201,169,110,0.6)", fontFamily: "var(--font-inter)" }}
            >
              Content
            </p>
            <h1
              className="text-white"
              style={{ fontFamily: "var(--font-cormorant)", fontSize: "26px", fontWeight: 300 }}
            >
              Blog Manager
            </h1>
            <p
              className="text-[13px] mt-1"
              style={{ color: "rgba(255,255,255,0.35)", fontFamily: "var(--font-inter)" }}
            >
              {published} published · {drafts} drafts
            </p>
          </div>
          <button
            onClick={openNew}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[12px] font-medium transition-colors hover:bg-[rgba(201,169,110,0.2)]"
            style={{
              background: "rgba(201,169,110,0.15)",
              border: "1px solid rgba(201,169,110,0.3)",
              color: "#c9a96e",
              fontFamily: "var(--font-inter)",
            }}
          >
            <Plus size={14} /> New Post
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: "rgba(255,255,255,0.25)" }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search posts..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl text-[13px] outline-none"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.8)",
              fontFamily: "var(--font-inter)",
            }}
          />
        </div>

        {/* List */}
        <div className="space-y-3">
          {filtered.length === 0 && (
            <p
              className="text-center py-10 text-[13px]"
              style={{ color: "rgba(255,255,255,0.25)", fontFamily: "var(--font-inter)" }}
            >
              No posts found.
            </p>
          )}
          {filtered.map((p) => {
            const isConfirmingDelete = confirmDeleteId === p.id;
            return (
              <div
                key={p.id}
                className="group flex items-center gap-4 p-4 rounded-2xl transition-all"
                style={{
                  background: isConfirmingDelete
                    ? "rgba(239,68,68,0.04)"
                    : "rgba(255,255,255,0.02)",
                  border: isConfirmingDelete
                    ? "1px solid rgba(239,68,68,0.2)"
                    : "1px solid rgba(255,255,255,0.05)",
                }}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <span
                      className="px-2 py-0.5 rounded text-[10px] font-medium"
                      style={{
                        background: SC[p.status].bg,
                        color: SC[p.status].text,
                        fontFamily: "var(--font-inter)",
                      }}
                    >
                      {p.status}
                    </span>
                    <span
                      className="text-[11px]"
                      style={{ color: "rgba(255,255,255,0.25)", fontFamily: "var(--font-inter)" }}
                    >
                      {p.category}
                    </span>
                  </div>
                  <h3
                    className="text-white font-medium truncate"
                    style={{ fontFamily: "var(--font-inter)", fontSize: "14px" }}
                  >
                    {p.title}
                  </h3>
                  <p
                    className="text-[11px] mt-1"
                    style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}
                  >
                    {p.date}
                    {p.readTime ? ` · ${p.readTime}` : ""}
                  </p>
                </div>

                {/* Action buttons */}
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  {/* View */}
                  <button
                    onClick={() => handleView(p)}
                    title="View live post"
                    className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors"
                  >
                    <Eye size={13} style={{ color: "#c9a96e" }} />
                  </button>

                  {/* Edit */}
                  <button
                    onClick={() => { setConfirmDeleteId(null); openEdit(p); }}
                    title="Edit post"
                    className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors"
                  >
                    <Edit2 size={13} style={{ color: "rgba(255,255,255,0.4)" }} />
                  </button>

                  {/* Delete (2-click confirm) */}
                  {isConfirmingDelete ? (
                    <button
                      onClick={() => handleDeleteClick(p.id)}
                      title="Click again to confirm delete"
                      className="h-8 px-2.5 rounded-lg flex items-center gap-1.5 text-[11px] font-medium transition-colors"
                      style={{
                        background: "rgba(239,68,68,0.15)",
                        border: "1px solid rgba(239,68,68,0.3)",
                        color: "#f87171",
                        fontFamily: "var(--font-inter)",
                      }}
                    >
                      <Trash2 size={11} />
                      Confirm
                    </button>
                  ) : (
                    <button
                      onClick={() => handleDeleteClick(p.id)}
                      title="Delete post"
                      className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 size={13} style={{ color: "#f87171" }} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal */}
      <PostModal
        mode={modalMode}
        form={form}
        setForm={setForm}
        onClose={handleClose}
        onSave={handleSave}
      />
    </>
  );
}
