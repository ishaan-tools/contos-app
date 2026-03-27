import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/analyze-brand", async (req, res) => {
    try {
      const { url } = req.body;
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

      let pageContent = "";
      try {
        const response = await fetch(url.startsWith('http') ? url : `https://${url}`);
        const html = await response.text();
        pageContent = html.replace(/<[^>]*>?/gm, ' ').substring(0, 10000); 
      } catch (e) {
        console.log("Could not fetch URL directly, relying on Gemini search.");
      }

      const prompt = `
        Analyze the brand at this URL: ${url}
        Page content snippet: ${pageContent}
        
        Extract and infer the following Brand DNA. If you can't find exact details, make highly educated professional marketing inferences based on their industry and vibe.
        For products, list 2-3 main products.
        For persona, infer their target audience.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          toolConfig: { includeServerSideToolInvocations: true },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              website: { type: Type.STRING },
              instagram: { type: Type.STRING },
              tiktok: { type: Type.STRING },
              products: { 
                type: Type.ARRAY, 
                items: { 
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    price: { type: Type.STRING },
                    description: { type: Type.STRING }
                  }
                } 
              },
              persona: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  age_range: { type: Type.STRING },
                  mindset: { type: Type.STRING },
                  responds_to: { type: Type.ARRAY, items: { type: Type.STRING } },
                  does_not_respond_to: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
              },
              voice_description: { type: Type.STRING },
              voice_examples: { type: Type.ARRAY, items: { type: Type.STRING } },
              never_say: { type: Type.ARRAY, items: { type: Type.STRING } },
              always_say: { type: Type.ARRAY, items: { type: Type.STRING } },
              platforms: { type: Type.ARRAY, items: { type: Type.STRING } },
              brand_stage: { type: Type.STRING },
              pricing_rules: { type: Type.OBJECT, properties: { floor_price: { type: Type.STRING } } }
            }
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error) {
      console.error("Error analyzing brand:", error);
      res.status(500).json({ error: "Failed to analyze brand" });
    }
  });

  app.post("/api/generate-hooks", async (req, res) => {
    try {
      const { brand, product, goal, platform, angle, inspo } = req.body;
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

      const prompt = `
        You are CONTOS — a content intelligence engine for brands who create short-form video content on Instagram and TikTok.
        
        Brand DNA:
        Name: ${brand.name}
        Voice: ${brand.voice_description}
        Voice Examples: ${brand.voice_examples?.join(" | ")}
        Never Say: ${brand.never_say?.join(", ")}
        Always Say: ${brand.always_say?.join(", ")}
        Persona: ${JSON.stringify(brand.persona)}
        
        Task: Generate 6 hooks for a short-form video.
        Product: ${product}
        Goal: ${goal}
        Platform: ${platform}
        Angle: ${angle || "None"}
        Inspo: ${inspo || "None"}
        
        Rules:
        - First 2 seconds must create pattern interrupt
        - Hooks that start with "I" or name a specific feeling outperform hooks that start with product name
        - Questions outperform statements for awareness content
        - Specific details ("45 minutes" not "a long time") increase watch time
        - For Maya (35-52): avoid trends, slang, fast cuts reference in hook text
        - Beauty/lifestyle hooks that reference a real moment outperform studio hooks
        - Contradiction hooks perform strongest for clean beauty consideration content
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING, description: "The hook text" },
                type: { type: Type.STRING, description: "Curiosity, Pain point, Transformation, Relatability, Contradiction, or Social proof" },
                trigger: { type: Type.STRING, description: "Estimated psychological trigger" },
                score: { type: Type.NUMBER, description: "Likely performance score (1-5)" },
                reason: { type: Type.STRING, description: "One-line reason for the score" }
              },
              required: ["text", "type", "trigger", "score", "reason"]
            }
          }
        }
      });

      res.json({ hooks: JSON.parse(response.text || "[]") });
    } catch (error) {
      console.error("Error generating hooks:", error);
      res.status(500).json({ error: "Failed to generate hooks" });
    }
  });

  app.post("/api/generate-scripts", async (req, res) => {
    try {
      const { brand, product, hook } = req.body;
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

      const prompt = `
        You are CONTOS — a content intelligence engine.
        
        Brand DNA:
        Name: ${brand.name}
        Voice: ${brand.voice_description}
        
        Task: Generate 3 scripts (10s, 25s, 45s) using this approved hook: "${hook.text}"
        Product: ${product}
        
        10 seconds structure: Hook (2s), Visual proof (5s), Soft CTA (3s)
        25 seconds structure: Hook (2s), Problem/feeling (5s), Product as solution (12s), Result (4s), CTA (2s)
        45 seconds structure: Hook (3s), Relatable story (10s), Discovery (10s), Demonstration (12s), Result + social proof (7s), CTA (3s)
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              script_10: { type: Type.STRING, description: "Full 10s script with visual directions and voiceover" },
              script_25: { type: Type.STRING, description: "Full 25s script with visual directions and voiceover" },
              script_45: { type: Type.STRING, description: "Full 45s script with visual directions and voiceover" },
              caption: { type: Type.STRING, description: "Caption copy ready to paste" },
              hashtags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "5 hashtag suggestions" }
            },
            required: ["script_10", "script_25", "script_45", "caption", "hashtags"]
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error) {
      console.error("Error generating scripts:", error);
      res.status(500).json({ error: "Failed to generate scripts" });
    }
  });

  app.post("/api/generate-shot-directions", async (req, res) => {
    try {
      const { brand, script } = req.body;
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

      const prompt = `
        You are CONTOS — a content intelligence engine.
        
        Task: Generate shot-by-shot filming guide for this script:
        ${script}
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              scenes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    shot_number: { type: Type.NUMBER },
                    duration: { type: Type.STRING },
                    camera_angle: { type: Type.STRING },
                    in_frame: { type: Type.STRING },
                    lighting: { type: Type.STRING },
                    movement: { type: Type.STRING },
                    action: { type: Type.STRING },
                    props: { type: Type.ARRAY, items: { type: Type.STRING } },
                    mistake_to_avoid: { type: Type.STRING }
                  },
                  required: ["shot_number", "duration", "camera_angle", "in_frame", "lighting", "movement", "action", "props", "mistake_to_avoid"]
                }
              },
              full_prop_list: { type: Type.ARRAY, items: { type: Type.STRING } },
              recommended_filming_order: { type: Type.STRING },
              estimated_time: { type: Type.STRING },
              directors_note: { type: Type.STRING }
            },
            required: ["scenes", "full_prop_list", "recommended_filming_order", "estimated_time", "directors_note"]
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error) {
      console.error("Error generating shot directions:", error);
      res.status(500).json({ error: "Failed to generate shot directions" });
    }
  });

  app.post("/api/analyze-performance", async (req, res) => {
    try {
      const { screenshot_base64 } = req.body;
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [
          {
            inlineData: {
              data: screenshot_base64.split(",")[1],
              mimeType: "image/jpeg"
            }
          },
          "Extract performance metrics from this screenshot."
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reach: { type: Type.NUMBER },
              plays: { type: Type.NUMBER },
              watch_time_percent: { type: Type.NUMBER },
              likes: { type: Type.NUMBER },
              comments: { type: Type.NUMBER },
              shares: { type: Type.NUMBER },
              saves: { type: Type.NUMBER },
              profile_visits: { type: Type.NUMBER },
              link_clicks: { type: Type.NUMBER }
            }
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error) {
      console.error("Error analyzing performance:", error);
      res.status(500).json({ error: "Failed to analyze performance" });
    }
  });

  app.post("/api/analyze-inspo", async (req, res) => {
    try {
      const { text, image_base64 } = req.body;
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

      const contents: any[] = [];
      if (image_base64) {
        contents.push({
          inlineData: {
            data: image_base64.split(",")[1],
            mimeType: "image/jpeg"
          }
        });
      }
      contents.push(`Analyze this content inspiration. ${text || ""}`);

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              hook_pattern: { type: Type.STRING },
              content_format: { type: Type.STRING },
              emotional_trigger: { type: Type.STRING },
              why_it_works: { type: Type.STRING },
              tags: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["hook_pattern", "content_format", "emotional_trigger", "why_it_works", "tags"]
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error) {
      console.error("Error analyzing inspo:", error);
      res.status(500).json({ error: "Failed to analyze inspo" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
