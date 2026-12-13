import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Users,
  BookOpen,
  CheckCircle,
  Trash2,
  Pencil,
  X,
  LoaderCircle,
} from "lucide-react";

import {
  getEnrollments,
  createEnrollment,
  updateEnrollment,
  deleteEnrollment,
} from "../../services/enrollmentService";
import { getStudents } from "../../services/studentService";
import { getBatches } from "../../services/batchService";
import { getCourses } from "../../services/courseService";

export default function Enrollments() {
  const [enrollments, setEnrollments] = useState([]);
  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    student_id: "",
    batch_id: "",
    enrollment_date: new Date().toLocaleDateString("en-CA"),
    status: "active",
  });

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [enrollmentData, studentData, batchData, courseData] =
        await Promise.all([
          getEnrollments(),
          getStudents(),
          getBatches(),
          getCourses(),
        ]);

      setEnrollments(enrollmentData);
      setStudents(studentData);
      setBatches(batchData);
      setCourses(courseData);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to load enrollments.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async API loading
    loadData();
  }, []);

  const studentMap = useMemo(
    () => new Map(students.map((student) => [student.id, student])),
    [students],
  );

  const batchMap = useMemo(
    () => new Map(batches.map((batch) => [batch.id, batch])),
    [batches],
  );

  const courseMap = useMemo(
    () => new Map(courses.map((course) => [course.id, course])),
    [courses],
  );

  const filtered = enrollments.filter((item) => {
    const student = studentMap.get(item.student_id);
    const batch = batchMap.get(item.batch_id);
    const course = batch ? courseMap.get(batch.course_id) : null;

    const text = [
      student?.full_name,
      student?.student_id,
      batch?.name,
      course?.name,
      item.status,
    ]
      .filter(Boolean)
      .join(" ");

    return text.toLowerCase().includes(search.toLowerCase());
  });

  const activeCount = enrollments.filter(
    (item) => item.status === "active",
  ).length;

  const completedCount = enrollments.filter(
    (item) => item.status === "completed",
  ).length;

  const openCreate = () => {
    setEditingId(null);
    setForm({
      student_id: "",
      batch_id: "",
      enrollment_date: new Date().toLocaleDateString("en-CA"),
      status: "active",
    });
    setError("");
    setModal(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      student_id: String(item.student_id),
      batch_id: String(item.batch_id),
      enrollment_date: item.enrollment_date,
      status: item.status,
    });
    setError("");
    setModal(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (editingId) {
        await updateEnrollment(editingId, {
          status: form.status,
        });
      } else {
        await createEnrollment({
          student_id: Number(form.student_id),
          batch_id: Number(form.batch_id),
          enrollment_date: form.enrollment_date,
        });
      }

      setModal(false);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to save enrollment.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this enrollment?")) {
      return;
    }

    try {
      await deleteEnrollment(id);
      setEnrollments((current) =>
        current.filter((item) => item.id !== id),
      );
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to delete enrollment.",
      );
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Enrollments
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage student course and batch enrollments.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Plus size={18} /> New Enrollment
        </button>
      </div>

      {error && !modal && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            title: "Total Enrollments",
            value: enrollments.length,
            icon: Users,
            color: "bg-indigo-100 text-indigo-600",
          },
          {
            title: "Active Enrollments",
            value: activeCount,
            icon: CheckCircle,
            color: "bg-green-100 text-green-600",
          },
          {
            title: "Completed",
            value: completedCount,
            icon: BookOpen,
            color: "bg-orange-100 text-orange-600",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center gap-3">
                <div className={`rounded-lg p-3 ${item.color}`}>
                  <Icon size={22} />
                </div>
                <div>
                  <p className="text-sm text-slate-500">{item.title}</p>
                  <h2 className="text-2xl font-bold text-slate-800">
                    {item.value}
                  </h2>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5">
          <h2 className="font-semibold text-slate-800">
            All Enrollments
          </h2>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
            <Search size={18} className="text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search enrollments..."
              className="w-48 text-sm outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-4">Student</th>
                <th className="px-5 py-4">Course</th>
                <th className="px-5 py-4">Batch</th>
                <th className="px-5 py-4">Enrollment Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    <LoaderCircle className="mx-auto animate-spin" />
                    <p className="mt-2">Loading enrollments...</p>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const student = studentMap.get(item.student_id);
                  const batch = batchMap.get(item.batch_id);
                  const course = batch
                    ? courseMap.get(batch.course_id)
                    : null;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {student?.full_name ||
                            `Student #${item.student_id}`}
                        </p>
                        <p className="text-xs text-slate-400">
                          {student?.student_id || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {course?.name || "Unknown course"}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {batch?.name || `Batch #${item.batch_id}`}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {item.enrollment_date}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            item.status === "active"
                              ? "bg-green-100 text-green-700"
                              : item.status === "completed"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-red-100 text-red-700"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => openEdit(item)}
                            className="text-indigo-600 hover:text-indigo-800"
                            title="Update status"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => handleDelete(item.id)}
                            className="text-red-500 hover:text-red-700"
                            title="Delete enrollment"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}

              {!loading && filtered.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    No enrollments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                {editingId ? "Update Enrollment Status" : "New Enrollment"}
              </h2>

              <button
                onClick={() => setModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!editingId && (
                <>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Student
                    </label>

                    <select
                      required
                      value={form.student_id}
                      onChange={(event) =>
                        setForm({ ...form, student_id: event.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="">Select student</option>
                      {students.map((student) => (
                        <option key={student.id} value={student.id}>
                          {student.full_name} ({student.student_id})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Batch
                    </label>

                    <select
                      required
                      value={form.batch_id}
                      onChange={(event) =>
                        setForm({ ...form, batch_id: event.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="">Select batch</option>
                      {batches
                        .filter((batch) => batch.is_active)
                        .map((batch) => {
                          const course = courseMap.get(batch.course_id);

                          return (
                            <option key={batch.id} value={batch.id}>
                              {batch.name} - {course?.name || "Course"}
                            </option>
                          );
                        })}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Enrollment Date
                    </label>

                    <input
                      type="date"
                      required
                      value={form.enrollment_date}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          enrollment_date: event.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </>
              )}

              {editingId && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Enrollment Status
                  </label>

                  <select
                    value={form.status}
                    onChange={(event) =>
                      setForm({ ...form, status: event.target.value })
                    }
                    className={inputClass}
                  >
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              )}

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    (!editingId && (!students.length || !batches.length))
                  }
                  className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {saving && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}
                  {editingId ? "Update Status" : "Create Enrollment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
