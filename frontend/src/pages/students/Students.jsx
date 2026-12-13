import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Users,
  X,
  Loader2,
} from "lucide-react";

import {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
} from "../../services/studentService";

const emptyForm = {
  student_id: "",
  full_name: "",
  email: "",
  phone: "",
  date_of_birth: "",
  guardian_name: "",
  guardian_phone: "",
};

export default function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getStudents();
      setStudents(data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to load students."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async API loading
    loadStudents();
  }, []);

  const filteredStudents = students.filter((student) =>
    [
      student.full_name,
      student.email,
      student.student_id,
      student.phone,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openAddModal = () => {
    setEditingStudent(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);

    setForm({
      student_id: student.student_id || "",
      full_name: student.full_name || "",
      email: student.email || "",
      phone: student.phone || "",
      date_of_birth: student.date_of_birth || "",
      guardian_name: student.guardian_name || "",
      guardian_phone: student.guardian_phone || "",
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
        ...form,
        date_of_birth: form.date_of_birth || null,
      };

      if (editingStudent) {
        delete payload.student_id;
        await updateStudent(editingStudent.id, payload);
      } else {
        await createStudent(payload);
      }

      setModalOpen(false);
      setEditingStudent(null);
      setForm(emptyForm);

      await loadStudents();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to save student."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (student) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${student.full_name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      await deleteStudent(student.id);
      await loadStudents();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to delete student."
      );
    }
  };

  const activeStudents = students.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Students
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage all registered students.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Plus size={18} /> Add Student
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
              <Users size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Students</p>
              <h2 className="text-2xl font-bold text-slate-800">
                {students.length}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Active Students</p>
          <h2 className="mt-2 text-2xl font-bold text-green-600">
            {activeStudents}
          </h2>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5">
          <h2 className="font-semibold text-slate-800">
            All Students
          </h2>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
            <Search size={18} className="text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search students..."
              className="w-44 text-sm outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-4">Student</th>
                <th className="px-5 py-4">Student ID</th>
                <th className="px-5 py-4">Phone</th>
                <th className="px-5 py-4">Guardian</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-5 py-10 text-center">
                    <Loader2 className="mx-auto animate-spin text-indigo-600" />
                    <p className="mt-2 text-slate-500">
                      Loading students...
                    </p>
                  </td>
                </tr>
              ) : filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {student.full_name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {student.email}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {student.student_id}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {student.phone}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {student.guardian_name || "N/A"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setSelectedStudent(student)}
                          className="text-blue-600"
                          title="View"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          onClick={() => openEditModal(student)}
                          className="text-indigo-600"
                          title="Edit"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(student)}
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
                  <td
                    colSpan="5"
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    No students found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                {editingStudent ? "Edit Student" : "Add New Student"}
              </h2>

              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-500 hover:text-slate-800"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {!editingStudent && (
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Student ID
                    </label>
                    <input
                      name="student_id"
                      value={form.student_id}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Full Name
                  </label>
                  <input
                    name="full_name"
                    value={form.full_name}
                    onChange={handleChange}
                    required
                    minLength={2}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Phone
                  </label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    minLength={5}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    name="date_of_birth"
                    value={form.date_of_birth}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Guardian Name
                  </label>
                  <input
                    name="guardian_name"
                    value={form.guardian_name}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Guardian Phone
                  </label>
                  <input
                    name="guardian_phone"
                    value={form.guardian_phone}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                  />
                </div>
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
                  {saving ? "Saving..." : editingStudent ? "Update Student" : "Create Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                Student Details
              </h2>
              <button
                onClick={() => setSelectedStudent(null)}
                className="text-slate-500"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <p><strong>Name:</strong> {selectedStudent.full_name}</p>
              <p><strong>Student ID:</strong> {selectedStudent.student_id}</p>
              <p><strong>Email:</strong> {selectedStudent.email}</p>
              <p><strong>Phone:</strong> {selectedStudent.phone}</p>
              <p><strong>Date of Birth:</strong> {selectedStudent.date_of_birth || "N/A"}</p>
              <p><strong>Guardian:</strong> {selectedStudent.guardian_name || "N/A"}</p>
              <p><strong>Guardian Phone:</strong> {selectedStudent.guardian_phone || "N/A"}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
