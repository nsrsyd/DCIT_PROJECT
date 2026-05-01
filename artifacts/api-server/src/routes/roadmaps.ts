import { Router, type IRouter } from "express";
import { db, roadmapsTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  GenerateRoadmapBody,
  SaveRoadmapBody,
  GetRoadmapParams,
  DeleteRoadmapParams,
} from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const SYSTEM_PROMPT = `You are an expert educational curriculum designer and Full-Stack Engineer. 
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
- position: An object { x: number, y: number }. Space nodes out vertically by 150px and center them horizontally at x: 250. For branching paths, use different x values (e.g., 100 and 400).

Edge Schema:
- id: e.g., "e1-2"
- source: The ID of the parent node
- target: The ID of the child node
- animated: Set to true

Generate between 8-14 nodes that cover the learning journey from beginner to advanced. Create a logical tree structure where foundational topics lead to more advanced ones. Use real, accurate resource URLs.`;

router.post("/roadmaps/generate", async (req, res) => {
  const parsed = GenerateRoadmapBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { topic } = parsed.data;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Generate a complete learning roadmap for: ${topic}` },
      ],
    });

    const content = completion.choices[0]?.message?.content;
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
      createdAt: r.createdAt.toISOString(),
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
      createdAt: inserted.createdAt.toISOString(),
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
      createdAt: roadmap.createdAt.toISOString(),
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
