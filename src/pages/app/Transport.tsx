import { useState, useEffect } from "react";
import { AppLayout } from "@/layouts/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Bus, Search, MapPin, User, Clock, CheckCircle2, AlertTriangle, TrendingUp, Users, X,
} from "lucide-react";
import { db } from "@/lib/backendClient";

// ─── Types ────────────────────────────────────────────────────────────────────
interface Route {
  id: string;
  routeNo: string;
  name: string;
  driver: string;
  driverPhone: string;
  vehicle: string;
  plateNo: string;
  capacity: number;
  enrolled: number;
  status: "active" | "inactive" | "suspended";
  departureTime: string;
  returnTime: string;
  distance: string;
  feePerMonth: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const statusBadge = (status: string) => {
  const map: Record<string, { label: string; className: string }> = {
    active:   { label: "Active",   className: "bg-success/10 text-success border-success/20" },
    inactive: { label: "Inactive", className: "bg-muted text-muted-foreground border-border" },
    suspended:{ label: "Suspended",className: "bg-destructive/10 text-destructive border-destructive/20" },
  };
  const cfg = map[status] ?? { label: status, className: "bg-muted text-muted-foreground" };
  return <Badge variant="outline" className={`text-[11px] ${cfg.className}`}>{cfg.label}</Badge>;
};

function occupancyBar(enrolled: number, capacity: number) {
  const pct = Math.round((enrolled / capacity) * 100);
  const color = pct >= 100 ? "bg-destructive" : pct >= 80 ? "bg-warning" : "bg-success";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-muted">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      <span className="text-xs text-muted-foreground whitespace-nowrap">{enrolled}/{capacity}</span>
    </div>
  );
}

// ─── Route Management ─────────────────────────────────────────────────────────
function RouteManagement({ routes, loading }: { routes: Route[]; loading: boolean }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);

  const filtered = routes.filter((r) => {
    const q = search.toLowerCase();
    const matchSearch = r.routeNo.toLowerCase().includes(q) || r.name.toLowerCase().includes(q) || r.driver.toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const activeRoutes = routes.filter((r) => r.status === "active").length;
  const totalCapacity = routes.reduce((s, r) => s + r.capacity, 0);
  const totalEnrolled = routes.reduce((s, r) => s + r.enrolled, 0);
  const avgOccupancy = totalCapacity > 0 ? Math.round((totalEnrolled / totalCapacity) * 100) : 0;

  if (loading) return <div className="py-10 text-center text-sm text-muted-foreground">Loading routes…</div>;

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Routes",    value: routes.length,    sub: "Configured",       icon: Bus,          bg: "hsl(var(--primary-muted))", color: "hsl(var(--primary))" },
          { label: "Active Routes",   value: activeRoutes,     sub: "Running today",    icon: CheckCircle2, bg: "hsl(var(--success-muted))", color: "hsl(var(--success))" },
          { label: "Students Enrolled",value: totalEnrolled,   sub: `of ${totalCapacity} seats`, icon: Users, bg: "hsl(var(--info-muted))",    color: "hsl(var(--info))" },
          { label: "Avg. Occupancy",  value: `${avgOccupancy}%`, sub: "Fleet average",  icon: TrendingUp,   bg: "hsl(var(--warning-muted))", color: "hsl(var(--warning))" },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label}>
              <CardContent className="p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: s.bg }}>
                  <Icon className="w-5 h-5" style={{ color: s.color }} />
                </div>
                <div>
                  <div className="text-xl font-bold leading-tight">{s.value}</div>
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                  <div className="text-[11px] text-muted-foreground/70 mt-0.5">{s.sub}</div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[160px] max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search route, driver…" className="pl-8 h-9 text-sm" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="h-9 text-sm w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Route Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((route) => (
          <Card key={route.id} className="hover:shadow-md transition-all cursor-pointer group" onClick={() => setSelectedRoute(route)}>
            <CardContent className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-primary font-mono">{route.routeNo}</span>
                    {statusBadge(route.status)}
                  </div>
                  <div className="font-semibold text-foreground mt-1 group-hover:text-primary transition-colors">{route.name}</div>
                </div>
                <Bus className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-1" />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <User className="w-3 h-3 flex-shrink-0" />
                  <span>{route.driver}</span>
                  {route.driverPhone && <span className="text-muted-foreground/60">· {route.driverPhone}</span>}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3 flex-shrink-0" />
                  <span>Departs {route.departureTime} · Returns {route.returnTime}</span>
                </div>
                {route.distance && (
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="w-3 h-3 flex-shrink-0" />
                    <span>{route.distance}</span>
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Occupancy</span>
                  <span className="font-semibold">{Math.round(route.enrolled / route.capacity * 100)}%</span>
                </div>
                {occupancyBar(route.enrolled, route.capacity)}
              </div>

              {route.feePerMonth > 0 && (
                <div className="text-xs text-muted-foreground border-t border-border pt-3">
                  Fee: <span className="font-semibold text-foreground">PKR {route.feePerMonth.toLocaleString()}/mo</span>
                  <span className="ml-2 text-[11px] font-mono bg-muted px-1.5 py-0.5 rounded">{route.plateNo}</span>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full py-12 text-center text-sm text-muted-foreground">No routes match your filter.</div>
        )}
      </div>

      {/* Route Detail Dialog */}
      <Dialog open={!!selectedRoute} onOpenChange={() => setSelectedRoute(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedRoute?.routeNo} — {selectedRoute?.name}</DialogTitle>
          </DialogHeader>
          {selectedRoute && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-muted/40 rounded-lg p-3">
                  <div className="text-muted-foreground text-xs mb-1">Driver</div>
                  <div className="font-medium">{selectedRoute.driver}</div>
                  {selectedRoute.driverPhone && <div className="text-xs text-muted-foreground">{selectedRoute.driverPhone}</div>}
                </div>
                <div className="bg-muted/40 rounded-lg p-3">
                  <div className="text-muted-foreground text-xs mb-1">Vehicle</div>
                  <div className="font-medium">{selectedRoute.vehicle}</div>
                  <div className="text-xs text-muted-foreground font-mono">{selectedRoute.plateNo}</div>
                </div>
                <div className="bg-muted/40 rounded-lg p-3">
                  <div className="text-muted-foreground text-xs mb-1">Schedule</div>
                  <div className="font-medium">{selectedRoute.departureTime} → {selectedRoute.returnTime}</div>
                </div>
                <div className="bg-muted/40 rounded-lg p-3">
                  <div className="text-muted-foreground text-xs mb-1">Enrollment</div>
                  <div className="font-medium">{selectedRoute.enrolled} / {selectedRoute.capacity}</div>
                </div>
              </div>
              {selectedRoute.feePerMonth > 0 && (
                <div className="flex items-center justify-between p-3 bg-primary-muted rounded-lg border border-primary/20">
                  <span className="text-sm font-semibold text-primary">Monthly Fee</span>
                  <span className="text-sm font-bold text-primary">PKR {selectedRoute.feePerMonth.toLocaleString()}</span>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Transport() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.from("transport_routes").select("*").order("route_no").then(({ data }) => {
      setRoutes((data ?? []).map((r) => ({
        id: r.id,
        routeNo: r.route_no,
        name: r.name,
        driver: r.driver,
        driverPhone: r.driver_phone ?? "",
        vehicle: r.vehicle,
        plateNo: r.plate_no,
        capacity: r.capacity,
        enrolled: r.enrolled,
        status: r.status as Route["status"],
        departureTime: r.departure_time,
        returnTime: r.return_time,
        distance: r.distance ?? "",
        feePerMonth: Number(r.fee_per_month) ?? 0,
      })));
      setLoading(false);
    });
  }, []);

  return (
    <AppLayout title="Transport">
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Transport Management</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Spring 2025 — Route & fleet management</p>
        </div>
        <RouteManagement routes={routes} loading={loading} />
      </div>
    </AppLayout>
  );
}

