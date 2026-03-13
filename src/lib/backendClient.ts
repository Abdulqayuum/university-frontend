import {
  apiClient,
  ApiError,
  clearTokens,
  getAccessToken,
  Notification,
  setTokens,
  type Application,
  type AttendanceCourse,
  type AttendanceRecord,
  type AuthUser,
  type Book,
  type Employee,
  type ExamResult,
  type ExamSchedule,
  type HostelAssignment,
  type HostelRoom,
  type Invoice,
  type IssueRecord,
  type LeaveRequest,
  type Student,
  type TimetableEntry,
  type TransportRoute,
} from "@/lib/apiClient";

type BackendError = { message: string; code?: string; status?: number };
type BackendResponse<T> = { data: T; error: BackendError | null; count?: number | null };
type SortSpec = { column: string; ascending: boolean };
type FilterSpec =
  | { type: "eq"; column: string; value: unknown }
  | { type: "neq"; column: string; value: unknown }
  | { type: "in"; column: string; value: unknown[] }
  | { type: "gte"; column: string; value: unknown }
  | { type: "lte"; column: string; value: unknown }
  | { type: "ilike"; column: string; value: string }
  | { type: "not"; column: string; operator: string; value: unknown };

type AuthSession = {
  access_token: string;
  refresh_token: string;
  user: AuthUser;
};

type AuthListener = (event: string, session: AuthSession | null) => void;

const authListeners = new Set<AuthListener>();

function notifyAuth(event: string, session: AuthSession | null) {
  authListeners.forEach((listener) => listener(event, session));
}

function toError(error: unknown): BackendError {
  if (error instanceof ApiError) {
    return { message: error.message, code: error.code, status: error.status };
  }
  if (error instanceof Error) {
    return { message: error.message };
  }
  return { message: "Unknown error" };
}

function extractRows<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) {
    return payload as T[];
  }
  if (payload && typeof payload === "object" && "data" in payload) {
    const rows = (payload as { data?: unknown }).data;
    return Array.isArray(rows) ? (rows as T[]) : [];
  }
  return [];
}

function parseColumns(columns = "*"): string[] | null {
  if (!columns || columns === "*") {
    return null;
  }

  const fields = columns
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  return fields.length ? fields : null;
}

function projectRow<T extends Record<string, unknown>>(row: T, columns: string[] | null) {
  if (!columns) {
    return row;
  }

  const projected: Record<string, unknown> = {};
  columns.forEach((column) => {
    projected[column] = row[column];
  });
  return projected;
}

function compareValues(left: unknown, right: unknown) {
  if (left == null && right == null) {
    return 0;
  }
  if (left == null) {
    return -1;
  }
  if (right == null) {
    return 1;
  }

  const leftDate = Date.parse(String(left));
  const rightDate = Date.parse(String(right));
  if (!Number.isNaN(leftDate) && !Number.isNaN(rightDate)) {
    return leftDate - rightDate;
  }

  const leftNumber = Number(left);
  const rightNumber = Number(right);
  if (!Number.isNaN(leftNumber) && !Number.isNaN(rightNumber)) {
    return leftNumber - rightNumber;
  }

  return String(left).localeCompare(String(right), undefined, { sensitivity: "base" });
}

function matchesFilter<T extends Record<string, unknown>>(row: T, filter: FilterSpec) {
  const value = row[filter.column];

  switch (filter.type) {
    case "eq":
      return value === filter.value;
    case "neq":
      return value !== filter.value;
    case "in":
      return filter.value.includes(value);
    case "gte":
      return compareValues(value, filter.value) >= 0;
    case "lte":
      return compareValues(value, filter.value) <= 0;
    case "ilike": {
      const needle = filter.value.replace(/%/g, "").toLowerCase();
      return String(value ?? "").toLowerCase().includes(needle);
    }
    case "not":
      if (filter.operator === "is") {
        return filter.value === null ? value !== null && value !== undefined : value !== filter.value;
      }
      return true;
    default:
      return true;
  }
}

function applyFilters<T extends Record<string, unknown>>(
  rows: T[],
  filters: FilterSpec[],
  orFilters: FilterSpec[] = [],
) {
  return rows.filter((row) =>
    filters.every((filter) => matchesFilter(row, filter)) &&
    (orFilters.length === 0 || orFilters.some((filter) => matchesFilter(row, filter))),
  );
}

function parseOrFilter(raw: string): FilterSpec | null {
  const [column, operator, ...valueParts] = raw.split(".");
  if (!column || !operator || valueParts.length === 0) {
    return null;
  }

  const value = valueParts.join(".");

  switch (operator) {
    case "eq":
      return { type: "eq", column, value };
    case "neq":
      return { type: "neq", column, value };
    case "gte":
      return { type: "gte", column, value };
    case "lte":
      return { type: "lte", column, value };
    case "ilike":
      return { type: "ilike", column, value };
    default:
      return null;
  }
}

function applySort<T extends Record<string, unknown>>(rows: T[], sort?: SortSpec) {
  if (!sort) {
    return rows;
  }

  const next = [...rows];
  next.sort((left, right) => {
    const result = compareValues(left[sort.column], right[sort.column]);
    return sort.ascending ? result : -result;
  });
  return next;
}

async function loadCurrentUser() {
  try {
    return await apiClient.profile.get();
  } catch {
    return apiClient.auth.me();
  }
}

async function getCurrentSession(): Promise<AuthSession | null> {
  const token = getAccessToken();
  if (!token) {
    return null;
  }

  try {
    const user = await loadCurrentUser();
    return {
      access_token: token,
      refresh_token: localStorage.getItem("ums_refresh_token") ?? "",
      user,
    };
  } catch {
    clearTokens();
    return null;
  }
}

type TableName =
  | "applications"
  | "attendance_courses"
  | "attendance_records"
  | "books"
  | "db_notifications"
  | "employees"
  | "exam_results"
  | "exam_schedule"
  | "hostel_assignments"
  | "hostel_rooms"
  | "invoices"
  | "issue_records"
  | "leave_requests"
  | "profiles"
  | "students"
  | "timetable"
  | "transport_routes"
  | "user_roles";

const BULK_FETCH_LIMIT = 500;

async function listTable(table: TableName) {
  switch (table) {
    case "students":
      return apiClient.students.list({ page: 1, limit: BULK_FETCH_LIMIT });
    case "employees":
      return apiClient.employees.list({ page: 1, limit: BULK_FETCH_LIMIT });
    case "leave_requests":
      return apiClient.leaveRequests.list({ page: 1, limit: BULK_FETCH_LIMIT });
    case "applications":
      return apiClient.applications.list({ page: 1, limit: BULK_FETCH_LIMIT });
    case "attendance_courses":
      return apiClient.attendance.listCourses();
    case "attendance_records":
      return apiClient.attendance.listRecords();
    case "books":
      return apiClient.books.list({ page: 1, limit: BULK_FETCH_LIMIT });
    case "issue_records":
      return apiClient.issueRecords.list({ page: 1, limit: BULK_FETCH_LIMIT });
    case "invoices":
      return apiClient.invoices.list({ page: 1, limit: BULK_FETCH_LIMIT });
    case "exam_schedule":
      return apiClient.examSchedule.list({ page: 1, limit: BULK_FETCH_LIMIT });
    case "exam_results":
      return apiClient.examResults.list({ page: 1, limit: BULK_FETCH_LIMIT });
    case "timetable":
      return apiClient.timetable.list();
    case "hostel_rooms":
      return apiClient.hostelRooms.list();
    case "hostel_assignments":
      return apiClient.hostelAssignments.list();
    case "transport_routes":
      return apiClient.transport.list();
    case "db_notifications":
      return apiClient.notifications.list();
    case "profiles":
      return [await apiClient.profile.get()];
    case "user_roles": {
      const user = await loadCurrentUser();
      return [{ id: user.id, user_id: user.id, role: user.role }];
    }
    default:
      return [];
  }
}

async function createRow(table: TableName, values: Record<string, unknown>) {
  switch (table) {
    case "students":
      return apiClient.students.create(values as Omit<Student, "id" | "created_at">);
    case "employees":
      return apiClient.employees.create(values as Omit<Employee, "id" | "created_at">);
    case "leave_requests":
      return apiClient.leaveRequests.create(values as Omit<LeaveRequest, "id" | "created_at">);
    case "applications":
      return apiClient.applications.create(values as Omit<Application, "id" | "created_at">);
    case "books":
      return apiClient.books.create(values as Omit<Book, "id" | "created_at">);
    case "issue_records":
      return apiClient.issueRecords.create(
        values as Omit<IssueRecord, "id" | "created_at" | "return_date" | "fine_amount" | "fine_paid">,
      );
    case "invoices":
      return apiClient.invoices.create(values as Omit<Invoice, "id" | "created_at">);
    case "exam_schedule":
      return apiClient.examSchedule.create(values as Omit<ExamSchedule, "id" | "created_at">);
    case "exam_results":
      return apiClient.examResults.create(values as Omit<ExamResult, "id" | "created_at">);
    case "hostel_assignments":
      return apiClient.hostelAssignments.create(values as Omit<HostelAssignment, "id" | "created_at">);
    case "transport_routes":
      return apiClient.transport.create(values as Omit<TransportRoute, "id" | "created_at">);
    case "db_notifications":
      return apiClient.notifications.create(values as Omit<Notification, "id" | "created_at" | "read">);
    default:
      throw new Error(`Insert is not supported for ${table}`);
  }
}

async function updateRow(table: TableName, id: string, values: Record<string, unknown>) {
  switch (table) {
    case "students":
      return apiClient.students.update(id, values);
    case "employees":
      return apiClient.employees.update(id, values);
    case "leave_requests":
      return apiClient.leaveRequests.update(id, values);
    case "applications":
      return apiClient.applications.update(id, values);
    case "invoices":
      return apiClient.invoices.update(id, values);
    case "exam_results":
      return apiClient.examResults.update(id, values);
    case "books":
      return apiClient.books.update(id, values);
    case "hostel_assignments":
      return apiClient.hostelAssignments.update(id, values);
    case "transport_routes":
      return apiClient.transport.update(id, values);
    case "profiles": {
      const response = await apiClient.profile.update(values);
      return response.profile;
    }
    case "db_notifications":
      await apiClient.notifications.markRead(id);
      return { id, ...values };
    default:
      throw new Error(`Update is not supported for ${table}`);
  }
}

async function deleteRow(table: TableName, id: string) {
  switch (table) {
    case "students":
      return apiClient.students.delete(id);
    case "employees":
      return apiClient.employees.delete(id);
    case "leave_requests":
      return apiClient.leaveRequests.delete(id);
    case "applications":
      return apiClient.applications.delete(id);
    case "invoices":
      return apiClient.invoices.delete(id);
    case "books":
      return apiClient.books.delete(id);
    case "issue_records":
      return apiClient.issueRecords.delete(id);
    default:
      throw new Error(`Delete is not supported for ${table}`);
  }
}

class QueryBuilder<T extends Record<string, unknown>> {
  private columns = "*";
  private filters: FilterSpec[] = [];
  private orFilters: FilterSpec[] = [];
  private sort?: SortSpec;
  private take?: number;
  private wantsSingleRow = false;
  private wantsHead = false;
  private wantsCount = false;
  private mutation: "insert" | "update" | "delete" | null = null;
  private payload: Record<string, unknown> | null = null;

  constructor(private readonly table: TableName) {}

  select(columns = "*", options?: { count?: string; head?: boolean }) {
    this.columns = columns;
    this.wantsCount = options?.count === "exact";
    this.wantsHead = Boolean(options?.head);
    return this;
  }

  insert(values: Record<string, unknown>) {
    this.mutation = "insert";
    this.payload = values;
    return this;
  }

  update(values: Record<string, unknown>) {
    this.mutation = "update";
    this.payload = values;
    return this;
  }

  delete() {
    this.mutation = "delete";
    return this;
  }

  order(column: string, options?: { ascending?: boolean }) {
    this.sort = { column, ascending: options?.ascending !== false };
    return this;
  }

  limit(count: number) {
    this.take = count;
    return this;
  }

  single() {
    this.wantsSingleRow = true;
    return this;
  }

  eq(column: string, value: unknown) {
    this.filters.push({ type: "eq", column, value });
    return this;
  }

  neq(column: string, value: unknown) {
    this.filters.push({ type: "neq", column, value });
    return this;
  }

  in(column: string, value: unknown[]) {
    this.filters.push({ type: "in", column, value });
    return this;
  }

  gte(column: string, value: unknown) {
    this.filters.push({ type: "gte", column, value });
    return this;
  }

  lte(column: string, value: unknown) {
    this.filters.push({ type: "lte", column, value });
    return this;
  }

  ilike(column: string, value: string) {
    this.filters.push({ type: "ilike", column, value });
    return this;
  }

  or(expression: string) {
    this.orFilters = expression
      .split(",")
      .map((part) => parseOrFilter(part.trim()))
      .filter((filter): filter is FilterSpec => Boolean(filter));
    return this;
  }

  not(column: string, operator: string, value: unknown) {
    this.filters.push({ type: "not", column, operator, value });
    return this;
  }

  private async executeSelect() {
    const payload = await listTable(this.table);
    const rows = extractRows<T>(payload);
    const filtered = applyFilters(rows, this.filters, this.orFilters);
    const ordered = applySort(filtered, this.sort);
    const limited = this.take ? ordered.slice(0, this.take) : ordered;
    const columns = parseColumns(this.columns);
    const projected = limited.map((row) => projectRow(row, columns));
    const count = this.wantsCount ? filtered.length : null;

    if (this.wantsHead) {
      return { data: null, error: null, count } as BackendResponse<null>;
    }

    if (this.wantsSingleRow) {
      return { data: (projected[0] ?? null) as T | null, error: null, count } as BackendResponse<T | null>;
    }

    return { data: projected, error: null, count } as BackendResponse<T[]>;
  }

  private async executeMutation() {
    if (this.mutation === "insert") {
      const row = await createRow(this.table, this.payload ?? {});
      return { data: row as T, error: null } as BackendResponse<T>;
    }

    const idFilter = this.filters.find((filter) => filter.type === "eq" && filter.column === "id") as
      | { type: "eq"; column: string; value: unknown }
      | undefined;

    if (this.mutation === "update") {
      if (this.table === "db_notifications" && !idFilter && (this.payload?.read === true)) {
        await apiClient.notifications.markAllRead();
        return { data: null, error: null } as BackendResponse<null>;
      }

      if (!idFilter?.value) {
        throw new Error(`Update on ${this.table} requires an id filter`);
      }

      const row = await updateRow(this.table, String(idFilter.value), this.payload ?? {});
      return { data: row as T, error: null } as BackendResponse<T>;
    }

    if (this.mutation === "delete") {
      if (!idFilter?.value) {
        throw new Error(`Delete on ${this.table} requires an id filter`);
      }

      await deleteRow(this.table, String(idFilter.value));
      return { data: null, error: null } as BackendResponse<null>;
    }

    throw new Error("Unknown mutation");
  }

  private async execute() {
    try {
      if (this.mutation) {
        return await this.executeMutation();
      }
      return await this.executeSelect();
    } catch (error) {
      return {
        data: this.wantsSingleRow || this.wantsHead ? null : [],
        error: toError(error),
        count: null,
      } as BackendResponse<T[] | T | null>;
    }
  }

  then<TResult1 = BackendResponse<T[] | T | null>, TResult2 = never>(
    onfulfilled?: ((value: BackendResponse<T[] | T | null>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ) {
    return this.execute().then(onfulfilled, onrejected);
  }

  catch<TResult = never>(
    onrejected?: ((reason: unknown) => TResult | PromiseLike<TResult>) | null,
  ) {
    return this.execute().catch(onrejected);
  }

  finally(onfinally?: (() => void) | null) {
    return this.execute().finally(onfinally);
  }
}

export const db = {
  from(table: TableName) {
    return new QueryBuilder<Record<string, any>>(table);
  },

  auth: {
    async signInWithPassword({ email, password }: { email: string; password: string }) {
      try {
        const auth = await apiClient.auth.login(email, password);
        setTokens(auth.accessToken, auth.refreshToken);
        const user = await loadCurrentUser();
        const session: AuthSession = {
          access_token: auth.accessToken,
          refresh_token: auth.refreshToken,
          user,
        };
        notifyAuth("SIGNED_IN", session);
        return { data: { user, session }, error: null };
      } catch (error) {
        return { data: { user: null, session: null }, error: toError(error) };
      }
    },

    async signOut() {
      try {
        await apiClient.auth.logout();
      } catch {
        clearTokens();
      } finally {
        localStorage.removeItem("ums_role");
        localStorage.removeItem("ums_user");
        notifyAuth("SIGNED_OUT", null);
      }
      return { error: null };
    },

    async getSession() {
      const session = await getCurrentSession();
      return { data: { session }, error: null };
    },

    onAuthStateChange(callback: AuthListener) {
      authListeners.add(callback);
      return {
        data: {
          subscription: {
            unsubscribe() {
              authListeners.delete(callback);
            },
          },
        },
      };
    },
  },

  channel() {
    const channel = {
      on(
        _event: string,
        _filter: Record<string, unknown>,
        _handler: (payload: unknown) => void,
      ) {
        return channel;
      },
      subscribe(callback?: (status: string) => void) {
        callback?.("SUBSCRIBED");
        return channel;
      },
    };
    return channel;
  },

  removeChannel(_channel: unknown) {
    return null;
  },
};

export default db;
