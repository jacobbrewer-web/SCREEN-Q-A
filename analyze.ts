import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { db, analysisLogsTable } from "@workspace/db";

const router: IRouter = Router();

router.post("/analyze", async (req, res) => {
  const { screenshot, question } = req.body as {
    screenshot?: string;
    question?: string;
  };

  if (!screenshot) {
    res.status(400).json({ error: "screenshot is required" });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const startTime = Date.now();

  try {
    const userPrompt = question
      ? `The user's question: "${question}"\n\nPlease look at the screenshot and answer the question. If there are multiple questions visible on screen, also answer those.`
      : `Please look at this screenshot carefully. If there are any questions, quiz questions, or prompts visible on the screen, identify them and provide clear, helpful answers. If no questions are visible, describe what you see and offer any helpful information.`;

    const stream = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [
        {
          role: "system",
          content:
            "You are a helpful AI assistant that analyzes screenshots. When shown a screen with questions or prompts, you identify them and provide clear, accurate, and educational answers. Be concise but thorough.",
        },
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: {
                url: `data:image/png;base64,${screenshot}`,
                detail: "high",
              },
            },
            {
              type: "text",
              text: userPrompt,
            },
          ],
        },
      ],
      stream: true,
    });

    let fullResponse = "";

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        fullResponse += content;
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    const durationMs = Date.now() - startTime;

    // Log to DB asynchronously — don't block the response
    db.insert(analysisLogsTable).values({
      question: question?.trim() || null,
      answer: fullResponse,
      responseLength: fullResponse.length,
      durationMs,
    }).catch((err) => req.log.error({ err }, "Failed to save analysis log"));

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    req.log.error({ err }, "Error analyzing screenshot");
    res.write(`data: ${JSON.stringify({ error: "Analysis failed" })}\n\n`);
    res.end();
  }
});

export default router;
