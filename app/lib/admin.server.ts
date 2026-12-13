
import { redirect } from "react-router";
import { createSupabaseServerClient } from "~/lib/supabase.server";

export async function requireAdmin(request: Request) {
  const { supabase, headers } =
    createSupabaseServerClient(request);

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw redirect("/auth?next=/admin", {
      headers,
    });
  }

  const { data: isAdmin, error: adminError } =
    await supabase.rpc("is_hammercv_admin");

  if (adminError) {
    console.error("Admin verification failed:", adminError.message);

    throw new Response("Unable to verify admin permissions.", {
      status: 500,
      headers,
    });
  }

  if (!isAdmin) {
    throw new Response("Forbidden: Admin access required.", {
      status: 403,
      headers,
    });
  }

  return {
    supabase,
    user,
    headers,
  };
}
