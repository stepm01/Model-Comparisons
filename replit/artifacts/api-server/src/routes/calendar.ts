import { Router, type IRouter } from "express";
import { ReplitConnectors } from "@replit/connectors-sdk";

const router: IRouter = Router();

// Color palette — hex values only so the frontend can use inline styles (avoids Tailwind purge)
const EVENT_COLORS = [
  { bg: "#ccfbf1", border: "#2dd4bf", text: "#0f766e" }, // teal
  { bg: "#dbeafe", border: "#60a5fa", text: "#1d4ed8" }, // blue
  { bg: "#ede9fe", border: "#a78bfa", text: "#6d28d9" }, // violet
  { bg: "#fef3c7", border: "#fbbf24", text: "#92400e" }, // amber
  { bg: "#ffe4e6", border: "#fb7185", text: "#9f1239" }, // rose
  { bg: "#1e293b", border: "#475569", text: "#f1f5f9" }, // slate dark
];

function colorForEvent(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return EVENT_COLORS[hash % EVENT_COLORS.length];
}

interface GCalEvent {
  id: string;
  summary?: string;
  start: { dateTime?: string; date?: string; timeZone?: string };
  end: { dateTime?: string; date?: string; timeZone?: string };
  htmlLink?: string;
  colorId?: string;
}

/**
 * GET /api/calendar/events?start=ISO&end=ISO
 * Returns normalized events for the given time range.
 */
router.get("/calendar/events", async (req, res) => {
  const { start, end } = req.query as { start?: string; end?: string };

  if (!start || !end) {
    res.status(400).json({ error: "start and end query params are required (ISO 8601)" });
    return;
  }

  try {
    const connectors = new ReplitConnectors();
    const params = new URLSearchParams({
      timeMin: new Date(start).toISOString(),
      timeMax: new Date(end).toISOString(),
      singleEvents: "true",
      orderBy: "startTime",
      maxResults: "100",
    });

    const response = await connectors.proxy(
      "google-calendar",
      `/calendar/v3/calendars/primary/events?${params}`,
      { method: "GET" },
    );

    if (!response.ok) {
      const text = await response.text();
      res.status(502).json({ error: "Google Calendar API error", detail: text });
      return;
    }

    const data = await response.json() as { items?: GCalEvent[] };
    const items: GCalEvent[] = data.items ?? [];

    const events = items.map((item) => {
      const allDay = !item.start.dateTime;
      const startStr = item.start.dateTime ?? item.start.date ?? "";
      const endStr = item.end.dateTime ?? item.end.date ?? "";
      const color = colorForEvent(item.id);

      return {
        id: item.id,
        title: item.summary ?? "(no title)",
        start: startStr,
        end: endStr,
        allDay,
        color,
        link: item.htmlLink ?? null,
      };
    });

    res.json({ events });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: "Failed to fetch calendar events", detail: message });
  }
});

export default router;
