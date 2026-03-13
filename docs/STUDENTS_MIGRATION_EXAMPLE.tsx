import { useEffect, useState } from "react";
import { apiClient, type Student } from "@/lib/apiClient";

export function StudentsExample() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    apiClient.students
      .list({ page: 1, limit: 100 })
      .then((response) => {
        if (active) {
          setStudents(response.data);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load students");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const createStudent = async () => {
    const student = await apiClient.students.create({
      student_id: "TEMP-ID",
      name: "Sara Khan",
      email: "sara.khan@university.edu.pk",
      department: "Computer Science",
      program: "BSCS",
      semester: 5,
      status: "active",
      fee_status: "pending",
      gpa: 0,
      attendance: 0,
      enrolled_date: "2026-03-12",
    });

    setStudents((prev) => [student, ...prev]);
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div>
      <button onClick={createStudent}>Create Student</button>
      <ul>
        {students.map((student) => (
          <li key={student.id}>
            {student.name} - {student.student_id}
          </li>
        ))}
      </ul>
    </div>
  );
}
