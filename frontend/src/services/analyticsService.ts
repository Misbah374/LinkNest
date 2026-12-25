import api from "./api";

export interface AnalyticsOverview {
  totalLinks: number;
  totalClicks: number;
  linkPerformance: {
    name: string;
    shortCode: string;
    clicks: number;
  }[];
}

export interface TrafficTrend {
  date: string;
  clicks: number;
}

export interface RecentClick {
  clickedAt: string;
  referrer: string | null;
  userAgent: string | null;
  linkId: {
    name: string;
    shortCode: string;
  } | null;
}

const getOverview = async (): Promise<AnalyticsOverview> => {
  const response = await api.get("/analytics/overview");
  return response.data.data;
};

const getTrafficTrends = async (
  period: "daily" | "weekly" | "monthly"
): Promise<TrafficTrend[]> => {
  const response = await api.get("/analytics/traffic-trends", {
    params: { period },
  });
  return response.data.data;
};

const getRecentClicks = async (): Promise<RecentClick[]> => {
  const response = await api.get("/analytics/recent-clicks");
  return response.data.data;
};

const analyticsService = {
  getOverview,
  getTrafficTrends,
  getRecentClicks,
};

export default analyticsService;
