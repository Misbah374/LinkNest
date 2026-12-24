import { Request, Response } from "express";
import Click from "../models/Click";
import Link from "../models/Link";

interface AuthRequest extends Request {
    userId?: string;
}

export const getRecentClicks = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;

        if (!userId) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized"
        });
        }

        // Find links owned by the logged-in user
        const userLinks = await Link.find({ userId })
        .select("_id")
        .lean();

        const linkIds = userLinks.map((link) => link._id);

        // Fetch latest 20 click events
        const recentClicks = await Click.find({
        linkId: { $in: linkIds }
        })
        .sort({ clickedAt: -1 })
        .limit(20)
        .populate("linkId", "name shortCode")
        .lean();

        return res.status(200).json({
        success: true,
        count: recentClicks.length,
        data: recentClicks
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
        success: false,
        message: "Failed to fetch analytics"
        });
    }
};


export const getOverview = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        // Find all links belonging to the logged-in user
        const links = await Link.find({ userId }).select("_id name shortCode clickCount").lean();

        // Calculate total clicks
        const totalClicks = links.reduce((total, link) => total + link.clickCount, 0);

        // Sort links

        const linkPerformance = [...links].sort((a, b) => b.clickCount - a.clickCount).map((link) => ({
            name: link.name,
            shortCode: link.shortCode,
            clicks: link.clickCount
        }));

        return res.status(200).json({
            success: true,
            data: {
                totalLinks: links.length,
                totalClicks,
                linkPerformance,
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch analytics overview"
        });
    }
};


export const getTrafficTrends = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        // Find all links belonging to the logged-in user
        const userLinks = await Link.find({ userId }).select("_id").lean();
        const linkIds = userLinks.map((link) => link._id);

        // Period decision
        const period = req.query.period || "daily";
        if (!["daily", "weekly", "monthly"].includes(period as string)) {
            return res.status(400).json({
                success: false,
                message: "Invalid period. Use daily, weekly or monthly."
            });
        }

        const dateFormat = {
            daily: "%Y-%m-%d",
            weekly: "%G-W%V",
            monthly: "%Y-%m"
        };

        // Group clicks by date
        const trafficTrends = await Click.aggregate([
            {
                $match: {
                    linkId: { $in: linkIds }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: dateFormat[period as keyof typeof dateFormat],
                            date: "$clickedAt",
                            timezone: "Asia/Kolkata"
                        }
                    },
                    clicks: { $sum: 1 }
                }
            },
            {
                $sort: {
                    _id: 1
                }
            },
            {
                $project: {
                    _id: 0,
                    date: "$_id",
                    clicks: 1
                }
            }
        ]);

        return res.status(200).json({
            success: true,
            data: trafficTrends
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch traffic trends"
        });
    }
};
