import { useEffect, useState } from "react";
import { Check, X, RefreshCw } from "lucide-react";
import api from "../../services/api";

export default function StudentApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadApplications = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/auth/student-applications");
      setApplications(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not load student applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const handleDecision = async (id, decision) => {
    setProcessing(id);
    setError("");
    setMessage("");
    try {
      await api.post(`/auth/student-applications/${id}/${decision}`);
      setMessage(`Application ${decision === "approve" ? "approved" : "rejected"} successfully.`);
      await loadApplications();
    } catch (err) {
      setError(err.response?.data?.detail || `Could not ${decision} application.`);
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Student Applications</h1>
          <p className="mt-1 text-sm text-slate-500">Review and approve student registration requests.</p>
        </div>
        <button onClick={loadApplications} className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-slate-50">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{message}</p>}

      {loading ? (
        <p className="py-10 text-center text-slate-500">Loading applications...</p>
      ) : applications.length === 0 ? (
        <div className="rounded-xl border bg-white p-10 text-center text-slate-500">No pending student applications.</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Guardian</th>
                <th className="px-4 py-3">Applied</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {applications.map((application) => (
                <tr key={application.id}>
                  <td className="px-4 py-4">
                    <p className="font-semibold text-slate-800">{application.full_name}</p>
                    <p className="text-xs text-slate-500">{application.email}</p>
                  </td>
                  <td className="px-4 py-4">{application.phone || "Not provided"}</td>
                  <td className="px-4 py-4">
                    <p>{application.guardian_name || "Not provided"}</p>
                    <p className="text-xs text-slate-500">{application.guardian_phone || ""}</p>
                  </td>
                  <td className="px-4 py-4">{application.created_at ? new Date(application.created_at).toLocaleDateString() : "N/A"}</td>
                  <td className="px-4 py-4">
                    <div className="flex gap-2">
                      <button disabled={processing === application.id} onClick={() => handleDecision(application.id, "approve")} className="flex items-center gap-1 rounded-lg bg-green-600 px-3 py-2 text-white hover:bg-green-700 disabled:opacity-50">
                        <Check size={15} /> Approve
                      </button>
                      <button disabled={processing === application.id} onClick={() => handleDecision(application.id, "reject")} className="flex items-center gap-1 rounded-lg bg-red-600 px-3 py-2 text-white hover:bg-red-700 disabled:opacity-50">
                        <X size={15} /> Reject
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
  );
}
