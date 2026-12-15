
import { Link } from "react-router";

const Footer = () => {
  const socialLinks = [
    {
      name: "GitHub",
      short: "GH",
      url: "https://github.com/letscodewithfaisal",
      color: "hover:bg-[#181717] hover:border-[#181717]",
    },
    {
      name: "LinkedIn",
      short: "in",
      url: "https://www.linkedin.com/in/faisal-siddiqui-b42980228/",
      color: "hover:bg-[#0A66C2] hover:border-[#0A66C2]",
    },
    {
      name: "X",
      short: "𝕏",
      url: "https://x.com/faisal4Sidd",
      color: "hover:bg-black hover:border-black",
    },
    {
      name: "Hashnode",
      short: "H",
      url: "https://hashnode.com/@faisalsiddiqui",
      color: "hover:bg-[#2962FF] hover:border-[#2962FF]",
    },
  ];

  const linkClass =
    "group inline-flex items-center gap-2 text-sm text-gray-400 transition-all duration-300 hover:translate-x-1 hover:text-purple-300";

  const supportEmail = "tp17196@gmail.com";

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer className="relative mt-20 overflow-hidden border-t border-white/10 bg-[#090713] text-white">

      {/* Background glow effects */}
      <div className="pointer-events-none absolute -top-40 left-[5%] h-80 w-80 rounded-full bg-purple-600/15 blur-[120px]" />
      <div className="pointer-events-none absolute right-[5%] top-20 h-72 w-72 rounded-full bg-blue-600/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 left-[40%] h-72 w-72 rounded-full bg-indigo-600/10 blur-[120px]" />

      <div className="relative w-full px-5 py-14 sm:px-8 sm:py-16 lg:px-12 xl:px-16">

        {/* Top section */}
        <div className="grid grid-cols-1 gap-12 border-b border-white/10 pb-12 lg:grid-cols-12 lg:gap-10">

          {/* Brand */}
          <div className="lg:col-span-4">

            <Link to="/" className="group inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-violet-500 to-blue-600 text-xl font-black text-white shadow-lg shadow-purple-500/20 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
                H
              </div>

              <div>
                <h2 className="text-3xl font-extrabold tracking-tight">
                  HammerCV<span className="text-purple-400">.</span>
                </h2>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-gray-500">
                  Build your next chapter
                </p>
              </div>
            </Link>

            <p className="mt-6 max-w-md text-sm leading-7 text-gray-400">
              Make your next career move count. HammerCV combines AI-powered
              resume analysis, creation, and improvement tools to help you
              build a stronger resume and move forward with confidence.
            </p>

            {/* Developer card */}
            <a
              href="https://www.linkedin.com/in/faisal-siddiqui-b42980228/"
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-7 flex max-w-md items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-4 transition-all duration-300 hover:border-purple-500/40 hover:bg-purple-500/6"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-purple-500/20 to-blue-500/20 text-lg text-purple-300">
                ✦
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                  Crafted by
                </p>
                <p className="mt-1 text-sm font-semibold text-white transition-colors group-hover:text-purple-300">
                  Faisal Siddiqui
                </p>
              </div>

              <span className="text-gray-500 transition-all group-hover:translate-x-1 group-hover:text-purple-300">
                ↗
              </span>
            </a>

            {/* Social links */}
            <div className="mt-8">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">
                Connect with me
              </p>

              <div className="flex flex-wrap gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    title={social.name}
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/4 text-sm font-bold text-gray-400 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:text-white hover:shadow-lg ${social.color}`}
                  >
                    {social.short}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Navigation columns */}
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-4 lg:gap-8 lg:pl-8 lg:pt-2">

            {/* Product */}
            <div>
              <h3 className="mb-6 text-sm font-bold text-white">
                Product
              </h3>

              <ul className="space-y-4">
                <li>
                  <Link to="/upload" className={linkClass}>
                    <span>Resume Analyze</span>
                  </Link>
                </li>
                <li>
                  <Link to="/improve-resume" className={linkClass}>
                    <span>Improve Resume</span>
                  </Link>
                </li>
                <li>
                  <Link to="/make-resume" className={linkClass}>
                    <span>Build Resume</span>
                  </Link>
                </li>
                <li>
                  <Link to="/cover-letter" className={linkClass}>
                    <span>Cover Letter</span>
                  </Link>
                </li>
                <li>
                  <Link to="/jobs" className={linkClass}>
                    <span>Find Jobs</span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Explore */}
            <div>
              <h3 className="mb-6 text-sm font-bold text-white">
                Explore
              </h3>

              <ul className="space-y-4">
                <li>
                  <Link to="/" className={linkClass}>
                    <span>Home</span>
                  </Link>
                </li>
                <li>
                  <a href="/#features" className={linkClass}>
                    <span>Features</span>
                  </a>
                </li>
                <li>
                  <a href="/#how-it-works" className={linkClass}>
                    <span>How It Works</span>
                  </a>
                </li>
                <li>
                  <a href="/#about" className={linkClass}>
                    <span>About HammerCV</span>
                  </a>
                </li>
                <li>
                  <a href="/#faqs" className={linkClass}>
                    <span>FAQs</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* Account */}
            <div>
              <h3 className="mb-6 text-sm font-bold text-white">
                Account
              </h3>

              <ul className="space-y-4">
                <li>
                  <Link to="/premium" className={linkClass}>
                    <span>Membership Plans</span>
                  </Link>
                </li>
                <li>
                  <Link to="/help" className={linkClass}>
                    <span>Help & Contact</span>
                  </Link>
                </li>
                <li>
                  <a
                    href={`mailto:${supportEmail}?subject=HammerCV%20Account%20Support`}
                    className={linkClass}
                  >
                    <span>Account Support</span>
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${supportEmail}?subject=HammerCV%20Feedback`}
                    className={linkClass}
                  >
                    <span>Send Feedback</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* Legal & Support */}
            <div>
              <h3 className="mb-6 text-sm font-bold text-white">
                Legal & Support
              </h3>

              <ul className="space-y-4">
                <li>
                  <Link to="/legal" className={linkClass}>
                    <span>Legal Centre</span>
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className={linkClass}>
                    <span>Privacy Policy</span>
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className={linkClass}>
                    <span>Terms & Conditions</span>
                  </Link>
                </li>
                <li>
                  <Link to="/refund-policy" className={linkClass}>
                    <span>Refund & Cancellation</span>
                  </Link>
                </li>
                <li>
                  <Link to="/ai-disclaimer" className={linkClass}>
                    <span>AI & Resume Disclaimer</span>
                  </Link>
                </li>
                <li>
                  <Link to="/cookies" className={linkClass}>
                    <span>Cookie Policy</span>
                  </Link>
                </li>
                <li>
                  <Link to="/help" className={linkClass}>
                    <span>Help & Contact</span>
                  </Link>
                </li>
              </ul>
            </div>

          </div>
        </div>

        {/* Technology section */}
        <div className="flex flex-col gap-7 border-b border-white/10 py-9 lg:flex-row lg:items-center lg:justify-between">

          <div>
            <p className="text-sm font-bold text-white">
              Built with modern technology
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Powerful tools working together to create a better career experience.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {["React", "TypeScript", "Tailwind CSS", "Supabase", "Google Gemini"].map(
                (tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-white/10 bg-white/4 px-3 py-1.5 text-xs font-medium text-gray-400 transition-colors hover:border-purple-500/30 hover:text-purple-300"
                  >
                    {tech}
                  </span>
                )
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 self-start rounded-2xl border border-purple-500/20 bg-purple-500/[0.07] px-5 py-4 lg:self-center">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/15 text-lg text-purple-300">
              ✦
            </span>

            <div>
              <p className="text-sm font-semibold text-white">
                AI Powered
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Powered by Google Gemini
              </p>
            </div>
          </div>
        </div>

        {/* Bottom section */}
        <div className="flex flex-col gap-5 pt-7 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <p className="text-xs text-gray-500">
              © {new Date().getFullYear()} HammerCV. All rights reserved.
            </p>

            <p className="mt-2 text-xs text-gray-600">
              Made with <span className="text-red-400">♥</span> by{" "}
              <a
                href="https://www.linkedin.com/in/faisal-siddiqui-b42980228/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-gray-400 transition-colors hover:text-purple-300"
              >
                Faisal
              </a>
            </p>
          </div>

          {/* Back to Top */}
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
            className="group inline-flex items-center gap-3 self-start rounded-xl border border-purple-500/30 bg-linear-to-r from-purple-500/10 to-blue-500/10 px-5 py-3 text-sm font-semibold text-purple-300 shadow-lg shadow-purple-950/10 transition-all duration-300 hover:-translate-y-1 hover:border-purple-400/60 hover:from-purple-500/20 hover:to-blue-500/20 hover:text-white hover:shadow-purple-500/10 sm:self-auto"
          >
            <span>Back to Top</span>
            <span className="text-lg transition-transform duration-300 group-hover:-translate-y-1">
              ↑
            </span>
          </button>

        </div>
      </div>
    </footer>
  );
};

export default Footer;
