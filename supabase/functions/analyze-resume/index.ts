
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

// Gemini models: lightweight model first, followed by fallbacks
const GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-4-hydrogen",
];

// HTTP errors that may be temporary
const RETRYABLE_STATUSES = [429, 500, 502, 503, 504];

// Time limits
const REQUEST_TIMEOUT_MS = 12_000;
const TOTAL_AI_TIMEOUT_MS = 50_000;
const RETRY_DELAY_MS = 800;

// Refund the exact credit transaction if analysis fails
async function refundAnalysisCredit(
  transactionId: number,
  userId: string,
  source: "free" | "premium"
): Promise<void> {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Supabase refund configuration is missing.");
  }

  const response = await fetch(
    `${supabaseUrl}/rest/v1/rpc/refund_user_credit`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
      },
      body: JSON.stringify({
        p_transaction_id: transactionId,
        p_user_id: userId,
        p_credit_source: source,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(
      `Credit refund failed with status ${response.status}.`
    );
  }

  const result = await response.json();

  if (!result.success) {
    throw new Error(
      result.message || "Credit refund failed."
    );
  }

  console.log(
    `Analysis ${source} credit refunded. Transaction: ${transactionId}`
  );
}

// Send a request to Gemini with a timeout
async function requestGemini(
  model: string,
  apiKey: string,
  prompt: string,
  base64PDF: string,
  timeoutMs: number
): Promise<{ status: number; body: string }> {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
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
        signal: controller.signal,
      }
    );

    const body = await response.text();

    return {
      status: response.status,
      body,
    };
  } finally {
    clearTimeout(timeout);
  }
}

// Try Gemini models with bounded retries and fallback handling
async function analyzeWithGemini(
  apiKey: string,
  prompt: string,
  base64PDF: string
): Promise<{ status: number; body: string; model: string }> {
  const deadline = Date.now() + TOTAL_AI_TIMEOUT_MS;

  let lastError: unknown = null;

  for (let modelIndex = 0; modelIndex < GEMINI_MODELS.length; modelIndex++) {
    const model = GEMINI_MODELS[modelIndex];

    console.log(`Trying Gemini model: ${model}`);

    // First attempt, with at most one retry for temporary HTTP errors
    for (let attempt = 0; attempt < 2; attempt++) {
      const remainingTime = deadline - Date.now();

      if (remainingTime < 1_000) {
        console.warn("Total Gemini request time limit reached.");
        break;
      }

      const timeoutMs = Math.min(
        REQUEST_TIMEOUT_MS,
        remainingTime
      );

      try {
        const result = await requestGemini(
          model,
          apiKey,
          prompt,
          base64PDF,
          timeoutMs
        );

        if (result.status >= 200 && result.status < 300) {
          console.log(`Gemini succeeded using ${model}`);

          return {
            ...result,
            model,
          };
        }

        console.error(
          `Gemini ${model} returned HTTP ${result.status}:`,
          result.body
        );

        lastError = new Error(
          `${model} returned HTTP ${result.status}`
        );

        // Don't retry errors that are unlikely to recover automatically
        if (!RETRYABLE_STATUSES.includes(result.status)) {
          return {
            ...result,
            model,
          };
        }

        if (attempt === 0) {
          const delay = RETRY_DELAY_MS;

          // Keep enough time for the next fallback model.
          const remainingAfterDelay =
            deadline - Date.now() - delay;

          const fallbackModels =
            GEMINI_MODELS.length - modelIndex - 1;

          const fallbackTimeNeeded =
            fallbackModels * REQUEST_TIMEOUT_MS;

          const enoughTimeForRetry =
            remainingAfterDelay >=
            REQUEST_TIMEOUT_MS + fallbackTimeNeeded;

          if (enoughTimeForRetry) {
            console.warn(
              `Temporary HTTP ${result.status} from ${model}. Retrying once.`
            );

            await new Promise((resolve) =>
              setTimeout(resolve, delay)
            );

            continue;
          }
        }

        console.warn(
          `${model} is unavailable. Moving to the next model.`
        );

        break;
      } catch (error) {
        lastError = error;

        console.error(
          `Gemini ${model} request failed:`,
          error
        );

        if (
          error instanceof Error &&
          error.name === "AbortError"
        ) {
          console.warn(
            `${model} timed out. Trying the next model.`
          );
        }

        // Move to the next model after a network error or timeout
        break;
      }
    }
  }

  console.error(
    "All Gemini models failed:",
    lastError
  );

  throw new Error(
    "AI analysis is temporarily unavailable. Please try again later."
  );
}

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    let creditTransactionId: number | null = null;
    let authenticatedUserId: string | null = null;
    let creditSource: "free" | "premium" | null = null;

    try {
      if (req.method !== "POST") {
        return Response.json(
          {
            success: false,
            error: "Method not allowed",
          },
          { status: 405 }
        );
      }

      // Verify authenticated user
      const userId = ctx.userClaims?.id;

      if (!userId) {
        return Response.json(
          {
            success: false,
            error: "Authentication required",
          },
          { status: 401 }
        );
      }

      authenticatedUserId = userId;

      const { resumePath, jobTitle, jobDescription } =
        await req.json();

      if (!resumePath || typeof resumePath !== "string") {
        return Response.json(
          {
            success: false,
            error: "Resume path is required",
          },
          { status: 400 }
        );
      }

      // Ensure resume belongs to the authenticated user
      if (!resumePath.startsWith(`${userId}/`)) {
        return Response.json(
          {
            success: false,
            error: "You cannot access this resume",
          },
          { status: 403 }
        );
      }

      // Download resume from Supabase Storage
      const { data: resumeFile, error: downloadError } =
        await ctx.supabase.storage
          .from("resumes")
          .download(resumePath);

      if (downloadError || !resumeFile) {
        console.error("Resume download error:", downloadError);

        return Response.json(
          {
            success: false,
            error: "Failed to download resume",
          },
          { status: 400 }
        );
      }

      if (resumeFile.type !== "application/pdf") {
        return Response.json(
          {
            success: false,
            error: "Only PDF resumes are supported",
          },
          { status: 400 }
        );
      }

      // Check Gemini API key before consuming a credit
      const geminiApiKey = Deno.env.get("GEMINI_API_KEY");

      if (!geminiApiKey) {
        throw new Error("Gemini API key is not configured.");
      }

      // Convert PDF to Base64
      const pdfBuffer = await resumeFile.arrayBuffer();
      const base64PDF = arrayBufferToBase64(pdfBuffer);

      // Deduct exactly one analysis credit
      const { data: creditResult, error: creditError } =
        await ctx.supabase.rpc("consume_user_credit", {
          p_credit_type: "analysis",
        });

      if (creditError) {
        console.error("Credit deduction failed:", creditError);

        throw new Error(
          "Unable to verify your analysis credits. Please try again."
        );
      }

      if (!creditResult?.success) {
        return Response.json(
          {
            success: false,
            code: "NO_CREDITS",
            error:
              "You have used all your free resume analysis credits.",
            remaining: 0,
          },
          { status: 402 }
        );
      }

      // Save and validate the exact transaction ID
      const transactionId = Number(
        creditResult.transaction_id
      );

      if (!Number.isSafeInteger(transactionId)) {
        console.error(
          "Invalid credit transaction returned:",
          creditResult
        );

        throw new Error(
          "Could not verify the credit transaction."
        );
      }

      // Validate and save the credit source
      const source = creditResult.credit_source;

      if (source !== "free" && source !== "premium") {
        throw new Error("Invalid credit source returned.");
      }

      creditSource = source;
      creditTransactionId = transactionId;

      console.log(
        `Analysis ${source} credit deducted for ${userId}. Remaining: ${creditResult.remaining}`
      );

      // Resume analysis prompt
      const prompt = `
You are an expert ATS resume analyzer.

Analyze the uploaded resume against the job information below.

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
- Compare the resume with the supplied job information.
- Return JSON only, without Markdown or explanations outside JSON.
`;

      // Analyze using Gemini with controlled retries and fallbacks
      const { status, body, model } = await analyzeWithGemini(
        geminiApiKey,
        prompt,
        base64PDF
      );

      if (status < 200 || status >= 300) {
        console.error(
          `Gemini returned unsuccessful status ${status}:`,
          body
        );

        throw new Error(
          "AI analysis is temporarily unavailable. Please try again."
        );
      }

      // Parse Gemini response
      let geminiData;

      try {
        geminiData = JSON.parse(body);
      } catch {
        console.error(
          "Gemini returned invalid response JSON:",
          body
        );

        throw new Error("Gemini returned an invalid response.");
      }

      const feedbackText =
        geminiData.candidates?.[0]?.content?.parts
          ?.map((part: { text?: string }) => part.text || "")
          .join("");

      if (!feedbackText) {
        console.error(
          "Gemini returned an empty response:",
          JSON.stringify(geminiData)
        );

        throw new Error("Gemini returned an empty response.");
      }

      // Clean and parse Gemini's feedback JSON
      let feedback;

      try {
        let cleanedJson = feedbackText.trim();

        cleanedJson = cleanedJson
          .replace(/^```(?:json)?\s*/i, "")
          .replace(/\s*```$/, "");

        cleanedJson = cleanedJson.replace(
          /,\s*-\s*("explanation"\s*:)/g,
          ", $1"
        );

        feedback = JSON.parse(cleanedJson);
      } catch {
        console.error(
          "Invalid Gemini feedback JSON:",
          feedbackText
        );

        throw new Error(
          "AI returned an invalid analysis format. Please try again."
        );
      }

      // Validate required feedback sections
      const requiredSections = [
        "ATS",
        "toneAndStyle",
        "content",
        "structure",
        "skills",
      ];

      const isValidScore = (score: unknown) =>
        typeof score === "number" &&
        Number.isFinite(score) &&
        score >= 0 &&
        score <= 100;

      if (
        !feedback ||
        !isValidScore(feedback.overallScore) ||
        requiredSections.some(
          (section) =>
            !feedback[section] ||
            !isValidScore(feedback[section].score) ||
            !Array.isArray(feedback[section].tips)
        )
      ) {
        throw new Error(
          "AI returned incomplete or invalid resume feedback."
        );
      }

      console.log(
        `Resume analysis completed for ${userId} using ${model}`
      );

      // Success: keep the deducted credit
      return Response.json({
        success: true,
        feedback,
        modelUsed: model,
        creditsRemaining: creditResult.remaining,
      });
    } catch (error) {
      console.error("Resume analysis error:", error);

      // Refund only if a credit was successfully deducted
      if (
        creditTransactionId !== null &&
        authenticatedUserId !== null &&
        creditSource !== null
      ) {
        try {
          await refundAnalysisCredit(
            creditTransactionId,
            authenticatedUserId,
            creditSource
          );
        } catch (refundError) {
          console.error(
            "IMPORTANT: Analysis credit refund failed:",
            refundError
          );
        }
      }

      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong during resume analysis.";

      const unavailable = message.includes(
        "temporarily unavailable"
      );

      return Response.json(
        {
          success: false,
          error: message,
        },
        {
          status: unavailable ? 503 : 500,
        }
      );
    }
  }),
};
