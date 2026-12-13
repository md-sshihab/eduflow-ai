
import { useEffect, useState } from "react";
import {
  Users,
  GraduationCap,
  BookOpen,
  Wallet,
  CalendarCheck,
  Clock,
  ArrowUpRight,
} from "lucide-react";

import {
  getDashboardStats,
  getDashboardTodaySummary,
  getDashboardRevenue,
  getDashboardActivities,
} from "../../services/dashboardService";

const activities = [
  {
    title: "New student registered",
    description: "A new student joined the coaching center.",
    time: "Recently",
  },
  {
    title: "Attendance updated",
    description: "Student attendance was recorded.",
    time: "Recently",
  },
  {
    title: "Fee payment received",
    description: "A student payment was recorded.",
    time: "Recently",
  },
  {
    title: "New exam created",
    description: "An examination was scheduled.",
    time: "Recently",
  },
];

const months = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export default function Dashboard() {
  const [statsData, setStatsData] = useState(null);

  const [todaySummary, setTodaySummary] = useState({
    present_students: 0,
    upcoming_classes: 0,
  });

  const [revenueData, setRevenueData] = useState([]);
  const [activities, setActivities] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [stats, summary, revenue, activityResponse] = await Promise.all([
          getDashboardStats(),
          getDashboardTodaySummary(),
          getDashboardRevenue(),
          getDashboardActivities(),
        ]);

        setStatsData(stats);
        setTodaySummary(summary);
        setRevenueData(revenue.data || []);
        setActivities(activityResponse.data || []);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Failed to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const stats = [
    {
      title: "Total Students",
      value: statsData?.total_students ?? 0,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Total Teachers",
      value: statsData?.total_teachers ?? 0,
      icon: GraduationCap,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Total Courses",
      value: statsData?.total_courses ?? 0,
      icon: BookOpen,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Total Batches",
      value: statsData?.total_batches ?? 0,
      icon: Wallet,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  const monthlyRevenue = months.map((month, index) => {
    const item = revenueData.find(
      (revenue) => revenue.month === index + 1
    );

    return {
      month,
      revenue: item?.revenue ?? 0,
    };
  });

  const maxRevenue = Math.max(
    ...monthlyRevenue.map((item) => item.revenue),
    1
  );

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-gray-500">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 p-5 text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome back! Here is your coaching center overview.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    {item.title}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-gray-800">
                    {item.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={25} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Revenue Overview */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Revenue Overview
            </h2>
            <p className="text-sm text-gray-500">
              Monthly revenue for the current year
            </p>
          </div>

          <div className="rounded-lg bg-green-50 p-2 text-green-600">
            <ArrowUpRight size={22} />
          </div>
        </div>

        <div className="flex h-64 items-end gap-2 sm:gap-4">
          {monthlyRevenue.map((item) => (
            <div
              key={item.month}
              className="flex h-full flex-1 flex-col items-center justify-end gap-2"
            >
              <div className="flex h-full w-full items-end">
                <div
                  title={`${item.month}: ${item.revenue.toLocaleString()}`}
                  className="w-full rounded-t-md bg-blue-500 transition-all hover:bg-blue-600"
                  style={{
                    height: `${(item.revenue / maxRevenue) * 100}%`,
                    minHeight: item.revenue > 0 ? "4px" : "0px",
                  }}
                />
              </div>

              <span className="text-xs text-gray-500">
                {item.month}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Today's Summary */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Today's Summary
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="flex items-center gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="rounded-xl bg-green-100 p-3 text-green-600">
              <CalendarCheck size={25} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Present Students
              </p>

              <h3 className="mt-1 text-2xl font-bold text-gray-800">
                {todaySummary.present_students}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
              <Clock size={25} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Upcoming Classes
              </p>

              <h3 className="mt-1 text-2xl font-bold text-gray-800">
                {todaySummary.upcoming_classes}
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-lg font-semibold text-gray-800">
          Recent Activities
        </h2>

        <div className="space-y-5">
          {activities.map((activity, index) => (
            <div
              key={index}
              className="flex items-start justify-between gap-4 border-b border-gray-100 pb-4 last:border-0 last:pb-0"
            >
              <div>
                <h3 className="text-sm font-medium text-gray-800">
                  {activity.title}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {activity.description}
                </p>
              </div>

              <span className="whitespace-nowrap text-xs text-gray-400">
                {new Date(activity.timestamp).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
