"use client";
import { use } from "react";
import Link from "next/link";
import { ArrowLeft, MessageCircle, Phone, Mail, Star, Calendar, Anchor, Receipt } from "lucide-react";

const CUSTOMERS = [
  {id:"1",name:"Aisha Khan",email:"aisha.k@gmail.com",phone:"+91 98765 43210",bookings:3,spent:185000,lastBooking:"2025-05-14",rating:5,avatar:"A"},
  {id:"2",name:"Rohan Dev",email:"rohan.d@gmail.com",phone:"+91 87654 32109",bookings:2,spent:95000,lastBooking:"2025-05-15",rating:5,avatar:"R"},
  {id:"3",name:"Divya Shah",email:"divya.s@gmail.com",phone:"+91 54321 09876",bookings:4,spent:210000,lastBooking:"2025-05-10",rating:5,avatar:"D"},
  {id:"4",name:"Karan Malhotra",email:"karan.m@gmail.com",phone:"+91 43210 98765",bookings:1,spent:95000,lastBooking:"2025-05-08",rating:4,avatar:"K"},
  {id:"5",name:"Sanjay Rao",email:"sanjay.r@outlook.com",phone:"+91 65432 10987",bookings:2,spent:180000,lastBooking:"2025-05-16",rating:5,avatar:"S"},
  {id:"6",name:"Pooja Nair",email:"pooja.n@yahoo.com",phone:"+91 32109 87654",bookings:1,spent:0,lastBooking:"2025-05-12",rating:3,avatar:"P"},
];

const BOOKING_HISTORY: Record<string, any[]> = {
  "1": [
    {code:"PYG-B-2201",yacht:"Sunset 42",date:"2025-05-14",occasion:"Birthday",amount:85000,status:"COMPLETED"},
    {code:"PYG-B-2089",yacht:"Orca",date:"2025-03-22",occasion:"Anniversary",amount:65000,status:"COMPLETED"},
    {code:"PYG-B-1944",yacht:"Polaris",date:"2025-01-10",occasion:"Corporate",amount:35000,status:"COMPLETED"},
  ],
  "2": [
    {code:"PYG-B-2198",yacht:"Malini",date:"2025-05-15",occasion:"Couple Date",amount:45000,status:"CONFIRMED"},
    {code:"PYG-B-2101",yacht:"Prestige 36",date:"2025-04-01",occasion:"Sunset Cruise",amount:50000,status:"COMPLETED"},
  ],
  "3": [
    {code:"PYG-B-2188",yacht:"Sunset 42",date:"2025-05-10",occasion:"Birthday",amount:85000,status:"COMPLETED"},
    {code:"PYG-B-2055",yacht:"Orca",date:"2025-04-15",occasion:"DJ Night",amount:55000,status:"COMPLETED"},
    {code:"PYG-B-1980",yacht:"Polaris",date:"2025-02-28",occasion:"Corporate",amount:40000,status:"COMPLETED"},
    {code:"PYG-B-1870",yacht:"Malini",date:"2024-12-20",occasion:"New Year",amount:30000,status:"COMPLETED"},
  ],
  "4": [
    {code:"PYG-B-2175",yacht:"Prestige 36",date:"2025-05-08",occasion:"Couple Date",amount:95000,status:"CONFIRMED"},
  ],
  "5": [
    {code:"PYG-B-2210",yacht:"Sunset 42",date:"2025-05-16",occasion:"Bachelor Party",amount:95000,status:"CONFIRMED"},
    {code:"PYG-B-2090",yacht:"Orca",date:"2025-03-30",occasion:"Birthday",amount:85000,status:"COMPLETED"},
  ],
  "6": [
    {code:"PYG-B-2181",yacht:"Malini",date:"2025-05-12",occasion:"Sunset Cruise",amount:0,status:"CANCELLED"},
  ],
};

const STATUS_COLORS: Record<string, {bg:string;color:string}> = {
  COMPLETED: {bg:"rgba(34,197,94,0.1)",color:"#4ade80"},
  CONFIRMED: {bg:"rgba(201,169,110,0.12)",color:"#c9a96e"},
  CANCELLED: {bg:"rgba(239,68,68,0.1)",color:"#f87171"},
  PENDING:   {bg:"rgba(251,191,36,0.1)",color:"#fbbf24"},
};

const fmt = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const customer = CUSTOMERS.find((c) => c.id === id);
  const bookings = BOOKING_HISTORY[id] || [];

  if (!customer) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="text-5xl">🔍</div>
        <p className="text-white text-lg" style={{ fontFamily: "var(--font-cormorant)" }}>Customer not found</p>
        <Link href="/admin/customers" className="text-[13px]" style={{ color: "#c9a96e" }}>← Back to Customers</Link>
      </div>
    );
  }

  const stats = [
    { label: "Total Bookings", value: String(customer.bookings), icon: Anchor, color: "#c9a96e" },
    { label: "Total Spent", value: fmt(customer.spent), icon: Receipt, color: "#6366f1" },
    {
      label: "Rating",
      value: `${customer.rating}/5`,
      icon: Star,
      color: "#fbbf24",
      extra: (
        <div className="flex gap-0.5 mt-1">
          {Array.from({ length: 5 }, (_, j) => (
            <Star key={j} size={10} fill={j < customer.rating ? "#fbbf24" : "transparent"} style={{ color: "#fbbf24" }} />
          ))}
        </div>
      ),
    },
    {
      label: "Last Visit",
      value: new Date(customer.lastBooking).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      icon: Calendar,
      color: "#22d3ee",
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/customers"
            className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors"
            style={{ border: "1px solid rgba(255,255,255,0.08)" }}
          >
            <ArrowLeft size={16} style={{ color: "rgba(255,255,255,0.5)" }} />
          </Link>
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase mb-0.5" style={{ color: "rgba(201,169,110,0.6)", fontFamily: "var(--font-inter)" }}>CRM · Customers</p>
            <h1 className="text-white" style={{ fontFamily: "var(--font-cormorant)", fontSize: "22px", fontWeight: 300 }}>
              {customer.name}
            </h1>
          </div>
        </div>
        {/* Contact action buttons */}
        <div className="flex gap-2">
          <a
            href={`https://wa.me/${customer.phone.replace(/\D/g, "")}`}
            target="_blank"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-[12px]"
            style={{ background: "rgba(37,211,102,0.1)", border: "1px solid rgba(37,211,102,0.2)", color: "#25d366", fontFamily: "var(--font-inter)" }}
          >
            <MessageCircle size={13} /> WhatsApp
          </a>
          <a
            href={`tel:${customer.phone}`}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-[12px]"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)", fontFamily: "var(--font-inter)" }}
          >
            <Phone size={13} /> Call
          </a>
          <a
            href={`mailto:${customer.email}`}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-[12px]"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)", fontFamily: "var(--font-inter)" }}
          >
            <Mail size={13} /> Email
          </a>
        </div>
      </div>

      {/* Profile card */}
      <div className="rounded-2xl p-6" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="flex items-center gap-5">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold shrink-0"
            style={{ background: "rgba(201,169,110,0.15)", color: "#c9a96e", fontFamily: "var(--font-inter)" }}
          >
            {customer.avatar}
          </div>
          <div>
            <h2 className="text-white text-xl font-light" style={{ fontFamily: "var(--font-cormorant)" }}>{customer.name}</h2>
            <div className="flex flex-wrap gap-x-5 gap-y-1 mt-1.5">
              <span className="text-[12px] flex items-center gap-1.5" style={{ color: "rgba(255,255,255,0.45)", fontFamily: "var(--font-inter)" }}>
                <Mail size={11} /> {customer.email}
              </span>
              <span className="text-[12px] flex items-center gap-1.5" style={{ color: "rgba(255,255,255,0.45)", fontFamily: "var(--font-inter)" }}>
                <Phone size={11} /> {customer.phone}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, extra }) => (
          <div key={label} className="rounded-2xl p-5" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] tracking-[0.12em] uppercase" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>{label}</p>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${color}1a` }}>
                <Icon size={13} style={{ color }} />
              </div>
            </div>
            <p className="text-[18px] font-medium" style={{ color, fontFamily: "var(--font-inter)" }}>{value}</p>
            {extra}
          </div>
        ))}
      </div>

      {/* Booking History */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <h3 className="text-white font-medium text-sm" style={{ fontFamily: "var(--font-inter)" }}>Booking History</h3>
          <p className="text-[11px] mt-0.5" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>{bookings.length} bookings</p>
        </div>
        {bookings.length === 0 ? (
          <div className="py-12 text-center">
            <div className="text-3xl mb-3">⚓</div>
            <p className="text-[13px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>No bookings yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  {["Booking Code", "Yacht", "Date", "Occasion", "Amount", "Status"].map((h) => (
                    <th key={h} className="text-left px-5 py-3 text-[10px] tracking-[0.2em] uppercase" style={{ color: "rgba(255,255,255,0.25)", fontFamily: "var(--font-inter)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bookings.map((b, i) => {
                  const sc = STATUS_COLORS[b.status] || STATUS_COLORS.PENDING;
                  return (
                    <tr key={i} className="group hover:bg-white/[0.02] transition-colors" style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                      <td className="px-5 py-3.5">
                        <span className="text-[12px] font-mono" style={{ color: "#c9a96e", fontFamily: "var(--font-inter)" }}>{b.code}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-[13px]" style={{ color: "rgba(255,255,255,0.8)", fontFamily: "var(--font-inter)" }}>{b.yacht}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-[12px]" style={{ color: "rgba(255,255,255,0.5)", fontFamily: "var(--font-inter)" }}>
                          {new Date(b.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-[12px]" style={{ color: "rgba(255,255,255,0.5)", fontFamily: "var(--font-inter)" }}>{b.occasion}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-[13px] font-medium" style={{ color: "rgba(255,255,255,0.8)", fontFamily: "var(--font-inter)" }}>
                          {b.amount > 0 ? fmt(b.amount) : "—"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="px-2.5 py-1 rounded-lg text-[11px] font-medium" style={{ background: sc.bg, color: sc.color, fontFamily: "var(--font-inter)" }}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
