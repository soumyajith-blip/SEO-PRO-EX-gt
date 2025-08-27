// Serverless function using Gemini (Google Generative Language API)
// Expects env var: GEMINI_API_KEY

function tryParseJSON(text) {
  try {
    return JSON.parse(text);
  } catch {
    const match = text && text.match && text.match(/\{[\s\S]*\}/);
    if (match) {
      try { return JSON.parse(match[0]); } catch {}
    }
    return null;
  }
}

module.exports = async (req, res) => {
  try {
    if (req.method !== "POST") {
      res.status(405).json({ error: "Method not allowed" });
      return;
    }

    const { title, keywords, platform } = req.body || {};

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: "Missing GEMINI_API_KEY" });
      return;
    }

    if (!title || !keywords) {
      res.status(400).json({ error: "Missing required fields: title, keywords" });
      return;
    }

    const prompt = `You are an expert video SEO assistant. 
Generate output in strict JSON with keys: "tags", "hashtags", "description". 
- "tags": a comma-separated list of 15-25 SEO tags/keywords.
- "hashtags": a comma-separated list of 15-25 hashtags (each starting with #, no spaces).
- "description": 2 concise SEO-friendly paragraphs (<= 120 words total).

Title: ${title}
Keywords: ${keywords}
Platform: ${platform}`;

    const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=" + process.env.GEMINI_API_KEY;

    const apiRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    const payload = await apiRes.json();

    const text = payload && payload.candidates && payload.candidates[0] && payload.candidates[0].content && payload.candidates[0].content.parts && payload.candidates[0].content.parts[0] && payload.candidates[0].content.parts[0].text || "";

    let parsed = tryParseJSON(text);

    let tags = "", hashtags = "", description = "";
    if (parsed) {
      tags = parsed.tags || "";
      hashtags = parsed.hashtags || "";
      description = parsed.description || "";
    } else {
      const items = String(keywords).split(",").map(s => s.trim()).filter(Boolean);
      tags = items.join(", ");
      hashtags = items.map(s => "#" + s.replace(/\s+/g, "")).join(", ");
      description = text || "No description generated.";
    }

    res.status(200).json({ tags, hashtags, description });
  } catch (err) {
    res.status(500).json({ error: err.message || "Server error" });
  }
};
