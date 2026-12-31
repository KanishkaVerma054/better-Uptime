import { Router, type Request, type Response } from "express";
import { ChecksInput, DeleteWebsitesInput, EditWebsiteInput } from "../types";
import { prismaClient } from "@packages/store/client";

const router = Router();

const RANGE_HOURS = { "3h": 3, "24h": 24, "7d": 7 * 24 };

// the user's websites with their up/down counts and latest 30 checks (for the dashboard)
router.get("/websites", async (req: Request, res: Response) => {
  try {
    const websites = await prismaClient.website.findMany({
      where: {
        user_id: req.userId!,
      },
      orderBy: { time_added: "desc" },
      include: {
        ticks: {
          orderBy: { createdAt: "desc" },
          take: 30,
          select: { id: true, status: true, response_time_ms: true, createdAt: true },
        },
      },
    });

    // one row per website and status, e.g. { website_id, status: "Up", _count: 12 }
    const counts = await prismaClient.website_tick.groupBy({
      by: ["website_id", "status"],
      where: { website: { user_id: req.userId! } },
      _count: true,
    });

    const getCount = (websiteId: string, status: string) => {
      const row = counts.find((c) => c.website_id === websiteId && c.status === status);
      return row ? row._count : 0;
    };

    res.json({
      websites: websites.map((website) => ({
        ...website,
        up_count: getCount(website.id, "Up"),
        down_count: getCount(website.id, "Down"),
      })),
    });
  } catch (e) {
    res.status(500).json({
      message: "Error fetching websites",
    });
  }
});

router.post("/website", async (req: Request, res: Response) => {
  if (!req.body.url) {
    res.status(411).json({});
    return;
  }

  const website = await prismaClient.website.create({
    data: {
      url: req.body.url,
      time_added: new Date(),
      user_id: req.userId!,
    },
  });

  res.json({
    id: website.id,
  });
});

// every check of one website in the last 3 hours, 24 hours or 7 days, oldest first (for the big graph)
router.get("/website/:websiteId/checks", async (req: Request<{ websiteId: string }>, res: Response) => {
  const parsedData = ChecksInput.safeParse(req.query);
  if (!parsedData.success) {
    res.status(400).json({
      message: "range must be 3h, 24h or 7d",
    });
    return;
  }

  const websiteId = req.params.websiteId;
  const hours = RANGE_HOURS[parsedData.data.range];
  const since = new Date(Date.now() - hours * 60 * 60 * 1000);

  try {
    const existingWebsite = await prismaClient.website.findFirst({
      where: {
        id: websiteId,
        user_id: req.userId!,
      },
    });

    if (!existingWebsite) {
      res.status(404).json({
        message: "Website not found",
      });
      return;
    }

    const checks = await prismaClient.website_tick.findMany({
      where: { website_id: websiteId, createdAt: { gte: since } },
      orderBy: { createdAt: "asc" },
      select: { id: true, status: true, response_time_ms: true, createdAt: true },
    });

    res.json({ checks });
  } catch (e) {
    res.status(500).json({
      message: "Error fetching checks",
    });
  }
});

// edit the url of a website
router.put("/website/:websiteId", async (req: Request<{ websiteId: string }>, res: Response) => {
  const parsedData = EditWebsiteInput.safeParse(req.body);
  if (!parsedData.success) {
    res.status(400).json({
      message: "Invalid url",
    });
    return;
  }

  const websiteId = req.params.websiteId;

  try {
    const existingWebsite = await prismaClient.website.findFirst({
      where: {
        id: websiteId,
        user_id: req.userId!,
      },
    });

    if (!existingWebsite) {
      res.status(404).json({
        message: "Website not found",
      });
      return;
    }

    const website = await prismaClient.website.update({
      where: { id: websiteId },
      data: { url: parsedData.data.url },
    });

    res.json({
      id: website.id,
      url: website.url,
    });
  } catch (e) {
    res.status(500).json({
      message: "Error updating website",
    });
  }
});

// delete one website; its ticks go first because
// website_tick.website_id is a foreign key without onDelete: Cascade
router.delete("/website/:websiteId", async (req: Request<{ websiteId: string }>, res: Response) => {
  const websiteId = req.params.websiteId;

  try {
    const existingWebsite = await prismaClient.website.findFirst({
      where: {
        id: websiteId,
        user_id: req.userId!,
      },
    });

    if (!existingWebsite) {
      res.status(404).json({
        message: "Website not found",
      });
      return;
    }

    await prismaClient.$transaction([
      prismaClient.website_tick.deleteMany({ where: { website_id: websiteId } }),
      prismaClient.website.delete({ where: { id: websiteId } }),
    ]);

    res.json({
      message: "Website deleted successfully",
    });
  } catch (e) {
    res.status(500).json({
      message: "Error deleting website",
    });
  }
});

// delete the selected websites, or all of them
router.delete("/websites", async (req: Request, res: Response) => {
  const parsedData = DeleteWebsitesInput.safeParse(req.body);
  if (!parsedData.success) {
    res.status(400).json({
      message: "Send either websiteIds or all: true",
    });
    return;
  }

  try {
    // user_id is always in the filter, so other users' websites are never deleted
    const websites = await prismaClient.website.findMany({
      where: {
        user_id: req.userId!,
        id: "websiteIds" in parsedData.data ? { in: parsedData.data.websiteIds } : undefined,
      },
      select: { id: true },
    });
    const ids = websites.map((w) => w.id);

    const [, deleted] = await prismaClient.$transaction([
      prismaClient.website_tick.deleteMany({ where: { website_id: { in: ids } } }),
      prismaClient.website.deleteMany({ where: { id: { in: ids } } }),
    ]);

    res.json({
      message: "Websites deleted successfully",
      count: deleted.count,
    });
  } catch (e) {
    res.status(500).json({
      message: "Error deleting websites",
    });
  }
});

router.get("/status/:websiteId", async (req, res) => {
  try {
        const website = await prismaClient.website.findFirst({
        where: {
            user_id: req.userId!,
            id: req.params.websiteId,
        },
        include: {
            ticks: {
            orderBy: [
                {
                createdAt: "desc",
                },
            ],
            take: 10,
            },
        },
        });
        
        if (!website) {
        res.status(409).json({
            message: "Not found",
        });
        return;
        }

        res.json({
          url: website.url,
          id: website.id,
          user_id: website.user_id
        });
    } catch (e) {
        res.status(409).json({
        message: "Not found",
        });
    }
});

export default router;
