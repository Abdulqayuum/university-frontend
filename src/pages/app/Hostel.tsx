import { useState, useEffect } from "react";
import { AppLayout } from "@/layouts/AppLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Building2, Users, BedDouble, AlertTriangle, Search,
  Check, Clock, X, User, Calendar, LogIn, LogOut,
} from "lucide-react";
import { db } from "@/lib/backendClient";

// ─── Types ──────────────────────────────────────────────────────────────────
type RoomStatus = "occupied" | "vacant" | "maintenance" | "reserved";

interface Room {
  id: string;
  roomNo: string;
  floor: number;
  block: string;
  capacity: number;
  status: RoomStatus;
  type: string;
}

interface StudentAssignment {
  id: string;
  studentId: string;
  studentName: string;
  department: string;
  roomNo: string;
  block: string;
  floor: number;
  checkIn: string;
  checkOut?: string;
  status: "active" | "vacated";
  feeStatus: "paid" | "pending" | "overdue";
  contact: string;
}

// ─── Helpers ────────────────────────────────────────────────────────────────
const ROOM_STATUS_META: Record<RoomStatus, { label: string; bg: string; color: string }> = {
  occupied: { label: "Occupied", bg: "hsl(var(--primary))", color: "#fff" },
  vacant: { label: "Vacant", bg: "hsl(var(--success))", color: "#fff" },
  maintenance: { label: "Maintenance", bg: "hsl(var(--warning))", color: "#fff" },
  reserved: { label: "Reserved", bg: "hsl(var(--info))", color: "#fff" },
};

const FEE_STYLE: Record<string, string> = {
  paid: "bg-success-muted text-success",
  pending: "bg-warning-muted text-warning",
  overdue: "bg-error-muted text-error",
};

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

// ─── Room Grid Tab ───────────────────────────────────────────────────────────
function RoomGrid({ rooms, loading }: { rooms: Room[]; loading: boolean }) {
  const [selectedBlock, setSelectedBlock] = useState("A");
  const blocks = [...new Set(rooms.map((r) => r.block))].sort();
  const blockRooms = rooms.filter((r) => r.block === selectedBlock);
  const floors = [...new Set(blockRooms.map((r) => r.floor))].sort((a, b) => b - a);

  const occupied = rooms.filter((r) => r.status === "occupied").length;
  const vacant = rooms.filter((r) => r.status === "vacant").length;
  const maintenance = rooms.filter((r) => r.status === "maintenance").length;
  const blockOccupied = blockRooms.filter((r) => r.status === "occupied").length;
  const occupancyPct = blockRooms.length > 0 ? Math.round((blockOccupied / blockRooms.length) * 100) : 0;

  if (loading) return <div className="py-10 text-center text-sm text-muted-foreground">Loading rooms…</div>;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPICard label="Total Rooms" value={rooms.length} sub="All blocks" icon={<BedDouble className="w-5 h-5" />} bg="hsl(var(--primary-muted))" color="hsl(var(--primary))" />
        <KPICard label="Occupied" value={occupied} sub={`${rooms.length > 0 ? Math.round(occupied / rooms.length * 100) : 0}% occupancy`} icon={<Users className="w-5 h-5" />} bg="hsl(var(--success-muted))" color="hsl(var(--success))" />
        <KPICard label="Vacant" value={vacant} sub="Available now" icon={<BedDouble className="w-5 h-5" />} bg="hsl(var(--info-muted))" color="hsl(var(--info))" />
        <KPICard label="Maintenance" value={maintenance} sub="Temporarily unavailable" icon={<AlertTriangle className="w-5 h-5" />} bg="hsl(var(--warning-muted))" color="hsl(var(--warning))" />
      </div>

      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex gap-2">
          {blocks.map((b) => (
            <button key={b} onClick={() => setSelectedBlock(b)}
              className="px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors"
              style={{ background: selectedBlock === b ? "hsl(var(--primary))" : "hsl(var(--muted))", color: selectedBlock === b ? "hsl(var(--primary-foreground))" : "hsl(var(--muted-foreground))" }}>
              Block {b}
            </button>
          ))}
        </div>
        <div className="text-sm text-muted-foreground">
          Occupancy: <span className="font-semibold" style={{ color: "hsl(var(--primary))" }}>{occupancyPct}%</span>
          <span className="ml-2">({blockOccupied}/{blockRooms.length} rooms)</span>
        </div>
        <div className="ml-auto flex items-center gap-3 flex-wrap">
          {(Object.entries(ROOM_STATUS_META) as [RoomStatus, typeof ROOM_STATUS_META[RoomStatus]][]).map(([status, meta]) => (
            <div key={status} className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className="w-3 h-3 rounded-sm" style={{ background: meta.bg }} />
              {meta.label}
            </div>
          ))}
        </div>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-5">
          <div className="space-y-6">
            {floors.map((floor) => {
              const floorRooms = blockRooms.filter((r) => r.floor === floor);
              return (
                <div key={floor}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="text-xs font-bold px-2 py-1 rounded"
                      style={{ background: "hsl(var(--primary-muted))", color: "hsl(var(--primary))" }}>
                      Floor {floor}
                    </div>
                    <div className="flex-1 h-px" style={{ background: "hsl(var(--border))" }} />
                    <span className="text-[11px] text-muted-foreground">
                      {floorRooms.filter((r) => r.status === "occupied").length}/{floorRooms.length} occupied
                    </span>
                  </div>
                  <div className="grid grid-cols-8 gap-2">
                    {floorRooms.map((room) => (
                      <div key={room.id}
                        className="rounded-lg p-2 flex flex-col items-center justify-center gap-1 transition-all hover:scale-105 hover:shadow-md select-none cursor-pointer"
                        style={{ background: ROOM_STATUS_META[room.status]?.bg ?? "hsl(var(--muted))", minHeight: "64px", opacity: room.status === "maintenance" ? 0.7 : 1 }}>
                        <div className="text-[10px] font-bold" style={{ color: ROOM_STATUS_META[room.status]?.color ?? "#000" }}>{room.roomNo}</div>
                        <BedDouble className="w-4 h-4" style={{ color: ROOM_STATUS_META[room.status]?.color ?? "#000", opacity: 0.8 }} />
                        <div className="text-[9px] font-medium" style={{ color: ROOM_STATUS_META[room.status]?.color ?? "#000", opacity: 0.9 }}>
                          {room.status === "maintenance" ? "Maint." : room.status === "reserved" ? "Res." : room.status === "occupied" ? "Occ." : "Free"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            {floors.length === 0 && (
              <div className="py-10 text-center text-sm text-muted-foreground">No rooms data for Block {selectedBlock}.</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Assignments Tab ─────────────────────────────────────────────────────────
function AssignmentsTab({ assignments, loading }: { assignments: StudentAssignment[]; loading: boolean }) {
  const [search, setSearch] = useState("");
  const [blockFilter, setBlockFilter] = useState("all");
  const [feeFilter, setFeeFilter] = useState("all");

  const blocks = [...new Set(assignments.map((a) => a.block))].sort();
  const filtered = assignments.filter((a) => {
    const q = search.toLowerCase();
    const matchSearch = a.studentName.toLowerCase().includes(q) || a.studentId.toLowerCase().includes(q) || a.roomNo.toLowerCase().includes(q);
    const matchBlock = blockFilter === "all" || a.block === blockFilter;
    const matchFee = feeFilter === "all" || a.feeStatus === feeFilter;
    return matchSearch && matchBlock && matchFee;
  });

  const activeCount = assignments.filter((a) => a.status === "active").length;
  const overdueCount = assignments.filter((a) => a.feeStatus === "overdue").length;

  if (loading) return <div className="py-10 text-center text-sm text-muted-foreground">Loading assignments…</div>;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPICard label="Total Residents" value={assignments.length} sub="All blocks" icon={<Users className="w-5 h-5" />} bg="hsl(var(--primary-muted))" color="hsl(var(--primary))" />
        <KPICard label="Active" value={activeCount} sub="Currently residing" icon={<User className="w-5 h-5" />} bg="hsl(var(--success-muted))" color="hsl(var(--success))" />
        <KPICard label="Fee Overdue" value={overdueCount} sub="Need attention" icon={<AlertTriangle className="w-5 h-5" />} bg="hsl(var(--error-muted))" color="hsl(var(--error))" />
        <KPICard label="Vacated" value={assignments.filter((a) => a.status === "vacated").length} sub="This semester" icon={<LogOut className="w-5 h-5" />} bg="hsl(var(--muted))" color="hsl(var(--muted-foreground))" />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[160px] max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search student or room…" className="pl-8 h-9 text-sm" />
        </div>
        <select value={blockFilter} onChange={(e) => setBlockFilter(e.target.value)}
          className="h-9 px-3 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
          <option value="all">All Blocks</option>
          {blocks.map((b) => <option key={b} value={b}>Block {b}</option>)}
        </select>
        <select value={feeFilter} onChange={(e) => setFeeFilter(e.target.value)}
          className="h-9 px-3 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30">
          <option value="all">All Fee Status</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="overdue">Overdue</option>
        </select>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "hsl(var(--muted))" }}>
                  {["Student", "Room", "Block / Floor", "Department", "Check-In", "Contact", "Fee Status", "Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-sm text-muted-foreground">No assignments found.</td></tr>
                ) : filtered.map((a) => (
                  <tr key={a.id} className="border-t border-border hover:bg-muted/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-sm">{a.studentName}</div>
                      <div className="text-[11px] text-muted-foreground font-mono">{a.studentId}</div>
                    </td>
                    <td className="px-4 py-3 text-sm font-mono font-bold text-primary">{a.roomNo}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">Block {a.block} / Floor {a.floor}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{a.department}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground flex items-center gap-1"><LogIn className="w-3 h-3" />{a.checkIn}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{a.contact || "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full capitalize ${FEE_STYLE[a.feeStatus]}`}>{a.feeStatus}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full capitalize ${a.status === "active" ? "bg-success-muted text-success" : "bg-muted text-muted-foreground"}`}>{a.status}</span>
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

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Hostel() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingAssignments, setLoadingAssignments] = useState(true);

  useEffect(() => {
    db.from("hostel_rooms").select("*").order("block").then(({ data }) => {
      setRooms((data ?? []).map((r) => ({
        id: r.id,
        roomNo: r.room_no,
        floor: r.floor,
        block: r.block,
        capacity: r.capacity,
        status: r.status as RoomStatus,
        type: r.type,
      })));
      setLoadingRooms(false);
    });

    db.from("hostel_assignments").select("*").order("check_in", { ascending: false }).then(({ data }) => {
      setAssignments((data ?? []).map((a) => ({
        id: a.id,
        studentId: a.student_id,
        studentName: a.student_name,
        department: a.department,
        roomNo: a.room_no,
        block: a.block,
        floor: a.floor,
        checkIn: a.check_in,
        checkOut: a.check_out ?? undefined,
        status: a.status as "active" | "vacated",
        feeStatus: a.fee_status as "paid" | "pending" | "overdue",
        contact: a.contact ?? "",
      })));
      setLoadingAssignments(false);
    });
  }, []);

  return (
    <AppLayout title="Hostel">
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Hostel Management</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Spring 2025 — Room allocation & resident management</p>
        </div>

        <Tabs defaultValue="rooms">
          <TabsList className="mb-4">
            <TabsTrigger value="rooms">Room Allocation</TabsTrigger>
            <TabsTrigger value="assignments">Student Assignments</TabsTrigger>
          </TabsList>
          <TabsContent value="rooms">
            <RoomGrid rooms={rooms} loading={loadingRooms} />
          </TabsContent>
          <TabsContent value="assignments">
            <AssignmentsTab assignments={assignments} loading={loadingAssignments} />
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}

