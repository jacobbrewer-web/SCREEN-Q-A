import { Router, type IRouter } from "express";
import { db, analysisLogsTable } from "@workspace/db";
import { count, avg, gte, sql, desc, eq } from "drizzle-orm";
import { adminAuth } from "../middlewares/admin-auth";

const router: IRouter = Router();

router.post("/admin/login", (req, res) => {
  const { password } = req.body as { password?: string };
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword) {
    res.status(500).json({ error: "ADMIN_PASSWORD not configured" });
    return;
  }

  if (password === adminPassword) {
    res.json({ success: true });
  } else {
    res.status(401).json({ success: false, error: "Invalid password" });
  }
});

router.use(adminAuth);

router.get("/admin/stats", async (req, res) => {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfToday);
    startOfWeek.setDate(startOfToday.getDate() - 7);

    const [total] = await db.select({ count: count() }).from(analysisLogsTable);
    const [today] = await db.select({ count: count() }).from(analysisLogsTable).where(gte(analysisLogsTable.createdAt, startOfToday));
    const [week] = await db.select({ count: count() }).from(analysisLogsTable).where(gte(analysisLogsTable.createdAt, startOfWeek));
    const [avgs] = await db.select({
      avgResponseLength: avg(analysisLogsTable.responseLength),
      avgDurationMs: avg(analysisLogsTable.durationMs),
    }).from(analysisLogsTable);

    res.json({
      totalAnalyses: total?.count ?? 0,
      todayAnalyses: today?.count ?? 0,
      thisWeekAnalyses: week?.count ?? 0,
      avgResponseLength: Number(avgs?.avgResponseLength ?? 0),
      avgDurationMs: Number(avgs?.avgDurationMs ?? 0),
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching admin stats");
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

router.get("/admin/logs", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit ?? "20"))));
    const offset = (page - 1) * limit;

    const [{ total }] = await db.select({ total: count() }).from(analysisLogsTable);
    const logs = await db
      .select()
      .from(analysisLogsTable)
      .orderBy(desc(analysisLogsTable.createdAt))
      .limit(limit)
      .offset(offset);

    res.json({
      logs,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching admin logs");
    res.status(500).json({ error: "Failed to fetch logs" });
  }
});

router.delete("/admin/logs/clear", async (req, res) => {
  try {
    await db.delete(analysisLogsTable);
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Error clearing logs");
    res.status(500).json({ error: "Failed to clear logs" });
  }
});

router.delete("/admin/logs/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(analysisLogsTable).where(eq(analysisLogsTable.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Error deleting log");
    res.status(500).json({ error: "Failed to delete log" });
  }
});

router.get("/admin/daily-counts", async (req, res) => {
  try {
    const days: { date: string; count: number }[] = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const nextD = new Date(d);
      nextD.setDate(d.getDate() + 1);

      const [result] = await db
        .select({ count: count() })
        .from(analysisLogsTable)
        .where(
          sql`${analysisLogsTable.createdAt} >= ${d} AND ${analysisLogsTable.createdAt} < ${nextD}`
        );

      days.push({
        date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        count: result?.count ?? 0,
      });
    }

    res.json({ days });
  } catch (err) {
    req.log.error({ err }, "Error fetching daily counts");
    res.status(500).json({ error: "Failed to fetch daily counts" });
  }
});

export default router;
