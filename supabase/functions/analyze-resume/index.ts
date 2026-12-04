
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

// Convert PDF bytes into Base64 for Gemini
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";

  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
}

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    try {
      if (req.method !== "POST") {
        return Response.json(
          { error: "Method not allowed" },
          { status: 405 }
        );
      }

      // Get the authenticated user's ID
const userId = ctx.userClaims?.id;

      if (!userId) {
        return Response.json(
          { error: "User authentication required" },
          { status: 401 }
        );
      }

      // Read request data
      const { resumePath, jobTitle, jobDescription } =
        await req.json();

      if (!resumePath || typeof resumePath !== "string") {
        return Response.json(
          { error: "Resume path is required" },
          { status: 400 }
        );
      }

      // Ensure the resume belongs to the signed-in user
      if (!resumePath.startsWith(`${userId}/`)) {
        return Response.json(
          { error: "You cannot access this resume" },
          { status: 403 }
        );
      }

      // Download PDF using the user's Supabase permissions
      const { data: resumeFile, error: downloadError } =
        await ctx.supabase.storage
          .from("resumes")
          .download(resumePath);

      if (downloadError || !resumeFile) {
        throw new Error("Failed to download resume");
      }

      if (resumeFile.type !== "application/pdf") {
        return Response.json(
          { error: "Only PDF resumes are supported" },
          { status: 400 }
        );
      }

      // Get Gemini API key
      const geminiApiKey = Deno.env.get("GEMINI_API_KEY");

      if (!geminiApiKey) {
        throw new Error("Gemini API key is not configured");
      }

      // Convert PDF to Base64
      const pdfBuffer = await resumeFile.arrayBuffer();
      const base64PDF = arrayBufferToBase64(pdfBuffer);

      // Prepare AI instructions
      const prompt = `
        You are an expert ATS resume analyzer.

        Analyze the uploaded resume for the following job.

        Job Title: ${jobTitle || "Not provided"}

        Job Description: ${jobDescription || "Not provided"}

        Evaluate the resume carefully and honestly.

        Return ONLY a valid JSON object with this exact structure:

        {
          "overallScore": 0,
          "ATS": {
            "score": 0,
            "tips": [
              { "type": "good", "tip": "Example" },
              { "type": "improve", "tip": "Example" }
            ]
          },
          "toneAndStyle": {
            "score": 0,
            "tips": [
              {
                "type": "good",
                "tip": "Example",
                "explanation": "Detailed explanation"
              }
            ]
          },
          "content": {
            "score": 0,
            "tips": [
              {
                "type": "good",
                "tip": "Example",
                "explanation": "Detailed explanation"
              }
            ]
          },
          "structure": {
            "score": 0,
            "tips": [
              {
                "type": "good",
                "tip": "Example",
                "explanation": "Detailed explanation"
              }
            ]
          },
          "skills": {
            "score": 0,
            "tips": [
              {
                "type": "good",
                "tip": "Example",
                "explanation": "Detailed explanation"
              }
            ]
          }
        }

        Rules:
        - All scores must be between 0 and 100.
        - Provide 3-4 useful tips per category.
        - Tip type must be "good" or "improve".
        - Be specific and practical.
        - Do not invent qualifications or experience.
        - Return JSON only, without Markdown or explanations outside JSON.
      `;

      // Send resume to Gemini
      const geminiResponse = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": geminiApiKey,
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  {
                    inline_data: {
                      mime_type: "application/pdf",
                      data: base64PDF,
                    },
                  },
                ],
              },
            ],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.2,
            },
          }),
        }
      );

      if (!geminiResponse.ok) {
        const errorDetails = await geminiResponse.text();
        console.error("Gemini API error:", errorDetails);

        throw new Error("Gemini failed to analyze the resume");
      }

      const geminiData = await geminiResponse.json();

      const feedbackText =
        geminiData.candidates?.[0]?.content?.parts
          ?.map((part: { text?: string }) => part.text || "")
          .join("");

      if (!feedbackText) {
        throw new Error("Gemini returned an empty response");
      }

      const feedback = JSON.parse(feedbackText);

      console.log("Resume analysis completed:", userId);

      return Response.json({
        success: true,
        feedback,
      });

    } catch (error) {
      console.error("Resume analysis error:", error);

      return Response.json(
        {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : "Something went wrong",
        },
        { status: 500 }
      );
    }
  }),
};
