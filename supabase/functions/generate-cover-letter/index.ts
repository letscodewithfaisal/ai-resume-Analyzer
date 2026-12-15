
import { createClient } from "npm:@supabase/supabase-js@2";

// --------------------------------------------------
// Configuration
// --------------------------------------------------

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");

const SUPABASE_ANON_KEY =
  Deno.env.get("SUPABASE_ANON_KEY") ??
  Deno.env.get("SUPABASE_PUBLISHABLE_KEY");

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");

const GEMINI_MODELS = [
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-4-hydrogen",
];

const MAX_PDF_SIZE = 10 * 1024 * 1024;

const GEMINI_REQUEST_TIMEOUT = 10_000;
const GEMINI_TOTAL_TIMEOUT = 42_000;

const ALLOWED_TONES = [
  "professional",
  "confident",
  "enthusiastic",
] as const;

type CoverLetterTone = (typeof ALLOWED_TONES)[number];

type JsonObject = Record<string, unknown>;

type CoverLetterRequest = {
  requestId: string;
  resumeId: string | null;
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  tone: CoverLetterTone;
};

type ResumeRecord = {
  id: string;
  user_id: string;
  resume_path: string;
};

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
    finishReason?: string;
  }>;
  error?: {
    message?: string;
  };
};

// --------------------------------------------------
// CORS
// --------------------------------------------------

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// --------------------------------------------------
// Response helper
// --------------------------------------------------

function jsonResponse(
  data: JsonObject,
  status = 200,
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

// --------------------------------------------------
// Validation helpers
// --------------------------------------------------

function isRecord(value: unknown): value is JsonObject {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function normalizeRpcResult(value: unknown): JsonObject | null {
  const result = Array.isArray(value) ? value[0] : value;
  return isRecord(result) ? result : null;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "An unexpected error occurred.";
}

// --------------------------------------------------
// PDF to Base64
// --------------------------------------------------

function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = "";

  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(
      i,
      Math.min(i + chunkSize, bytes.length),
    );

    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
}

// --------------------------------------------------
// Gemini cover letter generation
// --------------------------------------------------

async function generateCoverLetter(
  pdfBase64: string | null,
  request: CoverLetterRequest,
): Promise<string> {
  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_CONFIGURATION_MISSING");
  }

  const toneInstructions: Record<CoverLetterTone, string> = {
    professional:
      "Use a professional, polished, and business-appropriate tone.",
    confident:
      "Use a confident, persuasive, and results-focused tone without exaggerating.",
    enthusiastic:
      "Use an enthusiastic, positive, and engaging tone while remaining professional.",
  };

  const resumeInstructions = pdfBase64
    ? `
CANDIDATE INFORMATION:
A resume PDF is attached.

Read the resume carefully and use only information supported by it.
Connect the candidate's actual skills, qualifications, and experience
to the job requirements. Do not invent or exaggerate any details.
`
    : `
CANDIDATE INFORMATION:
No resume has been provided.

IMPORTANT:
- Do not invent the candidate's name.
- Do not invent employers, job titles, work history, or years of experience.
- Do not invent degrees, certifications, qualifications, or technical skills.
- Do not claim the candidate has achievements or experience that were not supplied.
- Do not write as though you have read a resume.
- Do not use placeholders such as [Your Name] or [Your Experience].
- Focus on the opportunity, the responsibilities, and the requirements
  described in the job posting.
- Explain the candidate's interest in the role without making unsupported
  claims about their background.
- Use neutral wording where personal details would normally be required.
- End with a professional closing without inventing the candidate's name.
`;

  const prompt = `
You are an expert professional cover letter writer.

Create a high-quality, natural, job-specific cover letter.

JOB TITLE:
${request.jobTitle}

COMPANY:
${request.companyName || "Not specified"}

JOB DESCRIPTION:
${request.jobDescription}

WRITING STYLE:
${toneInstructions[request.tone]}

${resumeInstructions}

IMPORTANT WRITING INSTRUCTIONS:

1. Tailor the letter to the exact job title and job description.
2. Mention the company by name when a company name is provided.
3. Use clear, natural, professional language.
4. Avoid generic statements and unnecessary repetition.
5. Do not simply copy the job description.
6. Do not claim knowledge about the company that is not provided.
7. Do not include fake contact details, addresses, or dates.
8. Do not include Markdown headings, bullet points, or code fences.
9. Do not add explanations about how the letter was generated.
10. Keep the letter concise and meaningful, generally around 250–400 words.
11. Return only the finished cover letter.

STRUCTURE:

- A professional greeting to the hiring team.
- An opening paragraph expressing interest in the position.
- One or two paragraphs connecting relevant information to the job requirements.
- A paragraph explaining the value the candidate could bring.
- A professional closing expressing interest in discussing the opportunity.

Return only the finished cover letter.
`;

  const parts: Array<Record<string, unknown>> = [
    {
      text: prompt,
    },
  ];

  if (pdfBase64) {
    parts.push({
      inline_data: {
        mime_type: "application/pdf",
        data: pdfBase64,
      },
    });
  }

  const totalDeadline = Date.now() + GEMINI_TOTAL_TIMEOUT;

  let lastError = "GEMINI_GENERATION_FAILED";
  let sawTemporaryFailure = false;

  for (const model of GEMINI_MODELS) {
    const remainingTime = totalDeadline - Date.now();

    if (remainingTime <= 1_000) {
      console.warn("Gemini total generation deadline reached.");
      sawTemporaryFailure = true;
      break;
    }

    const controller = new AbortController();

    const timeoutMs = Math.min(
      GEMINI_REQUEST_TIMEOUT,
      remainingTime - 500,
    );

    const timeout = setTimeout(() => {
      controller.abort();
    }, timeoutMs);

    try {
      console.log(`Trying Gemini model: ${model}`);

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": GEMINI_API_KEY,
          },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts,
              },
            ],
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 4096,
            },
          }),
        },
      );

      const responseText = await response.text();

      let responseData: unknown = null;

      try {
        responseData = JSON.parse(responseText);
      } catch {
        lastError = "INVALID_GEMINI_RESPONSE";
      }

      if (!response.ok) {
        const errorObject = isRecord(responseData)
          ? responseData
          : {};

        const errorDetails = isRecord(errorObject.error)
          ? errorObject.error
          : {};

        lastError =
          typeof errorDetails.message === "string"
            ? errorDetails.message
            : `Gemini request failed with status ${response.status}`;

        console.error(
          `Gemini model ${model} failed with HTTP ${response.status}:`,
          lastError,
        );

        if (
          [408, 429, 500, 502, 503, 504].includes(response.status)
        ) {
          sawTemporaryFailure = true;
        }

        continue;
      }

      if (!isRecord(responseData)) {
        lastError = "INVALID_GEMINI_RESPONSE";
        console.error(`Invalid response from ${model}.`);
        continue;
      }

      const geminiData = responseData as GeminiResponse;

      const generatedText =
        geminiData.candidates?.[0]?.content?.parts
          ?.map((part) => part.text ?? "")
          .join("")
          .trim();

      if (!generatedText || generatedText.length < 100) {
        lastError = "EMPTY_OR_INVALID_GENERATION";

        console.error(
          `Gemini model ${model} returned empty or invalid content.`,
        );

        continue;
      }

      console.log(`Cover letter generated successfully using ${model}.`);

      return generatedText
        .replace(/^```(?:text|markdown)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
    } catch (error) {
      lastError = getErrorMessage(error);

      if (
        error instanceof Error &&
        error.name === "AbortError"
      ) {
        sawTemporaryFailure = true;

        console.error(
          `Gemini model ${model} timed out after ${timeoutMs}ms.`,
        );
      } else {
        console.error(
          `Gemini model ${model} error:`,
          lastError,
        );
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  console.error("All Gemini models failed:", {
    lastError,
    sawTemporaryFailure,
  });

  if (sawTemporaryFailure) {
    throw new Error("AI_SERVICE_BUSY");
  }

  throw new Error("COVER_LETTER_GENERATION_FAILED");
}

// --------------------------------------------------
// Main Edge Function
// --------------------------------------------------

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return jsonResponse(
      {
        success: false,
        error: "METHOD_NOT_ALLOWED",
      },
      405,
    );
  }

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.error("Supabase environment variables are missing.");

    return jsonResponse(
      {
        success: false,
        error: "SUPABASE_CONFIGURATION_MISSING",
      },
      500,
    );
  }

  if (!GEMINI_API_KEY) {
    return jsonResponse(
      {
        success: false,
        error: "GEMINI_CONFIGURATION_MISSING",
      },
      500,
    );
  }

  // ------------------------------------------------
  // Authenticate user
  // ------------------------------------------------

  const authorization = req.headers.get("Authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return jsonResponse(
      {
        success: false,
        error: "UNAUTHORIZED",
      },
      401,
    );
  }

  const token = authorization.slice(7);

  const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  );

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser(token);

  if (authError || !user) {
    return jsonResponse(
      {
        success: false,
        error: "UNAUTHORIZED",
      },
      401,
    );
  }

  const userId = user.id;

  // ------------------------------------------------
  // Validate request body
  // ------------------------------------------------

  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return jsonResponse(
      {
        success: false,
        error: "INVALID_JSON",
      },
      400,
    );
  }

  if (!isRecord(body)) {
    return jsonResponse(
      {
        success: false,
        error: "INVALID_REQUEST_BODY",
      },
      400,
    );
  }

  const requestId =
    typeof body.requestId === "string"
      ? body.requestId.trim()
      : "";

  const resumeId =
    typeof body.resumeId === "string" && body.resumeId.trim()
      ? body.resumeId.trim()
      : null;

  const jobTitle =
    typeof body.jobTitle === "string"
      ? body.jobTitle.trim()
      : "";

  const companyName =
    typeof body.companyName === "string"
      ? body.companyName.trim()
      : "";

  const jobDescription =
    typeof body.jobDescription === "string"
      ? body.jobDescription.trim()
      : "";

  const tone =
    typeof body.tone === "string"
      ? body.tone
      : "";

  if (!isUuid(requestId)) {
    return jsonResponse(
      {
        success: false,
        error: "INVALID_REQUEST_ID",
      },
      400,
    );
  }

  if (resumeId !== null && !isUuid(resumeId)) {
    return jsonResponse(
      {
        success: false,
        error: "INVALID_RESUME_ID",
      },
      400,
    );
  }

  if (
    !jobTitle ||
    jobTitle.length > 200 ||
    companyName.length > 200 ||
    jobDescription.length < 30 ||
    jobDescription.length > 20000
  ) {
    return jsonResponse(
      {
        success: false,
        error: "MISSING_JOB_DETAILS",
        message:
          "Enter a job title and a job description of at least 30 characters.",
      },
      400,
    );
  }

  if (!ALLOWED_TONES.includes(tone as CoverLetterTone)) {
    return jsonResponse(
      {
        success: false,
        error: "INVALID_TONE",
      },
      400,
    );
  }

  const coverLetterRequest: CoverLetterRequest = {
    requestId,
    resumeId,
    jobTitle,
    companyName,
    jobDescription,
    tone: tone as CoverLetterTone,
  };

  // ------------------------------------------------
  // Begin request and deduct one Premium credit
  // ------------------------------------------------

  let creditDeducted = false;

  try {
    const { data: beginData, error: beginError } =
      await supabase.rpc("begin_cover_letter_request", {
        p_resume_id: resumeId,
        p_request_id: requestId,
        p_job_title: jobTitle,
        p_company_name: companyName,
        p_job_description: jobDescription,
        p_tone: tone,
      });

    if (beginError) {
      console.error(
        "Begin request RPC failed:",
        beginError.message,
      );

      return jsonResponse(
        {
          success: false,
          error: "REQUEST_INITIALIZATION_FAILED",
          message:
            "The cover letter request could not be initialized. Check the database function and nullable resume setting.",
        },
        500,
      );
    }

    const beginResult = normalizeRpcResult(beginData);

    if (!beginResult) {
      return jsonResponse(
        {
          success: false,
          error: "INVALID_REQUEST_RESULT",
        },
        500,
      );
    }

    if (beginResult.success !== true) {
      const errorCode =
        typeof beginResult.error === "string"
          ? beginResult.error
          : "REQUEST_FAILED";

      const status =
        errorCode === "UNAUTHORIZED" ? 401 :
        errorCode === "RESUME_NOT_FOUND" ? 404 :
        errorCode === "INSUFFICIENT_PREMIUM_CREDITS" ? 402 :
        errorCode === "PREMIUM_INACTIVE_OR_EXPIRED" ? 403 :
        errorCode === "INVALID_TONE" ||
        errorCode === "MISSING_JOB_DETAILS" ? 400 : 400;

      return jsonResponse(
        {
          success: false,
          error: errorCode,
        },
        status,
      );
    }

    // Duplicate requests must never deduct another credit.
    if (beginResult.already_processed === true) {
      if (
        beginResult.status === "completed" &&
        typeof beginResult.content === "string"
      ) {
        return jsonResponse({
          success: true,
          alreadyCompleted: true,
          coverLetterId: beginResult.cover_letter_id,
          content: beginResult.content,
          creditsUsed: 0,
          remaining: beginResult.remaining ?? null,
        });
      }

      return jsonResponse(
        {
          success: false,
          error: "REQUEST_ALREADY_PROCESSED",
          message:
            "This request has already been submitted. Please start a new generation.",
        },
        409,
      );
    }

    creditDeducted = true;

    const remainingCredits =
      typeof beginResult.remaining === "number"
        ? beginResult.remaining
        : null;

    // ----------------------------------------------
    // Load resume only when one was selected
    // ----------------------------------------------

    let pdfBase64: string | null = null;

    if (resumeId) {
      const { data: resumeData, error: resumeError } =
        await supabase
          .from("resumes")
          .select("id, user_id, resume_path")
          .eq("id", resumeId)
          .eq("user_id", userId)
          .maybeSingle();

      if (resumeError || !resumeData) {
        console.error(
          "Resume lookup failed:",
          resumeError?.message,
        );

        throw new Error("RESUME_NOT_FOUND");
      }

      const resume = resumeData as ResumeRecord;

      // Validate the user's storage path.
      if (
        typeof resume.resume_path !== "string" ||
        !resume.resume_path.startsWith(`${userId}/`) ||
        resume.resume_path.split("/").includes("..")
      ) {
        throw new Error("INVALID_RESUME_PATH");
      }

      // Download the selected resume.
      const { data: resumeFile, error: downloadError } =
        await supabase.storage
          .from("resumes")
          .download(resume.resume_path);

      if (downloadError || !resumeFile) {
        console.error(
          "Resume download failed:",
          downloadError?.message,
        );

        throw new Error("RESUME_DOWNLOAD_FAILED");
      }

      if (
        resumeFile.size === 0 ||
        resumeFile.size > MAX_PDF_SIZE
      ) {
        throw new Error("INVALID_RESUME_SIZE");
      }

      const pdfBytes = new Uint8Array(
        await resumeFile.arrayBuffer(),
      );

      const pdfSignature = new TextDecoder().decode(
        pdfBytes.subarray(0, 5),
      );

      if (pdfSignature !== "%PDF-") {
        throw new Error("INVALID_RESUME_PDF");
      }

      pdfBase64 = bytesToBase64(pdfBytes);
    }

    // ----------------------------------------------
    // Generate cover letter with or without resume
    // ----------------------------------------------

    const content = await generateCoverLetter(
      pdfBase64,
      coverLetterRequest,
    );

    // ----------------------------------------------
    // Save completed cover letter
    // ----------------------------------------------

    const { data: completeData, error: completeError } =
      await supabase.rpc("complete_cover_letter_request", {
        p_request_id: requestId,
        p_content: content,
      });

    if (completeError) {
      console.error(
        "Complete cover letter RPC failed:",
        completeError.message,
      );

      throw new Error("COVER_LETTER_SAVE_FAILED");
    }

    const completeResult = normalizeRpcResult(completeData);

    if (
      !completeResult ||
      completeResult.success !== true
    ) {
      throw new Error("COVER_LETTER_SAVE_FAILED");
    }

    return jsonResponse({
      success: true,
      coverLetterId: completeResult.cover_letter_id,
      content,
      creditsUsed: 1,
      remaining: remainingCredits,
    });
  } catch (error) {
    console.error(
      "Cover letter generation failed:",
      getErrorMessage(error),
    );

    // ----------------------------------------------
    // Refund credit if generation or saving fails
    // ----------------------------------------------

    let refundedRemaining: number | null = null;

    if (creditDeducted) {
      const { data: refundData, error: refundError } =
        await supabase.rpc("refund_cover_letter_request", {
          p_request_id: requestId,
        });

      if (refundError) {
        console.error(
          "Credit refund RPC failed:",
          refundError.message,
        );
      } else {
        const refundResult = normalizeRpcResult(refundData);

        if (
          refundResult?.success === true &&
          typeof refundResult.remaining === "number"
        ) {
          refundedRemaining = refundResult.remaining;
        }
      }
    }

    const errorMessage = getErrorMessage(error);

    const safeError =
      errorMessage === "RESUME_NOT_FOUND" ||
      errorMessage === "INVALID_RESUME_PATH" ||
      errorMessage === "RESUME_DOWNLOAD_FAILED" ||
      errorMessage === "INVALID_RESUME_SIZE" ||
      errorMessage === "INVALID_RESUME_PDF" ||
      errorMessage === "COVER_LETTER_SAVE_FAILED"
        ? errorMessage
        : errorMessage === "AI_SERVICE_BUSY"
          ? "AI_SERVICE_BUSY"
          : "COVER_LETTER_GENERATION_FAILED";

    const isAiBusy = safeError === "AI_SERVICE_BUSY";

    return jsonResponse(
      {
        success: false,
        error: safeError,
        message:
          refundedRemaining !== null
            ? isAiBusy
              ? "The AI service is temporarily busy. Your Premium credit has been refunded. Please try again shortly."
              : "Generation failed. Your Premium credit has been refunded."
            : "We could not generate your cover letter. Please try again.",
        remaining: refundedRemaining,
      },
      isAiBusy ? 503 : 500,
    );
  }
});
