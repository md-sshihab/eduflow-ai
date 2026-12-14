import { useCallback, useEffect, useState } from "react";
import { Check, X, RefreshCw, LoaderCircle, ClipboardList } from "lucide-react";
import {
  getTeacherApplications,
  approveTeacherApplication,
  rejectTeacherApplication,
} from "../../services/teacherApplicationService";

export default function TeacherApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getTeacherApplications();
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load applications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleAction = async (application, action) => {
    const verb = action === "approve" ? "approve" : "reject";
    if (!window.confirm(`Are you sure you want to ${verb} ${application.full_name}'s application?`)) return;

    try {
      setProcessing(application.id);
      setError("");
      setMessage("");

      if (action === "approve") {
        await approveTeacherApplication(application.id);
        setMessage(`${application.full_name}'s application was approved.`);
      } else {
        await rejectTeacherApplication(application.id);
        setMessage(`${application.full_name}'s application was rejected.`);
      }

      await loadApplications();
    } catch (err) {
      setError(err.response?.data?.detail || `Failed to ${verb} application.`);
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Teacher Applications</h1>
          <p className="mt-1 text-sm text-slate-500">Review and manage pending teacher applications.</p>
        </div>
        <button onClick={loadApplications} className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">{error}</div>}
      {message && <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">{message}</div>}

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-indigo-100 p-3 text-indigo-600"><ClipboardList size={22} /></div>
          <div>
            <p className="text-sm text-slate-500">Pending Applications</p>
            <h2 className="text-2xl font-bold text-slate-800">{applications.length}</h2>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {loading ? (
          <div className="py-12 text-center text-slate-500">
            <LoaderCircle className="mx-auto animate-spin text-indigo-600" />
            <p className="mt-2">Loading applications...</p>
          </div>
        ) : applications.length === 0 ? (
          <div className="py-12 text-center text-slate-500">No pending applications.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {applications.map((application) => (
              <div key={application.id} className="space-y-4 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-800">{application.full_name}</h3>
                    <p className="text-sm text-slate-500">{application.email}</p>
                    <p className="mt-1 text-xs text-slate-400">Application #{application.id} · Center #{application.center_id}</p>
                  </div>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">Pending</span>
                </div>

                <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  <p><strong>Qualification:</strong> {application.qualification || "N/A"}</p>
                  <p><strong>Specialization:</strong> {application.specialization || "N/A"}</p>
                  <p><strong>Experience:</strong> {application.experience ?? 0} years</p>
                  <p><strong>Phone:</strong> {application.phone || "N/A"}</p>
                  <p className="sm:col-span-2"><strong>Bio:</strong> {application.bio || "N/A"}</p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button disabled={processing !== null} onClick={() => handleAction(application, "approve")} className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50">
                    {processing === application.id ? <LoaderCircle size={16} className="animate-spin" /> : <Check size={16} />}
                    Approve
                  </button>
                  <button disabled={processing !== null} onClick={() => handleAction(application, "reject")} className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50">
                    <X size={16} /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
