import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY as string,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API Routes
  app.post("/api/generate-brand", async (req, res) => {
    const { productDescription } = req.body;

    if (!productDescription) {
      return res.status(400).json({ error: "Product description is required" });
    }

    try {
      // 1. Generate descriptive prompts for each medium using gemini-3-flash-preview
      const promptGenerator = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate three highly descriptive image generation prompts for the following product: "${productDescription}".
        The target mediums are:
        1. A massive city billboard.
        2. A premium full-page newspaper advertisement.
        3. A vibrant social media post.
        
        Requirements:
        - Maintain strict product consistency across all three.
        - ABSOLUTELY NO PEOPLE or human parts (hands, feet, etc.) in any of the images.
        - Style: Professional, high-end commercial photography, sharp focus, cinematic lighting.
        - Each prompt should be a single paragraph of descriptive text.
        
        Respond in JSON format with keys: "billboard", "newspaper", "socialPost".`,
        config: {
          responseMimeType: "application/json",
        }
      });

      const prompts = JSON.parse(promptGenerator.text || "{}");

      // 2. Generate images using gemini-2.5-flash-image (Nano-Banana)
      const generateImage = async (prompt: string, aspectRatio: string) => {
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
              parts: [{ text: `${prompt} Photorealistic commercial shot. No people.` }],
            },
            config: {
              imageConfig: {
                aspectRatio: aspectRatio as any,
              }
            },
          });

          let imageUrl = "";
          const candidates = response.candidates;
          if (candidates && candidates.length > 0) {
            for (const part of candidates[0].content.parts) {
              if (part.inlineData) {
                imageUrl = `data:image/png;base64,${part.inlineData.data}`;
                break;
              }
            }
          }
          return imageUrl;
        } catch (err) {
          console.error(`Error generating image for prompt: ${prompt}`, err);
          return "";
        }
      };

      const [billboardImg, newspaperImg, socialImg] = await Promise.all([
        generateImage(prompts.billboard, "16:9"),
        generateImage(prompts.newspaper, "3:4"),
        generateImage(prompts.socialPost, "1:1"),
      ]);

      res.json({
        billboard: { prompt: prompts.billboard, image: billboardImg },
        newspaper: { prompt: prompts.newspaper, image: newspaperImg },
        socialPost: { prompt: prompts.socialPost, image: socialImg },
      });
    } catch (error: any) {
      console.error("Error generating brand images:", error);
      res.status(500).json({ error: error.message || "Failed to generate brand images" });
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

startServer().catch(err => {
  console.error("Failed to start server:", err);
});
