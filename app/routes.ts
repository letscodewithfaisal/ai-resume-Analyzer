
import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),

  // Authentication
  route("/auth", "routes/auth.tsx"),
  route("/login", "routes/auth.tsx", { id: "login" }),
  route("/signup", "routes/auth.tsx", { id: "signup" }),

  // Help and account
  route("/help", "routes/help.tsx"),
  route("/account", "routes/profile.tsx"),

  // Resume tools
  route("/upload", "routes/upload.tsx"),
  route("/resume/:id", "routes/resume.tsx"),
  route("/improve-resume", "routes/improve-resume.tsx"),
  route("/make-resume", "routes/make-resume.tsx"),
  route("/resumes/:role", "routes/resume-role.tsx"),

  // Jobs
  route("/jobs", "routes/jobs.tsx"),
  route("/jobs/tracker", "routes/job-tracker.tsx"),

  // Cover letter
  route("/cover-letter", "routes/cover-letter.tsx"),

  // Membership and administration
  route("/admin", "routes/admin.tsx"),
  route("/premium", "routes/premium.tsx"),

  // Legal pages
  route("/legal", "routes/legal.tsx"),
  route("/privacy", "routes/privacy.tsx"),
  route("/terms", "routes/terms.tsx"),
  route("/refund-policy", "routes/refund-policy.tsx"),
  route("/ai-disclaimer", "routes/ai-disclaimer.tsx"),
  route("/cookies", "routes/cookies.tsx"),

  // Other
  route("/wipe", "routes/wipe.tsx"),
] satisfies RouteConfig;
