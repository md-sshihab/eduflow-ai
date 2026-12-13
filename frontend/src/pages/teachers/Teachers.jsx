import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  GraduationCap,
  X,
  Loader2,
} from "lucide-react";

import {
  getTeachers,
  createTeacher,
  updateTeacher,
  deleteTeacher,
} from "../../services/teacherService";

const emptyForm = {
  user_id: "",
  qualification: "",
  specialization: "",
  experience: 0,
  bio: "",
  phone: "",
};

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadTeachers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getTeachers();
      setTeachers(data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to load teachers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async API loading
    loadTeachers();
  }, []);

  const filteredTeachers = teachers.filter((teacher) =>
    [
      teacher.user_id,
      teacher.qualification,
      teacher.specialization,
      teacher.phone,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openAddModal = () => {
    setEditingTeacher(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (teacher) => {
    setEditingTeacher(teacher);

    setForm({
      user_id: String(teacher.user_id),
      qualification: teacher.qualification || "",
      specialization: teacher.specialization || "",
      experience: teacher.experience ?? 0,
      bio: teacher.bio || "",
      phone: teacher.phone || "",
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
        qualification: form.qualification || null,
        specialization: form.specialization || null,
        experience: Number(form.experience),
        bio: form.bio || null,
        phone: form.phone || null,
      };

      if (editingTeacher) {
        await updateTeacher(editingTeacher.id, payload);
      } else {
        await createTeacher({
          ...payload,
          user_id: Number(form.user_id),
        });
      }

      setModalOpen(false);
      setEditingTeacher(null);
      setForm(emptyForm);

      await loadTeachers();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to save teacher."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (teacher) => {
    if (!window.confirm("Are you sure you want to delete this teacher?")) {
      return;
    }

    try {
      setError("");
      await deleteTeacher(teacher.id);
      await loadTeachers();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to delete teacher."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Teachers
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your coaching center teachers.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Plus size={18} /> Add Teacher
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
            <div className="rounded-lg bg-indigo-100 p-3 text-indigo-600">
              <GraduationCap size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Teachers</p>
              <h2 className="text-2xl font-bold text-slate-800">
                {teachers.length}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total Experience</p>
          <h2 className="mt-2 text-2xl font-bold text-indigo-600">
            {teachers.reduce(
              (total, teacher) => total + (teacher.experience || 0),
              0
            )} years
          </h2>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5">
          <h2 className="font-semibold text-slate-800">
            All Teachers
          </h2>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
            <Search size={18} className="text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search teachers..."
              className="w-44 text-sm outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-4">User ID</th>
                <th className="px-5 py-4">Qualification</th>
                <th className="px-5 py-4">Specialization</th>
                <th className="px-5 py-4">Experience</th>
                <th className="px-5 py-4">Phone</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center">
                    <Loader2 className="mx-auto animate-spin text-indigo-600" />
                    <p className="mt-2 text-slate-500">
                      Loading teachers...
                    </p>
                  </td>
                </tr>
              ) : filteredTeachers.length > 0 ? (
                filteredTeachers.map((teacher) => (
                  <tr key={teacher.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-medium text-slate-800">
                      #{teacher.user_id}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {teacher.qualification || "N/A"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {teacher.specialization || "N/A"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {teacher.experience} years
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {teacher.phone || "N/A"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setSelectedTeacher(teacher)}
                          className="text-blue-600"
                          title="View"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          onClick={() => openEditModal(teacher)}
                          className="text-indigo-600"
                          title="Edit"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(teacher)}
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
                    colSpan="6"
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    No teachers found.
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
                {editingTeacher ? "Edit Teacher" : "Add New Teacher"}
              </h2>

              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-500"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {!editingTeacher && (
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Teacher User ID
                    </label>
                    <input
                      type="number"
                      name="user_id"
                      value={form.user_id}
                      onChange={handleChange}
                      required
                      min="1"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Qualification
                  </label>
                  <input
                    name="qualification"
                    value={form.qualification}
                    onChange={handleChange}
                    maxLength={150}
                    placeholder="e.g. BSc in Mathematics"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Specialization
                  </label>
                  <input
                    name="specialization"
                    value={form.specialization}
                    onChange={handleChange}
                    maxLength={150}
                    placeholder="e.g. Physics"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    name="experience"
                    value={form.experience}
                    onChange={handleChange}
                    min="0"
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
                    maxLength={20}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Bio
                  </label>
                  <textarea
                    name="bio"
                    value={form.bio}
                    onChange={handleChange}
                    rows={4}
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
                  {saving
                    ? "Saving..."
                    : editingTeacher
                      ? "Update Teacher"
                      : "Create Teacher"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                Teacher Details
              </h2>

              <button
                onClick={() => setSelectedTeacher(null)}
                className="text-slate-500"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <p><strong>User ID:</strong> {selectedTeacher.user_id}</p>
              <p><strong>Qualification:</strong> {selectedTeacher.qualification || "N/A"}</p>
              <p><strong>Specialization:</strong> {selectedTeacher.specialization || "N/A"}</p>
              <p><strong>Experience:</strong> {selectedTeacher.experience} years</p>
              <p><strong>Phone:</strong> {selectedTeacher.phone || "N/A"}</p>
              <p><strong>Bio:</strong> {selectedTeacher.bio || "N/A"}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
