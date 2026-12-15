import { createClient } from "npm:@supabase/supabase-js@2";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function throwIfError(error: { message?: string } | null, operation: string) {
  if (error) {
    console.error(`${operation} failed:`, error.message ?? error);
    throw new Error(operation);
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return jsonResponse({ error: "You must be signed in to delete your account." }, 401);
    }

    const { confirmation } = await req.json();
    if (confirmation !== "DELETE") {
      return jsonResponse({ error: "The deletion confirmation was not valid." }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      console.error("Delete-account function is missing required Supabase environment variables.");
      return jsonResponse({ error: "Account deletion is not configured correctly. Please contact support." }, 500);
    }

    const token = authorization.slice("Bearer ".length);
    const authClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    if (authError || !authData.user) {
      return jsonResponse({ error: "Your session is invalid or expired. Please sign in again." }, 401);
    }

    // Never accept a user ID from the browser. The verified JWT determines the account.
    const userId = authData.user.id;
    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Administrator accounts are not allowed to delete themselves.
    const { data: adminRecord, error: adminCheckError } = await admin
      .from("app_admins")
      .select("user_id")
      .eq("user_id", userId)
      .limit(1)
      .maybeSingle();

    if (adminCheckError) {
      throwIfError(adminCheckError, "Administrator check");
    }

    if (adminRecord) {
      return jsonResponse({ error: "Administrator accounts cannot be deleted through self-service. Please contact the system owner." }, 403);
    }

    // Recursively collect every object in this user's private resumes folder,
    // including previews that may not be referenced by a resumes table row.
    const bucket = admin.storage.from("resumes");
    const storagePaths: string[] = [];

    const collectFolder = async (folderPath: string): Promise<void> => {
      if (folderPath !== userId && !folderPath.startsWith(`${userId}/`)) {
        throw new Error("Invalid storage folder path");
      }

      const pageSize = 1000;
      let offset = 0;

      while (true) {
        const { data: entries, error: listError } = await bucket.list(folderPath, {
          limit: pageSize,
          offset,
          sortBy: { column: "name", order: "asc" },
        });

        throwIfError(listError, "Storage listing");
        if (!entries || entries.length === 0) break;

        for (const entry of entries) {
          // Storage list entries are one path segment. Reject unsafe names.
          if (!entry.name || entry.name === "." || entry.name === ".." || entry.name.includes("/")) {
            continue;
          }

          const entryPath = `${folderPath}/${entry.name}`;
          if (!entryPath.startsWith(`${userId}/`)) continue;

          if (entry.id === null) {
            await collectFolder(entryPath);
          } else {
            storagePaths.push(entryPath);
          }
        }

        if (entries.length < pageSize) break;
        offset += pageSize;
      }
    };

    await collectFolder(userId);

    // Remove in manageable batches. If Storage cleanup fails, database and Auth
    // deletion are not started, so the user can safely retry the operation.
    for (let index = 0; index < storagePaths.length; index += 100) {
      const batch = storagePaths.slice(index, index + 100);
      const { error: removeError } = await bucket.remove(batch);
      throwIfError(removeError, "Storage cleanup");
    }

    // Delete personal content only. Financial and administrator audit records
    // are intentionally retained according to the account-deletion policy.
    const personalTables = [
      "resume_improvement_requests",
      "resume_improvements",
      "cover_letters",
      "resumes",
      "user_credits",
      "free_premium_claims",
    ];

    for (const table of personalTables) {
      const { error: deleteError } = await admin
        .from(table)
        .delete()
        .eq("user_id", userId);
      throwIfError(deleteError, `Deleting ${table}`);
    }

    // Keep credit_transactions, premium_credit_transactions,
    // premium_payment_requests, and admin_activity_logs.
    const { error: authDeleteError } = await admin.auth.admin.deleteUser(userId);
    throwIfError(authDeleteError, "Auth user deletion");

    return jsonResponse({ success: true, message: "Your HammerCV account has been deleted." });
  } catch (error) {
    console.error("Account deletion error:", error);
    return jsonResponse({
      error: error instanceof Error
        ? `Account deletion could not be completed (${error.message}). Please retry or contact support if the problem continues.`
        : "Account deletion could not be completed. Please retry or contact support if the problem continues.",
    }, 500);
  }
});
