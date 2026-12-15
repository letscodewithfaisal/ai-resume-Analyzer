
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

type FeedbackTip = {
  type: "good" | "improve";
  tip: string;
  explanation?: string;
};

type FeedbackSection = {
  score: number;
  tips: FeedbackTip[];
};

type ResumeFeedback = {
  overallScore: number;
  ATS: FeedbackSection;
  toneAndStyle: FeedbackSection;
  content: FeedbackSection;
  structure: FeedbackSection;
  skills: FeedbackSection;
};

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
  error?: {
    message?: string;
  };
};

type CreditSource = "free" | "premium";

const GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-4-hydrogen",
];

const RETRYABLE_STATUS_CODES = [429, 500, 502, 503, 504];

const REQUEST_TIMEOUT_MS = 16_000;
const TOTAL_AI_TIMEOUT_MS = 60_000;
const RETRY_DELAY_MS = 900;
const MAX_PDF_SIZE = 10 * 1024 * 1024;

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cleanGeminiJson(text: string): string {
  return text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
}

function isObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

// ─────────────────────────────────────────────
// Feedback validation
// ─────────────────────────────────────────────

function isValidTip(
  value: unknown,
  section: string,
): value is FeedbackTip {
  if (!isObject(value)) return false;

  if (
    value.type !== "good" &&
    value.type !== "improve"
  ) {
    return false;
  }

  if (
    typeof value.tip !== "string" ||
    value.tip.trim().length === 0
  ) {
    return false;
  }

  if (section !== "ATS") {
    return (
      typeof value.explanation === "string" &&
      value.explanation.trim().length > 0
    );
  }

  return true;
}

function validateFeedback(value: unknown): value is ResumeFeedback {
  if (!isObject(value)) return false;

  if (
    typeof value.overallScore !== "number" ||
    !Number.isFinite(value.overallScore) ||
    value.overallScore < 0 ||
    value.overallScore > 100
  ) {
    return false;
  }

  const requiredSections = [
    "ATS",
    "toneAndStyle",
    "content",
    "structure",
    "skills",
  ] as const;

  for (const section of requiredSections) {
    const sectionData = value[section];

    if (!isObject(sectionData)) {
      console.error(`Invalid feedback section: ${section}`);
      return false;
    }

    if (
      typeof sectionData.score !== "number" ||
      !Number.isFinite(sectionData.score) ||
      sectionData.score < 0 ||
      sectionData.score > 100
    ) {
      console.error(`Invalid score in section: ${section}`);
      return false;
    }

    if (
      !Array.isArray(sectionData.tips) ||
      sectionData.tips.length < 3 ||
      sectionData.tips.length > 4
    ) {
      console.error(
        `Invalid number of tips in section: ${section}`,
        sectionData.tips,
      );
      return false;
    }

    for (let i = 0; i < sectionData.tips.length; i++) {
      if (!isValidTip(sectionData.tips[i], section)) {
        console.error(
          `Invalid tip in ${section}, index ${i}`,
          sectionData.tips[i],
        );
        return false;
      }
    }
  }

  return true;
}

// ─────────────────────────────────────────────
// Gemini request
// ─────────────────────────────────────────────

async function requestGemini(
  pdfBase64: string,
  apiKey: string,
  jobTitle: string,
  jobDescription: string,
): Promise<ResumeFeedback> {
  const startTime = Date.now();

  const prompt = `
You are an expert ATS resume analyst and professional career coach.

Analyze the provided resume PDF carefully.

JOB CONTEXT:

Job title: ${jobTitle}

Job description:
${jobDescription}

If the job description says that no specific job description was provided,
perform a general ATS resume review.

For targeted analysis, evaluate how well the resume matches the supplied
job title and job description.

Return ONLY valid JSON. Do not include markdown, code fences, or explanations
outside the JSON.

Use this exact JSON structure:

{
  "overallScore": 75,
  "ATS": {
    "score": 75,
    "tips": [
      {
        "type": "good",
        "tip": "Clear job title and relevant keywords"
      },
      {
        "type": "improve",
        "tip": "Add more role-specific keywords"
      },
      {
        "type": "good",
        "tip": "Consistent formatting"
      }
    ]
  },
  "toneAndStyle": {
    "score": 75,
    "tips": [
      {
        "type": "good",
        "tip": "Professional tone",
        "explanation": "The language is suitable for a professional resume."
      },
      {
        "type": "improve",
        "tip": "Use stronger action verbs",
        "explanation": "Some descriptions could communicate achievements more clearly."
      },
      {
        "type": "good",
        "tip": "Clear communication",
        "explanation": "The writing is generally easy to understand."
      }
    ]
  },
  "content": {
    "score": 75,
    "tips": [
      {
        "type": "good",
        "tip": "Relevant experience",
        "explanation": "The resume includes experience relevant to the target role."
      },
      {
        "type": "improve",
        "tip": "Add measurable achievements",
        "explanation": "Include genuine numbers or outcomes where available."
      },
      {
        "type": "good",
        "tip": "Relevant projects",
        "explanation": "The projects help demonstrate practical skills."
      }
    ]
  },
  "structure": {
    "score": 75,
    "tips": [
      {
        "type": "good",
        "tip": "Clear section headings",
        "explanation": "The resume sections are easy to identify."
      },
      {
        "type": "improve",
        "tip": "Improve spacing consistency",
        "explanation": "Consistent spacing can improve readability."
      },
      {
        "type": "good",
        "tip": "Logical section order",
        "explanation": "The information follows a reasonable sequence."
      }
    ]
  },
  "skills": {
    "score": 75,
    "tips": [
      {
        "type": "good",
        "tip": "Relevant technical skills",
        "explanation": "The listed skills are relevant to the candidate's background."
      },
      {
        "type": "improve",
        "tip": "Include missing relevant skills",
        "explanation": "Add relevant skills only if the candidate genuinely possesses them."
      },
      {
        "type": "good",
        "tip": "Organized skills section",
        "explanation": "The skills are presented in an identifiable section."
      }
    ]
  }
}

STRICT REQUIREMENTS:

1. Include all six top-level fields shown above.
2. Include exactly these five analysis sections:
   ATS, toneAndStyle, content, structure, skills.
3. Every score must be a number between 0 and 100.
4. Every section must contain 3 or 4 tips.
5. Every tip must have:
   - type: "good" or "improve"
   - tip: a meaningful, non-empty string.
6. Every tip outside the ATS section must also have a meaningful,
   non-empty explanation.
7. ATS tips do not require an explanation.
8. Evaluate the actual resume, not the sample values above.
9. Do not invent education, experience, projects, achievements,
   skills, or certifications.
10. Make recommendations specific to the actual resume.
11. For targeted analysis, compare the resume against the supplied job
    description without claiming the candidate has skills they do not list.
12. Return valid JSON only.
`;

  let lastError = "Gemini analysis failed.";

  for (const model of GEMINI_MODELS) {
    if (Date.now() - startTime >= TOTAL_AI_TIMEOUT_MS) {
      throw new Error("Resume analysis timed out. Please try again.");
    }

    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT_MS,
    );

    try {
      console.log(`Trying Gemini model: ${model}`);

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  {
                    inline_data: {
                      mime_type: "application/pdf",
                      data: pdfBase64,
                    },
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.2,
              responseMimeType: "application/json",
            },
          }),
        },
      );

      clearTimeout(timeout);

      if (!response.ok) {
        const errorText = await response.text();

        console.error(
          `Gemini ${model} returned ${response.status}:`,
          errorText,
        );

        lastError = `Gemini returned status ${response.status}.`;

        if (RETRYABLE_STATUS_CODES.includes(response.status)) {
          await sleep(RETRY_DELAY_MS);
          continue;
        }

        throw new Error(lastError);
      }

      const result = (await response.json()) as GeminiResponse;

      const generatedText =
        result.candidates?.[0]?.content?.parts
          ?.map((part) => part.text ?? "")
          .join("")
          .trim();

      if (!generatedText) {
        lastError = "Gemini returned an empty response.";
        console.error(lastError);
        continue;
      }

      const cleanedJson = cleanGeminiJson(generatedText);

      let parsedFeedback: unknown;

      try {
        parsedFeedback = JSON.parse(cleanedJson);
      } catch (error) {
        console.error("Gemini returned invalid JSON:", error);
        lastError = "AI returned an invalid response format.";
        continue;
      }

      if (!validateFeedback(parsedFeedback)) {
        lastError = "AI returned incomplete or invalid feedback tips.";
        console.error(lastError);
        continue;
      }

      console.log(`Resume analysis succeeded using ${model}`);

      return parsedFeedback;
    } catch (error) {
      clearTimeout(timeout);

      if (error instanceof Error) {
        lastError = error.message;

        console.error(
          `Gemini ${model} error:`,
          error.message,
        );
      } else {
        lastError = "Unknown Gemini error.";
        console.error(error);
      }

      if (
        error instanceof Error &&
        error.name === "AbortError"
      ) {
        lastError = "Gemini request timed out.";
      }
    }
  }

  throw new Error(lastError);
}

// ─────────────────────────────────────────────
// Supabase Edge Function
// ─────────────────────────────────────────────

Deno.serve(
  withSupabase(
    { auth: "user" },
    async (req: Request, ctx) => {
      if (req.method !== "POST") {
        return jsonResponse(
          { error: "Method not allowed." },
          405,
        );
      }

      let transactionId: number | null = null;
      let userId: string | null = null;
      let creditSource: CreditSource | null = null;

      try {
        const supabase = ctx.supabase;

        const apiKey = Deno.env.get("GEMINI_API_KEY");

        if (!apiKey) {
          throw new Error("Gemini API key is not configured.");
        }

        // Verify authenticated user.
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          return jsonResponse(
            { error: "Unauthorized. Please sign in again." },
            401,
          );
        }

        userId = user.id;

        // Read frontend request.
        const body: unknown = await req.json();

        if (!isObject(body)) {
          return jsonResponse(
            { error: "Invalid request body." },
            400,
          );
        }

        const resumePath = body.resumePath;
        const jobTitle = body.jobTitle;
        const jobDescription = body.jobDescription;

        if (
          typeof resumePath !== "string" ||
          resumePath.trim().length === 0
        ) {
          return jsonResponse(
            { error: "Resume file path is missing." },
            400,
          );
        }

        // Ensure the user can only access their own Storage files.
        if (!resumePath.startsWith(`${userId}/`)) {
          return jsonResponse(
            { error: "You do not have permission to access this resume." },
            403,
          );
        }

        if (
          typeof jobTitle !== "string" ||
          jobTitle.trim().length === 0
        ) {
          return jsonResponse(
            { error: "Job title is missing." },
            400,
          );
        }

        if (typeof jobDescription !== "string") {
          return jsonResponse(
            { error: "Invalid job description." },
            400,
          );
        }

        // Download PDF from Storage.
        console.log("Downloading resume from Storage:", resumePath);

        const {
          data: pdfFile,
          error: downloadError,
        } = await supabase.storage
          .from("resumes")
          .download(resumePath);

        if (downloadError || !pdfFile) {
          console.error("Resume download error:", downloadError);

          return jsonResponse(
            { error: "Unable to download the resume PDF from Storage." },
            400,
          );
        }

        if (pdfFile.size > MAX_PDF_SIZE) {
          return jsonResponse(
            { error: "Resume PDF must be smaller than 10 MB." },
            400,
          );
        }

        if (pdfFile.size === 0) {
          return jsonResponse(
            { error: "The uploaded resume PDF is empty." },
            400,
          );
        }

        const pdfBase64 = arrayBufferToBase64(
          await pdfFile.arrayBuffer(),
        );

        // ─────────────────────────────────────
        // Deduct one analysis credit
        // ─────────────────────────────────────

        const {
          data: creditResult,
          error: creditError,
        } = await supabase.rpc("consume_user_credit", {
          p_credit_type: "analysis",
        });

        if (creditError) {
          console.error("Credit deduction error:", creditError);

          return jsonResponse(
            {
              error: "Unable to use your AI credit. Please try again.",
            },
            400,
          );
        }

        if (
          !isObject(creditResult) ||
          creditResult.success !== true
        ) {
          return jsonResponse(
            {
              code: "NO_CREDITS",
              error: "NO_CREDITS",
            },
            402,
          );
        }

        // Capture the exact transaction for refunds.
        const parsedTransactionId = Number(
          creditResult.transaction_id,
        );

        if (
          !Number.isSafeInteger(parsedTransactionId) ||
          parsedTransactionId <= 0
        ) {
          throw new Error(
            "Credit transaction returned an invalid transaction ID.",
          );
        }

        if (
          creditResult.credit_source !== "free" &&
          creditResult.credit_source !== "premium"
        ) {
          throw new Error(
            "Credit transaction returned an invalid credit source.",
          );
        }

        transactionId = parsedTransactionId;
        creditSource = creditResult.credit_source;

        console.log(
          `Analysis ${creditSource} credit deducted for ${userId}. Remaining: ${creditResult.remaining}`,
        );

        // ─────────────────────────────────────
        // Run Gemini analysis
        // ─────────────────────────────────────

        const feedback = await requestGemini(
          pdfBase64,
          apiKey,
          jobTitle.trim(),
          jobDescription.trim(),
        );

        console.log("Resume analysis completed successfully.");

        // Return feedback to upload.tsx.
        // The frontend saves the resume record.
        return jsonResponse({
          success: true,
          feedback,
        });
      } catch (error) {
        console.error("Resume analysis error:", error);

        // ─────────────────────────────────────
        // Refund deducted credit if analysis fails
        // ─────────────────────────────────────

        if (
          transactionId !== null &&
          userId !== null &&
          creditSource !== null
        ) {
          try {
            const supabaseUrl = Deno.env.get("SUPABASE_URL");

            const serviceRoleKey = Deno.env.get(
              "SUPABASE_SERVICE_ROLE_KEY",
            );

            if (!supabaseUrl || !serviceRoleKey) {
              throw new Error(
                "Supabase refund configuration is missing.",
              );
            }

            const refundResponse = await fetch(
              `${supabaseUrl}/rest/v1/rpc/refund_user_credit`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "apikey": serviceRoleKey,
                  "Authorization": `Bearer ${serviceRoleKey}`,
                },
                body: JSON.stringify({
                  p_transaction_id: transactionId,
                  p_user_id: userId,
                  p_credit_source: creditSource,
                }),
              },
            );

            if (!refundResponse.ok) {
              console.error(
                "Credit refund failed:",
                await refundResponse.text(),
              );
            } else {
              const refundResult: unknown =
                await refundResponse.json();

              if (
                isObject(refundResult) &&
                refundResult.success === true
              ) {
                console.log(
                  `Analysis ${creditSource} credit refunded. Transaction: ${transactionId}`,
                );
              } else {
                console.error(
                  "Credit refund returned an unsuccessful result:",
                  refundResult,
                );
              }
            }
          } catch (refundError) {
            console.error("Credit refund error:", refundError);
          }
        }

        const message =
          error instanceof Error
            ? error.message
            : "An unexpected error occurred.";

        return jsonResponse(
          { error: message },
          500,
        );
      }
    },
  ),
);
