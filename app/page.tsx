import Link from "next/link";
import { Award, ArrowRight, Check, ExternalLink } from "lucide-react";
import { Navbar } from "@/components/Navbar";

const SAMPLE_CREDENTIALS = [
  {
    category: "Cloud",
    title: "AWS Certified Solutions Architect",
    issuer: "Amazon Web Services",
    issued: "2025-11-14",
  },
  {
    category: "Data and AI",
    title: "Google Cloud Digital Leader",
    issuer: "Google Cloud",
    issued: "2025-08-03",
  },
  {
    category: "Backend and DevOps",
    title: "Certified Kubernetes Administrator",
    issuer: "Cloud Native Computing Foundation",
    issued: "2025-04-19",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-paper text-ink font-sans">
      <Navbar />

      <main className="flex-1 flex flex-col">
        {/* Hero */}
        <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <h1 className="text-4xl sm:text-5xl font-bold text-ink tracking-tight leading-tight">
                One link for your verified credentials
              </h1>

              <p className="mt-4 text-base sm:text-lg text-ink-2 max-w-prose leading-relaxed">
                Replace cluttered resume URLs and PDF attachments with a single page
                recruiters can inspect and verify in seconds.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/signup"
                  className="bg-accent hover:bg-accent-hover text-accent-ink text-sm font-semibold px-6 py-3 rounded-control transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <span>Build your showcase</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/login"
                  className="text-sm font-semibold text-ink-2 hover:text-ink px-3 py-3 rounded-control transition-colors whitespace-nowrap"
                >
                  Sign in
                </Link>
              </div>
            </div>

            {/* Product Preview */}
            <div className="lg:col-span-6">
              <div
                aria-label="Example public credential page"
                className="bg-surface border border-rule rounded-panel p-6"
              >
                <div className="flex items-start justify-between gap-4 pb-5 border-b border-rule">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-card bg-accent text-accent-ink flex items-center justify-center font-bold text-base shrink-0">
                      PN
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-base text-ink truncate">Priya Nair</p>
                      <p className="text-xs text-ink-2 truncate">
                        Cloud and Security Engineer
                      </p>
                      <p className="text-xs text-muted truncate mt-0.5">
                        credfolio.app/priyanair
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold bg-accent-soft text-accent px-2.5 py-1 rounded-full shrink-0">
                    Example page
                  </span>
                </div>

                <ul className="divide-y divide-rule mt-2">
                  {SAMPLE_CREDENTIALS.map((item) => (
                    <li
                      key={item.title}
                      className="py-3.5 flex items-start justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-ink-2 mt-0.5">
                          {item.issuer}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Verified</span>
                        </span>
                        <p className="text-xs text-muted tabular-nums mt-0.5">
                          {item.issued}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="pt-3 mt-2 border-t border-rule flex items-center justify-between text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                    <span className="tabular-nums">3 credentials shown</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-ink-2 font-semibold">
                    <span>Direct verification</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="bg-surface border-t border-rule py-14 lg:py-16 flex-1">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl font-bold text-ink">
              Built to sit beside a resume
            </h2>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="border-t border-rule pt-4">
                <p className="text-xs font-semibold text-accent tabular-nums">Step 1</p>
                <h3 className="text-base font-bold text-ink mt-1.5">
                  Add certificates and badges
                </h3>
                <p className="text-sm text-ink-2 leading-relaxed mt-2">
                  Upload a PDF or image, or attach a verification link from Coursera,
                  AWS, Google, Credly, or your university.
                </p>
              </div>

              <div className="border-t border-rule pt-4">
                <p className="text-xs font-semibold text-accent tabular-nums">Step 2</p>
                <h3 className="text-base font-bold text-ink mt-1.5">
                  Control order and privacy
                </h3>
                <p className="text-sm text-ink-2 leading-relaxed mt-2">
                  Put your strongest credentials at the top and switch visibility between
                  public, unlisted, or private at any moment.
                </p>
              </div>

              <div className="border-t border-rule pt-4">
                <p className="text-xs font-semibold text-accent tabular-nums">Step 3</p>
                <h3 className="text-base font-bold text-ink mt-1.5">
                  Share one link or QR code
                </h3>
                <p className="text-sm text-ink-2 leading-relaxed mt-2">
                  Paste a single link into your resume header or export a crisp QR code
                  for printed portfolios and business cards.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-paper border-t border-rule py-8 text-xs text-muted">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-semibold text-ink">
            © {new Date().getFullYear()} CredFolio
          </span>
          <div className="flex items-center gap-6 font-semibold text-ink-2">
            <Link href="/login" className="hover:text-ink transition-colors">
              Sign in
            </Link>
            <Link href="/signup" className="hover:text-ink transition-colors">
              Create your link
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
