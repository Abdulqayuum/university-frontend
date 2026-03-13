/**
 * useApiQuery — React Query wrappers for every apiClient module
 * ──────────────────────────────────────────────────────────────
 * Drop-in replacement for legacy query hook.  Same { data, loading, error, refetch }
 * surface, plus React Query's caching, background refetching, and mutations.
 *
 * QUICK REFERENCE
 * ───────────────
 * // Read (replaces legacy query hook)
 * const { data, loading, error, refetch } = useStudents({ status: "active" });
 *
 * // Write (create / update / delete)
 * const { mutate, saving } = useCreateStudent();
 * mutate({ name: "Sara", email: "…", … });
 *
 * // Generic escape hatch
 * const { data } = useApiQuery(["key"], () => apiClient.students.get(id));
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
  UseMutationOptions,
  QueryKey,
} from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  apiClient,
  ApiError,
  ListParams,
  Student,
  Employee,
  LeaveRequest,
  Application,
  AttendanceCourse,
  AttendanceRecord,
  Book,
  IssueRecord,
  Invoice,
  ExamSchedule,
  ExamResult,
  TimetableEntry,
  HostelRoom,
  HostelAssignment,
  TransportRoute,
  Notification,
} from "@/lib/apiClient";

// ─── Query key factory (stable, colocated) ────────────────────────────────────
export const QK = {
  students:            (p?: object) => ["students",     p] as const,
  student:             (id: string) => ["student",      id] as const,
  employees:           (p?: object) => ["employees",    p] as const,
  employee:            (id: string) => ["employee",     id] as const,
  leaveRequests:       (p?: object) => ["leaveRequests",p] as const,
  applications:        (p?: object) => ["applications", p] as const,
  attendanceCourses:   (p?: object) => ["attCourses",   p] as const,
  attendanceRecords:   (p?: object) => ["attRecords",   p] as const,
  books:               (p?: object) => ["books",        p] as const,
  issueRecords:        (p?: object) => ["issueRecords", p] as const,
  invoices:            (p?: object) => ["invoices",     p] as const,
  invoiceSummary:      ()           => ["invoiceSummary"] as const,
  examSchedule:        (p?: object) => ["examSchedule", p] as const,
  examResults:         (p?: object) => ["examResults",  p] as const,
  timetable:           (p?: object) => ["timetable",    p] as const,
  hostelRooms:         (p?: object) => ["hostelRooms",  p] as const,
  hostelAssignments:   (p?: object) => ["hostelAssign", p] as const,
  transport:           (p?: object) => ["transport",    p] as const,
  notifications:       ()           => ["notifications"] as const,
};

// ─── Adaptor: makes React Query feel identical to legacy query hook ─────────────
function adapt<T>(result: ReturnType<typeof useQuery<T, ApiError>>) {
  return {
    data:    result.data   ?? null,
    loading: result.isLoading,
    error:   result.error?.message ?? null,
    refetch: result.refetch,
    // Extra React Query fields for power-users
    isFetching: result.isFetching,
    isSuccess:  result.isSuccess,
  };
}

// ─── Generic hooks ────────────────────────────────────────────────────────────

/**
 * useApiQuery — wraps any apiClient call with React Query.
 * Identical return shape to legacy query hook: { data, loading, error, refetch }.
 */
export function useApiQuery<T>(
  queryKey: QueryKey,
  fetcher: () => Promise<T>,
  options?: Omit<UseQueryOptions<T, ApiError>, "queryKey" | "queryFn">,
) {
  const result = useQuery<T, ApiError>({
    queryKey,
    queryFn:  fetcher,
    staleTime: 30_000,   // 30 s — avoids redundant refetches on tab focus
    ...options,
  });
  return adapt(result);
}

/**
 * useApiMutation — wraps create/update/delete with toast feedback.
 * Returns { mutate, saving, error }.
 */
export function useApiMutation<TData, TVars>(
  mutationFn: (vars: TVars) => Promise<TData>,
  options?: {
    invalidates?: QueryKey[];
    successMessage?: string;
    onSuccess?: (data: TData) => void;
  } & Omit<UseMutationOptions<TData, ApiError, TVars>, "mutationFn">,
) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { invalidates, successMessage, onSuccess, ...rest } = options ?? {};

  const m = useMutation<TData, ApiError, TVars>({
    mutationFn,
    onSuccess: (data) => {
      if (invalidates?.length) {
        invalidates.forEach(key => qc.invalidateQueries({ queryKey: key }));
      }
      if (successMessage) {
        toast({ title: "Success", description: successMessage });
      }
      onSuccess?.(data);
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
    ...rest,
  });

  return {
    mutate:  m.mutate,
    mutateAsync: m.mutateAsync,
    saving:  m.isPending,
    error:   m.error?.message ?? null,
    reset:   m.reset,
  };
}

// ══════════════════════════════════════════════════════════════════════════════
// STUDENTS
// ══════════════════════════════════════════════════════════════════════════════

type StudentListParams = ListParams & {
  department?: string;
  program?: string;
  status?: string;
  fee_status?: string;
};

export function useStudents(params?: StudentListParams) {
  return useApiQuery(
    QK.students(params),
    () => apiClient.students.list(params),
  );
}

export function useStudent(id: string) {
  return useApiQuery(
    QK.student(id),
    () => apiClient.students.get(id),
    { enabled: !!id },
  );
}

export function useCreateStudent(opts?: { onSuccess?: (s: Student) => void }) {
  return useApiMutation(
    (data: Omit<Student, "id" | "created_at">) => apiClient.students.create(data),
    {
      invalidates:    [QK.students()],
      successMessage: "Student enrolled successfully",
      onSuccess:      opts?.onSuccess,
    },
  );
}

export function useUpdateStudent(id: string, opts?: { onSuccess?: (s: Student) => void }) {
  return useApiMutation(
    (data: Partial<Student>) => apiClient.students.update(id, data),
    {
      invalidates:    [QK.students(), QK.student(id)],
      successMessage: "Student updated",
      onSuccess:      opts?.onSuccess,
    },
  );
}

export function useDeleteStudent(opts?: { onSuccess?: () => void }) {
  return useApiMutation(
    (id: string) => apiClient.students.delete(id),
    {
      invalidates:    [QK.students()],
      successMessage: "Student removed",
      onSuccess:      opts?.onSuccess,
    },
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// EMPLOYEES
// ══════════════════════════════════════════════════════════════════════════════

type EmployeeListParams = ListParams & {
  department?: string;
  type?: string;
  status?: string;
};

export function useEmployees(params?: EmployeeListParams) {
  return useApiQuery(QK.employees(params), () => apiClient.employees.list(params));
}

export function useEmployee(id: string) {
  return useApiQuery(QK.employee(id), () => apiClient.employees.get(id), { enabled: !!id });
}

export function useCreateEmployee() {
  return useApiMutation(
    (data: Omit<Employee, "id" | "created_at">) => apiClient.employees.create(data),
    { invalidates: [QK.employees()], successMessage: "Employee added" },
  );
}

export function useUpdateEmployee(id: string) {
  return useApiMutation(
    (data: Partial<Employee>) => apiClient.employees.update(id, data),
    { invalidates: [QK.employees(), QK.employee(id)], successMessage: "Employee updated" },
  );
}

export function useDeleteEmployee() {
  return useApiMutation(
    (id: string) => apiClient.employees.delete(id),
    { invalidates: [QK.employees()], successMessage: "Employee removed" },
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// LEAVE REQUESTS
// ══════════════════════════════════════════════════════════════════════════════

type LeaveListParams = ListParams & {
  status?: string;
  department?: string;
  emp_id?: string;
};

export function useLeaveRequests(params?: LeaveListParams) {
  return useApiQuery(QK.leaveRequests(params), () => apiClient.leaveRequests.list(params));
}

export function useApproveLeave() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useApiMutation(
    ({ id, status }: { id: string; status: "approved" | "rejected" }) =>
      apiClient.leaveRequests.updateStatus(id, status),
    {
      onSuccess: (row: LeaveRequest) => {
        // Optimistically update all leave request caches
        qc.setQueriesData<{ data: LeaveRequest[] }>(
          { queryKey: ["leaveRequests"] },
          (old) => old
            ? { ...old, data: old.data.map(r => r.id === row.id ? row : r) }
            : old,
        );
        toast({
          title: row.status === "approved" ? "Leave Approved" : "Leave Rejected",
          description: `${row.emp_name}'s request has been ${row.status}.`,
        });
      },
    },
  );
}

export function useCreateLeaveRequest() {
  return useApiMutation(
    (data: Omit<LeaveRequest, "id" | "created_at">) => apiClient.leaveRequests.create(data),
    { invalidates: [QK.leaveRequests()], successMessage: "Leave request submitted" },
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// APPLICATIONS
// ══════════════════════════════════════════════════════════════════════════════

type ApplicationListParams = ListParams & {
  program?: string;
  status?: string;
  doc_status?: string;
};

export function useApplications(params?: ApplicationListParams) {
  return useApiQuery(QK.applications(params), () => apiClient.applications.list(params));
}

export function useUpdateApplication(id: string) {
  return useApiMutation(
    (data: Partial<Application>) => apiClient.applications.update(id, data),
    { invalidates: [QK.applications()], successMessage: "Application updated" },
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// ATTENDANCE
// ══════════════════════════════════════════════════════════════════════════════

export function useAttendanceCourses(params?: ListParams) {
  return useApiQuery(
    QK.attendanceCourses(params),
    () => apiClient.attendance.listCourses(params),
  );
}

export function useAttendanceRecords(params?: ListParams & { course?: string; student_id?: string }) {
  return useApiQuery(
    QK.attendanceRecords(params),
    () => apiClient.attendance.listRecords(params),
  );
}

export function useCreateAttendanceCourse() {
  return useApiMutation(
    (data: Omit<AttendanceCourse, "id" | "created_at">) =>
      apiClient.attendance.createCourse(data),
    { invalidates: [QK.attendanceCourses()], successMessage: "Course created" },
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// LIBRARY
// ══════════════════════════════════════════════════════════════════════════════

type BookListParams = ListParams & { category?: string };

export function useBooks(params?: BookListParams) {
  return useApiQuery(QK.books(params), () => apiClient.books.list(params));
}

export function useIssueRecords(params?: ListParams & { status?: string; student_id?: string }) {
  return useApiQuery(QK.issueRecords(params), () => apiClient.issueRecords.list(params));
}

export function useCreateBook() {
  return useApiMutation(
    (data: Omit<Book, "id" | "created_at">) => apiClient.books.create(data),
    { invalidates: [QK.books()], successMessage: "Book added to library" },
  );
}

export function useReturnBook() {
  const today = new Date().toISOString().split("T")[0];
  return useApiMutation(
    (id: string) => apiClient.issueRecords.returnBook(id, today),
    {
      invalidates:    [QK.issueRecords(), QK.books()],
      successMessage: "Book returned successfully",
    },
  );
}

export function useIssueBook() {
  return useApiMutation(
    (data: Omit<IssueRecord, "id" | "created_at">) => apiClient.issueRecords.create(data),
    { invalidates: [QK.issueRecords(), QK.books()], successMessage: "Book issued" },
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// FINANCE / INVOICES
// ══════════════════════════════════════════════════════════════════════════════

type InvoiceListParams = ListParams & { status?: string; student_id?: string };

export function useInvoices(params?: InvoiceListParams) {
  return useApiQuery(QK.invoices(params), () => apiClient.invoices.list(params));
}

export function useInvoiceSummary() {
  return useApiQuery(QK.invoiceSummary(), () => apiClient.invoices.summary());
}

export function useCreateInvoice() {
  return useApiMutation(
    (data: Omit<Invoice, "id" | "created_at">) => apiClient.invoices.create(data),
    { invalidates: [QK.invoices(), QK.invoiceSummary()], successMessage: "Invoice created" },
  );
}

export function useUpdateInvoice(id: string) {
  return useApiMutation(
    (data: Partial<Invoice>) => apiClient.invoices.update(id, data),
    {
      invalidates:    [QK.invoices(), QK.invoiceSummary()],
      successMessage: "Invoice updated",
    },
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// EXAMS
// ══════════════════════════════════════════════════════════════════════════════

type ExamScheduleParams = ListParams & { status?: string; type?: string };
type ExamResultParams   = ListParams & { student_id?: string; course?: string; status?: string };

export function useExamSchedule(params?: ExamScheduleParams) {
  return useApiQuery(QK.examSchedule(params), () => apiClient.examSchedule.list(params));
}

export function useExamResults(params?: ExamResultParams) {
  return useApiQuery(QK.examResults(params), () => apiClient.examResults.list(params));
}

export function useCreateExamSchedule() {
  return useApiMutation(
    (data: Omit<ExamSchedule, "id" | "created_at">) => apiClient.examSchedule.create(data),
    { invalidates: [QK.examSchedule()], successMessage: "Exam scheduled" },
  );
}

export function useCreateExamResult() {
  return useApiMutation(
    (data: Omit<ExamResult, "id" | "created_at">) => apiClient.examResults.create(data),
    { invalidates: [QK.examResults()], successMessage: "Result saved" },
  );
}

export function useUpdateExamResult(id: string) {
  return useApiMutation(
    (data: Partial<ExamResult>) => apiClient.examResults.update(id, data),
    { invalidates: [QK.examResults()], successMessage: "Result updated" },
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TIMETABLE
// ══════════════════════════════════════════════════════════════════════════════

type TimetableParams = ListParams & { day?: string; faculty?: string };

export function useTimetable(params?: TimetableParams) {
  return useApiQuery(QK.timetable(params), () => apiClient.timetable.list(params));
}

export function useCreateTimetableEntry() {
  return useApiMutation(
    (data: Omit<TimetableEntry, "id" | "created_at">) => apiClient.timetable.create(data),
    { invalidates: [QK.timetable()], successMessage: "Timetable entry added" },
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// HOSTEL
// ══════════════════════════════════════════════════════════════════════════════

type HostelRoomParams       = ListParams & { block?: string; status?: string; type?: string };
type HostelAssignmentParams = ListParams & { block?: string; status?: string; fee_status?: string };

export function useHostelRooms(params?: HostelRoomParams) {
  return useApiQuery(QK.hostelRooms(params), () => apiClient.hostelRooms.list(params));
}

export function useHostelAssignments(params?: HostelAssignmentParams) {
  return useApiQuery(
    QK.hostelAssignments(params),
    () => apiClient.hostelAssignments.list(params),
  );
}

export function useCreateHostelAssignment() {
  return useApiMutation(
    (data: Omit<HostelAssignment, "id" | "created_at">) =>
      apiClient.hostelAssignments.create(data),
    {
      invalidates:    [QK.hostelAssignments(), QK.hostelRooms()],
      successMessage: "Student assigned to room",
    },
  );
}

export function useUpdateHostelAssignment(id: string) {
  return useApiMutation(
    (data: Partial<HostelAssignment>) => apiClient.hostelAssignments.update(id, data),
    {
      invalidates:    [QK.hostelAssignments(), QK.hostelRooms()],
      successMessage: "Assignment updated",
    },
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TRANSPORT
// ══════════════════════════════════════════════════════════════════════════════

export function useTransportRoutes(params?: ListParams & { status?: string }) {
  return useApiQuery(QK.transport(params), () => apiClient.transport.list(params));
}

export function useCreateTransportRoute() {
  return useApiMutation(
    (data: Omit<TransportRoute, "id" | "created_at">) => apiClient.transport.create(data),
    { invalidates: [QK.transport()], successMessage: "Route created" },
  );
}

export function useUpdateTransportRoute(id: string) {
  return useApiMutation(
    (data: Partial<TransportRoute>) => apiClient.transport.update(id, data),
    { invalidates: [QK.transport()], successMessage: "Route updated" },
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// NOTIFICATIONS
// ══════════════════════════════════════════════════════════════════════════════

export function useNotifications() {
  return useApiQuery(
    QK.notifications(),
    () => apiClient.notifications.list(),
    { refetchInterval: 60_000 }, // poll every 60 s
  );
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useApiMutation(
    (id: string) => apiClient.notifications.markRead(id).then(r => ({ ...r, _id: id })),
    {
      onSuccess: (data: Notification & { _id: string }) => {
        qc.setQueryData<Notification[]>(QK.notifications(), (old) =>
          old?.map(n => n.id === data._id ? { ...n, read: true } : n) ?? [],
        );
      },
    },
  );
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useApiMutation(
    () => apiClient.notifications.markAllRead(),
    {
      onSuccess: () => {
        qc.setQueryData<Notification[]>(QK.notifications(), (old) =>
          old?.map(n => ({ ...n, read: true })) ?? [],
        );
      },
    },
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// REPORTS (CSV export — not a query, just a helper)
// ══════════════════════════════════════════════════════════════════════════════

export function useExportCsv() {
  const { toast } = useToast();

  const download = async (
    module: "finance" | "attendance" | "hr" | "hr/leave" | "exams" | "transport",
    params?: { from?: string; to?: string },
  ) => {
    try {
      const blobUrl = await apiClient.reports.exportCsv(module, params);
      const a = document.createElement("a");
      a.href = blobUrl;
      const slug = params?.from ? `_${params.from}` : "";
      a.download = `${module}${slug}.csv`;
      a.click();
      URL.revokeObjectURL(blobUrl);
      toast({ title: "Export ready", description: `${module}${slug}.csv downloaded` });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Export failed";
      toast({ title: "Export failed", description: msg, variant: "destructive" });
    }
  };

  return { download };
}

