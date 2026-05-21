"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search, Filter, Plus, ChevronDown, MoreHorizontal, Eye, Edit2,
  MessageCircle, Phone, Mail, Trash2, UserPlus, Calendar, Tag,
  ArrowUpDown, Download, RefreshCw, SlidersHorizontal, Check, X,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/admin/StatusBadge";
import { timeAgo, LEAD_STATUS_COLORS } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────
interface Lead {
  id: string;
  leadCode: string;
  name: string;
  email: string;
  phone: string;
  yachtName: string | null;
  occasion: string | null;
  date: string | null;
  adults: number | null;
  budget: string | null;
  source: string;
  status: string;
  priority: string;
  assignedTo: { id?: string; name: string } | null;
  createdAt: string;
}

interface ApiResponse {
  leads: Lead[];
  total: number;
  page: number;
  limit: number;
}

// ─── Constants ───────────────────────────────────────────────
const STATUS_TABS = [
  { id: "ALL", label: "All" },
  { id: "NEW", label: "New" },
  { id: "CONTACTED", label: "Contacted" },
  { id: "FOLLOW_UP", label: "Follow Up" },
  { id: "QUOTED", label: "Quoted" },
  { id: "CONFIRMED", label: "Confirmed" },
  { id: "CANCELLED", label: "Cancelled" },
];

const PRIORITY_COLORS: Record<string, string> = {
  LOW: "rgba(100,116,139,0.6)",
  MEDIUM: "#fbbf24",
  HIGH: "#f97316",
  URGENT: "#ef4444",
};

const OCCASION_OPTIONS = [
  "Birthday Party",
  "Sunset Cruise",
  "Bachelor Party",
  "Couple Date",
  "Proposal",
  "Anniversary",
  "DJ Night",
  "Corporate Event",
  "Other",
];

const SOURCE_OPTIONS = [
  { value: "website", label: "Website" },
  { value: "instagram", label: "Instagram" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "google", label: "Google" },
  { value: "referral", label: "Referral" },
  { value: "walkin", label: "Walk-in" },
  { value: "other", label: "Other" },
];

const LIMIT = 20;

// ─── Add Lead Modal ──────────────────────────────────────────
interface AddLeadModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

function AddLeadModal({ onClose, onSuccess }: AddLeadModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    yachtName: "",
    occasion: "",
    date: "",
    adults: "",
    budget: "",
    source: "website",
    message: "",
  });

  const set = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone) {
      toast.error("Name, email and phone are required");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          adults: form.adults ? parseInt(form.adults) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create lead");
      toast.success(`Lead created — ${data.leadCode}`);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to create lead");
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    color: "rgba(255,255,255,0.85)",
    fontFamily: "var(--font-inter)",
    borderRadius: "10px",
    fontSize: "13px",
    padding: "9px 12px",
    width: "100%",
    outline: "none",
  };

  const labelStyle = {
    display: "block",
    fontSize: "11px",
    color: "rgba(255,255,255,0.4)",
    fontFamily: "var(--font-inter)",
    marginBottom: "5px",
    letterSpacing: "0.08em",
    textTransform: "uppercase" as const,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl"
        style={{ background: "#0d0e1c", border: "1px solid rgba(255,255,255,0.1)" }}
      >
        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <div>
            <h2 style={{ fontFamily: "var(--font-cormorant)", fontSize: "22px", fontWeight: 300, color: "white" }}>
              Add New Lead
            </h2>
            <p style={{ fontFamily: "var(--font-inter)", fontSize: "12px", color: "rgba(255,255,255,0.35)", marginTop: "2px" }}>
              Create a manual lead entry
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.5)" }}
          >
            <X size={15} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Row: Name + Phone */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label style={labelStyle}>Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Full name"
                required
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Phone *</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="+91 98765 43210"
                required
                style={inputStyle}
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label style={labelStyle}>Email *</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="customer@example.com"
              required
              style={inputStyle}
            />
          </div>

          {/* Row: Yacht Name + Occasion */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label style={labelStyle}>Yacht Name</label>
              <input
                type="text"
                value={form.yachtName}
                onChange={(e) => set("yachtName", e.target.value)}
                placeholder="e.g. Sunset 42"
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Occasion</label>
              <select
                value={form.occasion}
                onChange={(e) => set("occasion", e.target.value)}
                style={{ ...inputStyle, appearance: "none" }}
              >
                <option value="">Select occasion</option>
                {OCCASION_OPTIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Row: Date + Adults */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label style={labelStyle}>Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => set("date", e.target.value)}
                style={{ ...inputStyle, colorScheme: "dark" }}
              />
            </div>
            <div>
              <label style={labelStyle}>Adults</label>
              <input
                type="number"
                value={form.adults}
                onChange={(e) => set("adults", e.target.value)}
                placeholder="No. of guests"
                min={1}
                style={inputStyle}
              />
            </div>
          </div>

          {/* Row: Budget + Source */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label style={labelStyle}>Budget</label>
              <input
                type="text"
                value={form.budget}
                onChange={(e) => set("budget", e.target.value)}
                placeholder="e.g. ₹50-70K"
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Source</label>
              <select
                value={form.source}
                onChange={(e) => set("source", e.target.value)}
                style={{ ...inputStyle, appearance: "none" }}
              >
                {SOURCE_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Message */}
          <div>
            <label style={labelStyle}>Message</label>
            <textarea
              value={form.message}
              onChange={(e) => set("message", e.target.value)}
              placeholder="Customer's message or notes..."
              rows={3}
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-[13px]"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "rgba(255,255,255,0.5)",
                fontFamily: "var(--font-inter)",
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 rounded-xl text-[13px] font-medium flex items-center justify-center gap-2"
              style={{
                background: submitting ? "rgba(201,169,110,0.08)" : "rgba(201,169,110,0.15)",
                border: "1px solid rgba(201,169,110,0.3)",
                color: submitting ? "rgba(201,169,110,0.5)" : "#c9a96e",
                fontFamily: "var(--font-inter)",
                cursor: submitting ? "not-allowed" : "pointer",
              }}
            >
              {submitting ? <><Loader2 size={13} className="animate-spin" /> Creating…</> : "Create Lead"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Skeleton row ────────────────────────────────────────────
function SkeletonRow() {
  return (
    <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
      {Array.from({ length: 9 }).map((_, i) => (
        <td key={i} className="px-4 py-4">
          <div
            className="h-3 rounded-full animate-pulse"
            style={{ background: "rgba(255,255,255,0.06)", width: i === 0 ? "16px" : i === 7 ? "60px" : "80%" }}
          />
        </td>
      ))}
    </tr>
  );
}

// ─── CSV export helper ───────────────────────────────────────
function exportToCSV(leads: Lead[]) {
  const headers = ["Lead Code", "Name", "Email", "Phone", "Yacht", "Occasion", "Date", "Adults", "Budget", "Source", "Status", "Priority", "Assigned To", "Created At"];
  const rows = leads.map((l) => [
    l.leadCode,
    l.name,
    l.email,
    l.phone,
    l.yachtName || "",
    l.occasion || "",
    l.date ? new Date(l.date).toLocaleDateString("en-IN") : "",
    l.adults ?? "",
    l.budget || "",
    l.source,
    l.status,
    l.priority,
    l.assignedTo?.name || "Unassigned",
    new Date(l.createdAt).toLocaleString("en-IN"),
  ]);
  const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Main Page ───────────────────────────────────────────────
export default function LeadsPage() {
  const router = useRouter();

  // State
  const [tab, setTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [actionMenu, setActionMenu] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Tab counts
  const [tabCounts, setTabCounts] = useState<Record<string, number>>({});

  // Debounce search
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => { if (searchTimer.current) clearTimeout(searchTimer.current); };
  }, [search]);

  // Reset page when tab changes
  useEffect(() => { setPage(1); setSelected([]); }, [tab]);

  // Fetch leads
  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(LIMIT),
      });
      if (tab !== "ALL") params.set("status", tab);
      if (debouncedSearch) params.set("search", debouncedSearch);

      const res = await fetch(`/api/leads?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch leads");
      const data: ApiResponse = await res.json();
      setLeads(data.leads);
      setTotal(data.total);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [tab, debouncedSearch, page]);

  // Fetch tab counts (all statuses, no filter)
  const fetchCounts = useCallback(async () => {
    try {
      const all = STATUS_TABS.filter((t) => t.id !== "ALL");
      const results = await Promise.all(
        all.map((t) =>
          fetch(`/api/leads?status=${t.id}&limit=1`)
            .then((r) => r.json())
            .then((d: ApiResponse) => ({ id: t.id, count: d.total }))
            .catch(() => ({ id: t.id, count: 0 }))
        )
      );
      const allCount = results.reduce((s, r) => s + r.count, 0);
      const map: Record<string, number> = { ALL: allCount };
      results.forEach((r) => { map[r.id] = r.count; });
      setTabCounts(map);
    } catch {
      // counts are non-critical, ignore
    }
  }, []);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);
  useEffect(() => { fetchCounts(); }, [fetchCounts]);

  // Selection helpers
  const toggleSelect = (id: string) =>
    setSelected((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]);
  const toggleAll = () =>
    setSelected(selected.length === leads.length ? [] : leads.map((l) => l.id));

  // Pagination
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  // Export
  const handleExport = () => {
    if (leads.length === 0) { toast.error("No leads to export"); return; }
    exportToCSV(leads);
    toast.success(`Exported ${leads.length} leads`);
  };

  // Bulk export (selected)
  const handleBulkExport = () => {
    const items = leads.filter((l) => selected.includes(l.id));
    if (items.length === 0) return;
    exportToCSV(items);
    toast.success(`Exported ${items.length} leads`);
  };

  return (
    <div className="space-y-5 pb-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.2em] uppercase mb-1" style={{ color: "rgba(201,169,110,0.6)", fontFamily: "var(--font-inter)" }}>CRM</p>
          <h1 className="text-white" style={{ fontFamily: "var(--font-cormorant)", fontSize: "26px", fontWeight: 300 }}>Leads Management</h1>
          <p className="text-[13px] mt-1" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "var(--font-inter)" }}>
            Track, manage and convert your inquiries into bookings
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-[12px] transition-opacity hover:opacity-80"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)", fontFamily: "var(--font-inter)" }}>
            <Download size={13} /> Export
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-[12px] font-medium transition-opacity hover:opacity-80"
            style={{ background: "rgba(201,169,110,0.15)", border: "1px solid rgba(201,169,110,0.3)", color: "#c9a96e", fontFamily: "var(--font-inter)" }}>
            <Plus size={14} /> Add Lead
          </button>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none">
        {STATUS_TABS.map((t) => {
          const count = tabCounts[t.id] ?? 0;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-[12px] whitespace-nowrap transition-all"
              style={{
                background: tab === t.id ? "rgba(201,169,110,0.12)" : "rgba(255,255,255,0.03)",
                border: tab === t.id ? "1px solid rgba(201,169,110,0.25)" : "1px solid rgba(255,255,255,0.06)",
                color: tab === t.id ? "#c9a96e" : "rgba(255,255,255,0.4)",
                fontFamily: "var(--font-inter)",
                fontWeight: tab === t.id ? 600 : 400,
              }}
            >
              {t.label}
              <span className="px-1.5 py-0.5 rounded-full text-[10px]"
                style={{ background: tab === t.id ? "rgba(201,169,110,0.2)" : "rgba(255,255,255,0.06)", color: tab === t.id ? "#c9a96e" : "rgba(255,255,255,0.3)" }}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Filters */}
      <div className="flex gap-3 items-center">
        <div className="flex-1 relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.25)" }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, code, phone, yacht..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl text-[13px] outline-none transition-all"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.8)",
              fontFamily: "var(--font-inter)",
            }}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ color: "rgba(255,255,255,0.25)" }}
            >
              <X size={13} />
            </button>
          )}
        </div>
        <button
          onClick={() => { setTab("ALL"); setSearch(""); setPage(1); }}
          title="Refresh"
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-[12px] transition-opacity hover:opacity-80"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)", fontFamily: "var(--font-inter)" }}>
          <RefreshCw size={13} />
        </button>
        <button
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-[12px]"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)", fontFamily: "var(--font-inter)" }}>
          <SlidersHorizontal size={13} /> Filter
        </button>
      </div>

      {/* Bulk Actions */}
      <AnimatePresence>
        {selected.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-3 px-4 py-3 rounded-xl"
            style={{ background: "rgba(201,169,110,0.08)", border: "1px solid rgba(201,169,110,0.2)" }}
          >
            <span className="text-[13px] font-medium" style={{ color: "#c9a96e", fontFamily: "var(--font-inter)" }}>
              {selected.length} selected
            </span>
            <div className="flex-1" />
            <button
              onClick={() => toast.info("Assign feature coming soon")}
              className="px-3 py-1.5 rounded-lg text-[12px]"
              style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.6)", fontFamily: "var(--font-inter)" }}>
              Assign
            </button>
            <button
              onClick={() => toast.info("Change Status feature coming soon")}
              className="px-3 py-1.5 rounded-lg text-[12px]"
              style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.6)", fontFamily: "var(--font-inter)" }}>
              Change Status
            </button>
            <button
              onClick={handleBulkExport}
              className="px-3 py-1.5 rounded-lg text-[12px]"
              style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.6)", fontFamily: "var(--font-inter)" }}>
              Export
            </button>
            <button
              onClick={() => toast.info("Delete feature coming soon")}
              className="px-3 py-1.5 rounded-lg text-[12px]"
              style={{ background: "rgba(239,68,68,0.12)", color: "#f87171", fontFamily: "var(--font-inter)" }}>
              Delete
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <th className="w-10 px-4 py-3">
                  <div
                    onClick={toggleAll}
                    className="w-4 h-4 rounded flex items-center justify-center cursor-pointer"
                    style={{ background: leads.length > 0 && selected.length === leads.length ? "#c9a96e" : "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)" }}
                  >
                    {leads.length > 0 && selected.length === leads.length && <Check size={10} style={{ color: "#08080f" }} />}
                  </div>
                </th>
                {["Lead / Customer", "Contact", "Yacht & Occasion", "Date", "Assigned", "Priority", "Status", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-[10px] tracking-[0.2em] uppercase font-medium whitespace-nowrap"
                    style={{ color: "rgba(255,255,255,0.25)", fontFamily: "var(--font-inter)" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
              ) : error ? (
                <tr>
                  <td colSpan={9}>
                    <div className="py-16 text-center">
                      <p className="text-[14px] text-white mb-2" style={{ fontFamily: "var(--font-inter)" }}>Failed to load leads</p>
                      <p className="text-[12px] mb-4" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "var(--font-inter)" }}>{error}</p>
                      <button
                        onClick={fetchLeads}
                        className="px-4 py-2 rounded-xl text-[12px]"
                        style={{ background: "rgba(201,169,110,0.12)", border: "1px solid rgba(201,169,110,0.25)", color: "#c9a96e", fontFamily: "var(--font-inter)" }}>
                        Try again
                      </button>
                    </div>
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <div className="py-16 text-center">
                      <div className="text-4xl mb-3">🔍</div>
                      <p className="text-white text-sm" style={{ fontFamily: "var(--font-inter)" }}>No leads found</p>
                      <p className="text-[12px] mt-1" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>
                        Try adjusting your search or filters
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                leads.map((lead, i) => (
                  <motion.tr
                    key={lead.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="group cursor-pointer"
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}
                    onClick={() => router.push(`/admin/leads/${lead.id}`)}
                  >
                    <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <div
                        onClick={() => toggleSelect(lead.id)}
                        className="w-4 h-4 rounded flex items-center justify-center cursor-pointer transition-all"
                        style={{ background: selected.includes(lead.id) ? "#c9a96e" : "rgba(255,255,255,0.06)", border: `1px solid ${selected.includes(lead.id) ? "#c9a96e" : "rgba(255,255,255,0.12)"}` }}
                      >
                        {selected.includes(lead.id) && <Check size={10} style={{ color: "#08080f" }} />}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-[13px] text-white" style={{ fontFamily: "var(--font-inter)" }}>{lead.name}</div>
                      <div className="text-[11px] mt-0.5" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>{lead.leadCode}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-[12px]" style={{ fontFamily: "var(--font-inter)", color: "rgba(255,255,255,0.6)" }}>{lead.phone}</div>
                      <div className="text-[11px] mt-0.5" style={{ color: "rgba(255,255,255,0.25)", fontFamily: "var(--font-inter)" }}>{lead.email}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-[13px] text-white" style={{ fontFamily: "var(--font-inter)" }}>{lead.yachtName || "—"}</div>
                      <div className="text-[11px] mt-0.5" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "var(--font-inter)" }}>{lead.occasion || "—"}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-[12px]" style={{ color: "rgba(255,255,255,0.5)", fontFamily: "var(--font-inter)" }}>
                        {lead.date ? new Date(lead.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                      </div>
                      <div className="text-[11px] mt-0.5" style={{ color: "rgba(255,255,255,0.2)", fontFamily: "var(--font-inter)" }}>
                        {lead.adults ? `${lead.adults} guests` : "—"}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      {lead.assignedTo ? (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold"
                            style={{ background: "rgba(201,169,110,0.2)", color: "#c9a96e" }}>
                            {lead.assignedTo.name[0]}
                          </div>
                          <span className="text-[12px]" style={{ color: "rgba(255,255,255,0.5)", fontFamily: "var(--font-inter)" }}>{lead.assignedTo.name}</span>
                        </div>
                      ) : (
                        <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.2)", fontFamily: "var(--font-inter)" }}>Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full" style={{ background: PRIORITY_COLORS[lead.priority] || "rgba(255,255,255,0.3)" }} />
                        <span className="text-[11px]" style={{ color: PRIORITY_COLORS[lead.priority] || "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>{lead.priority}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={lead.status} type="lead" />
                      <div className="text-[10px] mt-1" style={{ color: "rgba(255,255,255,0.2)", fontFamily: "var(--font-inter)" }}>{timeAgo(new Date(lead.createdAt))}</div>
                    </td>
                    <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <a href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}`} target="_blank"
                          className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors"
                          title="WhatsApp">
                          <MessageCircle size={13} style={{ color: "#25d366" }} />
                        </a>
                        <button className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors" title="Call">
                          <Phone size={13} style={{ color: "rgba(255,255,255,0.4)" }} />
                        </button>
                        <Link href={`/admin/leads/${lead.id}`}
                          className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors" title="View">
                          <Eye size={13} style={{ color: "#c9a96e" }} />
                        </Link>
                        <div className="relative">
                          <button
                            onClick={() => setActionMenu(actionMenu === lead.id ? null : lead.id)}
                            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors">
                            <MoreHorizontal size={13} style={{ color: "rgba(255,255,255,0.4)" }} />
                          </button>
                          <AnimatePresence>
                            {actionMenu === lead.id && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: -5 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: -5 }}
                                className="absolute right-0 top-8 z-50 w-40 rounded-xl overflow-hidden"
                                style={{ background: "#0f1020", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 20px 40px rgba(0,0,0,0.6)" }}
                              >
                                {[
                                  { icon: Edit2, label: "Edit Lead", color: "rgba(255,255,255,0.6)" },
                                  { icon: UserPlus, label: "Assign", color: "rgba(255,255,255,0.6)" },
                                  { icon: Calendar, label: "Set Follow-up", color: "rgba(255,255,255,0.6)" },
                                  { icon: Tag, label: "Convert to Booking", color: "#c9a96e" },
                                  { icon: Trash2, label: "Delete", color: "#f87171" },
                                ].map((a) => (
                                  <button key={a.label}
                                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-[12px] hover:bg-white/[0.05] transition-colors text-left"
                                    style={{ color: a.color, fontFamily: "var(--font-inter)" }}
                                    onClick={() => setActionMenu(null)}>
                                    <a.icon size={12} />
                                    {a.label}
                                  </button>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-white/[0.05]">
          <span className="text-[12px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>
            {loading ? "Loading…" : `Showing ${leads.length} of ${total} leads`}
          </span>
          {totalPages > 1 && (
            <div className="flex gap-1 items-center">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1 || loading}
                className="w-7 h-7 rounded-lg text-[12px] flex items-center justify-center disabled:opacity-30"
                style={{ background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.4)", fontFamily: "var(--font-inter)" }}>
                ‹
              </button>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                // Show pages near current
                let p: number;
                if (totalPages <= 7) {
                  p = i + 1;
                } else if (page <= 4) {
                  p = i + 1;
                } else if (page >= totalPages - 3) {
                  p = totalPages - 6 + i;
                } else {
                  p = page - 3 + i;
                }
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    disabled={loading}
                    className="w-7 h-7 rounded-lg text-[12px] flex items-center justify-center disabled:opacity-50"
                    style={{
                      background: p === page ? "rgba(201,169,110,0.15)" : "rgba(255,255,255,0.04)",
                      color: p === page ? "#c9a96e" : "rgba(255,255,255,0.4)",
                      fontFamily: "var(--font-inter)",
                      border: p === page ? "1px solid rgba(201,169,110,0.25)" : "1px solid transparent",
                    }}>
                    {p}
                  </button>
                );
              })}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages || loading}
                className="w-7 h-7 rounded-lg text-[12px] flex items-center justify-center disabled:opacity-30"
                style={{ background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.4)", fontFamily: "var(--font-inter)" }}>
                ›
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add Lead Modal */}
      <AnimatePresence>
        {showAddModal && (
          <AddLeadModal
            onClose={() => setShowAddModal(false)}
            onSuccess={() => { fetchLeads(); fetchCounts(); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
