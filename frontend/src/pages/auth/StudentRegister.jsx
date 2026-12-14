import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { GraduationCap, LoaderCircle } from "lucide-react";
import api from "../../services/api";

const initialForm = {
  center_id: "",
  full_name: "",
  email: "",
  password: "",
  phone: "",
  date_of_birth: "",
  guardian_name: "",
  guardian_phone: "",
};

export default function StudentRegister() {
  const [centers, setCenters] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    api.get("/centers/")
      .then((res) => setCenters(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Could not load centers."))
      .finally(() => setFetching(false));
  }, []);

  const handleChange = (e) => {
    setForm((current) => ({ ...current, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      ...form,
      center_id: Number(form.center_id),
      date_of_birth: form.date_of_birth || null,
      guardian_name: form.guardian_name || null,
      guardian_phone: form.guardian_phone || null,
    };

    try {
      await api.post("/auth/student-applications", payload);
      setSuccess(true);
      setForm(initialForm);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not submit your application.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500";

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-8 shadow-xl">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-3 w-fit rounded-xl bg-indigo-600 p-3 text-white">
            <GraduationCap size={30} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Student Registration</h1>
          <p className="mt-2 text-sm text-slate-500">Apply to join a coaching center. Your account will be activated after approval.</p>
        </div>

        {success ? (
          <div className="rounded-xl bg-green-50 p-5 text-center text-green-700">
            <h2 className="font-semibold">Application submitted successfully!</h2>
            <p className="mt-2 text-sm">Please wait for the coaching center admin to approve your application. You can log in after approval.</p>
            <Link to="/login" className="mt-4 inline-block font-semibold underline">Go to Login</Link>
          </div>
        ) : (
          <>
            {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Coaching Center *</label>
                <select name="center_id" value={form.center_id} onChange={handleChange} required className={inputClass}>
                  <option value="">{fetching ? "Loading centers..." : "Select coaching center"}</option>
                  {centers.filter((center) => center.is_active !== false).map((center) => (
                    <option key={center.id} value={center.id}>{center.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">Full Name *</label>
                  <input name="full_name" value={form.full_name} onChange={handleChange} required minLength={2} maxLength={150} className={inputClass} />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Email *</label>
                  <input type="email" name="email" value={form.email} onChange={handleChange} required className={inputClass} />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Password *</label>
                  <input type="password" name="password" value={form.password} onChange={handleChange} required minLength={8} className={inputClass} placeholder="At least 8 characters" />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Phone *</label>
                  <input name="phone" value={form.phone} onChange={handleChange} required minLength={5} maxLength={20} className={inputClass} />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Date of Birth</label>
                  <input type="date" name="date_of_birth" value={form.date_of_birth} onChange={handleChange} className={inputClass} />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Guardian Name</label>
                  <input name="guardian_name" value={form.guardian_name} onChange={handleChange} maxLength={150} className={inputClass} />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Guardian Phone</label>
                  <input name="guardian_phone" value={form.guardian_phone} onChange={handleChange} maxLength={20} className={inputClass} />
                </div>
              </div>

              <button type="submit" disabled={loading || fetching || centers.length === 0} className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
                {loading && <LoaderCircle size={18} className="animate-spin" />}
                {loading ? "Submitting..." : "Submit Application"}
              </button>
            </form>
          </>
        )}

        <p className="mt-5 text-center text-sm text-slate-500">
          Already have an account? <Link to="/login" className="font-semibold text-indigo-600">Sign in</Link>
        </p>
        <p className="mt-2 text-center text-sm text-slate-500">
          Are you a teacher? <Link to="/teacher-register" className="font-semibold text-indigo-600">Apply here</Link>
        </p>
      </div>
    </div>
  );
}
