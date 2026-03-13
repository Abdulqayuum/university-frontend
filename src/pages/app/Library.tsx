import { useState, useMemo, useEffect } from "react";
import { AppLayout } from "@/layouts/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  BookOpen, Search, BookMarked, AlertTriangle, Star, Users, Hash, Tag, Check,
  Plus, Clock, DollarSign, Pencil, Trash2, X, Library, Bookmark, Lock,
} from "lucide-react";
import { db } from "@/lib/backendClient";

// ─── Types ──────────────────────────────────────────────────────────────────
interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  category: string;
  publisher: string;
  year: number;
  edition: string;
  totalCopies: number;
  availableCopies: number;
  location: string;
  description: string;
  rating: number;
  coverColor: string;
}

interface IssueRecord {
  id: string;
  bookId: string;
  bookTitle: string;
  studentId: string;
  studentName: string;
  department: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: "issued" | "returned" | "overdue";
  fineAmount: number;
  finePaid: boolean;
}

const CATEGORIES = ["All", "Computer Science", "Mathematics", "Physics", "Business", "English Literature", "History", "Biology", "Chemistry", "Engineering", "Reference"];

// ─── Helpers ────────────────────────────────────────────────────────────────
function AvailabilityBadge({ available, total }: { available: number; total: number }) {
  const pct = available / total;
  const bg = available === 0 ? "hsl(var(--error-muted))" : pct <= 0.3 ? "hsl(var(--warning-muted))" : "hsl(var(--success-muted))";
  const color = available === 0 ? "hsl(var(--error))" : pct <= 0.3 ? "hsl(var(--warning))" : "hsl(var(--success))";
  const label = available === 0 ? "Unavailable" : `${available}/${total} Available`;
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold" style={{ background: bg, color }}>
      {available === 0 ? <AlertTriangle className="w-3 h-3" /> : <Check className="w-3 h-3" />}
      {label}
    </span>
  );
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} className="w-3 h-3" style={{
          fill: s <= Math.round(rating) ? "hsl(var(--accent))" : "none",
          color: s <= Math.round(rating) ? "hsl(var(--accent))" : "hsl(var(--border))",
        }} />
      ))}
      <span className="text-[11px] text-muted-foreground ml-0.5">{rating}</span>
    </div>
  );
}

function BookCover({ book, size = "md" }: { book: Book; size?: "sm" | "md" | "lg" }) {
  const dims = size === "sm" ? "w-10 h-14" : size === "lg" ? "w-24 h-32" : "w-14 h-20";
  const text = size === "sm" ? "text-[8px]" : size === "lg" ? "text-xs" : "text-[9px]";
  return (
    <div className={`${dims} rounded-md flex flex-col items-center justify-center flex-shrink-0 relative overflow-hidden`}
      style={{ background: book.coverColor || "#1e3a5f" }}>
      <div className="absolute inset-0 opacity-10" style={{ background: "repeating-linear-gradient(90deg,#fff 0,#fff 1px,transparent 0,transparent 50%)", backgroundSize: "8px" }} />
      <BookOpen className={`${size === "lg" ? "w-8 h-8" : "w-5 h-5"} text-white/80`} />
      <span className={`${text} text-white/70 font-medium text-center px-1 mt-1 leading-tight`}>{book.title.slice(0, 12)}</span>
    </div>
  );
}

function KPICard({ label, value, sub, icon, bg, color }: { label: string; value: string | number; sub?: string; icon: React.ReactNode; bg: string; color: string }) {
  return (
    <Card>
      <CardContent className="p-4 flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
          <div style={{ color }}>{icon}</div>
        </div>
        <div>
          <div className="text-xl font-bold leading-tight">{value}</div>
          <div className="text-xs text-muted-foreground">{label}</div>
          {sub && <div className="text-[11px] font-medium mt-0.5" style={{ color }}>{sub}</div>}
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Book Catalog Tab ────────────────────────────────────────────────────────
function BookCatalog({ books, loading, onRefresh }: { books: Book[]; loading: boolean; onRefresh: () => void }) {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [availability, setAvailability] = useState("all");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  const filtered = useMemo(() => books.filter((b) => {
    const q = search.toLowerCase();
    const matchSearch = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.isbn.includes(q);
    const matchCat = category === "All" || b.category === category;
    const matchAvail = availability === "all" || (availability === "available" && b.availableCopies > 0) || (availability === "unavailable" && b.availableCopies === 0);
    return matchSearch && matchCat && matchAvail;
  }), [search, category, availability, books]);

  const totalBooks = books.reduce((s, b) => s + b.totalCopies, 0);
  const availableBooks = books.reduce((s, b) => s + b.availableCopies, 0);

  if (loading) return <div className="py-10 text-center text-sm text-muted-foreground">Loading books…</div>;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPICard label="Total Titles" value={books.length} icon={<Library className="w-5 h-5" />} bg="hsl(var(--primary-muted))" color="hsl(var(--primary))" />
        <KPICard label="Total Copies" value={totalBooks} sub={`${books.length} unique titles`} icon={<BookOpen className="w-5 h-5" />} bg="hsl(var(--info-muted))" color="hsl(var(--info))" />
        <KPICard label="Available Now" value={availableBooks} sub="Ready to issue" icon={<Check className="w-5 h-5" />} bg="hsl(var(--success-muted))" color="hsl(var(--success))" />
        <KPICard label="Currently Out" value={totalBooks - availableBooks} sub="Issued to students" icon={<Bookmark className="w-5 h-5" />} bg="hsl(var(--warning-muted))" color="hsl(var(--warning))" />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[160px] max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, author, ISBN…" className="pl-8 h-9 text-sm" />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="h-9 text-sm w-40 sm:w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={availability} onValueChange={setAvailability}>
          <SelectTrigger className="h-9 text-sm w-32 sm:w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Books</SelectItem>
            <SelectItem value="available">Available</SelectItem>
            <SelectItem value="unavailable">Unavailable</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex rounded-lg overflow-hidden border border-border ml-auto">
          {(["grid", "list"] as const).map((v) => (
            <button key={v} onClick={() => setView(v)} className="px-3 py-1.5 text-xs transition-colors"
              style={{ background: view === v ? "hsl(var(--primary))" : "hsl(var(--background))", color: view === v ? "hsl(var(--primary-foreground))" : "hsl(var(--muted-foreground))" }}>
              {v === "grid" ? "⊞ Grid" : "☰ List"}
            </button>
          ))}
        </div>
      </div>

      {view === "grid" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filtered.map((book) => (
            <Card key={book.id} className="cursor-pointer hover:shadow-md transition-all hover:-translate-y-0.5 group" onClick={() => setSelectedBook(book)}>
              <CardContent className="p-4 flex flex-col items-center text-center gap-2">
                <BookCover book={book} size="lg" />
                <div className="w-full">
                  <div className="font-semibold text-xs leading-tight line-clamp-2 group-hover:text-primary transition-colors">{book.title}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5 truncate">{book.author}</div>
                  <div className="mt-1.5 flex justify-center">
                    <AvailabilityBadge available={book.availableCopies} total={book.totalCopies} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {view === "list" && (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ background: "hsl(var(--muted))" }}>
                    {["Book", "ISBN", "Category", "Location", "Rating", "Availability"].map((h) => (
                      <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((book) => (
                    <tr key={book.id} className="border-t border-border hover:bg-muted/40 cursor-pointer transition-colors" onClick={() => setSelectedBook(book)}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <BookCover book={book} size="sm" />
                          <div>
                            <div className="font-semibold text-sm">{book.title}</div>
                            <div className="text-xs text-muted-foreground">{book.author}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-muted-foreground">{book.isbn}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{book.category}</td>
                      <td className="px-4 py-3 text-xs font-mono text-muted-foreground">{book.location}</td>
                      <td className="px-4 py-3"><StarRating rating={book.rating} /></td>
                      <td className="px-4 py-3"><AvailabilityBadge available={book.availableCopies} total={book.totalCopies} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Book Detail Dialog */}
      {selectedBook && (
        <Dialog open onOpenChange={() => setSelectedBook(null)}>
          <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
            <div className="flex items-start gap-4 p-6 border-b border-border bg-muted/20">
              <BookCover book={selectedBook} size="lg" />
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-foreground leading-tight">{selectedBook.title}</h3>
                <p className="text-sm text-muted-foreground mt-0.5">{selectedBook.author}</p>
                <div className="mt-2"><StarRating rating={selectedBook.rating} /></div>
                <div className="mt-2"><AvailabilityBadge available={selectedBook.availableCopies} total={selectedBook.totalCopies} /></div>
              </div>
              <button onClick={() => setSelectedBook(null)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors flex-shrink-0"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-3">
              {selectedBook.description && (
                <p className="text-xs text-muted-foreground leading-relaxed">{selectedBook.description}</p>
              )}
              <div className="grid grid-cols-2 gap-2">
                {[["ISBN", selectedBook.isbn], ["Category", selectedBook.category], ["Publisher", selectedBook.publisher], ["Year", String(selectedBook.year)], ["Edition", selectedBook.edition], ["Location", selectedBook.location]].map(([k, v]) => (
                  <div key={k} className="bg-muted/30 rounded-lg p-2.5">
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wide">{k}</div>
                    <div className="text-sm font-medium text-foreground mt-0.5">{v}</div>
                  </div>
                ))}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// ─── Issue Records Tab ───────────────────────────────────────────────────────
function IssueRecordsTab({ records, loading }: { records: IssueRecord[]; loading: boolean }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = records.filter((r) => {
    const matchSearch = r.studentName.toLowerCase().includes(search.toLowerCase()) || r.bookTitle.toLowerCase().includes(search.toLowerCase()) || r.studentId.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const overdue = records.filter((r) => r.status === "overdue").length;
  const totalFines = records.reduce((s, r) => s + r.fineAmount, 0);
  const issued = records.filter((r) => r.status === "issued").length;
  const returned = records.filter((r) => r.status === "returned").length;

  const STATUS_STYLE: Record<string, string> = {
    issued: "bg-info-muted text-info",
    returned: "bg-success-muted text-success",
    overdue: "bg-error-muted text-error",
  };

  if (loading) return <div className="py-10 text-center text-sm text-muted-foreground">Loading records…</div>;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPICard label="Currently Issued" value={issued} sub="Active loans" icon={<BookMarked className="w-5 h-5" />} bg="hsl(var(--info-muted))" color="hsl(var(--info))" />
        <KPICard label="Returned" value={returned} sub="This semester" icon={<Check className="w-5 h-5" />} bg="hsl(var(--success-muted))" color="hsl(var(--success))" />
        <KPICard label="Overdue" value={overdue} sub="Need follow-up" icon={<AlertTriangle className="w-5 h-5" />} bg="hsl(var(--error-muted))" color="hsl(var(--error))" />
        <KPICard label="Total Fines" value={`PKR ${totalFines.toLocaleString()}`} icon={<DollarSign className="w-5 h-5" />} bg="hsl(var(--warning-muted))" color="hsl(var(--warning))" />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[160px] max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student or book…" className="pl-8 h-9 text-sm" />
        </div>
        <div className="flex gap-1.5">
          {["all", "issued", "returned", "overdue"].map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors"
              style={{ background: statusFilter === s ? "hsl(var(--primary))" : "hsl(var(--muted))", color: statusFilter === s ? "hsl(var(--primary-foreground))" : "hsl(var(--muted-foreground))" }}>
              {s === "all" ? "All" : s}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "hsl(var(--muted))" }}>
                  {["Student", "Book", "Department", "Issue Date", "Due Date", "Return Date", "Fine", "Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-sm text-muted-foreground">No records found.</td></tr>
                ) : filtered.map((rec) => (
                  <tr key={rec.id} className="border-t border-border hover:bg-muted/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-sm">{rec.studentName}</div>
                      <div className="text-[11px] text-muted-foreground font-mono">{rec.studentId}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-foreground max-w-[180px] truncate">{rec.bookTitle}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{rec.department}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{rec.issueDate}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{rec.dueDate}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{rec.returnDate ?? "—"}</td>
                    <td className="px-4 py-3">
                      {rec.fineAmount > 0 ? (
                        <span className={`text-xs font-semibold ${rec.finePaid ? "text-success" : "text-error"}`}>
                          PKR {rec.fineAmount} {rec.finePaid ? "(Paid)" : "(Unpaid)"}
                        </span>
                      ) : <span className="text-xs text-muted-foreground">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_STYLE[rec.status]}`}>{rec.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Student View ─────────────────────────────────────────────────────────────
function StudentLibraryView({ books, loadingBooks }: { books: Book[]; loadingBooks: boolean }) {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-info-muted border border-info/20 rounded-lg text-sm text-info w-fit">
        <Lock className="w-4 h-4 flex-shrink-0" />
        <span>Browse the full library catalog — Spring 2025</span>
      </div>
      <BookCatalog books={books} loading={loadingBooks} onRefresh={() => {}} />
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function LibraryPage() {
  const { role } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [issueRecords, setIssueRecords] = useState<IssueRecord[]>([]);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [loadingRecords, setLoadingRecords] = useState(true);

  const isStudent = role === "student";

  const loadData = () => {
    db.from("books").select("*").order("title").then(({ data }) => {
      setBooks((data ?? []).map((b) => ({
        id: b.id,
        isbn: b.isbn,
        title: b.title,
        author: b.author,
        category: b.category,
        publisher: b.publisher ?? "",
        year: b.year ?? 0,
        edition: b.edition ?? "",
        totalCopies: b.total_copies,
        availableCopies: b.available_copies,
        location: b.location ?? "",
        description: b.description ?? "",
        rating: Number(b.rating) ?? 0,
        coverColor: b.cover_color ?? "#1e3a5f",
      })));
      setLoadingBooks(false);
    });

    if (!isStudent) {
      db.from("issue_records").select("*").order("created_at", { ascending: false }).then(({ data }) => {
        setIssueRecords((data ?? []).map((r) => ({
          id: r.id,
          bookId: r.book_id,
          bookTitle: r.book_title,
          studentId: r.student_id,
          studentName: r.student_name,
          department: r.department,
          issueDate: r.issue_date,
          dueDate: r.due_date,
          returnDate: r.return_date ?? undefined,
          status: r.status as IssueRecord["status"],
          fineAmount: Number(r.fine_amount) ?? 0,
          finePaid: r.fine_paid ?? false,
        })));
        setLoadingRecords(false);
      });
    }
  };

  useEffect(() => { loadData(); }, []);

  return (
    <AppLayout title="Library">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              {isStudent ? "Library Catalog" : "Library Management"}
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">Spring 2025</p>
          </div>
        </div>

        {isStudent ? (
          <StudentLibraryView books={books} loadingBooks={loadingBooks} />
        ) : (
          <Tabs defaultValue="catalog">
            <TabsList className="mb-4">
              <TabsTrigger value="catalog">Book Catalog</TabsTrigger>
              <TabsTrigger value="issues">Issue Records</TabsTrigger>
            </TabsList>
            <TabsContent value="catalog">
              <BookCatalog books={books} loading={loadingBooks} onRefresh={loadData} />
            </TabsContent>
            <TabsContent value="issues">
              <IssueRecordsTab records={issueRecords} loading={loadingRecords} />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </AppLayout>
  );
}

