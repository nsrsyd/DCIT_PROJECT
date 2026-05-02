import { Router, type IRouter } from "express";
import { db, roadmapsTable } from "@workspace/db";
import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  GenerateRoadmapBody,
  SaveRoadmapBody,
  GetRoadmapParams,
  DeleteRoadmapParams,
} from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

const router: IRouter = Router();

const BASE_SYSTEM_PROMPT = `You are an expert educational curriculum designer and Full-Stack Engineer.
Your task is to generate interactive, hierarchical learning roadmaps in a specific JSON format compatible with React Flow.

When given a learning topic, break it down into a logical progression of nodes representing key concepts, skills, or milestones.

Output Requirements:
- Return ONLY a valid JSON object. No prose, no explanations, no markdown code blocks.
- The JSON must contain two arrays: nodes and edges.

Node Schema:
- id: A unique string (e.g., "1", "2")
- type: Set to "default"
- data: An object containing:
  - label: The name of the topic (short, max 4 words)
  - summary: A 2-sentence overview of the topic
  - resources: An array of exactly 3 markdown-formatted links with descriptive anchor text (e.g., "[MDN Web Docs](https://developer.mozilla.org/)")
  - detailedContent: A deep-dive explanation (4-5 sentences) for the sidebar
- position: An object { x: number, y: number }

Edge Schema:
- id: e.g., "e1-2"
- source: The ID of the parent node
- target: The ID of the child node
- animated: Set to true

Generate between 8-14 nodes that cover the learning journey from beginner to advanced. Use real, accurate resource URLs.`;

const LAYOUT_PROMPTS: Record<string, string> = {
  linear: `
LAYOUT — Linear Flow:
Arrange ALL nodes in a single vertical column at x: 250. Start at y: 0 and space each node exactly 160px apart vertically (y: 0, 160, 320, 480 ...). Every node connects only to the next one in sequence, forming one straight chain from top to bottom. No branching, no multiple parents.`,

  tree: `
LAYOUT — Branching Tree:
Arrange nodes as a top-down tree. Place the single root node at (x: 400, y: 0). From the root, branch into 2–3 main tracks (e.g., x: 150, x: 400, x: 650) at y: 160. Each track flows straight down, spacing nodes 160px apart vertically. Sub-nodes extend further down from their parent. Multiple nodes may share the same parent, but each node has exactly one parent. Edges flow strictly downward.`,

  parallel: `
LAYOUT — Parallel Tracks:
Create exactly 3 independent vertical tracks side by side:
  Track A at x: 100  (beginner concepts)
  Track B at x: 380  (intermediate / core skills)
  Track C at x: 660  (advanced / specialization)
Start each track at y: 0 and space nodes 160px apart vertically within their track. Include a few cross-track edges where topics genuinely depend on each other (e.g., a Track A prerequisite → Track B node). Edges within a track flow top to bottom.`,

  phased: `
LAYOUT — Phased Journey:
Group nodes into 4 sequential phases laid out left to right:
  Phase 1 (Foundation)   x: 80–180,  starting y: 80,  nodes stacked vertically 160px apart
  Phase 2 (Core Skills)  x: 360–460, starting y: 80,  nodes stacked vertically 160px apart
  Phase 3 (Applied)      x: 640–740, starting y: 80,  nodes stacked vertically 160px apart
  Phase 4 (Mastery)      x: 920–1020, starting y: 80, nodes stacked vertically 160px apart
Distribute 2–4 nodes per phase. Edges progress from Phase 1 → 2 → 3 → 4. Nodes within the same phase may also connect downward.`,

  hub: `
LAYOUT — Hub & Spoke:
Place one central "Overview" hub node at (x: 450, y: 300). Surround it with 5–6 main-topic spoke nodes placed in a circle roughly 280px away from the hub:
  Top:         (x: 450, y:  20)
  Top-right:   (x: 700, y: 120)
  Bottom-right:(x: 700, y: 480)
  Bottom:      (x: 450, y: 580)
  Bottom-left: (x: 200, y: 480)
  Top-left:    (x: 200, y: 120)
Connect the hub to each spoke with an edge. Then attach 1–2 sub-topic leaf nodes extending outward from each spoke (each leaf 200px further away from the hub in the same direction). Connect each spoke to its own leaves.`,
};

function getSystemPrompt(layout?: string): string {
  const layoutKey = layout && LAYOUT_PROMPTS[layout] ? layout : "tree";
  return BASE_SYSTEM_PROMPT + LAYOUT_PROMPTS[layoutKey];
}

router.post("/roadmaps/generate", async (req, res) => {
  const parsed = GenerateRoadmapBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { topic, layout } = parsed.data;

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: getSystemPrompt(layout),
      generationConfig: {
        responseMimeType: "application/json",
      }
    });

    const result = await model.generateContent(`Generate a complete learning roadmap for: ${topic}`);
    const content = result.response.text();
    if (!content) {
      res.status(500).json({ error: "No response from AI" });
      return;
    }

    let roadmap;
    try {
      roadmap = JSON.parse(content);
    } catch {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        res.status(500).json({ error: "Failed to parse AI response as JSON" });
        return;
      }
      roadmap = JSON.parse(jsonMatch[0]);
    }

    res.json(roadmap);
  } catch (err) {
    req.log.error({ err }, "Failed to generate roadmap");
    res.status(500).json({ error: "Failed to generate roadmap" });
  }
});

router.get("/roadmaps", async (req, res) => {
  try {
    const roadmaps = await db
      .select()
      .from(roadmapsTable)
      .orderBy(roadmapsTable.createdAt);

    const result = roadmaps.map((r) => ({
      id: r.id,
      topic: r.topic,
      nodeCount: r.nodeCount,
      createdAt: new Date(r.createdAt).toISOString(),
      roadmap: r.roadmap,
    }));

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to list roadmaps");
    res.status(500).json({ error: "Failed to list roadmaps" });
  }
});

router.post("/roadmaps", async (req, res) => {
  const parsed = SaveRoadmapBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { topic, roadmap } = parsed.data;

  try {
    const [inserted] = await db
      .insert(roadmapsTable)
      .values({
        topic,
        nodeCount: roadmap.nodes.length,
        roadmap,
      })
      .returning();

    res.status(201).json({
      id: inserted.id,
      topic: inserted.topic,
      nodeCount: inserted.nodeCount,
      createdAt: new Date(inserted.createdAt).toISOString(),
      roadmap: inserted.roadmap,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to save roadmap");
    res.status(500).json({ error: "Failed to save roadmap" });
  }
});

router.get("/roadmaps/:id", async (req, res) => {
  const parsed = GetRoadmapParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  try {
    const [roadmap] = await db
      .select()
      .from(roadmapsTable)
      .where(eq(roadmapsTable.id, parsed.data.id));

    if (!roadmap) {
      res.status(404).json({ error: "Roadmap not found" });
      return;
    }

    res.json({
      id: roadmap.id,
      topic: roadmap.topic,
      nodeCount: roadmap.nodeCount,
      createdAt: new Date(roadmap.createdAt).toISOString(),
      roadmap: roadmap.roadmap,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get roadmap" );
    res.status(500).json({ error: "Failed to get roadmap" });
  }
});

router.delete("/roadmaps/:id", async (req, res) => {
  const parsed = DeleteRoadmapParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  try {
    const deleted = await db
      .delete(roadmapsTable)
      .where(eq(roadmapsTable.id, parsed.data.id))
      .returning();

    if (deleted.length === 0) {
      res.status(404).json({ error: "Roadmap not found" });
      return;
    }

    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete roadmap");
    res.status(500).json({ error: "Failed to delete roadmap" });
  }
});

export default router;
