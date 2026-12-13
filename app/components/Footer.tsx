
import { Link } from "react-router";

const Footer = () => {
  const socialLinks = [
    {
      name: "GitHub",
      short: "G",
      url: "https://github.com/letscodewithfaisal",
      hover: "hover:border-[#181717] hover:bg-[#181717] hover:text-white",
    },
    {
      name: "LinkedIn",
      short: "in",
      url: "https://www.linkedin.com/in/faisal-siddiqui-b42980228/",
     hover: "hover:border-[#0A66C2] hover:bg-[#0A66C2] hover:text-white",
    },
    {
      name: "X",
      short: "𝕏",
      url: "https://x.com/faisal4Sidd",
      hover: "hover:border-black hover:bg-black hover:text-white"    },
    {
      name: "Hashnode",
      short: "H",
      url: "https://hashnode.com/@faisalsiddiqui",
      hover: "hover:border-[#2962FF] hover:bg-[#2962FF] hover:text-white"    },
  ];

  const linkClass =
    "text-sm text-gray-400 transition-colors duration-200 hover:text-purple-300";

  return (
    <footer className="relative mt-20 overflow-hidden border-t border-white/8 bg-[#0b0912] text-white">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -top-40 left-0 h-72 w-72 rounded-full bg-purple-600/8 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-72 w-72 rounded-full bg-indigo-600/[0.07] blur-[110px]" />

      <div className="relative w-full px-5 py-14 sm:px-8 lg:px-12 xl:px-16">

        {/* Main footer content */}
        <div className="grid grid-cols-1 gap-12 border-b border-white/8 pb-12 lg:grid-cols-12 lg:gap-10">

          {/* Brand and About Me */}
          <div className="text-left lg:col-span-5">

            <Link to="/" className="inline-block">
              <h2 className="text-3xl font-extrabold tracking-tight text-gradient">
                HammerCV<span className="text-purple-400">.</span>
              </h2>
            </Link>

            <p className="mt-5 max-w-lg text-sm leading-7 text-gray-400">
              Make your next career move count. HammerCV combines AI-powered
              resume analysis, creation, and improvement tools to help you
              build a stronger resume and move forward with confidence.
            </p>

            {/* About the Developer */}
            <div className="mt-8 max-w-lg rounded-2xl border border-white/8 bg-white/2.5 p-5 transition-colors duration-300 hover:border-purple-500/20">

              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-purple-400" />
               
              </div>

            

              <a
                href="https://www.linkedin.com/in/faisal-siddiqui-b42980228/"
                target="_blank"
                rel="noopener noreferrer"
              >
                
              </a>
            </div>

            {/* Social links */}
            <div className="mt-7">
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-500">
                Find me online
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
                    className={`group flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/4 text-sm font-bold text-gray-400 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${social.hover}`}
                  >
                    <span className="transition-transform duration-300 group-hover:scale-110">
                      {social.short}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Navigation columns */}
          <div className="grid grid-cols-1 gap-10 text-left sm:grid-cols-3 lg:col-span-7 lg:pl-8 lg:pt-2">

            {/* Product */}
            <div className="min-w-0">
              <h3 className="mb-6 text-sm font-semibold text-white">
                Product
              </h3>

              <ul className="space-y-4">
                <li><Link to="/" className={linkClass}>Home</Link></li>
                <li><Link to="/upload" className={linkClass}>Upload Resume</Link></li>
                <li><Link to="/premium" className={linkClass}>Premium</Link></li>
                <li><a href="/#features" className={linkClass}>Features</a></li>
                <li><a href="/#how-it-works" className={linkClass}>How It Works</a></li>
              </ul>
            </div>

            {/* Resources */}
            <div className="min-w-0">
              <h3 className="mb-6 text-sm font-semibold text-white">
                Resources
              </h3>

              <ul className="space-y-4">
                <li><a href="/#about" className={linkClass}>About HammerCV</a></li>
                <li><a href="/#faqs" className={linkClass}>FAQs</a></li>
                <li>
                  <a href="mailto:feedback@nextcv.app" className={linkClass}>
                    Feedback
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/letscodewithfaisal"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    Developer
                  </a>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div className="min-w-0">
              <h3 className="mb-6 text-sm font-semibold text-white">
                Legal
              </h3>

              <ul className="space-y-4">
                <li><Link to="/privacy" className={linkClass}>Privacy Policy</Link></li>
                <li><Link to="/terms" className={linkClass}>Terms & Conditions</Link></li>
                <li><Link to="/ai-disclaimer" className={linkClass}>AI Disclaimer</Link></li>
              </ul>
            </div>

          </div>
        </div>

        {/* Technology section */}
        <div className="flex flex-col gap-5 border-b border-white/8 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-white">
              Crafted with modern technology
            </p>

            <p className="mt-2 text-xs text-gray-500">
              React <span className="px-1.5 text-purple-400">·</span>
              TypeScript <span className="px-1.5 text-purple-400">·</span>
              Tailwind CSS <span className="px-1.5 text-purple-400">·</span>
              Supabase
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-full border border-purple-500/15 bg-purple-500/6px-4 py-2 text-xs font-medium text-purple-300 sm:self-auto">
            <span>✦</span>
            AI powered by Google Gemini
          </div>
        </div>

        {/* Copyright */}
        <div className="flex flex-col gap-3 pt-6 text-left sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} HammerCV. All rights reserved.
          </p>

          <p className="text-xs text-gray-500">
            Made with <span className="text-red-400">♥</span> by{" "}
            <a
              href="https://www.linkedin.com/in/faisal-siddiqui-b42980228/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-purple-300"
            >
              Faisal
            </a>
          </p>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
