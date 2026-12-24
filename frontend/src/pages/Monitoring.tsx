import { useEffect, useState } from "react";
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
    const [error, setError] = useState("");

    // TODO: Analytics data currently refreshes only on page load
    // or when the selected period changes.
    // Automatic real-time updates (polling/WebSockets) are not implemented yet.
    
    useEffect(() => {
        const fetchMonitoringData = async () => {
            try {
                setLoading(true);
                setError("");

                const overviewData = await analyticsService.getOverview();
                setOverview(overviewData);

                const trafficData = await analyticsService.getTrafficTrends(period);
                setTraffic(trafficData);

            } catch {
                setError("Failed to load monitoring data.");
            } finally {
                setLoading(false);
            }
            const clicksData = await analyticsService.getRecentClicks();
            setRecentClicks(clicksData);
        };

        fetchMonitoringData();
    }, [period]);

    return (
        <div>
            <h1>Monitoring</h1>
            {loading && <p>Loading...</p>}
            {error && <p>{error}</p>}

            {overview && (
                <div>
                <p>Total Links: {overview.totalLinks}</p>
                <p>Total Clicks: {overview.totalClicks}</p>
                </div>
            )}

            {traffic.length > 0 && (
                <div>
                    <h2>Traffic Trends</h2>

                    <select
                        value={period}
                        onChange={(e) => setPeriod(e.target.value as "daily" | "weekly" | "monthly")}>
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                    </select>

                    {traffic.map((item) => (
                        <div key={item.date}>
                            <p>Date: {item.date}</p>
                            <p>Clicks: {item.clicks}</p>
                        </div>
                    ))}
                </div>
            )}

            <div>
                <h2>Recent Clicks</h2>
                {recentClicks.length === 0 ? (<p>No recent clicks found.</p>) : (
                    recentClicks.map((click, index) => (
                        <div key={index}>
                            <p>Link: {click.linkId?.name || "Unknown"}</p>
                            <p>Short Code: {click.linkId?.shortCode || "N/A"}</p>
                            <p>Clicked At: {new Date(click.clickedAt).toLocaleString()}</p>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default Monitoring;
