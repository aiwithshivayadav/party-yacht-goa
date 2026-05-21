"use client";
import { useState, useRef } from "react";
import Image from "next/image";
import { Upload, Trash2, Eye, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { YACHTS } from "@/lib/data";

interface GalleryImage {
  url: string;
  name: string;
  uploading?: boolean;
}

interface YachtGallery {
  slug: string;
  name: string;
  images: GalleryImage[];
}

async function uploadFile(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: formData });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Upload failed");
  return data.url as string;
}

export default function AdminGalleryPage() {
  const [sel, setSel] = useState("all");
  const [gallery, setGallery] = useState<YachtGallery[]>(() =>
    YACHTS.map((y) => ({
      slug: y.slug,
      name: y.name,
      images: Array.from({ length: Math.min(4, 10) }, (_, i) => ({
        url: `/yachts/${y.slug}/${y.slug}-${i + 1}.jpeg`,
        name: `${y.slug}-${i + 1}.jpeg`,
      })),
    }))
  );

  // One hidden file input per yacht + one global one for the header button
  const globalInputRef = useRef<HTMLInputElement>(null);
  const yachtInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // confirmDelete: { slug, index } or null
  const [confirmDelete, setConfirmDelete] = useState<{ slug: string; index: number } | null>(null);

  const handleFiles = async (files: FileList, targetSlug: string) => {
    if (!files.length) return;
    const fileArr = Array.from(files);
    // Optimistically add placeholders
    const placeholders: GalleryImage[] = fileArr.map((f) => ({
      url: URL.createObjectURL(f),
      name: f.name,
      uploading: true,
    }));
    setGallery((prev) =>
      prev.map((y) =>
        y.slug === targetSlug ? { ...y, images: [...y.images, ...placeholders] } : y
      )
    );

    // Upload each file
    await Promise.all(
      fileArr.map(async (file, i) => {
        const placeholderUrl = placeholders[i].url;
        try {
          const url = await uploadFile(file);
          setGallery((prev) =>
            prev.map((y) =>
              y.slug === targetSlug
                ? {
                    ...y,
                    images: y.images.map((img) =>
                      img.url === placeholderUrl ? { url, name: file.name, uploading: false } : img
                    ),
                  }
                : y
            )
          );
          toast.success(`Uploaded ${file.name}`);
        } catch (err) {
          // Remove failed placeholder
          setGallery((prev) =>
            prev.map((y) =>
              y.slug === targetSlug
                ? { ...y, images: y.images.filter((img) => img.url !== placeholderUrl) }
                : y
            )
          );
          toast.error(`Failed to upload ${file.name}`);
        }
      })
    );
  };

  const handleGlobalUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    // For global upload, add to the first yacht (or "all" shown ones)
    const target = sel === "all" ? gallery[0]?.slug : sel;
    if (!target) return;
    await handleFiles(e.target.files, target);
    e.target.value = "";
  };

  const handleYachtUpload = async (e: React.ChangeEvent<HTMLInputElement>, slug: string) => {
    if (!e.target.files) return;
    await handleFiles(e.target.files, slug);
    e.target.value = "";
  };

  const confirmAndDelete = () => {
    if (!confirmDelete) return;
    const { slug, index } = confirmDelete;
    setGallery((prev) =>
      prev.map((y) =>
        y.slug === slug ? { ...y, images: y.images.filter((_, i) => i !== index) } : y
      )
    );
    setConfirmDelete(null);
    toast.success("Image removed");
  };

  const shown = sel === "all" ? gallery : gallery.filter((y) => y.slug === sel);

  return (
    <div className="space-y-5 pb-8">
      {/* Hidden global file input */}
      <input
        ref={globalInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleGlobalUpload}
      />

      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.2em] uppercase mb-1" style={{ color: "rgba(201,169,110,0.6)", fontFamily: "var(--font-inter)" }}>Content</p>
          <h1 className="text-white" style={{ fontFamily: "var(--font-cormorant)", fontSize: "26px", fontWeight: 300 }}>Gallery Manager</h1>
          <p className="text-[13px] mt-1" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "var(--font-inter)" }}>Manage yacht photos and gallery images</p>
        </div>
        <button
          onClick={() => globalInputRef.current?.click()}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[12px] font-medium transition-opacity hover:opacity-80"
          style={{ background: "rgba(201,169,110,0.15)", border: "1px solid rgba(201,169,110,0.3)", color: "#c9a96e", fontFamily: "var(--font-inter)" }}
        >
          <Upload size={14} /> Upload Images
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[{ slug: "all", name: "All Yachts" }, ...YACHTS.map((y) => ({ slug: y.slug, name: y.name }))].map((y) => (
          <button
            key={y.slug}
            onClick={() => setSel(y.slug)}
            className="px-3 py-1.5 rounded-xl text-[12px] whitespace-nowrap transition-all"
            style={{
              background: sel === y.slug ? "rgba(201,169,110,0.12)" : "rgba(255,255,255,0.03)",
              border: sel === y.slug ? "1px solid rgba(201,169,110,0.25)" : "1px solid rgba(255,255,255,0.06)",
              color: sel === y.slug ? "#c9a96e" : "rgba(255,255,255,0.4)",
              fontFamily: "var(--font-inter)",
            }}
          >
            {y.name}
          </button>
        ))}
      </div>

      {/* Grid per yacht */}
      {shown.map((y) => (
        <div key={y.slug} className="rounded-2xl p-5" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
          {/* Hidden file input per yacht */}
          <input
            ref={(el) => { yachtInputRefs.current[y.slug] = el; }}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleYachtUpload(e, y.slug)}
          />

          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-medium" style={{ fontFamily: "var(--font-cormorant)", fontSize: "18px" }}>{y.name}</h3>
            <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>{y.images.length} photos</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {y.images.map((img, i) => {
              const isConfirming = confirmDelete?.slug === y.slug && confirmDelete?.index === i;
              return (
                <div key={i} className="group relative rounded-xl overflow-hidden aspect-square">
                  {img.uploading ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px" }}>
                      <Loader2 size={20} className="animate-spin" style={{ color: "#c9a96e" }} />
                      <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>Uploading…</span>
                    </div>
                  ) : (
                    <>
                      <Image
                        src={img.url}
                        alt={img.name}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        sizes="200px"
                        onError={() => {}}
                      />

                      {/* Normal hover overlay */}
                      {!isConfirming && (
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <a
                            href={img.url}
                            target="_blank"
                            className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center hover:bg-white/30"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Eye size={14} style={{ color: "#fff" }} />
                          </a>
                          <button
                            className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center hover:bg-red-500/40 transition-colors"
                            onClick={() => setConfirmDelete({ slug: y.slug, index: i })}
                          >
                            <Trash2 size={14} style={{ color: "#f87171" }} />
                          </button>
                        </div>
                      )}

                      {/* Delete confirm overlay */}
                      {isConfirming && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-2" style={{ background: "rgba(0,0,0,0.8)" }}>
                          <p className="text-[10px] text-center text-white" style={{ fontFamily: "var(--font-inter)" }}>Remove photo?</p>
                          <div className="flex gap-1.5">
                            <button
                              onClick={confirmAndDelete}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-medium"
                              style={{ background: "rgba(239,68,68,0.25)", border: "1px solid rgba(239,68,68,0.4)", color: "#f87171", fontFamily: "var(--font-inter)" }}
                            >
                              Remove
                            </button>
                            <button
                              onClick={() => setConfirmDelete(null)}
                              className="w-7 h-7 rounded-lg flex items-center justify-center"
                              style={{ background: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.6)" }}
                            >
                              <X size={12} />
                            </button>
                          </div>
                        </div>
                      )}

                      {i === 0 && (
                        <div
                          className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold"
                          style={{ background: "#c9a96e", color: "#08080f", fontFamily: "var(--font-inter)" }}
                        >
                          COVER
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}

            {/* Upload slot */}
            <button
              onClick={() => yachtInputRefs.current[y.slug]?.click()}
              className="aspect-square rounded-xl flex flex-col items-center justify-center border-2 border-dashed transition-all hover:border-[rgba(201,169,110,0.3)]"
              style={{ borderColor: "rgba(255,255,255,0.1)" }}
            >
              <Upload size={20} style={{ color: "rgba(255,255,255,0.25)" }} />
              <span className="text-[11px] mt-1" style={{ color: "rgba(255,255,255,0.2)", fontFamily: "var(--font-inter)" }}>Add Photo</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
