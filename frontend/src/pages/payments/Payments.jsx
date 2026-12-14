import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Eye,
  RefreshCw,
  X,
  Wallet,
  CreditCard,
  Banknote,
  Smartphone,
  Receipt,
} from "lucide-react";

import {
  getPayments,
  createPayment,
} from "../../services/paymentService";
import { getFees } from "../../services/feeService";

const initialForm = {
  fee_id: "",
  amount: "",
  payment_method: "cash",
  transaction_id: "",
  note: "",
};

const money = (value) =>
  `৳${Number(value || 0).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const methodStyles = {
  cash: "bg-green-100 text-green-700",
  bank: "bg-blue-100 text-blue-700",
  mobile_banking: "bg-purple-100 text-purple-700",
};

const methodIcons = {
  cash: Banknote,
  bank: Wallet,
  mobile_banking: Smartphone,
};

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("all");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [form, setForm] = useState(initialForm);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [paymentData, feeData] = await Promise.all([
        getPayments(),
        getFees(),
      ]);

      setPayments(paymentData);
      setFees(feeData);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to load payment information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async API loading
    loadData();
  }, []);

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const fee = fees.find((item) => item.id === payment.fee_id);

      const matchesSearch = [
        payment.id,
        payment.fee_id,
        payment.transaction_id,
        payment.payment_method,
        fee?.title,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesMethod =
        methodFilter === "all" ||
        payment.payment_method === methodFilter;

      return matchesSearch && matchesMethod;
    });
  }, [payments, fees, search, methodFilter]);

  const stats = useMemo(() => {
    return {
      total: payments.reduce(
        (sum, payment) => sum + Number(payment.amount),
        0
      ),
      count: payments.length,
      cash: payments
        .filter((payment) => payment.payment_method === "cash")
        .reduce((sum, payment) => sum + Number(payment.amount), 0),
      digital: payments
        .filter((payment) =>
          ["bank", "mobile_banking"].includes(payment.payment_method)
        )
        .reduce((sum, payment) => sum + Number(payment.amount), 0),
    };
  }, [payments]);

  const handleCreate = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      await createPayment({
        fee_id: Number(form.fee_id),
        amount: Number(form.amount),
        payment_method: form.payment_method,
        transaction_id: form.transaction_id.trim() || null,
        note: form.note.trim() || null,
      });

      setShowCreate(false);
      setForm(initialForm);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to record payment.");
    } finally {
      setSaving(false);
    }
  };

  const getFee = (feeId) => fees.find((fee) => fee.id === feeId);

  const getRemaining = (fee) =>
    fee
      ? Number(fee.total_amount) - Number(fee.paid_amount)
      : 0;

  const selectedFee = fees.find(
    (fee) => String(fee.id) === String(form.fee_id)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Payment Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Track payment transactions and collection history.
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
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus size={18} />
            Record Payment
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
            label: "Total Collected",
            value: money(stats.total),
            icon: Wallet,
            color: "bg-indigo-100 text-indigo-600",
          },
          {
            label: "Transactions",
            value: stats.count,
            icon: Receipt,
            color: "bg-blue-100 text-blue-600",
          },
          {
            label: "Cash Payments",
            value: money(stats.cash),
            icon: Banknote,
            color: "bg-green-100 text-green-600",
          },
          {
            label: "Digital Payments",
            value: money(stats.digital),
            icon: Smartphone,
            color: "bg-purple-100 text-purple-600",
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
              placeholder="Search transaction, fee or payment ID..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={methodFilter}
            onChange={(event) => setMethodFilter(event.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
          >
            <option value="all">All Methods</option>
            <option value="cash">Cash</option>
            <option value="bank">Bank</option>
            <option value="mobile_banking">Mobile Banking</option>
          </select>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-gray-500">
            Loading payments...
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="p-12 text-center text-sm text-gray-500">
            No payment records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Payment ID</th>
                  <th className="px-5 py-4">Fee</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Method</th>
                  <th className="px-5 py-4">Transaction ID</th>
                  <th className="px-5 py-4">Paid At</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredPayments.map((payment) => {
                  const Icon = methodIcons[payment.payment_method] || CreditCard;
                  const fee = getFee(payment.fee_id);

                  return (
                    <tr key={payment.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-medium text-gray-900">
                        #{payment.id}
                      </td>
                      <td className="px-5 py-4">
                        {fee?.title || `Fee #${payment.fee_id}`}
                      </td>
                      <td className="px-5 py-4 font-semibold text-green-600">
                        {money(payment.amount)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium capitalize ${methodStyles[payment.payment_method]}`}
                        >
                          <Icon size={14} />
                          {payment.payment_method.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {payment.transaction_id || "N/A"}
                      </td>
                      <td className="px-5 py-4">
                        {new Date(payment.paid_at).toLocaleString()}
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => setSelectedPayment(payment)}
                          title="View details"
                          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-indigo-600"
                        >
                          <Eye size={17} />
                        </button>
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
              <h2 className="text-lg font-bold">Record New Payment</h2>
              <button onClick={() => setShowCreate(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Fee</label>
                <select
                  required
                  value={form.fee_id}
                  onChange={(event) =>
                    setForm({ ...form, fee_id: event.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                >
                  <option value="">Select fee</option>
                  {fees
                    .filter((fee) => getRemaining(fee) > 0)
                    .map((fee) => (
                      <option key={fee.id} value={fee.id}>
                        {fee.title} | Fee #{fee.id} | Due:{" "}
                        {money(getRemaining(fee))}
                      </option>
                    ))}
                </select>
              </div>

              {selectedFee && (
                <div className="rounded-lg bg-gray-50 p-3 text-sm">
                  <p>
                    Total: <strong>{money(selectedFee.total_amount)}</strong>
                  </p>
                  <p>
                    Already Paid:{" "}
                    <strong>{money(selectedFee.paid_amount)}</strong>
                  </p>
                  <p>
                    Remaining:{" "}
                    <strong className="text-red-600">
                      {money(getRemaining(selectedFee))}
                    </strong>
                  </p>
                </div>
              )}

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Amount (৳)
                </label>
                <input
                  required
                  type="number"
                  min="0.01"
                  max={selectedFee ? getRemaining(selectedFee).toFixed(2) : undefined}
                  step="0.01"
                  value={form.amount}
                  onChange={(event) =>
                    setForm({ ...form, amount: event.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Payment Method
                </label>
                <select
                  required
                  value={form.payment_method}
                  onChange={(event) =>
                    setForm({ ...form, payment_method: event.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                >
                  <option value="cash">Cash</option>
                  <option value="bank">Bank</option>
                  <option value="mobile_banking">Mobile Banking</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Transaction ID (Optional)
                </label>
                <input
                  maxLength={100}
                  value={form.transaction_id}
                  onChange={(event) =>
                    setForm({ ...form, transaction_id: event.target.value })
                  }
                  placeholder="Enter transaction reference"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Note (Optional)
                </label>
                <textarea
                  rows={3}
                  maxLength={255}
                  value={form.note}
                  onChange={(event) =>
                    setForm({ ...form, note: event.target.value })
                  }
                  placeholder="Payment note..."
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
                  disabled={saving || !fees.some((fee) => getRemaining(fee) > 0)}
                  className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                  {saving ? "Processing..." : "Record Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold">Payment Details</h2>
              <button onClick={() => setSelectedPayment(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <p>Payment ID: <strong>#{selectedPayment.id}</strong></p>
              <p>
                Fee:{" "}
                <strong>
                  {getFee(selectedPayment.fee_id)?.title ||
                    `Fee #${selectedPayment.fee_id}`}
                </strong>
              </p>
              <p>Amount: <strong>{money(selectedPayment.amount)}</strong></p>
              <p>
                Method:{" "}
                <strong className="capitalize">
                  {selectedPayment.payment_method.replace("_", " ")}
                </strong>
              </p>
              <p>
                Transaction ID:{" "}
                <strong>{selectedPayment.transaction_id || "N/A"}</strong>
              </p>
              <p>Note: <strong>{selectedPayment.note || "N/A"}</strong></p>
              <p>
                Paid At:{" "}
                <strong>
                  {new Date(selectedPayment.paid_at).toLocaleString()}
                </strong>
              </p>
            </div>

            <button
              onClick={() => setSelectedPayment(null)}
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
