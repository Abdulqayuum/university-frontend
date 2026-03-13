import { useEffect, useState } from "react";
import { AppLayout } from "@/layouts/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import { Calendar, Clock, MapPin, Users, BookOpen, Lock, GraduationCap, School } from "lucide-react";
import { db } from "@/lib/backendClient";

interface ClassEntry {
  id: string;
  course: string;
  title: string;
  day: string;
  time: string;
  room: string;
  faculty: string;
  type: string;
  students: number;
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const TYPE_COLORS: Record<string, string> = {
  Lecture:  "bg-primary-muted text-primary border-l-2 border-primary",
  Lab:      "bg-info-muted text-info border-l-2 border-info",
  Tutorial: "bg-success-muted text-success border-l-2 border-success",
  Seminar:  "bg-accent-muted text-accent-foreground border-l-2 border-accent",
};

function ScopeBanner({ icon: Icon, text, color }: { icon: React.ElementType; text: string; color: string }) {
  return (
    <div className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg border text-sm w-fit ${color}`}>
      <Icon className="w-4 h-4 flex-shrink-0" />
      <span>{text}</span>
    </div>
  );
}

function WeeklyGrid({ schedule }: { schedule: ClassEntry[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
      {DAYS.map((day) => {
        const dayClasses = schedule.filter((s) => s.day === day);
        return (
          <div key={day} className="space-y-2">
            <div className="text-xs font-bold text-foreground uppercase tracking-wide px-1 py-2 border-b border-border flex items-center gap-1">
              <Calendar className="w-3 h-3 text-primary" />
              {day}
              <span className="ml-auto text-muted-foreground font-normal">{dayClasses.length}</span>
            </div>
            {dayClasses.length === 0 ? (
              <div className="text-center py-8 text-xs text-muted-foreground">No classes</div>
            ) : (
              dayClasses.map((cls) => (
                <div key={cls.id} className={`rounded-lg p-3 cursor-pointer hover:shadow-md transition-all ${TYPE_COLORS[cls.type] ?? "bg-muted text-foreground"}`}>
                  <div className="text-[10px] font-bold uppercase tracking-wide mb-1">{cls.course}</div>
                  <div className="text-xs font-semibold leading-snug mb-2">{cls.title}</div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1 text-[10px] opacity-80">
                      <Clock className="w-2.5 h-2.5 flex-shrink-0" /> {cls.time}
                    </div>
                    <div className="flex items-center gap-1 text-[10px] opacity-80">
                      <MapPin className="w-2.5 h-2.5 flex-shrink-0" /> {cls.room}
                    </div>
                    <div className="flex items-center gap-1 text-[10px] opacity-80">
                      <Users className="w-2.5 h-2.5 flex-shrink-0" /> {cls.students} students
                    </div>
                  </div>
                  <div className="mt-2 pt-2 border-t border-current/20 text-[10px] opacity-70 truncate">
                    {cls.faculty}
                  </div>
                </div>
              ))
            )}
          </div>
        );
      })}
    </div>
  );
}

function ScheduleTable({ schedule, showFaculty = true }: { schedule: ClassEntry[]; showFaculty?: boolean }) {
  const headers = ["Course", "Title", "Day", "Time", "Room", "Type", "Students", ...(showFaculty ? ["Faculty"] : [])];
  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <div className="px-4 py-3 border-b border-border">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-primary" />
          {showFaculty ? "All Classes This Week" : "Your Classes This Week"}
          <span className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full font-medium">{schedule.length}</span>
        </h3>
      </div>
      <div className="md:hidden divide-y divide-border">
        {schedule.map((cls) => (
          <div key={cls.id} className={`p-4 border-l-4 ${TYPE_COLORS[cls.type] ?? ""}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-primary font-mono">{cls.course}</span>
                <div className="text-sm font-semibold text-foreground mt-0.5">{cls.title}</div>
              </div>
              <span className={`text-[11px] font-medium px-2 py-0.5 rounded flex-shrink-0 ${TYPE_COLORS[cls.type] ?? ""}`}>{cls.type}</span>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2 text-[11px] text-muted-foreground">
              <div className="flex items-center gap-1"><Clock className="w-3 h-3" />{cls.time}</div>
              <div className="flex items-center gap-1"><MapPin className="w-3 h-3" />{cls.room}</div>
              <div className="flex items-center gap-1"><Calendar className="w-3 h-3" />{cls.day}</div>
              <div className="flex items-center gap-1"><Users className="w-3 h-3" />{cls.students} students</div>
              {showFaculty && <div className="col-span-2 truncate">{cls.faculty}</div>}
            </div>
          </div>
        ))}
      </div>
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-muted/50 border-b border-border">
              {headers.map((h) => (
                <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {schedule.length === 0 ? (
              <tr><td colSpan={headers.length} className="px-4 py-8 text-center text-sm text-muted-foreground">No classes scheduled.</td></tr>
            ) : schedule.map((cls) => (
              <tr key={cls.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3"><span className="text-xs font-bold text-primary font-mono">{cls.course}</span></td>
                <td className="px-4 py-3 text-sm text-foreground">{cls.title}</td>
                <td className="px-4 py-3 text-sm text-muted-foreground">{cls.day}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{cls.time}</td>
                <td className="px-4 py-3"><span className="text-xs font-mono bg-muted px-2 py-0.5 rounded">{cls.room}</span></td>
                <td className="px-4 py-3"><span className={`text-[11px] font-medium px-2 py-0.5 rounded ${TYPE_COLORS[cls.type] ?? ""}`}>{cls.type}</span></td>
                <td className="px-4 py-3 text-sm text-foreground">{cls.students}</td>
                {showFaculty && <td className="px-4 py-3 text-sm text-muted-foreground">{cls.faculty}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function Timetable() {
  const { role, user } = useAuth();
  const [schedule, setSchedule] = useState<ClassEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const isStudent = role === "student";
  const isFaculty = role === "faculty" || role === "hod";

  useEffect(() => {
    db.from("timetable").select("*").order("day").then(({ data }) => {
      setSchedule(
        (data ?? []).map((c) => ({
          id: c.id,
          course: c.course,
          title: c.title,
          day: c.day,
          time: c.time,
          room: c.room,
          faculty: c.faculty,
          type: c.type,
          students: c.students,
        }))
      );
      setLoading(false);
    });
  }, []);

  // Filter by role
  const mySchedule = isStudent
    ? schedule // students see all (no per-student filter in timetable table)
    : isFaculty && user
    ? schedule.filter((c) => c.faculty.toLowerCase().includes(user.name?.toLowerCase() ?? ""))
    : schedule;

  const title = isStudent ? "My Class Schedule" : isFaculty ? "My Teaching Schedule" : "Institution Timetable";
  const subtitle = isStudent
    ? "Your enrolled courses — Spring 2025"
    : isFaculty
    ? "Your assigned classes and rooms — Spring 2025"
    : "Full institution schedule — Spring 2025 · Week View";

  const totalHours = mySchedule.reduce((acc, cls) => {
    const parts = cls.time.split(/[–\-]/);
    if (parts.length < 2) return acc;
    const [sh, sm] = parts[0].trim().split(":").map(Number);
    const [eh, em] = parts[1].trim().split(":").map(Number);
    if (isNaN(sh) || isNaN(eh)) return acc;
    return acc + (eh + em / 60) - (sh + sm / 60);
  }, 0);

  const uniqueCourses = [...new Set(mySchedule.map((s) => s.course))].length;
  const totalStudents = mySchedule.reduce((a, s) => a + s.students, 0);
  const uniqueRooms = [...new Set(mySchedule.map((s) => s.room))].length;

  return (
    <AppLayout title="Timetable">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">{title}</h2>
            <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
            {Object.entries(TYPE_COLORS).map(([type, cls]) => (
              <span key={type} className={`px-2 py-1 rounded text-[10px] font-medium ${cls}`}>{type}</span>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-muted-foreground">Loading timetable…</div>
        ) : (
          <>
            {/* Scope banner */}
            {isStudent && (
              <ScopeBanner icon={Lock} text={`Showing class schedule — Spring 2025`} color="bg-info-muted text-info border-info/20" />
            )}
            {isFaculty && (
              <ScopeBanner icon={BookOpen} text={`Showing your teaching schedule — ${user?.name ?? "Faculty"}`} color="bg-success-muted text-success border-success/20" />
            )}

            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {(isStudent ? [
                { label: "Classes / Week",   value: mySchedule.length,          sub: "Scheduled",         color: "bg-primary-muted text-primary",  icon: GraduationCap },
                { label: "Unique Courses",   value: uniqueCourses,               sub: "This semester",     color: "bg-info-muted text-info",         icon: BookOpen },
                { label: "Contact Hours",    value: `${totalHours.toFixed(0)}h`, sub: "Per week",          color: "bg-success-muted text-success",   icon: Clock },
                { label: "Days with Class",  value: [...new Set(mySchedule.map(s => s.day))].length, sub: "Active days", color: "bg-warning-muted text-warning", icon: Calendar },
              ] : isFaculty ? [
                { label: "Courses Teaching", value: uniqueCourses,               sub: "This semester",     color: "bg-primary-muted text-primary",  icon: School },
                { label: "Classes / Week",   value: mySchedule.length,           sub: "Scheduled",         color: "bg-info-muted text-info",         icon: BookOpen },
                { label: "Total Students",   value: totalStudents,               sub: "Across all courses",color: "bg-success-muted text-success",   icon: Users },
                { label: "Contact Hours",    value: `${totalHours.toFixed(0)}h`, sub: "Per week",          color: "bg-warning-muted text-warning",   icon: Clock },
              ] : [
                { label: "Total Classes",  value: schedule.length,   sub: "This week",       color: "bg-primary-muted text-primary",  icon: Calendar },
                { label: "Departments",    value: [...new Set(schedule.map(s => s.course.split("-")[0]))].length, sub: "Active", color: "bg-info-muted text-info", icon: BookOpen },
                { label: "Total Students", value: totalStudents,     sub: "Enrolled seats",  color: "bg-success-muted text-success",   icon: Users },
                { label: "Rooms Used",     value: uniqueRooms,       sub: "Unique rooms",    color: "bg-warning-muted text-warning",   icon: MapPin },
              ]).map((k) => {
                const Icon = k.icon;
                return (
                  <div key={k.label} className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${k.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-lg font-bold text-foreground">{k.value}</div>
                      <div className="text-[11px] text-muted-foreground">{k.label}</div>
                      <div className="text-[10px] text-muted-foreground/70">{k.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <WeeklyGrid schedule={mySchedule} />
            <ScheduleTable schedule={mySchedule} showFaculty={!isStudent || true} />
          </>
        )}
      </div>
    </AppLayout>
  );
}

