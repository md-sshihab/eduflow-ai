import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap, LoaderCircle } from "lucide-react";
import api from "../../services/api";

const initialForm = {
  center_id: "",
  full_name: "",
  email: "",
  password: "",
  qualification: "",
  specialization: "",
  experience: 0,
  phone: "",
  bio: "",
};

export default function TeacherRegister() {
  const navigate = useNavigate();
  const [centers, setCenters] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api.get("/centers/")
      .then((response) => setCenters(response.data))
      .catch((err) => setError(err.response?.data?.detail || "Could not load coaching centers."))
      .finally(() => setFetching(false));
  }, []);

  const handleChange = (e) => {
    setForm((current) => ({ ...current, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await api.post("/auth/teacher-applications", {
        ...form,
        center_id: Number(form.center_id),
        experience: Number(form.experience),
      });

      setSuccess("Your application has been submitted. Please wait for admin approval.");
      setForm(initialForm);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to submit application.");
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
          <h1 className="text-2xl font-bold text-slate-800">Teacher Registration</h1>
          <p className="mt-2 text-sm text-slate-500">Apply to join a coaching center as a teacher.</p>
        </div>

        {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        {success && (
          <div className="mb-4 rounded-lg bg-green-50 p-4 text-sm text-green-700">
            {success}
            <button onClick={() => navigate("/login")} className="ml-2 font-semibold underline">Go to Login</button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Coaching Center *</label>
            <select name="center_id" value={form.center_id} onChange={handleChange} required className={inputClass}>
              <option value="">{fetching ? "Loading centers..." : "Select coaching center"}</option>
              {centers.map((center) => (
                <option key={center.id} value={center.id}>{center.name}</option>
              ))}
            </select>
            {!fetching && centers.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">No coaching centers available. Please try again later.</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Full Name *</label>
              <input name="full_name" value={form.full_name} onChange={handleChange} required minLength={2} maxLength={150} className={inputClass} placeholder="Your full name" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Email Address *</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required className={inputClass} placeholder="you@example.com" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Password *</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} required minLength={8} className={inputClass} placeholder="At least 8 characters" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} maxLength={20} className={inputClass} placeholder="Phone number" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Qualification</label>
              <input name="qualification" value={form.qualification} onChange={handleChange} maxLength={150} className={inputClass} placeholder="e.g. BSc in Mathematics" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Specialization</label>
              <input name="specialization" value={form.specialization} onChange={handleChange} maxLength={150} className={inputClass} placeholder="e.g. Physics" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Experience (Years)</label>
              <input type="number" name="experience" value={form.experience} onChange={handleChange} min="0" className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium">Professional Bio</label>
              <textarea name="bio" value={form.bio} onChange={handleChange} rows={3} className={inputClass} placeholder="Tell us about your teaching experience..." />
            </div>
          </div>

          <button type="submit" disabled={loading || fetching || centers.length === 0} className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
            {loading && <LoaderCircle size={18} className="animate-spin" />}
            {loading ? "Submitting..." : "Submit Application"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500">
          Already have an account? <Link to="/login" className="font-semibold text-indigo-600">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
