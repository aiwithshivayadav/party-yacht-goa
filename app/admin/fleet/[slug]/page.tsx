"use client";

import { useState, use, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Save, Plus, Trash2, Upload, Eye, Loader2, X } from "lucide-react";
import { toast } from "sonner";

const OCCASIONS = [
  "Sunset Cruise", "Birthday Party", "DJ Night", "Corporate", "Couple Date",
  "Proposal", "Bachelor Party", "Anniversary", "Fireworks", "Family Trip",
];
const DURATIONS = [
  { key: "2hr",     label: "2 Hours" },
  { key: "3hr",     label: "3 Hours" },
  { key: "halfday", label: "Half Day (4hr)" },
  { key: "fullday", label: "Full Day (8hr)" },
];

const inputStyle: React.CSSProperties = {
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.08)",
  color: "rgba(255,255,255,0.8)",
  fontFamily: "var(--font-inter)",
  fontSize: "13px",
};

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[11px] mb-1.5 tracking-wide" style={{ color: "rgba(255,255,255,0.4)", fontFamily: "var(--font-inter)" }}>
        {label}{required && <span style={{ color: "#c9a96e" }}> *</span>}
      </label>
      {children}
    </div>
  );
}

interface DbImage { id: string; url: string; publicId: string | null; isCover: boolean; order: number; }
interface NewImage  { url: string; publicId: string; uploading?: boolean; }

export default function EditYachtPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);

  // ── Load state ──────────────────────────────────────────────
  const [loading, setLoading]   = useState(true);
  const [notFound, setNotFound] = useState(false);

  // ── Form state ───────────────────────────────────────────────
  const [name,        setName]        = useState("");
  const [tagline,     setTagline]     = useState("");
  const [capacity,    setCapacity]    = useState("");
  const [length,      setLength]      = useState("");
  const [badge,       setBadge]       = useState("");
  const [description, setDescription] = useState("");
  const [features,    setFeatures]    = useState<string[]>(["Air Conditioning", "Sound System", "Life Jackets"]);
  const [occasions,   setOccasions]   = useState<string[]>([]);
  const [pricing,     setPricing]     = useState(DURATIONS.map((d) => ({ ...d, price: "" })));

  // ── Image state ──────────────────────────────────────────────
  const [dbImages,       setDbImages]       = useState<DbImage[]>([]);   // existing images from DB
  const [imageIdsToDelete, setImageIdsToDelete] = useState<string[]>([]); // DB image IDs queued for deletion
  const [newImages,      setNewImages]      = useState<NewImage[]>([]);  // newly uploaded images
  const [uploading,      setUploading]      = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Save state ───────────────────────────────────────────────
  const [saving, setSaving] = useState(false);
  const [saved,  setSaved]  = useState(false);

  // ── Fetch yacht from DB on mount ─────────────────────────────
  useEffect(() => {
    fetch(`/api/fleet/${slug}`)
      .then((r) => r.json())
      .then(({ yacht, error }) => {
        if (error || !yacht) { setNotFound(true); return; }

        setName(yacht.name || "");
        setTagline(yacht.tagline || "");
        setCapacity(String(yacht.capacity || ""));
        setLength(yacht.length || "");
        setBadge(yacht.badge || "");
        setDescription(yacht.description || "");
        setFeatures(
          yacht.features?.length
            ? yacht.features.map((f: { name: string }) => f.name)
            : ["Air Conditioning", "Sound System", "Life Jackets"]
        );
        setOccasions(yacht.occasions || yacht.category || []);
        setDbImages(yacht.images || []);

        // Merge DB pricing with duration slots
        const dbPricing: Record<string, number> = {};
        (yacht.pricing || []).forEach((p: { duration: string; price: number }) => {
          dbPricing[p.duration] = p.price;
        });
        setPricing(DURATIONS.map((d) => ({
          ...d,
          price: dbPricing[d.key] !== undefined ? String(dbPricing[d.key]) : "",
        })));
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  // ── Upload photos ─────────────────────────────────────────────
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not an image`);
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`${file.name} exceeds 10MB limit`);
        continue;
      }

      // Optimistic placeholder
      const placeholder: NewImage = { url: URL.createObjectURL(file), publicId: "", uploading: true };
      setNewImages((prev) => [...prev, placeholder]);

      try {
        const fd = new FormData();
        fd.append("file", file);
        const res  = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");

        // Replace placeholder with real URL
        setNewImages((prev) =>
          prev.map((img) =>
            img.url === placeholder.url
              ? { url: data.url, publicId: data.publicId, uploading: false }
              : img
          )
        );
        toast.success("Photo uploaded");
      } catch {
        setNewImages((prev) => prev.filter((img) => img.url !== placeholder.url));
        toast.error(`Failed to upload ${file.name}`);
      }
    }

    setUploading(false);
    // Reset input so same file can be re-selected
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── Queue a DB image for deletion (shown crossed-out) ─────────
  const queueDelete = (id: string) => {
    setImageIdsToDelete((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // ── Remove a just-uploaded image (not yet saved) ──────────────
  const removeNewImage = (url: string) => {
    setNewImages((prev) => prev.filter((img) => img.url !== url));
  };

  // ── Save ──────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!name.trim()) { toast.error("Yacht name is required"); return; }
    if (!capacity)    { toast.error("Capacity is required"); return; }

    setSaving(true);
    try {
      const res = await fetch(`/api/fleet/${slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          tagline,
          capacity,
          length,
          badge,
          description,
          occasions,
          pricing: pricing.map((p) => ({ key: p.key, label: p.label, price: p.price })),
          features,
          imagesToAdd:      newImages.filter((img) => !img.uploading).map(({ url, publicId }) => ({ url, publicId })),
          imageIdsToDelete,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      // Refresh DB images from the response
      if (data.yacht?.images) {
        setDbImages(data.yacht.images);
        setNewImages([]);
        setImageIdsToDelete([]);
      }

      setSaved(true);
      toast.success("Yacht saved successfully");
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  // ── Loading / Not found ───────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] gap-3">
        <Loader2 size={20} className="animate-spin" style={{ color: "#c9a96e" }} />
        <span className="text-white/50 text-sm" style={{ fontFamily: "var(--font-inter)" }}>Loading yacht…</span>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="text-5xl">⚓</div>
        <p className="text-white text-lg" style={{ fontFamily: "var(--font-cormorant)" }}>Yacht not found</p>
        <Link href="/admin/fleet" className="text-[13px]" style={{ color: "#c9a96e", fontFamily: "var(--font-inter)" }}>
          ← Back to Fleet
        </Link>
      </div>
    );
  }

  // All visible images = DB images not queued for deletion + new uploads
  const visibleDbImages = dbImages.filter((img) => !imageIdsToDelete.includes(img.id));
  const coverImage = visibleDbImages[0] || newImages[0];
  const coverSrc = coverImage?.url || `/yachts/${slug}/${slug}-1.jpeg`;

  return (
    <div className="space-y-6 pb-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/admin/fleet"
            className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors"
            style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
            <ArrowLeft size={16} style={{ color: "rgba(255,255,255,0.5)" }} />
          </Link>
          <div>
            <h1 className="text-white" style={{ fontFamily: "var(--font-cormorant)", fontSize: "24px", fontWeight: 300 }}>
              Edit — {name || slug}
            </h1>
            <p className="text-[12px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>
              Update vessel details, pricing, and gallery
            </p>
          </div>
        </div>
        <Link href={`/yachts/${slug}`} target="_blank"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-[12px]"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)", fontFamily: "var(--font-inter)" }}>
          <Eye size={13} /> Live Preview
        </Link>
      </div>

      {/* Cover preview */}
      <div className="rounded-2xl overflow-hidden relative h-52"
        style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
        <Image src={coverSrc} alt={name} fill className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-4 left-4">
          <span className="text-white text-sm font-medium" style={{ fontFamily: "var(--font-inter)" }}>Cover Photo</span>
          <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.5)", fontFamily: "var(--font-inter)" }}>
            {visibleDbImages.length + newImages.length} photo{visibleDbImages.length + newImages.length !== 1 ? "s" : ""} total
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Basic Info */}
        <div className="lg:col-span-2 rounded-2xl p-5" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
          <h3 className="text-white text-sm font-medium mb-4" style={{ fontFamily: "var(--font-inter)" }}>Basic Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Yacht Name" required>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl outline-none" style={inputStyle} />
            </Field>
            <Field label="Tagline">
              <input type="text" value={tagline} onChange={(e) => setTagline(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl outline-none" style={inputStyle} />
            </Field>
            <Field label="Guest Capacity" required>
              <input type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl outline-none" style={inputStyle} />
            </Field>
            <Field label="Vessel Length">
              <input type="text" value={length} onChange={(e) => setLength(e.target.value)}
                placeholder="e.g. 42 ft"
                className="w-full px-3 py-2.5 rounded-xl outline-none" style={inputStyle} />
            </Field>
            <Field label="Badge (optional)">
              <input type="text" value={badge} onChange={(e) => setBadge(e.target.value)}
                placeholder="e.g. Most Popular"
                className="w-full px-3 py-2.5 rounded-xl outline-none" style={inputStyle} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Description">
                <textarea value={description} onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe this yacht…" rows={3}
                  className="w-full px-3 py-2.5 rounded-xl outline-none resize-none"
                  style={{ ...inputStyle, lineHeight: "1.6" }} />
              </Field>
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="rounded-2xl p-5" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
          <h3 className="text-white text-sm font-medium mb-4" style={{ fontFamily: "var(--font-inter)" }}>Pricing (₹)</h3>
          <div className="space-y-3">
            {pricing.map((p, i) => (
              <div key={p.key} className="flex items-center gap-3">
                <label className="flex-1 text-[12px]" style={{ color: "rgba(255,255,255,0.5)", fontFamily: "var(--font-inter)" }}>{p.label}</label>
                <div className="flex items-center gap-1.5 w-36">
                  <span className="text-[13px]" style={{ color: "#c9a96e" }}>₹</span>
                  <input type="number" value={p.price}
                    onChange={(e) => setPricing((prev) => prev.map((x, j) => j === i ? { ...x, price: e.target.value } : x))}
                    placeholder="0"
                    className="w-full px-3 py-2 rounded-lg outline-none text-[13px]" style={inputStyle} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Features */}
        <div className="rounded-2xl p-5" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white text-sm font-medium" style={{ fontFamily: "var(--font-inter)" }}>Features</h3>
            <button onClick={() => setFeatures([...features, ""])}
              className="text-[12px] flex items-center gap-1"
              style={{ color: "#c9a96e", fontFamily: "var(--font-inter)" }}>
              <Plus size={12} /> Add
            </button>
          </div>
          <div className="space-y-2">
            {features.map((f, i) => (
              <div key={i} className="flex gap-2">
                <input type="text" value={f}
                  onChange={(e) => setFeatures(features.map((x, j) => j === i ? e.target.value : x))}
                  placeholder={`Feature ${i + 1}…`}
                  className="flex-1 px-3 py-2 rounded-lg outline-none text-[13px]" style={inputStyle} />
                {features.length > 1 && (
                  <button onClick={() => setFeatures(features.filter((_, j) => j !== i))}
                    className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-red-500/10">
                    <Trash2 size={12} style={{ color: "#f87171" }} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Occasions */}
        <div className="lg:col-span-2 rounded-2xl p-5" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
          <h3 className="text-white text-sm font-medium mb-4" style={{ fontFamily: "var(--font-inter)" }}>Best For (Occasions)</h3>
          <div className="flex flex-wrap gap-2">
            {OCCASIONS.map((occ) => {
              const on = occasions.includes(occ);
              return (
                <button key={occ}
                  onClick={() => setOccasions((s) => s.includes(occ) ? s.filter((x) => x !== occ) : [...s, occ])}
                  className="px-3 py-1.5 rounded-full text-[12px] transition-all"
                  style={{
                    background: on ? "rgba(201,169,110,0.15)" : "rgba(255,255,255,0.04)",
                    border: on ? "1px solid rgba(201,169,110,0.3)" : "1px solid rgba(255,255,255,0.08)",
                    color: on ? "#c9a96e" : "rgba(255,255,255,0.4)",
                    fontFamily: "var(--font-inter)",
                  }}>
                  {occ}
                </button>
              );
            })}
          </div>
        </div>

        {/* Photo Gallery */}
        <div className="lg:col-span-2 rounded-2xl p-5" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white text-sm font-medium" style={{ fontFamily: "var(--font-inter)" }}>Gallery Photos</h3>
            <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>
              {visibleDbImages.length + newImages.filter(i => !i.uploading).length} photo(s)
            </span>
          </div>

          {/* Existing DB images */}
          {(dbImages.length > 0 || newImages.length > 0) && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-4">
              {dbImages.map((img, i) => {
                const isDeleting = imageIdsToDelete.includes(img.id);
                return (
                  <div key={img.id} className="group relative rounded-xl overflow-hidden aspect-square"
                    style={{ opacity: isDeleting ? 0.35 : 1 }}>
                    <Image src={img.url} alt="" fill className="object-cover" sizes="120px" />
                    {i === 0 && !isDeleting && (
                      <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold"
                        style={{ background: "#c9a96e", color: "#08080f" }}>COVER</div>
                    )}
                    {isDeleting && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-[10px] font-bold text-red-400" style={{ fontFamily: "var(--font-inter)" }}>REMOVED</span>
                      </div>
                    )}
                    <button
                      onClick={() => queueDelete(img.id)}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ background: isDeleting ? "rgba(16,185,129,0.8)" : "rgba(239,68,68,0.8)" }}
                      title={isDeleting ? "Undo remove" : "Remove photo"}>
                      <X size={10} className="text-white" />
                    </button>
                  </div>
                );
              })}
              {newImages.map((img, i) => (
                <div key={img.url} className="group relative rounded-xl overflow-hidden aspect-square">
                  <Image src={img.url} alt="" fill className="object-cover" sizes="120px" />
                  {img.uploading && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <Loader2 size={18} className="animate-spin text-gold" style={{ color: "#c9a96e" }} />
                    </div>
                  )}
                  {!img.uploading && (
                    <>
                      <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold"
                        style={{ background: "#6366f1", color: "#fff" }}>NEW</div>
                      <button
                        onClick={() => removeNewImage(img.url)}
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ background: "rgba(239,68,68,0.8)" }}>
                        <X size={10} className="text-white" />
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Upload zone */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleFileSelect}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="w-full border-2 border-dashed rounded-xl p-6 text-center transition-all hover:border-gold/30 disabled:opacity-60"
            style={{ borderColor: "rgba(255,255,255,0.1)" }}>
            {uploading
              ? <Loader2 size={24} className="mx-auto mb-2 animate-spin" style={{ color: "#c9a96e" }} />
              : <Upload size={24} className="mx-auto mb-2" style={{ color: "rgba(255,255,255,0.25)" }} />
            }
            <p className="text-white text-sm mb-1" style={{ fontFamily: "var(--font-inter)" }}>
              {uploading ? "Uploading…" : "Click to upload photos"}
            </p>
            <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>
              JPG, PNG, WEBP — Max 10MB each — Auto-optimized via Cloudinary
            </p>
          </button>

          {imageIdsToDelete.length > 0 && (
            <p className="text-[11px] mt-2 text-center" style={{ color: "#f87171", fontFamily: "var(--font-inter)" }}>
              {imageIdsToDelete.length} photo(s) will be deleted when you save
            </p>
          )}
        </div>
      </div>

      {/* Save / Cancel */}
      <div className="flex gap-3 pt-2">
        <Link href="/admin/fleet"
          className="px-6 py-2.5 rounded-xl text-[13px]"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)", fontFamily: "var(--font-inter)" }}>
          Cancel
        </Link>
        <button onClick={handleSave} disabled={saving || uploading}
          className="flex items-center gap-2 px-8 py-2.5 rounded-xl text-[13px] font-medium transition-all disabled:opacity-70"
          style={{
            background: saved ? "rgba(16,185,129,0.15)" : "rgba(201,169,110,0.2)",
            border: saved ? "1px solid rgba(16,185,129,0.3)" : "1px solid rgba(201,169,110,0.3)",
            color: saved ? "#34d399" : "#c9a96e",
            fontFamily: "var(--font-inter)",
          }}>
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {saving ? "Saving…" : saved ? "Saved!" : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
