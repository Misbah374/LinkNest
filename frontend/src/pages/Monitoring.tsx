import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import analyticsService from "../services/analyticsService";

import type {
  AnalyticsOverview,
  TrafficTrend,
  RecentClick,
} from "../services/analyticsService";

function Monitoring() {
    const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
    const [traffic, setTraffic] = useState<TrafficTrend[]>([]);
    const [recentClicks, setRecentClicks] = useState<RecentClick[]>([]);

    const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">("daily");

    const [loading, setLoading] = useState(true);
    const [trafficLoading, setTrafficLoading] = useState(true);

    const [error, setError] = useState("");
    const [trafficError, setTrafficError] = useState("");

    const username = localStorage.getItem("username");

    // Fetch overview and recent clicks
    useEffect(() => {
        let active = true;
        const fetchMonitoringData = async () => {
            try {
                setLoading(true);
                setError("");

                const [overviewData, clicksData] = await Promise.all([
                    analyticsService.getOverview(),
                    analyticsService.getRecentClicks(),
                ]);

                if (active) {
                    setOverview(overviewData);
                    setRecentClicks(clicksData);
                }
            } catch {
                if (active) {
                    setError("Failed to load monitoring data.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchMonitoringData();

        return () => {active = false;};
    }, []);

    // Fetch traffic whenever selected period changes
    useEffect(() => {
        let active = true;
        const fetchTraffic = async () => {
            try {
                setTrafficLoading(true);
                setTrafficError("");
                const trafficData = await analyticsService.getTrafficTrends(period);
                if (active) {
                    setTraffic(trafficData);
                }
            } catch {
                if (active) {
                    setTrafficError("Failed to load traffic trends.");
                    setTraffic([]);
                }
            } finally {
                if (active) {
                    setTrafficLoading(false);
                }
            }
        };
        fetchTraffic();
        return () => {active = false;};
    }, [period]);

    // Format dates
    const formatDate = (date: string) => {
        const parsedDate = new Date(date);
        if (isNaN(parsedDate.getTime())) {
            return date;
        }
        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const maxClicks = Math.max(...traffic.map((item) => item.clicks), 1);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("username");
        window.location.href = "/login";
    };

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">

            {/* Header */}
            <nav className="flex items-center justify-between bg-blue-500 text-white px-6 py-4 shadow-sm">
                <div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold tracking-tight">
                        <span>LinkNest</span>
                        <Link to="/dashboard" className="hover:text-blue-100 transition-colors cursor-pointer">&nbsp;{username || "Dashboard"}</Link>
                    </h1>
                </div>
                <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-md transition-colors">Logout</button>
            </nav>

            {/* Main Content */}
            <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">

                {/* Page Heading */}
                <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Monitoring</h2>
                <p className="text-sm text-gray-500 mt-1">Track your link performance and traffic activity.</p>
                </div>

                {/* Overview Cards */}
                {error && (<p className="text-red-600 bg-red-50 border border-red-200 rounded-md p-3 mb-4">{error}</p>)}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">

                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <p className="text-sm font-medium text-gray-500">Total Links</p>

                    <p className="text-3xl font-bold text-gray-800 mt-2">{loading ? "..." : overview?.totalLinks ?? 0}</p>

                    <p className="text-xs text-gray-400 mt-2">Total links created</p>
                </div>

                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <p className="text-sm font-medium text-gray-500">Total Clicks</p>

                    <p className="text-3xl font-bold text-gray-800 mt-2">{loading ? "..." : overview?.totalClicks ?? 0}</p>

                    <p className="text-xs text-gray-400 mt-2">Total link visits</p>
                </div>

                </div>

                {/* Traffic Trends */}
                <section className="bg-white rounded-lg shadow-sm border p-5 mb-8">

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">

                    <div>
                        <h3 className="text-lg font-semibold text-gray-800">
                            Traffic Trends
                        </h3>

                        <p className="text-sm text-gray-500">
                            Monitor clicks over time.
                        </p>
                    </div>

                    <select value={period} onChange={(e) =>setPeriod(e.target.value as "daily" | "weekly" | "monthly")}className="border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400">
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                    </select>

                </div>

                {trafficLoading ? (
                    <p className="text-center text-gray-500 py-12">
                    Loading traffic data...
                    </p>
                ) : trafficError ? (
                    <p className="text-center text-red-500 py-12">
                    {trafficError}
                    </p>
                ) : traffic.length === 0 ? (
                    <p className="text-center text-gray-500 py-12">
                    No traffic data available for this period.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                    <div className="flex items-end gap-4 min-w-max h-64 px-2 pt-4">

                        {traffic.map((item, index) => (
                        <div key={`${item.date}-${index}`} className="flex flex-col items-center justify-end h-full w-16">
                            <span className="text-xs text-gray-600 mb-2">
                                {item.clicks}
                            </span>
                            <div
                                className="w-9 bg-blue-500 hover:bg-blue-600 rounded-t-md transition-colors"
                                style={{
                                    height: `${Math.max((item.clicks / maxClicks) * 75, 2)}%`,
                                }}
                                title={`${item.clicks} clicks`}
                            />

                            <span className="text-xs text-gray-500 mt-2 text-center">
                            {formatDate(item.date)}
                            </span>
                        </div>
                        ))}

                    </div>
                    </div>
                )}

                </section>

                {/* Recent Clicks */}
                <section className="bg-white rounded-lg shadow-sm border p-5">

                <div className="mb-5">
                    <h3 className="text-lg font-semibold text-gray-800">
                    Recent Clicks
                    </h3>

                    <p className="text-sm text-gray-500">
                    Latest activity on your shortened links.
                    </p>
                </div>

                {loading ? (
                    <p className="text-center text-gray-500 py-8">
                    Loading recent clicks...
                    </p>
                ) : recentClicks.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">
                    No recent clicks found.
                    </p>
                ) : (
                    <div className="overflow-x-auto">

                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-600 border-b">
                            <tr>
                                <th className="px-4 py-3 font-semibold">Link Name</th>
                                <th className="px-4 py-3 font-semibold">Short Code</th>
                                <th className="px-4 py-3 font-semibold">Clicked At</th>
                                <th className="px-4 py-3 font-semibold">Referrer</th>
                            </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {recentClicks.map((click, index) => (
                                    <tr
                                    key={`${click.clickedAt}-${click.linkId?.shortCode ?? index}`}
                                    className="hover:bg-gray-50 transition-colors"
                                    >
                                    <td className="px-4 py-3 text-gray-800 font-medium">
                                        {click.linkId?.name || "Unknown"}
                                    </td>
                                    <td className="px-4 py-3 text-blue-600">
                                        {click.linkId?.shortCode || "N/A"}
                                    </td>
                                    <td className="px-4 py-3 text-gray-600">
                                        {new Date(click.clickedAt).toLocaleString("en-IN")}
                                    </td>
                                    <td className="px-4 py-3 text-gray-500 max-w-xs truncate">
                                        {click.referrer || "Direct"}
                                    </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                </section>
            </main>
        </div>
    );
}

export default Monitoring;
