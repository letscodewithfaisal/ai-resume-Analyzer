
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import Footer from "~/components/Footer";
import "./app.css";

export const links: Route.LinksFunction = () => [
  
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];
export const meta: Route.MetaFunction = () => [
  {
    title: "HammerCV | AI Resume Builder & Career Workspace",
  },
  {
    name: "description",
    content:
      "Build professional resumes, check ATS compatibility, improve your CV with AI, and generate tailored cover letters with HammerCV.",
  },
  {
    property: "og:type",
    content: "website",
  },
  {
    property: "og:site_name",
    content: "HammerCV",
  },
  {
    property: "og:title",
    content: "HammerCV | AI Resume Builder & Career Workspace",
  },
  {
    property: "og:description",
    content:
      "Build better resumes, improve your CV with AI, and prepare stronger job applications with HammerCV.",
  },
  {
    property: "og:url",
    content: "https://hammercv.vercel.app/",
  },
  {
    name: "twitter:card",
    content: "summary",
  },
  {
    name: "twitter:title",
    content: "HammerCV | AI Resume Builder",
  },
  {
    name: "twitter:description",
    content:
      "Your AI-powered career workspace for resume building, ATS analysis, and cover letters.",
  },
];
export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      
<head>
  <meta charSet="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />



{/* Google Analytics 4 */}
<script
  async
  src="https://www.googletagmanager.com/gtag/js?id=G-8YBMHKE3W3"
/>
<script
  dangerouslySetInnerHTML={{
    __html: `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-8YBMHKE3W3');
    `,
  }}
/>


  {/* Google Search Console Verification */}
  <meta
    name="google-site-verification"
    content="r0A2z_KhbWwTdYYpd5WVQlSB5FFakF6k0n0UNRVshhk"
  />

  <Meta />
  <Links />




        {/* Initialize saved theme before the page renders */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                try {
                  const savedTheme = localStorage.getItem("hammercv-theme");
                  document.documentElement.dataset.theme =
                    savedTheme === "dark" ? "dark" : "light";
                } catch (error) {
                  document.documentElement.dataset.theme = "light";
                }
              })();
            `,
          }}
        />
      </head>

      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <>
      <Outlet />
      <Footer />
    </>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
