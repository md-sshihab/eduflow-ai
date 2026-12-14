import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Award,
  Users,
  TrendingUp,
  Plus,
  Pencil,
  Trash2,
  X,
  LoaderCircle,
  Download,
} from "lucide-react";

import { getResults, createResult, updateResult, deleteResult } from "../../services/resultService";
import { getStudents } from "../../services/studentService";
import { getExams } from "../../services/examService";

export default function Results() {
  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [exams, setExams] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    exam_id: "",
    student_id: "",
    marks_obtained: "",
  });

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [resultData, studentData, examData] = await Promise.all([
        getResults(),
        getStudents(),
        getExams(),
      ]);

      setResults(resultData);
      setStudents(studentData);
      setExams(examData);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load results.");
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

  const examMap = useMemo(
    () => new Map(exams.map((exam) => [exam.id, exam])),
    [exams],
  );

  const filteredResults = results.filter((result) => {
    const student = studentMap.get(result.student_id);
    const exam = examMap.get(result.exam_id);

    const text = `${student?.full_name || ""} ${student?.student_id || ""} ${exam?.title || ""}`;
    return text.toLowerCase().includes(search.toLowerCase());
  });

  const average = results.length
    ? Math.round(
        results.reduce((sum, result) => {
          const exam = examMap.get(result.exam_id);
          return sum + (exam?.total_marks
            ? (Number(result.marks_obtained) / Number(exam.total_marks)) * 100
            : 0);
        }, 0) / results.length,
      )
    : 0;

  const openCreate = () => {
    setEditingId(null);
    setForm({ exam_id: "", student_id: "", marks_obtained: "" });
    setError("");
    setModal(true);
  };

  const openEdit = (result) => {
    setEditingId(result.id);
    setForm({
      exam_id: String(result.exam_id),
      student_id: String(result.student_id),
      marks_obtained: String(result.marks_obtained),
    });
    setError("");
    setModal(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        marks_obtained: Number(form.marks_obtained),
      };

      if (editingId) {
        await updateResult(editingId, payload);
      } else {
        await createResult({
          exam_id: Number(form.exam_id),
          student_id: Number(form.student_id),
          ...payload,
        });
      }

      setModal(false);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to save result.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (resultId) => {
    if (!window.confirm("Are you sure you want to delete this result?")) return;

    try {
      await deleteResult(resultId);
      setResults((current) => current.filter((item) => item.id !== resultId));
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to delete result.");
    }
  };

  const exportResults = () => {
    const headers = ["Student", "Exam", "Marks", "Total Marks", "Grade", "Status"];
    const rows = filteredResults.map((result) => {
      const student = studentMap.get(result.student_id);
      const exam = examMap.get(result.exam_id);

      return [
        student?.full_name || `Student #${result.student_id}`,
        exam?.title || `Exam #${result.exam_id}`,
        result.marks_obtained,
        exam?.total_marks || "",
        result.grade,
        result.result_status,
      ];
    });

    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "exam-results.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const inputClass = "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Exam Results</h1>
          <p className="mt-1 text-sm text-slate-500">
            View and manage student examination results.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={exportResults}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download size={18} /> Export
          </button>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus size={18} /> Add Result
          </button>
        </div>
      </div>

      {error && !modal && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { title: "Total Results", value: results.length, icon: Users, color: "bg-indigo-100 text-indigo-600" },
          { title: "Average Score", value: `${average}%`, icon: TrendingUp, color: "bg-green-100 text-green-600" },
          { title: "A+ Grades", value: results.filter((item) => item.grade === "A+").length, icon: Award, color: "bg-orange-100 text-orange-600" },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <div className={`rounded-lg p-3 ${item.color}`}>
                  <Icon size={22} />
                </div>
                <div>
                  <p className="text-sm text-slate-500">{item.title}</p>
                  <h2 className="text-2xl font-bold text-slate-800">{item.value}</h2>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5">
          <h2 className="font-semibold text-slate-800">Student Results</h2>
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
            <Search size={18} className="text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search student or exam..."
              className="w-52 text-sm outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-4">Student</th>
                <th className="px-5 py-4">Examination</th>
                <th className="px-5 py-4">Marks</th>
                <th className="px-5 py-4">Percentage</th>
                <th className="px-5 py-4">Grade</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-10 text-center text-slate-500">
                    <LoaderCircle className="mx-auto animate-spin" />
                    <p className="mt-2">Loading results...</p>
                  </td>
                </tr>
              ) : filteredResults.map((result) => {
                const student = studentMap.get(result.student_id);
                const exam = examMap.get(result.exam_id);
                const total = Number(exam?.total_marks || 0);
                const marks = Number(result.marks_obtained);
                const percentage = total ? Math.round((marks / total) * 100) : 0;

                return (
                  <tr key={result.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {student?.full_name || `Student #${result.student_id}`}
                      </p>
                      <p className="text-xs text-slate-400">
                        {student?.student_id || ""}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {exam?.title || `Exam #${result.exam_id}`}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {marks}/{total || "N/A"}
                    </td>
                    <td className="px-5 py-4 text-slate-600">{percentage}%</td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                        {result.grade}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        result.result_status === "pass"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}>
                        {result.result_status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button onClick={() => openEdit(result)} className="text-indigo-600 hover:text-indigo-800" title="Edit">
                          <Pencil size={17} />
                        </button>
                        <button onClick={() => handleDelete(result.id)} className="text-red-500 hover:text-red-700" title="Delete">
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {!loading && filteredResults.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-5 py-10 text-center text-slate-500">
                    No results found.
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
                {editingId ? "Update Result" : "Add Exam Result"}
              </h2>
              <button onClick={() => setModal(false)} className="text-slate-400 hover:text-slate-700">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!editingId && (
                <>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Examination</label>
                    <select
                      required
                      value={form.exam_id}
                      onChange={(event) => setForm({ ...form, exam_id: event.target.value })}
                      className={inputClass}
                    >
                      <option value="">Select examination</option>
                      {exams.map((exam) => (
                        <option key={exam.id} value={exam.id}>
                          {exam.title} (Total: {exam.total_marks})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Student</label>
                    <select
                      required
                      value={form.student_id}
                      onChange={(event) => setForm({ ...form, student_id: event.target.value })}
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
                </>
              )}

              {editingId && (
                <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                  Student and examination cannot be changed. Only marks can be updated.
                </p>
              )}

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Marks Obtained</label>
                <input
                  type="number"
                  required
                  min="0"
                  max={form.exam_id ? exams.find((exam) => exam.id === Number(form.exam_id))?.total_marks : undefined}
                  step="0.01"
                  value={form.marks_obtained}
                  onChange={(event) => setForm({ ...form, marks_obtained: event.target.value })}
                  className={inputClass}
                  placeholder="Enter obtained marks"
                />
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || (!editingId && (!students.length || !exams.length))}
                  className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {saving && <LoaderCircle size={16} className="animate-spin" />}
                  {editingId ? "Update Result" : "Save Result"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
