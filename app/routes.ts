
import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  // Homepage
  index("routes/home.tsx"),

  // Authentication
  route("/auth", "routes/auth.tsx"),

  // Help and Support
  route("/help", "routes/help.tsx"),

  // Resume Analysis
  route("/upload", "routes/upload.tsx"),
  route("/resume/:id", "routes/resume.tsx"),

  // Career Tools
  route("/improve-resume", "routes/improve-resume.tsx"),
  route("/jobs", "routes/jobs.tsx"),
  route("/jobs/tracker", "routes/job-tracker.tsx"),
  route("/make-resume", "routes/make-resume.tsx"),
  route("/cover-letter", "routes/cover-letter.tsx"),

  // Role-based Resume Pages
  route("/resumes/:role", "routes/resume-role.tsx"),

  // Admin Dashboard
  route("/admin", "routes/admin.tsx"),

  // Premium Subscription
  route("/premium", "routes/premium.tsx"),

  // Existing Route
  route("/wipe", "routes/wipe.tsx"),
] satisfies RouteConfig;
