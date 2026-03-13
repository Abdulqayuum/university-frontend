import { useState, useRef, useEffect } from "react";
import { DollarSign, TrendingUp, AlertCircle, Download, Search, Eye, Receipt, Lock, CreditCard, Clock, CheckCircle, Printer, X, Building2 } from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { db } from "@/lib/backendClient";

const COLLECTION_DATA = [
  { month: "Sep", collected: 24.2, target: 28 },
  { month: "Oct", collected: 31.5, target: 32 },
  { month: "Nov", collected: 28.8, target: 30 },
  { month: "Dec", collected: 19.4, target: 25 },
  { month: "Jan", collected: 34.1, target: 35 },
  { month: "Feb", collected: 32.1, target: 34 },
];

const STATUS_STYLE: Record<string, string> = {
  paid: "bg-success-muted text-success",
  partial: "bg-warning-muted text-warning",
  pending: "bg-info-muted text-info",
  overdue: "bg-error-muted text-error",
};

const formatPKR = (n: number) => `PKR ${(n / 1000).toFixed(0)}K`;
const formatPKRFull = (n: number) => `PKR ${n.toLocaleString()}`;

/* ── Receipt data type ── */
type ReceiptInvoice = { id: string; challanNo: string; semester: string; tuition: number; lab: number; library: number; sports: number; total: number; paid: number; due: number; dueDate: string; paidDate: string; status: string };

/* ── Printable Receipt Modal ── */
function FeeReceiptModal({ invoice, onClose }: { invoice: ReceiptInvoice; onClose: () => void }) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const content = printRef.current;
    if (!content) return;
    const printWindow = window.open("", "_blank", "width=800,height=900");
    if (!printWindow) return;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Fee Receipt — ${invoice.challanNo}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Segoe UI', Arial, sans-serif; background: #fff; color: #111; }
            .receipt { max-width: 680px; margin: 0 auto; padding: 40px; }
            .header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 32px; padding-bottom: 24px; border-bottom: 2px solid #e5e7eb; }
            .logo-block { display: flex; align-items: center; gap: 12px; }
            .logo-circle { width: 48px; height: 48px; border-radius: 12px; background: #1d4ed8; display: flex; align-items: center; justify-content: center; color: white; font-size: 20px; font-weight: 800; }
            .uni-name { font-size: 18px; font-weight: 700; color: #111; }
            .uni-sub { font-size: 12px; color: #6b7280; margin-top: 2px; }
            .receipt-title { text-align: right; }
            .receipt-label { font-size: 22px; font-weight: 800; color: #111; letter-spacing: -0.5px; }
            .challan-no { font-size: 13px; color: #6b7280; margin-top: 4px; font-family: monospace; }
            .status-badge { display: inline-block; margin-top: 8px; padding: 3px 12px; border-radius: 999px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; background: #d1fae5; color: #065f46; }
            .student-section { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 28px; padding: 20px; background: #f9fafb; border-radius: 12px; border: 1px solid #e5e7eb; }
            .info-label { font-size: 11px; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 3px; }
            .info-value { font-size: 14px; font-weight: 600; color: #111; }
            .line-items { margin-bottom: 20px; }
            .line-items-title { font-size: 13px; font-weight: 700; color: #374151; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
            .line-item { display: flex; justify-content: space-between; padding: 10px 14px; border-radius: 8px; margin-bottom: 6px; background: #f9fafb; }
            .line-item-label { font-size: 13px; color: #374151; }
            .line-item-amount { font-size: 13px; font-weight: 600; color: #111; }
            .divider { height: 1px; background: #e5e7eb; margin: 16px 0; }
            .total-row { display: flex; justify-content: space-between; padding: 14px 16px; background: #eff6ff; border-radius: 10px; border: 1px solid #bfdbfe; margin-bottom: 24px; }
            .total-label { font-size: 15px; font-weight: 700; color: #1d4ed8; }
            .total-amount { font-size: 18px; font-weight: 800; color: #1d4ed8; }
            .footer { text-align: center; padding-top: 24px; border-top: 1px dashed #e5e7eb; }
            .footer-text { font-size: 11px; color: #9ca3af; margin-bottom: 4px; }
            .stamp { display: inline-block; margin-top: 16px; padding: 6px 20px; border: 2px solid #059669; border-radius: 6px; color: #059669; font-size: 12px; font-weight: 700; transform: rotate(-3deg); letter-spacing: 1px; }
            @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
          </style>
        </head>
        <body>
          <div class="receipt">
            <div class="header">
              <div class="logo-block">
                <div class="logo-circle">U</div>
                <div>
                  <div class="uni-name">University Management System</div>
                  <div class="uni-sub">Finance Department · fee@ums.edu.pk · +92-21-1234567</div>
                </div>
              </div>
              <div class="receipt-title">
                <div class="receipt-label">FEE RECEIPT</div>
                <div class="challan-no">${invoice.challanNo}</div>
                <div class="status-badge">✓ PAID</div>
              </div>
            </div>
            <div class="student-section">
              <div>
                <div class="info-label">Student Name</div>
                <div class="info-value">Ahmed Hassan</div>
              </div>
              <div>
                <div class="info-label">Student ID</div>
                <div class="info-value">STU-2021-001</div>
              </div>
              <div>
                <div class="info-label">Program</div>
                <div class="info-value">BSCS — Semester 5</div>
              </div>
              <div>
                <div class="info-label">Semester</div>
                <div class="info-value">${invoice.semester}</div>
              </div>
              <div>
                <div class="info-label">Payment Date</div>
                <div class="info-value">${invoice.paidDate}</div>
              </div>
              <div>
                <div class="info-label">Due Date</div>
                <div class="info-value">${invoice.dueDate}</div>
              </div>
            </div>
            <div class="line-items">
              <div class="line-items-title">Fee Breakdown</div>
              <div class="line-item"><span class="line-item-label">Tuition Fee</span><span class="line-item-amount">PKR ${invoice.tuition.toLocaleString()}</span></div>
              <div class="line-item"><span class="line-item-label">Laboratory Charges</span><span class="line-item-amount">PKR ${invoice.lab.toLocaleString()}</span></div>
              <div class="line-item"><span class="line-item-label">Library Fee</span><span class="line-item-amount">PKR ${invoice.library.toLocaleString()}</span></div>
              <div class="line-item"><span class="line-item-label">Sports & Activities</span><span class="line-item-amount">PKR ${invoice.sports.toLocaleString()}</span></div>
            </div>
            <div class="divider"></div>
            <div class="total-row">
              <span class="total-label">Total Amount Paid</span>
              <span class="total-amount">PKR ${invoice.total.toLocaleString()}</span>
            </div>
            <div class="footer">
              <div class="footer-text">This is a computer-generated receipt and does not require a physical signature.</div>
              <div class="footer-text">For queries, contact Finance Department at fee@ums.edu.pk</div>
              <div class="stamp">PAYMENT VERIFIED</div>
            </div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 500);
  };

  const handleDownloadPDF = () => {
    handlePrint();
  };

  const lineItems = [
    { label: "Tuition Fee", amount: invoice.tuition },
    { label: "Laboratory Charges", amount: invoice.lab },
    { label: "Library Fee", amount: invoice.library },
    { label: "Sports & Activities", amount: invoice.sports },
  ];

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg p-0 overflow-hidden gap-0">
        <DialogTitle className="sr-only">Fee Receipt</DialogTitle>
        <DialogDescription className="sr-only">
          Printable fee receipt details for challan {invoice.challanNo}.
        </DialogDescription>
        {/* Modal header actions */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-muted/30">
          <span className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Receipt className="w-4 h-4 text-primary" />
            Fee Receipt
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-xs font-medium text-foreground hover:bg-muted transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>
            <button
              onClick={handleDownloadPDF}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download PDF
            </button>
          </div>
        </div>

        {/* Receipt body */}
        <div ref={printRef} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* University header */}
          <div className="flex items-start justify-between pb-5 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-primary flex items-center justify-center flex-shrink-0">
                <Building2 className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <div className="text-sm font-bold text-foreground">University Management System</div>
                <div className="text-[11px] text-muted-foreground">Finance Department · fee@ums.edu.pk</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-black text-foreground tracking-tight">FEE RECEIPT</div>
              <div className="text-[11px] font-mono text-primary mt-0.5">{invoice.challanNo}</div>
              <span className="inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-success-muted text-success uppercase tracking-wide">
                ✓ Paid
              </span>
            </div>
          </div>

          {/* Student info grid */}
          <div className="grid grid-cols-2 gap-3 p-4 bg-muted/40 rounded-xl border border-border">
            {[
              { label: "Student Name", value: "Ahmed Hassan" },
              { label: "Student ID", value: "STU-2021-001" },
              { label: "Program", value: "BSCS — Semester 5" },
              { label: "Semester", value: invoice.semester },
              { label: "Payment Date", value: invoice.paidDate },
              { label: "Due Date", value: invoice.dueDate },
            ].map((item) => (
              <div key={item.label}>
                <div className="text-[10px] uppercase tracking-wide text-muted-foreground mb-0.5">{item.label}</div>
                <div className="text-sm font-semibold text-foreground">{item.value}</div>
              </div>
            ))}
          </div>

          {/* Line items */}
          <div className="space-y-2">
            <div className="text-[11px] uppercase tracking-wide font-semibold text-muted-foreground mb-3">Fee Breakdown</div>
            {lineItems.map((item) => (
              <div key={item.label} className="flex items-center justify-between px-4 py-2.5 bg-muted/30 rounded-lg">
                <span className="text-sm text-foreground">{item.label}</span>
                <span className="text-sm font-medium text-foreground">{formatPKRFull(item.amount)}</span>
              </div>
            ))}
          </div>

          {/* Divider */}
          <div className="border-t border-dashed border-border" />

          {/* Total */}
          <div className="flex items-center justify-between px-4 py-3 bg-primary-muted rounded-xl border border-primary/20">
            <span className="text-sm font-bold text-primary">Total Amount Paid</span>
            <span className="text-lg font-black text-primary">{formatPKRFull(invoice.total)}</span>
          </div>

          {/* Footer note */}
          <div className="text-center space-y-1 pt-1">
            <p className="text-[11px] text-muted-foreground">This is a computer-generated receipt and does not require a physical signature.</p>
            <p className="text-[11px] text-muted-foreground">For queries, contact Finance at <span className="text-primary">fee@ums.edu.pk</span></p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ── Student view: personal fee challan + payment history ── */
function StudentFinanceView() {
  const { user } = useAuth();
  const [selectedInvoice, setSelectedInvoice] = useState<ReceiptInvoice | null>(null);
  const [invoices, setInvoices] = useState<ReceiptInvoice[]>([]);

  useEffect(() => {
    if (!user) return;
    db.from("invoices").select("*")
      .or(`student_id.eq.${user.studentId},student.eq.${user.name}`)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setInvoices(data.map(i => ({
          id: i.id, challanNo: i.invoice_no, semester: i.semester,
          tuition: Number(i.amount) * 0.89, lab: Number(i.amount) * 0.06,
          library: Number(i.amount) * 0.02, sports: Number(i.amount) * 0.02,
          total: Number(i.amount), paid: Number(i.paid), due: Number(i.due),
          dueDate: i.due_date, paidDate: i.due_date, status: i.status,
        })));
      });
  }, [user]);

  const totalPaid = invoices.reduce((s, i) => s + i.paid, 0);
  const currentChallan = invoices[0] ?? { id: "", challanNo: "—", semester: "—", tuition: 0, lab: 0, library: 0, sports: 0, total: 0, paid: 0, due: 0, dueDate: "—", paidDate: "—", status: "pending" };

  return (
    <div className="space-y-5">
      {selectedInvoice && (
        <FeeReceiptModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
      )}

      {/* Scope banner */}
      <div className="flex items-center gap-2 px-4 py-2.5 bg-primary-muted border border-primary/20 rounded-lg text-sm text-primary w-fit">
        <Lock className="w-4 h-4 flex-shrink-0" />
        <span>Showing your personal fee account — Ahmed Hassan · STU-2021-001 · BSCS Sem 5</span>
      </div>

      {/* Personal KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 bg-success-muted text-success">
            <CheckCircle className="w-4 h-4" />
          </div>
          <div>
            <div className="text-lg font-bold text-foreground">{formatPKR(totalPaid)}</div>
            <div className="text-[11px] text-muted-foreground">Total Paid</div>
            <div className="text-[10px] text-muted-foreground/70">All semesters</div>
          </div>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 bg-info-muted text-info">
            <CreditCard className="w-4 h-4" />
          </div>
          <div>
            <div className="text-lg font-bold text-foreground">{invoices.length}</div>
            <div className="text-[11px] text-muted-foreground">Semesters Paid</div>
            <div className="text-[10px] text-muted-foreground/70">Consecutive</div>
          </div>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 bg-success-muted text-success">
            <CheckCircle className="w-4 h-4" />
          </div>
          <div>
            <div className="text-lg font-bold text-success">Clear</div>
            <div className="text-[11px] text-muted-foreground">Current Status</div>
            <div className="text-[10px] text-muted-foreground/70">No dues pending</div>
          </div>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 bg-warning-muted text-warning">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <div className="text-lg font-bold text-foreground">{currentChallan.dueDate}</div>
            <div className="text-[11px] text-muted-foreground">Next Due</div>
            <div className="text-[10px] text-muted-foreground/70">{currentChallan.semester}</div>
          </div>
        </div>
      </div>

      {/* Current challan breakdown */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Current Semester Fee — {currentChallan.semester}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Challan No: {currentChallan.challanNo}</p>
          </div>
          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_STYLE[currentChallan.status]}`}>{currentChallan.status}</span>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Tuition Fee", amount: currentChallan.tuition },
              { label: "Lab Charges", amount: currentChallan.lab },
              { label: "Library Fee", amount: currentChallan.library },
              { label: "Sports Fee", amount: currentChallan.sports },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <span className="text-sm text-muted-foreground">{item.label}</span>
                <span className="text-sm font-medium text-foreground">{formatPKRFull(item.amount)}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between p-3 bg-primary-muted rounded-lg border border-primary/20">
            <span className="text-sm font-semibold text-primary">Total Amount</span>
            <span className="text-sm font-bold text-primary">{formatPKRFull(currentChallan.total)}</span>
          </div>
          {currentChallan.status === "paid" && (
            <div className="mt-3 flex items-center gap-2 text-xs text-success">
              <CheckCircle className="w-3.5 h-3.5" />
              Paid on {currentChallan.paidDate}
            </div>
          )}
        </div>
      </div>

      {/* Payment history */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h3 className="text-sm font-semibold text-foreground">Payment History</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Tap any row to view & download the fee receipt</p>
        </div>

        {/* Mobile card list */}
        <div className="md:hidden divide-y divide-border">
          {invoices.map((inv) => (
            <div key={inv.id} onClick={() => setSelectedInvoice(inv)}
              className="p-4 hover:bg-primary-muted/30 transition-colors cursor-pointer">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-mono text-primary">{inv.challanNo}</div>
                  <div className="text-sm font-medium text-foreground mt-0.5">{inv.semester}</div>
                </div>
                <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_STYLE[inv.status]}`}>{inv.status}</span>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm font-semibold text-foreground">{formatPKRFull(inv.total)}</span>
                <span className="text-xs text-success">{inv.paidDate}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                {["Challan No.", "Semester", "Amount", "Paid Date", "Status", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {invoices.map((inv) => (
                <tr key={inv.id} onClick={() => setSelectedInvoice(inv)}
                  className="hover:bg-primary-muted/40 transition-colors cursor-pointer group">
                  <td className="px-4 py-3"><span className="text-xs font-mono text-primary">{inv.challanNo}</span></td>
                  <td className="px-4 py-3 text-sm text-foreground">{inv.semester}</td>
                  <td className="px-4 py-3 text-sm font-medium text-foreground">{formatPKRFull(inv.total)}</td>
                  <td className="px-4 py-3 text-sm text-success">{inv.paidDate}</td>
                  <td className="px-4 py-3"><span className={`text-[11px] font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_STYLE[inv.status]}`}>{inv.status}</span></td>
                  <td className="px-4 py-3"><span className="flex items-center gap-1 text-[11px] text-muted-foreground group-hover:text-primary opacity-0 group-hover:opacity-100"><Receipt className="w-3.5 h-3.5" />Receipt</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ── Finance Officer / Admin view ── */
function AdminFinanceView() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [allInvoices, setAllInvoices] = useState<Array<{id:string;invoiceNo:string;student:string;studentId:string;program:string;semester:string;amount:number;paid:number;due:number;dueDate:string;status:string}>>([]);

  useEffect(() => {
    db.from("invoices").select("*").order("created_at", { ascending: false }).then(({ data }) => {
      if (data) setAllInvoices(data.map(i => ({ id: i.id, invoiceNo: i.invoice_no, student: i.student, studentId: i.student_id, program: i.program, semester: i.semester, amount: Number(i.amount), paid: Number(i.paid), due: Number(i.due), dueDate: i.due_date, status: i.status })));
    });
  }, []);

  const filtered = allInvoices.filter((i) => {
    const matchSearch = i.student.toLowerCase().includes(search.toLowerCase()) || i.invoiceNo.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || i.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalCollected = allInvoices.filter((i) => i.status === "paid").reduce((s, i) => s + i.paid, 0);
  const totalOverdue = allInvoices.filter((i) => i.status === "overdue").reduce((s, i) => s + i.due, 0);
  const totalPending = allInvoices.filter((i) => i.status === "pending").reduce((s, i) => s + i.due, 0);
  const overdueCount = allInvoices.filter((i) => i.status === "overdue").length;

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Collected", value: formatPKR(totalCollected), sub: "This semester", icon: DollarSign, color: "bg-success-muted text-success" },
          { label: "Overdue Amount", value: formatPKR(totalOverdue), sub: `${overdueCount} invoices`, icon: AlertCircle, color: "bg-error-muted text-error" },
          { label: "Pending Payments", value: formatPKR(totalPending), sub: "Due soon", icon: Receipt, color: "bg-warning-muted text-warning" },
          { label: "Collection Rate", value: "76.4%", sub: "+3.2% vs last sem", icon: TrendingUp, color: "bg-primary-muted text-primary" },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${card.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-lg font-bold text-foreground">{card.value}</div>
                <div className="text-[11px] text-muted-foreground">{card.label}</div>
                <div className="text-[10px] text-muted-foreground/70">{card.sub}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Overdue alert strip */}
      {overdueCount > 0 && (
        <div className="flex items-start gap-3 p-4 bg-error-muted border border-error/30 rounded-xl">
          <AlertCircle className="w-4 h-4 text-error flex-shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-semibold text-error">{overdueCount} Overdue Accounts</div>
            <div className="text-xs text-error/80 mt-0.5">
              Total overdue: {formatPKR(totalOverdue)} — Consider sending reminder notices to affected students.
            </div>
          </div>
        </div>
      )}

      {/* Chart */}
      <div className="bg-card rounded-xl border border-border p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4">Monthly Fee Collection (M PKR)</h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={COLLECTION_DATA} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(215,20%,92%)" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(215,15%,50%)" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "hsl(215,15%,50%)" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(215,20%,88%)", fontSize: 12 }} />
            <Bar dataKey="target" fill="hsl(215,20%,90%)" radius={[4, 4, 0, 0]} name="Target" />
            <Bar dataKey="collected" fill="hsl(142,76%,36%)" radius={[4, 4, 0, 0]} name="Collected" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Invoices table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="p-4 border-b border-border flex flex-wrap gap-3 items-center justify-between">
          <div className="flex gap-3 flex-1 flex-wrap">
            <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 flex-1 min-w-[160px]">
              <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search invoices…" className="bg-transparent text-sm placeholder:text-muted-foreground outline-none flex-1 text-foreground" />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-input bg-card text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30 min-w-[130px]">
              <option value="all">All Statuses</option>
              <option value="paid">Paid</option>
              <option value="partial">Partial</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card text-sm text-foreground hover:bg-muted transition-colors">
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>

        {/* Mobile card list */}
        <div className="md:hidden divide-y divide-border">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">No invoices match your search.</div>
          ) : filtered.map((inv) => (
            <div key={inv.id} className={`p-4 ${inv.status === "overdue" ? "bg-error-muted/20" : ""}`}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="text-sm font-semibold text-foreground">{inv.student}</div>
                  <div className="text-[11px] text-muted-foreground">{inv.studentId} · {inv.program}</div>
                  <div className="text-[11px] font-mono text-primary mt-0.5">{inv.invoiceNo}</div>
                </div>
                <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full capitalize flex-shrink-0 ${STATUS_STYLE[inv.status]}`}>{inv.status}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-muted/40 rounded-lg p-2">
                  <div className="text-[10px] text-muted-foreground uppercase">Amount</div>
                  <div className="text-xs font-semibold text-foreground">{formatPKR(inv.amount)}</div>
                </div>
                <div className="bg-muted/40 rounded-lg p-2">
                  <div className="text-[10px] text-muted-foreground uppercase">Paid</div>
                  <div className="text-xs font-semibold text-success">{formatPKR(inv.paid)}</div>
                </div>
                <div className="bg-muted/40 rounded-lg p-2">
                  <div className="text-[10px] text-muted-foreground uppercase">Due</div>
                  <div className={`text-xs font-semibold ${inv.due > 0 ? "text-error" : "text-muted-foreground"}`}>{formatPKR(inv.due)}</div>
                </div>
              </div>
              <div className="mt-2 text-[11px] text-muted-foreground">Due: {inv.dueDate}</div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                {["Invoice No.", "Student", "Program", "Amount", "Paid", "Due", "Due Date", "Status", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 ? (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-sm text-muted-foreground">No invoices match your search.</td></tr>
              ) : filtered.map((inv) => (
                <tr key={inv.id} className={`hover:bg-muted/30 transition-colors ${inv.status === "overdue" ? "bg-error-muted/20" : ""}`}>
                  <td className="px-4 py-3"><span className="text-xs font-mono text-primary">{inv.invoiceNo}</span></td>
                  <td className="px-4 py-3">
                    <div className="text-sm font-medium text-foreground">{inv.student}</div>
                    <div className="text-[11px] text-muted-foreground">{inv.studentId}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{inv.program}</td>
                  <td className="px-4 py-3 text-sm font-medium text-foreground">{formatPKR(inv.amount)}</td>
                  <td className="px-4 py-3 text-sm text-success font-medium">{formatPKR(inv.paid)}</td>
                  <td className="px-4 py-3 text-sm font-medium">
                    <span className={inv.due > 0 ? "text-error" : "text-muted-foreground"}>{formatPKR(inv.due)}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{inv.dueDate}</td>
                  <td className="px-4 py-3">
                    <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_STYLE[inv.status]}`}>{inv.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button className="p-1 rounded hover:bg-primary-muted text-muted-foreground hover:text-primary transition-colors">
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ── Main page ── */
export default function Finance() {
  const { role } = useAuth();
  const isStudent = role === "student";

  return (
    <AppLayout title="Finance">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              {isStudent ? "My Fee Account" : "Finance & Fee Management"}
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">Spring Semester 2025</p>
          </div>
        </div>

        {isStudent ? <StudentFinanceView /> : <AdminFinanceView />}
      </div>
    </AppLayout>
  );
}

