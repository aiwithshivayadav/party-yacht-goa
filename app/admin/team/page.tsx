"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Shield, Mail, Phone, Edit2, Trash2, Check, X } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/admin/StatusBadge";
import { formatDate, ROLE_COLORS } from "@/lib/utils";

const MOCK_TEAM = [
  { id: "1", name: "Ravi Naik", email: "ravi@partyyachtgoa.com", phone: "+91 98765 00001", role: "SUPER_ADMIN", isActive: true, lastLoginAt: new Date(Date.now() - 3600000), createdAt: new Date("2020-01-01"), leadsHandled: 0, bookingsManaged: 287 },
  { id: "2", name: "Sneha Desai", email: "sneha@partyyachtgoa.com", phone: "+91 87654 00002", role: "SALES", isActive: true, lastLoginAt: new Date(Date.now() - 7200000), createdAt: new Date("2022-03-15"), leadsHandled: 142, bookingsManaged: 98 },
  { id: "3", name: "Anil Sharma", email: "anil@partyyachtgoa.com", phone: "+91 76543 00003", role: "SALES", isActive: true, lastLoginAt: new Date(Date.now() - 86400000), createdAt: new Date("2022-07-01"), leadsHandled: 89, bookingsManaged: 76 },
  { id: "4", name: "Priya Nair", email: "priya@partyyachtgoa.com", phone: "+91 65432 00004", role: "OPERATIONS", isActive: true, lastLoginAt: new Date(Date.now() - 2 * 86400000), createdAt: new Date("2023-01-10"), leadsHandled: 0, bookingsManaged: 150 },
  { id: "5", name: "Rahul Menon", email: "rahul@partyyachtgoa.com", phone: "+91 54321 00005", role: "ACCOUNTANT", isActive: false, lastLoginAt: new Date(Date.now() - 7 * 86400000), createdAt: new Date("2021-06-01"), leadsHandled: 0, bookingsManaged: 0 },
];

const ROLES = ["SUPER_ADMIN", "ADMIN", "SALES", "OPERATIONS", "ACCOUNTANT"] as const;
type Role = typeof ROLES[number];

interface TeamMember {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  leadsHandled?: number;
  bookingsManaged?: number;
}

const PERMISSIONS: Record<string, string[]> = {
  SUPER_ADMIN: ["All Leads", "All Bookings", "Fleet Mgmt", "Team Mgmt", "Payments", "Settings", "Reports", "Blog"],
  ADMIN:       ["All Leads", "All Bookings", "Fleet Mgmt", "Team Mgmt", "Payments", "Reports"],
  SALES:       ["All Leads", "Own Bookings", "View Fleet", "View Reports"],
  OPERATIONS:  ["View Leads", "All Bookings", "View Fleet", "View Reports"],
  ACCOUNTANT:  ["View Bookings", "Payments", "Invoices", "Reports"],
  CUSTOMER:    ["Own Bookings"],
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "10px",
  padding: "10px 12px",
  color: "#fff",
  fontSize: "13px",
  fontFamily: "var(--font-inter)",
  outline: "none",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "11px",
  color: "rgba(255,255,255,0.4)",
  fontFamily: "var(--font-inter)",
  marginBottom: "6px",
  letterSpacing: "0.05em",
  textTransform: "uppercase",
};

interface MemberFormData {
  name: string;
  email: string;
  phone: string;
  role: Role;
  password: string;
}

const emptyForm: MemberFormData = { name: "", email: "", phone: "", role: "SALES", password: "" };

export default function TeamPage() {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editMember, setEditMember] = useState<TeamMember | null>(null);
  const [form, setForm] = useState<MemberFormData>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  // Fetch team from API, fall back to mock data
  useEffect(() => {
    fetch("/api/team")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setTeam(data.map((m: TeamMember) => ({
            ...m,
            lastLoginAt: m.lastLoginAt ? new Date(m.lastLoginAt) : null,
            createdAt: new Date(m.createdAt),
          })));
        } else {
          setTeam(MOCK_TEAM);
        }
      })
      .catch(() => setTeam(MOCK_TEAM));
  }, []);

  // Open add modal
  const openAdd = () => {
    setForm(emptyForm);
    setEditMember(null);
    setShowAddModal(true);
  };

  // Open edit modal
  const openEdit = (member: TeamMember) => {
    setForm({ name: member.name, email: member.email, phone: member.phone || "", role: member.role as Role, password: "" });
    setEditMember(member);
    setShowAddModal(true);
  };

  // Close modal
  const closeModal = () => {
    setShowAddModal(false);
    setEditMember(null);
    setForm(emptyForm);
  };

  // Submit add or edit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.role) return;
    if (!editMember && form.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    setSubmitting(true);
    try {
      const url = editMember ? `/api/team/${editMember.id}` : "/api/team";
      const method = editMember ? "PATCH" : "POST";
      const body: Record<string, string> = { name: form.name, email: form.email, phone: form.phone, role: form.role };
      if (!editMember) body.password = form.password;

      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (res.ok) {
        const saved: TeamMember = await res.json();
        if (editMember) {
          setTeam((prev) => prev.map((m) => (m.id === saved.id ? { ...m, ...saved, lastLoginAt: saved.lastLoginAt ? new Date(saved.lastLoginAt) : null, createdAt: new Date(saved.createdAt) } : m)));
          toast.success(`${saved.name} updated`);
        } else {
          setTeam((prev) => [...prev, { ...saved, lastLoginAt: saved.lastLoginAt ? new Date(saved.lastLoginAt) : null, createdAt: new Date(saved.createdAt) }]);
          toast.success(`${saved.name} added to team`);
        }
        closeModal();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || "Something went wrong");
      }
    } catch {
      toast.error("Network error — please try again");
    } finally {
      setSubmitting(false);
    }
  };

  // Delete with inline confirm
  const handleDelete = async (id: string) => {
    if (confirmDelete !== id) {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete((cur) => (cur === id ? null : cur)), 3000);
      return;
    }
    try {
      const res = await fetch(`/api/team/${id}`, { method: "DELETE" });
      if (res.ok) {
        setTeam((prev) => prev.filter((m) => m.id !== id));
        toast.success("Member deactivated");
      } else {
        toast.error("Failed to delete member");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setConfirmDelete(null);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] tracking-[0.2em] uppercase mb-1" style={{ color: "rgba(201,169,110,0.6)", fontFamily: "var(--font-inter)" }}>Team</p>
          <h1 className="text-white" style={{ fontFamily: "var(--font-cormorant)", fontSize: "26px", fontWeight: 300 }}>Staff Management</h1>
          <p className="text-[13px] mt-1" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "var(--font-inter)" }}>
            {team.filter((m) => m.isActive).length} active members
          </p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[12px] font-medium"
          style={{ background: "rgba(201,169,110,0.15)", border: "1px solid rgba(201,169,110,0.3)", color: "#c9a96e", fontFamily: "var(--font-inter)" }}>
          <Plus size={14} /> Add Member
        </button>
      </div>

      {/* Team Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {team.map((member, i) => {
          const roleColor = ROLE_COLORS[member.role] || { bg: "rgba(100,116,139,0.15)", text: "#94a3b8" };
          const isConfirming = confirmDelete === member.id;
          return (
            <motion.div key={member.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              className="rounded-2xl p-5 relative"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", opacity: member.isActive ? 1 : 0.5 }}>
              {/* Status dot */}
              <div className="absolute top-4 right-4 flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: member.isActive ? "#34d399" : "#64748b" }} />
                <span className="text-[10px]" style={{ color: member.isActive ? "#34d399" : "#64748b", fontFamily: "var(--font-inter)" }}>
                  {member.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              {/* Avatar */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-semibold"
                  style={{ background: roleColor.bg, color: roleColor.text }}>
                  {member.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <h3 className="text-white font-medium" style={{ fontFamily: "var(--font-inter)", fontSize: "14px" }}>{member.name}</h3>
                  <StatusBadge status={member.role} type="role" size="sm" />
                </div>
              </div>

              {/* Contact */}
              <div className="space-y-1.5 mb-4">
                <div className="flex items-center gap-2 text-[12px]" style={{ color: "rgba(255,255,255,0.4)", fontFamily: "var(--font-inter)" }}>
                  <Mail size={11} />{member.email}
                </div>
                <div className="flex items-center gap-2 text-[12px]" style={{ color: "rgba(255,255,255,0.4)", fontFamily: "var(--font-inter)" }}>
                  <Phone size={11} />{member.phone || "—"}
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 mb-4 py-3 border-y border-white/[0.05]">
                <div className="text-center">
                  <div className="text-lg font-light" style={{ color: "#c9a96e", fontFamily: "var(--font-cormorant)" }}>{member.leadsHandled ?? 0}</div>
                  <div className="text-[10px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>Leads</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-light" style={{ color: "#c9a96e", fontFamily: "var(--font-cormorant)" }}>{member.bookingsManaged ?? 0}</div>
                  <div className="text-[10px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>Bookings</div>
                </div>
              </div>

              {/* Joined + Last login */}
              <div className="text-[11px]" style={{ color: "rgba(255,255,255,0.25)", fontFamily: "var(--font-inter)" }}>
                Joined {formatDate(member.createdAt)}
                {member.lastLoginAt && (
                  <> · Last active: {new Date(member.lastLoginAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2 mt-3 pt-3 border-t border-white/[0.05]">
                <button
                  onClick={() => openEdit(member)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[12px] hover:bg-white/10 transition-colors"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)", fontFamily: "var(--font-inter)" }}>
                  <Edit2 size={11} /> Edit
                </button>
                <button
                  onClick={() => handleDelete(member.id)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[12px] hover:bg-red-500/10 transition-colors"
                  style={{
                    background: isConfirming ? "rgba(239,68,68,0.15)" : "rgba(255,255,255,0.04)",
                    border: isConfirming ? "1px solid rgba(239,68,68,0.4)" : "1px solid rgba(255,255,255,0.08)",
                    color: "#f87171",
                    fontFamily: "var(--font-inter)",
                    minWidth: isConfirming ? "80px" : "auto",
                  }}>
                  {isConfirming ? "Confirm?" : <Trash2 size={11} />}
                </button>
              </div>
            </motion.div>
          );
        })}

        {/* Add New */}
        <motion.button
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: team.length * 0.06 }}
          onClick={openAdd}
          className="rounded-2xl flex flex-col items-center justify-center min-h-[260px] border-2 border-dashed transition-all hover:border-gold/30"
          style={{ borderColor: "rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.01)" }}>
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
            style={{ background: "rgba(201,169,110,0.1)", border: "1px solid rgba(201,169,110,0.2)" }}>
            <Plus size={20} style={{ color: "#c9a96e" }} />
          </div>
          <p className="text-white text-sm" style={{ fontFamily: "var(--font-inter)" }}>Add Team Member</p>
          <p className="text-[12px] mt-1" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>Invite a new staff member</p>
        </motion.button>
      </div>

      {/* Permissions Matrix */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="px-5 py-4 border-b border-white/[0.05]">
          <h3 className="text-white font-medium" style={{ fontFamily: "var(--font-inter)", fontSize: "14px" }}>Role Permissions</h3>
          <p className="text-[12px] mt-0.5" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>What each role can access</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <th className="text-left px-5 py-3 text-[11px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>Permission</th>
                {Object.keys(PERMISSIONS).map((r) => (
                  <th key={r} className="px-4 py-3 text-[10px] tracking-widest"
                    style={{ color: ROLE_COLORS[r]?.text || "#94a3b8", fontFamily: "var(--font-inter)", textTransform: "uppercase" }}>
                    {r.replace(/_/g, " ")}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {["All Leads", "All Bookings", "Fleet Mgmt", "Team Mgmt", "Payments", "Settings", "Reports", "Blog"].map((perm) => (
                <tr key={perm} style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                  <td className="px-5 py-3 text-[13px]" style={{ color: "rgba(255,255,255,0.6)", fontFamily: "var(--font-inter)" }}>{perm}</td>
                  {Object.entries(PERMISSIONS).map(([role, perms]) => (
                    <td key={role} className="px-4 py-3 text-center">
                      {perms.includes(perm)
                        ? <Check size={14} className="mx-auto" style={{ color: "#34d399" }} />
                        : <span style={{ color: "rgba(255,255,255,0.1)", fontSize: "14px" }}>—</span>
                      }
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="rounded-2xl p-6 w-full max-w-md"
            style={{ background: "#0f1020", border: "1px solid rgba(255,255,255,0.1)" }}>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-white" style={{ fontFamily: "var(--font-cormorant)", fontSize: "22px", fontWeight: 300 }}>
                {editMember ? `Edit — ${editMember.name}` : "Add Team Member"}
              </h2>
              <button onClick={closeModal} className="text-white/30 hover:text-white/60 transition-colors">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div>
                <label style={labelStyle}>Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ravi Naik"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  style={inputStyle}
                />
              </div>

              {/* Email */}
              <div>
                <label style={labelStyle}>Email *</label>
                <input
                  type="email"
                  required
                  placeholder="staff@partyyachtgoa.com"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  style={inputStyle}
                  disabled={!!editMember}
                />
              </div>

              {/* Phone */}
              <div>
                <label style={labelStyle}>Phone</label>
                <input
                  type="text"
                  placeholder="+91 98765 00000"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  style={inputStyle}
                />
              </div>

              {/* Role */}
              <div>
                <label style={labelStyle}>Role *</label>
                <select
                  required
                  value={form.role}
                  onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as Role }))}
                  style={{ ...inputStyle, cursor: "pointer" }}>
                  {ROLES.map((r) => (
                    <option key={r} value={r} style={{ background: "#0f1020" }}>
                      {r.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </div>

              {/* Password — only for new members */}
              {!editMember && (
                <div>
                  <label style={labelStyle}>Password * (min 8 chars)</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                    style={inputStyle}
                  />
                </div>
              )}

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 py-2.5 rounded-xl text-[13px] transition-colors hover:bg-white/10"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)", fontFamily: "var(--font-inter)" }}>
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-xl text-[13px] font-medium transition-opacity disabled:opacity-60"
                  style={{ background: "rgba(201,169,110,0.2)", border: "1px solid rgba(201,169,110,0.4)", color: "#c9a96e", fontFamily: "var(--font-inter)" }}>
                  {submitting ? "Saving…" : editMember ? "Save Changes" : "Add Member"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
