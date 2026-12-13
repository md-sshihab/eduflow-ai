import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  BookOpen,
  CalendarDays,
  Award,
  ClipboardList,
} from "lucide-react";

import {
  getExams,
  createExam,
  updateExam,
  deleteExam,
} from "../../services/examService";
import { getBatches } from "../../services/batchService";

const initialForm = {
  batch_id: "",
  title: "",
  description: "",
  exam_date: "",
  total_marks: "",
  pass_marks: "",
};

const money = (value) => Number(value || 0).toLocaleString("en-BD");

export default function Exams() {
  const [exams, setExams] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [batchFilter, setBatchFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingExam, setEditingExam] = useState(null);
  const [selectedExam, setSelectedExam] = useState(null);
  const [form, setForm] = useState(initialForm);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [examData, batchData] = await Promise.all([
        getExams(),
        getBatches(),
      ]);

      setExams(examData);
      setBatches(batchData);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load exams.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async API loading
    loadData();
  }, []);

  const filteredExams = useMemo(() => {
    return exams.filter((exam) => {
      const batch = batches.find((item) => item.id === exam.batch_id);

      const matchesSearch = [
        exam.title,
        exam.description,
        exam.batch_id,
        batch?.name,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesBatch =
        batchFilter === "all" ||
        String(exam.batch_id) === batchFilter;

      return matchesSearch && matchesBatch;
    });
  }, [exams, batches, search, batchFilter]);

  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);

    return {
      total: exams.length,
      upcoming: exams.filter((exam) => exam.exam_date >= today).length,
      completed: exams.filter((exam) => exam.exam_date < today).length,
      batches: new Set(exams.map((exam) => exam.batch_id)).size,
    };
  }, [exams]);

  const openCreate = () => {
    setEditingExam(null);
    setForm(initialForm);
    setShowForm(true);
  };

  const openEdit = (exam) => {
    setEditingExam(exam);
    setForm({
      batch_id: String(exam.batch_id),
      title: exam.title,
      description: exam.description || "",
      exam_date: exam.exam_date,
      total_marks: String(exam.total_marks),
      pass_marks: String(exam.pass_marks),
    });
    setShowForm(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (Number(form.pass_marks) > Number(form.total_marks)) {
      setError("Pass marks cannot exceed total marks.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        title: form.title,
        description: form.description.trim() || null,
        exam_date: form.exam_date,
        total_marks: Number(form.total_marks),
        pass_marks: Number(form.pass_marks),
      };

      if (editingExam) {
        await updateExam(editingExam.id, payload);
      } else {
        await createExam({
          ...payload,
          batch_id: Number(form.batch_id),
        });
      }

      setShowForm(false);
      setEditingExam(null);
      setForm(initialForm);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to save exam.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (exam) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${exam.title}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      await deleteExam(exam.id);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to delete exam.");
    }
  };

  const getBatchName = (batchId) =>
    batches.find((batch) => batch.id === batchId)?.name ||
    `Batch #${batchId}`;

  const isUpcoming = (examDate) =>
    examDate >= new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Exam Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Schedule exams and manage examination information.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadData}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={openCreate}
            disabled={batches.length === 0}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Plus size={18} />
            Create Exam
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Exams",
            value: stats.total,
            icon: ClipboardList,
            color: "bg-indigo-100 text-indigo-600",
          },
          {
            label: "Upcoming Exams",
            value: stats.upcoming,
            icon: CalendarDays,
            color: "bg-blue-100 text-blue-600",
          },
          {
            label: "Completed Exams",
            value: stats.completed,
            icon: Award,
            color: "bg-green-100 text-green-600",
          },
          {
            label: "Active Exam Batches",
            value: stats.batches,
            icon: BookOpen,
            color: "bg-amber-100 text-amber-600",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{item.label}</p>
                <div className={`rounded-lg p-2 ${item.color}`}>
                  <Icon size={20} />
                </div>
              </div>
              <h2 className="mt-3 text-2xl font-bold text-gray-900">
                {item.value}
              </h2>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search exam title or batch..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={batchFilter}
            onChange={(event) => setBatchFilter(event.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
          >
            <option value="all">All Batches</option>
            {batches.map((batch) => (
              <option key={batch.id} value={batch.id}>
                {batch.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-gray-500">
            Loading exams...
          </div>
        ) : filteredExams.length === 0 ? (
          <div className="p-12 text-center text-sm text-gray-500">
            No exams found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Exam</th>
                  <th className="px-5 py-4">Batch</th>
                  <th className="px-5 py-4">Exam Date</th>
                  <th className="px-5 py-4">Total Marks</th>
                  <th className="px-5 py-4">Pass Marks</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredExams.map((exam) => (
                  <tr key={exam.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">
                        {exam.title}
                      </p>
                      <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                        {exam.description || "No description"}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      {getBatchName(exam.batch_id)}
                    </td>
                    <td className="px-5 py-4">{exam.exam_date}</td>
                    <td className="px-5 py-4">{money(exam.total_marks)}</td>
                    <td className="px-5 py-4">{money(exam.pass_marks)}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          isUpcoming(exam.exam_date)
                            ? "bg-blue-100 text-blue-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {isUpcoming(exam.exam_date) ? "Upcoming" : "Completed"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setSelectedExam(exam)}
                          title="View details"
                          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-indigo-600"
                        >
                          <Eye size={17} />
                        </button>
                        <button
                          onClick={() => openEdit(exam)}
                          title="Edit exam"
                          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-indigo-600"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          onClick={() => handleDelete(exam)}
                          title="Delete exam"
                          className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editingExam ? "Update Exam" : "Create New Exam"}
              </h2>
              <button onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!editingExam && (
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Batch
                  </label>
                  <select
                    required
                    value={form.batch_id}
                    onChange={(event) =>
                      setForm({ ...form, batch_id: event.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  >
                    <option value="">Select batch</option>
                    {batches.map((batch) => (
                      <option key={batch.id} value={batch.id}>
                        {batch.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Exam Title
                </label>
                <input
                  required
                  minLength={2}
                  maxLength={150}
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  placeholder="e.g. Mid Term Examination"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  placeholder="Exam details..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Exam Date
                </label>
                <input
                  required
                  type="date"
                  value={form.exam_date}
                  onChange={(event) =>
                    setForm({ ...form, exam_date: event.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Total Marks
                  </label>
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.total_marks}
                    onChange={(event) =>
                      setForm({ ...form, total_marks: event.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Pass Marks
                  </label>
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.pass_marks}
                    onChange={(event) =>
                      setForm({ ...form, pass_marks: event.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingExam
                      ? "Update Exam"
                      : "Create Exam"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold">Exam Details</h2>
              <button onClick={() => setSelectedExam(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <p>Title: <strong>{selectedExam.title}</strong></p>
              <p>Batch: <strong>{getBatchName(selectedExam.batch_id)}</strong></p>
              <p>Date: <strong>{selectedExam.exam_date}</strong></p>
              <p>Total Marks: <strong>{money(selectedExam.total_marks)}</strong></p>
              <p>Pass Marks: <strong>{money(selectedExam.pass_marks)}</strong></p>
              <p>Description: <strong>{selectedExam.description || "N/A"}</strong></p>
            </div>

            <button
              onClick={() => setSelectedExam(null)}
              className="mt-6 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
