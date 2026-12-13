import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  CalendarDays,
  X,
  Loader2,
} from "lucide-react";

import {
  getBatches,
  createBatch,
  updateBatch,
  deleteBatch,
} from "../../services/batchService";

import { getCourses } from "../../services/courseService";

const emptyForm = {
  course_id: "",
  name: "",
  start_date: "",
  end_date: "",
  schedule: "",
};

export default function Batches() {
  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [batchData, courseData] = await Promise.all([
        getBatches(),
        getCourses(),
      ]);

      setBatches(batchData);
      setCourses(courseData);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to load batches."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async API loading
    loadData();
  }, []);

  const getCourseName = (courseId) => {
    const course = courses.find(
      (item) => item.id === courseId
    );

    return course?.name || `Course #${courseId}`;
  };

  const filteredBatches = batches.filter((batch) =>
    [
      batch.name,
      batch.schedule,
      getCourseName(batch.course_id),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openAddModal = () => {
    setEditingBatch(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (batch) => {
    setEditingBatch(batch);

    setForm({
      course_id: String(batch.course_id),
      name: batch.name || "",
      start_date: batch.start_date || "",
      end_date: batch.end_date || "",
      schedule: batch.schedule || "",
    });

    setModalOpen(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        course_id: Number(form.course_id),
        name: form.name.trim(),
        start_date: form.start_date,
        end_date: form.end_date || null,
        schedule: form.schedule.trim() || null,
      };

      if (editingBatch) {
        await updateBatch(editingBatch.id, payload);
      } else {
        await createBatch(payload);
      }

      setModalOpen(false);
      setEditingBatch(null);
      setForm(emptyForm);

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to save batch."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (batch) => {
    if (!window.confirm(`Deactivate "${batch.name}"?`)) {
      return;
    }

    try {
      setError("");
      await deleteBatch(batch.id);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to delete batch."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Batches
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage course batches and schedules.
          </p>
        </div>

        <button
          onClick={openAddModal}
          disabled={courses.length === 0}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={18} /> Add Batch
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {courses.length === 0 && !loading && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
          Create an active course before adding a batch.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-100 p-3 text-indigo-600">
              <CalendarDays size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Batches</p>
              <h2 className="text-2xl font-bold text-slate-800">
                {batches.length}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Active Batches</p>
          <h2 className="mt-2 text-2xl font-bold text-green-600">
            {batches.filter((batch) => batch.is_active).length}
          </h2>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5">
          <h2 className="font-semibold text-slate-800">
            All Batches
          </h2>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
            <Search size={18} className="text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search batches..."
              className="w-44 text-sm outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-4">Batch</th>
                <th className="px-5 py-4">Course</th>
                <th className="px-5 py-4">Start Date</th>
                <th className="px-5 py-4">End Date</th>
                <th className="px-5 py-4">Schedule</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center">
                    <Loader2 className="mx-auto animate-spin text-indigo-600" />
                    <p className="mt-2 text-slate-500">
                      Loading batches...
                    </p>
                  </td>
                </tr>
              ) : filteredBatches.length > 0 ? (
                filteredBatches.map((batch) => (
                  <tr key={batch.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {batch.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Batch #{batch.id}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {getCourseName(batch.course_id)}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {batch.start_date}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {batch.end_date || "Ongoing"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {batch.schedule || "Not set"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setSelectedBatch(batch)}
                          className="text-blue-600"
                          title="View"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          onClick={() => openEditModal(batch)}
                          className="text-indigo-600"
                          title="Edit"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(batch)}
                          className="text-red-500"
                          title="Delete"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-slate-500">
                    No batches found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                {editingBatch ? "Edit Batch" : "Add New Batch"}
              </h2>

              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-500"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Course
                </label>
                <select
                  name="course_id"
                  value={form.course_id}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                >
                  <option value="">Select Course</option>
                  {courses.filter((course) => course.is_active).map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Batch Name
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  minLength={2}
                  maxLength={150}
                  placeholder="e.g. HSC Science Morning Batch"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Start Date
                  </label>
                  <input
                    type="date"
                    name="start_date"
                    value={form.start_date}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    End Date
                  </label>
                  <input
                    type="date"
                    name="end_date"
                    value={form.end_date}
                    onChange={handleChange}
                    min={form.start_date || undefined}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Schedule
                </label>
                <input
                  name="schedule"
                  value={form.schedule}
                  onChange={handleChange}
                  maxLength={255}
                  placeholder="e.g. Sat, Mon, Wed - 10:00 AM"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingBatch
                      ? "Update Batch"
                      : "Create Batch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                Batch Details
              </h2>

              <button
                onClick={() => setSelectedBatch(null)}
                className="text-slate-500"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <p><strong>Name:</strong> {selectedBatch.name}</p>
              <p><strong>Course:</strong> {getCourseName(selectedBatch.course_id)}</p>
              <p><strong>Start Date:</strong> {selectedBatch.start_date}</p>
              <p><strong>End Date:</strong> {selectedBatch.end_date || "Ongoing"}</p>
              <p><strong>Schedule:</strong> {selectedBatch.schedule || "Not set"}</p>
              <p><strong>Status:</strong> {selectedBatch.is_active ? "Active" : "Inactive"}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
