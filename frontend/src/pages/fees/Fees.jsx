import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Eye,
  CreditCard,
  X,
  RefreshCw,
  Wallet,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react";

import { getFees, createFee, makeFeePayment } from "../../services/feeService";
import { getStudents } from "../../services/studentService";
import { getBatches } from "../../services/batchService";

const initialForm = {
  student_id: "",
  batch_id: "",
  title: "",
  total_amount: "",
  due_date: "",
};

const money = (value) =>
  `৳${Number(value || 0).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const statusStyles = {
  paid: "bg-green-100 text-green-700",
  partial: "bg-amber-100 text-amber-700",
  unpaid: "bg-red-100 text-red-700",
};

export default function Fees() {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showCreate, setShowCreate] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedFee, setSelectedFee] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [feeData, studentData, batchData] = await Promise.all([
        getFees(),
        getStudents(),
        getBatches(),
      ]);

      setFees(feeData);
      setStudents(studentData);
      setBatches(batchData);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to load fee information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async API loading
    loadData();
  }, []);

  const filteredFees = useMemo(() => {
    return fees.filter((fee) => {
      const student = students.find((item) => item.id === fee.student_id);

      const matchesSearch = [
        fee.title,
        student?.full_name,
        fee.student_id,
        fee.batch_id,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || fee.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [fees, students, search, statusFilter]);

  const stats = useMemo(() => {
    return {
      total: fees.reduce((sum, fee) => sum + Number(fee.total_amount), 0),
      collected: fees.reduce((sum, fee) => sum + Number(fee.paid_amount), 0),
      due: fees.reduce(
        (sum, fee) =>
          sum + Number(fee.total_amount) - Number(fee.paid_amount),
        0
      ),
      paid: fees.filter((fee) => fee.status === "paid").length,
    };
  }, [fees]);

  const handleCreate = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      await createFee({
        ...form,
        student_id: Number(form.student_id),
        batch_id: Number(form.batch_id),
        total_amount: Number(form.total_amount),
      });

      setShowCreate(false);
      setForm(initialForm);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create fee.");
    } finally {
      setSaving(false);
    }
  };

  const openPayment = (fee) => {
    setSelectedFee(fee);
    setPaymentAmount("");
    setShowPayment(true);
  };

  const handlePayment = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      await makeFeePayment(selectedFee.id, Number(paymentAmount));

      setShowPayment(false);
      setSelectedFee(null);
      setPaymentAmount("");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.detail || "Payment failed.");
    } finally {
      setSaving(false);
    }
  };

  const getStudentName = (studentId) => {
    return (
      students.find((student) => student.id === studentId)?.full_name ||
      `Student #${studentId}`
    );
  };

  const getBatchName = (batchId) => {
    return (
      batches.find((batch) => batch.id === batchId)?.name ||
      `Batch #${batchId}`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fee Management</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage student fees, payments and outstanding balances.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadData}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus size={18} />
            Create Fee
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
            label: "Total Fees",
            value: money(stats.total),
            icon: Wallet,
            color: "bg-indigo-100 text-indigo-600",
          },
          {
            label: "Collected",
            value: money(stats.collected),
            icon: CheckCircle,
            color: "bg-green-100 text-green-600",
          },
          {
            label: "Outstanding",
            value: money(stats.due),
            icon: AlertCircle,
            color: "bg-red-100 text-red-600",
          },
          {
            label: "Fully Paid",
            value: stats.paid,
            icon: Clock,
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
              placeholder="Search by student, fee title or ID..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
          >
            <option value="all">All Status</option>
            <option value="unpaid">Unpaid</option>
            <option value="partial">Partial</option>
            <option value="paid">Paid</option>
          </select>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-gray-500">
            Loading fees...
          </div>
        ) : filteredFees.length === 0 ? (
          <div className="p-12 text-center text-sm text-gray-500">
            No fee records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Student</th>
                  <th className="px-5 py-4">Fee Title</th>
                  <th className="px-5 py-4">Batch</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Paid</th>
                  <th className="px-5 py-4">Due</th>
                  <th className="px-5 py-4">Due Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredFees.map((fee) => {
                  const due =
                    Number(fee.total_amount) - Number(fee.paid_amount);

                  return (
                    <tr key={fee.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-medium text-gray-900">
                        {getStudentName(fee.student_id)}
                      </td>
                      <td className="px-5 py-4">{fee.title}</td>
                      <td className="px-5 py-4">
                        {getBatchName(fee.batch_id)}
                      </td>
                      <td className="px-5 py-4">{money(fee.total_amount)}</td>
                      <td className="px-5 py-4 text-green-600">
                        {money(fee.paid_amount)}
                      </td>
                      <td className="px-5 py-4 font-medium text-red-600">
                        {money(due)}
                      </td>
                      <td className="px-5 py-4">{fee.due_date}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[fee.status]}`}
                        >
                          {fee.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setSelectedFee(fee)}
                            title="View details"
                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-indigo-600"
                          >
                            <Eye size={17} />
                          </button>

                          {fee.status !== "paid" && (
                            <button
                              onClick={() => openPayment(fee)}
                              title="Receive payment"
                              className="rounded-lg p-2 text-green-600 hover:bg-green-50"
                            >
                              <CreditCard size={17} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Create New Fee</h2>
              <button onClick={() => setShowCreate(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Student</label>
                <select
                  required
                  value={form.student_id}
                  onChange={(event) =>
                    setForm({ ...form, student_id: event.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                >
                  <option value="">Select student</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.full_name} ({student.student_id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Batch</label>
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

              <div>
                <label className="mb-1 block text-sm font-medium">Fee Title</label>
                <input
                  required
                  minLength={2}
                  maxLength={150}
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  placeholder="e.g. Monthly Tuition Fee"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Total Amount (৳)
                </label>
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.total_amount}
                  onChange={(event) =>
                    setForm({ ...form, total_amount: event.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Due Date</label>
                <input
                  required
                  type="date"
                  value={form.due_date}
                  onChange={(event) =>
                    setForm({ ...form, due_date: event.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="rounded-lg border px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                  {saving ? "Creating..." : "Create Fee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPayment && selectedFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold">Receive Payment</h2>
              <button onClick={() => setShowPayment(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="mb-5 space-y-2 rounded-lg bg-gray-50 p-4 text-sm">
              <p>
                Student:{" "}
                <strong>{getStudentName(selectedFee.student_id)}</strong>
              </p>
              <p>
                Fee: <strong>{selectedFee.title}</strong>
              </p>
              <p>
                Total: <strong>{money(selectedFee.total_amount)}</strong>
              </p>
              <p>
                Paid: <strong>{money(selectedFee.paid_amount)}</strong>
              </p>
              <p>
                Remaining:{" "}
                <strong className="text-red-600">
                  {money(
                    Number(selectedFee.total_amount) -
                      Number(selectedFee.paid_amount)
                  )}
                </strong>
              </p>
            </div>

            <form onSubmit={handlePayment} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Payment Amount (৳)
                </label>
                <input
                  required
                  type="number"
                  min="0.01"
                  max={(
                    Number(selectedFee.total_amount) -
                    Number(selectedFee.paid_amount)
                  ).toFixed(2)}
                  step="0.01"
                  value={paymentAmount}
                  onChange={(event) => setPaymentAmount(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowPayment(false)}
                  className="rounded-lg border px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button
                  disabled={saving}
                  className="rounded-lg bg-green-600 px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                  {saving ? "Processing..." : "Confirm Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedFee && !showPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold">Fee Details</h2>
              <button onClick={() => setSelectedFee(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <p>Student: <strong>{getStudentName(selectedFee.student_id)}</strong></p>
              <p>Batch: <strong>{getBatchName(selectedFee.batch_id)}</strong></p>
              <p>Title: <strong>{selectedFee.title}</strong></p>
              <p>Total: <strong>{money(selectedFee.total_amount)}</strong></p>
              <p>Paid: <strong>{money(selectedFee.paid_amount)}</strong></p>
              <p>
                Due:{" "}
                <strong>
                  {money(
                    Number(selectedFee.total_amount) -
                      Number(selectedFee.paid_amount)
                  )}
                </strong>
              </p>
              <p>Due Date: <strong>{selectedFee.due_date}</strong></p>
              <p>Status: <strong className="capitalize">{selectedFee.status}</strong></p>
            </div>

            <button
              onClick={() => setSelectedFee(null)}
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
