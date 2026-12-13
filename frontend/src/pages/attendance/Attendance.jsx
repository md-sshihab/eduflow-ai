import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  CalendarCheck,
  X,
  Loader2,
} from "lucide-react";

import {
  getAttendance,
  createAttendance,
  updateAttendance,
  deleteAttendance,
} from "../../services/attendanceService";

import { getStudents } from "../../services/studentService";
import { getBatches } from "../../services/batchService";

const emptyForm = {
  student_id: "",
  batch_id: "",
  attendance_date: new Date().toISOString().slice(0, 10),
  status: "present",
  remarks: "",
};

const statusStyles = {
  present: "bg-green-100 text-green-700",
  absent: "bg-red-100 text-red-700",
  late: "bg-amber-100 text-amber-700",
  excused: "bg-blue-100 text-blue-700",
};

export default function Attendance() {
  const [records, setRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [attendanceData, studentData, batchData] =
        await Promise.all([
          getAttendance(),
          getStudents(),
          getBatches(),
        ]);

      setRecords(attendanceData);
      setStudents(studentData);
      setBatches(batchData);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to load attendance records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async API loading
    loadData();
  }, []);

  const getStudentName = (id) => {
    const student = students.find((item) => item.id === id);
    return student?.full_name || `Student #${id}`;
  };

  const getBatchName = (id) => {
    const batch = batches.find((item) => item.id === id);
    return batch?.name || `Batch #${id}`;
  };

  const filteredRecords = records.filter((record) => {
    const text = [
      getStudentName(record.student_id),
      getBatchName(record.batch_id),
      record.status,
      record.attendance_date,
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = text.includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || record.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const openAddModal = () => {
    setEditingRecord(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingRecord(record);
    setForm({
      student_id: String(record.student_id),
      batch_id: String(record.batch_id),
      attendance_date: record.attendance_date,
      status: record.status,
      remarks: record.remarks || "",
    });
    setModalOpen(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (editingRecord) {
        await updateAttendance(editingRecord.id, {
          status: form.status,
          remarks: form.remarks.trim() || null,
        });
      } else {
        await createAttendance({
          student_id: Number(form.student_id),
          batch_id: Number(form.batch_id),
          attendance_date: form.attendance_date,
          status: form.status,
          remarks: form.remarks.trim() || null,
        });
      }

      setModalOpen(false);
      setEditingRecord(null);
      setForm(emptyForm);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to save attendance."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (record) => {
    if (!window.confirm("Delete this attendance record?")) return;

    try {
      setError("");
      await deleteAttendance(record.id);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to delete attendance."
      );
    }
  };

  const countStatus = (status) =>
    records.filter((record) => record.status === status).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Attendance Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track and manage student attendance.
          </p>
        </div>

        <button
          onClick={openAddModal}
          disabled={!students.length || !batches.length}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Plus size={18} /> Mark Attendance
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Records", value: records.length, color: "text-indigo-600" },
          { label: "Present", value: countStatus("present"), color: "text-green-600" },
          { label: "Absent", value: countStatus("absent"), color: "text-red-600" },
          { label: "Late", value: countStatus("late"), color: "text-amber-600" },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <CalendarCheck className="text-slate-400" size={22} />
              <p className="text-sm text-slate-500">{item.label}</p>
            </div>
            <h2 className={`mt-3 text-2xl font-bold ${item.color}`}>
              {item.value}
            </h2>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
          <h2 className="font-semibold text-slate-800">
            Attendance Records
          </h2>

          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
              <Search size={17} className="text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search..."
                className="w-36 text-sm outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none"
            >
              <option value="all">All Status</option>
              <option value="present">Present</option>
              <option value="absent">Absent</option>
              <option value="late">Late</option>
              <option value="excused">Excused</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-4">Student</th>
                <th className="px-5 py-4">Batch</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Remarks</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center">
                    <Loader2 className="mx-auto animate-spin text-indigo-600" />
                    <p className="mt-2 text-slate-500">Loading...</p>
                  </td>
                </tr>
              ) : filteredRecords.length ? (
                filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {getStudentName(record.student_id)}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {getBatchName(record.batch_id)}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {record.attendance_date}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[record.status] || "bg-slate-100 text-slate-600"}`}>
                        {record.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {record.remarks || "N/A"}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setSelectedRecord(record)}
                          className="text-blue-600"
                          title="View"
                        >
                          <Eye size={17} />
                        </button>
                        <button
                          onClick={() => openEditModal(record)}
                          className="text-indigo-600"
                          title="Edit"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          onClick={() => handleDelete(record)}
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
                    No attendance records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                {editingRecord ? "Edit Attendance" : "Mark Attendance"}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-500">
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!editingRecord && (
                <>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Student
                    </label>
                    <select
                      name="student_id"
                      value={form.student_id}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    >
                      <option value="">Select Student</option>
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
                      name="batch_id"
                      value={form.batch_id}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    >
                      <option value="">Select Batch</option>
                      {batches.filter((batch) => batch.is_active).map((batch) => (
                        <option key={batch.id} value={batch.id}>
                          {batch.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Attendance Date
                    </label>
                    <input
                      type="date"
                      name="attendance_date"
                      value={form.attendance_date}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Status
                </label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                  <option value="late">Late</option>
                  <option value="excused">Excused</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Remarks
                </label>
                <textarea
                  name="remarks"
                  value={form.remarks}
                  onChange={handleChange}
                  maxLength={255}
                  rows={3}
                  placeholder="Optional remarks..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {saving ? "Saving..." : editingRecord ? "Update" : "Save Attendance"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                Attendance Details
              </h2>
              <button onClick={() => setSelectedRecord(null)} className="text-slate-500">
                <X size={22} />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <p><strong>Student:</strong> {getStudentName(selectedRecord.student_id)}</p>
              <p><strong>Batch:</strong> {getBatchName(selectedRecord.batch_id)}</p>
              <p><strong>Date:</strong> {selectedRecord.attendance_date}</p>
              <p><strong>Status:</strong> {selectedRecord.status}</p>
              <p><strong>Remarks:</strong> {selectedRecord.remarks || "N/A"}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
