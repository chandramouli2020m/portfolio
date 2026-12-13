import React, { useEffect, useState } from 'react';
import { ArrowLeft, Download, ExternalLink, FileText, Printer } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  fetchPortfolio,
  loadCachedPortfolio,
  subscribePortfolioUpdates,
} from '../lib/portfolioStore.js';

const RESUME_MARKDOWN = `# CHANDRA MOULI K A
Bengaluru, IN 560100 | lathish2020m@gmail.com | mchandrabtech25@stu.alliance.edu.in | github.com/chandramouli2020m | linkedin.com/in/chandra-mouli-k-a-680942357

## PROFESSIONAL SUMMARY
Driven Computer Science and Engineering undergraduate at Alliance University with a strong foundation in local-first software architecture, distributed systems fundamentals, cryptographic security, and backend engineering. Experienced in bridging theoretical computer science—graph algorithms, deterministic priority scheduling, and consensus protocols—with hands-on IoT, CAD modeling, and student-led technical initiatives.

## EDUCATION
**ALLIANCE UNIVERSITY** *(2025 – 2029)*
B.Tech in Computer Science & Engineering — Alliance School of Advanced Computing, Bengaluru, India
- **CGPA:** 8.5 / 10.0 | **Semester I SGPA:** 8.0 / 10.0 | **Semester II SGPA:** 9.0 / 10.0
- **Core Coursework:** Data Structures [E1CSA25479] (Alliance University); Discrete Math for Computer Science – Algorithms & Recursion (HKUST); Object Oriented Programming in Java (UC San Diego)

**ST. FRANCIS COMPOSITE PU COLLEGE** *(2023 – 2025)*
PUC (Class 12) — Bengaluru, India

## SKILLS
- **Programming Languages:** C, C++, Python, Java, MATLAB
- **Frameworks & Backend:** FastAPI, Uvicorn, Jetpack Compose, React (Vite), Node.js, Express, JDBC, Servlets, JSP, MySQL
- **Systems, Networking & Security:** Arduino UNO, Raspberry Pi (Python), Dijkstra Graph Routing, Priority Scheduling, Distributed Systems (MapReduce, Gossip, P2P/DHTs, Paxos), Cryptography (AES/DES, MACs, Diffie-Hellman, RSA)
- **Design & Modeling:** Autodesk Inventor (Shape Optimization), Blender

## TECHNICAL & RESEARCH PROJECTS
- **Optimal Network Routing Model (MATLAB, Graph Algorithms)** *(Sep – Oct 2026)*
  Implemented Dijkstra's shortest-path routing algorithm on weighted topologies in MATLAB with dynamic link-failure testing to evaluate network convergence and fault tolerance.
- **Intelligent EV Charging Slot Assignment Engine (C++, Priority Scheduling)** *(Oct 2026)*
  Engineered a deterministic C++ scheduling engine allocating EV charging slots by combining emergency/commercial vehicle tiers with real-time battery state-of-charge (SoC) levels.
- **AI-Based Fake Identity & Document Screening System (SIH 2026 | SIH26188)** *(Sep 2026)*
  Architected a multi-stage automated document screening pipeline (Idea ID: 163136) to detect forged or altered identity credentials prior to downstream authentication.

## EXPERIENCE, HACKATHONS & VOLUNTEERING
- **STHIRA 2026 — Finalist (Oct 2026):** Co-developed *Urban Waste for Urban Soil (Technosols)* with teammate Shreyas M H (Team URBAN WASTE AS URBAN SOIL); advanced through semi-finals to the Finale at Bangalore International Centre, Domlur.
- **Adobe National Hackathon 2026 — Round 1 Participant (2026):** Competed in Round 1 centered on generative AI workflows and brand visibility.
- **Alliance One & Campus Volunteering:** Active management and organizing team member planning and executing daily campus operations, workshops, and technical events.
- **Viksit Bharat Young Leaders Dialogue (MY Bharat) (Nov 2025):** Authored and submitted a policy and innovation essay for Stage 2 of the VBYLD 2026 initiative.

## CERTIFICATIONS (COURSERA)
- **Cryptography I — Stanford University:** Mastered symmetric/public-key encryption, message integrity (MACs), authenticated encryption, and Diffie-Hellman key exchange.
- **Cloud Computing Concepts, Part 1 — UIUC:** Studied distributed algorithms, MapReduce, gossip protocols, P2P/DHTs, key-value stores, and Paxos consensus with C++ implementations.
- **Hardware & Semiconductor Foundations:** Completed *Interfacing with the Arduino* (UC Irvine), *Raspberry Pi Platform & Python* (UC Irvine), and *Semiconductor Characterization* (ASU) for embedded hardware integration.

## LANGUAGES
- **English:** Bilingual or Proficient (C2)
- **Tamil:** Bilingual or Proficient (C2)
- **Kannada:** Bilingual or Proficient (C2)
- **Telugu:** Advanced (C1)
`;

export default function ResumePage() {
  const [data, setData] = useState(() => loadCachedPortfolio());

  useEffect(() => {
    let active = true;
    fetchPortfolio().then((fresh) => {
      if (active && fresh) setData(fresh);
    });
    const unsubscribe = subscribePortfolioUpdates((updated) => {
      if (active && updated) setData(updated);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const resumePdfUrl = (data?.profile?.resumePdfUrl || '').trim();
  const resumePdfName =
    (data?.profile?.resumePdfName || '').trim() || 'Chandra_Mouli_KA_Resume.pdf';

  function downloadMarkdownResume() {
    const blob = new Blob([RESUME_MARKDOWN], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Chandra_Mouli_KA_Resume.md';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 print:bg-white">
      <div className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md print:hidden">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Portfolio
          </Link>

          <div className="flex items-center gap-2">
            <span className="hidden font-mono text-xs font-semibold text-slate-500 sm:inline">
              Resume
            </span>

            {resumePdfUrl ? (
              <>
                <a
                  href={resumePdfUrl}
                  download={resumePdfName}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </a>
                <a
                  href={resumePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-600"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open PDF
                </a>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={downloadMarkdownResume}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download .MD
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-600"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / Save PDF
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {resumePdfUrl ? (
        <div className="mx-auto my-6 max-w-5xl px-4">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
              <div className="flex items-center gap-2 font-medium text-slate-800">
                <FileText className="h-4 w-4 text-blue-600" />
                <span>{resumePdfName}</span>
              </div>
              <a
                href={resumePdfUrl}
                download={resumePdfName}
                className="font-semibold text-blue-600 hover:underline"
              >
                Download Resume PDF
              </a>
            </div>
            <iframe
              src={resumePdfUrl}
              title="Resume PDF"
              className="h-[82vh] w-full border-0 bg-slate-100"
            />
          </div>
        </div>
      ) : (
        <article className="mx-auto my-8 max-w-[210mm] rounded-xl border border-slate-200 bg-white p-8 shadow-lg sm:p-11 print:my-0 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
          <header className="pb-3">
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950">
              CHANDRA MOULI K A
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
              Bengaluru, IN 560100 |{' '}
              <a
                href="mailto:lathish2020m@gmail.com"
                className="hover:text-blue-700 hover:underline"
              >
                lathish2020m@gmail.com
              </a>{' '}
              |{' '}
              <a
                href="mailto:mchandrabtech25@stu.alliance.edu.in"
                className="hover:text-blue-700 hover:underline"
              >
                mchandrabtech25@stu.alliance.edu.in
              </a>{' '}
              |{' '}
              <a
                href="https://github.com/chandramouli2020m"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-blue-700 hover:underline"
              >
                github.com/chandramouli2020m
              </a>{' '}
              |{' '}
              <a
                href="https://www.linkedin.com/in/chandra-mouli-k-a-680942357/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-blue-700 hover:underline"
              >
                linkedin.com/in/chandra-mouli-k-a-680942357
              </a>
            </p>
          </header>

          <section className="mt-3">
            <h2 className="break-after-avoid border-b border-slate-900 pb-1 text-xs font-bold uppercase tracking-wider text-slate-950">
              Professional Summary
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-800">
              Driven Computer Science and Engineering undergraduate at Alliance
              University with a strong foundation in local-first software
              architecture, distributed systems fundamentals, cryptographic
              security, and backend engineering. Experienced in bridging
              theoretical computer science—graph algorithms, deterministic priority
              scheduling, and consensus protocols—with hands-on IoT, CAD modeling,
              and student-led technical initiatives.
            </p>
          </section>

          <section className="mt-4">
            <h2 className="break-after-avoid border-b border-slate-900 pb-1 text-xs font-bold uppercase tracking-wider text-slate-950">
              Education
            </h2>

            <div className="mt-2 space-y-2.5">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-bold uppercase text-slate-950">
                    ALLIANCE UNIVERSITY
                  </p>
                  <span className="text-xs font-semibold text-slate-900">
                    2025 – 2029
                  </span>
                </div>
                <p className="text-xs text-slate-800">
                  B.Tech in Computer Science &amp; Engineering — Alliance School of
                  Advanced Computing, Bengaluru, India
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs leading-snug text-slate-800">
                  <li>
                    <span className="font-semibold">CGPA:</span> 8.5 / 10.0 |{' '}
                    <span className="font-semibold">Semester I SGPA:</span> 8.0 /
                    10.0 |{' '}
                    <span className="font-semibold">Semester II SGPA:</span> 9.0 /
                    10.0
                  </li>
                  <li>
                    <span className="font-semibold">Core Coursework:</span> Data
                    Structures [E1CSA25479] (Alliance University); Discrete Math for
                    Computer Science – Algorithms &amp; Recursion (HKUST); Object
                    Oriented Programming in Java (UC San Diego)
                  </li>
                </ul>
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-bold uppercase text-slate-950">
                    ST. FRANCIS COMPOSITE PU COLLEGE
                  </p>
                  <span className="text-xs font-semibold text-slate-900">
                    2023 – 2025
                  </span>
                </div>
                <p className="text-xs text-slate-800">
                  PUC (Class 12) — Bengaluru, India
                </p>
              </div>
            </div>
          </section>

          <section className="mt-4">
            <h2 className="break-after-avoid border-b border-slate-900 pb-1 text-xs font-bold uppercase tracking-wider text-slate-950">
              Skills
            </h2>
            <div className="mt-2 space-y-1 text-xs leading-snug text-slate-800">
              <p>
                <span className="font-bold text-slate-950">
                  Programming Languages:
                </span>{' '}
                C, C++, Python, Java, MATLAB
              </p>
              <p>
                <span className="font-bold text-slate-950">
                  Frameworks &amp; Backend:
                </span>{' '}
                FastAPI, Uvicorn, Jetpack Compose, React (Vite), Node.js, Express,
                JDBC, Servlets, JSP, MySQL
              </p>
              <p>
                <span className="font-bold text-slate-950">
                  Systems, Networking &amp; Security:
                </span>{' '}
                Arduino UNO, Raspberry Pi (Python), Dijkstra Graph Routing,
                Priority Scheduling, Distributed Systems (MapReduce, Gossip,
                P2P/DHTs, Paxos), Cryptography (AES/DES, MACs, Diffie-Hellman, RSA)
              </p>
              <p>
                <span className="font-bold text-slate-950">
                  Design &amp; Modeling:
                </span>{' '}
                Autodesk Inventor (Shape Optimization), Blender
              </p>
            </div>
          </section>

          <section className="mt-4">
            <h2 className="break-after-avoid border-b border-slate-900 pb-1 text-xs font-bold uppercase tracking-wider text-slate-950">
              Technical &amp; Research Projects
            </h2>
            <div className="mt-2 space-y-2.5 text-xs leading-snug text-slate-800">
              <div className="break-inside-avoid">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-bold text-slate-950">
                    Optimal Network Routing Model (MATLAB, Graph Algorithms)
                  </p>
                  <span className="shrink-0 font-semibold text-slate-900">
                    Sep – Oct 2026
                  </span>
                </div>
                <ul className="mt-0.5 list-disc pl-5">
                  <li>
                    Implemented Dijkstra&apos;s shortest-path routing algorithm on
                    weighted topologies in MATLAB with dynamic link-failure testing
                    to evaluate network convergence and fault tolerance.
                  </li>
                </ul>
              </div>

              <div className="break-inside-avoid">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-bold text-slate-950">
                    Intelligent EV Charging Slot Assignment Engine (C++, Priority
                    Scheduling)
                  </p>
                  <span className="shrink-0 font-semibold text-slate-900">
                    Oct 2026
                  </span>
                </div>
                <ul className="mt-0.5 list-disc pl-5">
                  <li>
                    Engineered a deterministic C++ scheduling engine allocating EV
                    charging slots by combining emergency/commercial vehicle tiers
                    with real-time battery state-of-charge (SoC) levels.
                  </li>
                </ul>
              </div>

              <div className="break-inside-avoid">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-bold text-slate-950">
                    AI-Based Fake Identity &amp; Document Screening System (SIH
                    2026 | SIH26188)
                  </p>
                  <span className="shrink-0 font-semibold text-slate-900">
                    Sep 2026
                  </span>
                </div>
                <ul className="mt-0.5 list-disc pl-5">
                  <li>
                    Architected a multi-stage automated document screening
                    pipeline (Idea ID: 163136) to detect forged or altered
                    identity credentials prior to downstream authentication.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <section className="mt-4">
            <h2 className="break-after-avoid border-b border-slate-900 pb-1 text-xs font-bold uppercase tracking-wider text-slate-950">
              Experience, Hackathons &amp; Volunteering
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-snug text-slate-800">
              <li>
                <span className="font-bold text-slate-950">
                  STHIRA 2026 — Finalist (Oct 2026):
                </span>{' '}
                Co-developed <em>Urban Waste for Urban Soil (Technosols)</em> with
                teammate Shreyas M H (Team URBAN WASTE AS URBAN SOIL); advanced
                through semi-finals to the Finale at Bangalore International
                Centre, Domlur.
              </li>
              <li>
                <span className="font-bold text-slate-950">
                  Adobe National Hackathon 2026 — Round 1 Participant (2026):
                </span>{' '}
                Competed in Round 1 centered on generative AI workflows and brand
                visibility.
              </li>
              <li>
                <span className="font-bold text-slate-950">
                  Alliance One &amp; Campus Volunteering:
                </span>{' '}
                Active management and organizing team member planning and
                executing daily campus operations, workshops, and technical
                events.
              </li>
              <li>
                <span className="font-bold text-slate-950">
                  Viksit Bharat Young Leaders Dialogue (MY Bharat) (Nov 2025):
                </span>{' '}
                Authored and submitted a policy and innovation essay for Stage 2
                of the VBYLD 2026 initiative.
              </li>
            </ul>
          </section>

          <section className="mt-4">
            <h2 className="break-after-avoid border-b border-slate-900 pb-1 text-xs font-bold uppercase tracking-wider text-slate-950">
              Certifications (Coursera)
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-snug text-slate-800">
              <li>
                <span className="font-bold text-slate-950">
                  Cryptography I — Stanford University:
                </span>{' '}
                Mastered symmetric/public-key encryption, message integrity
                (MACs), authenticated encryption, and Diffie-Hellman key exchange.
              </li>
              <li>
                <span className="font-bold text-slate-950">
                  Cloud Computing Concepts, Part 1 — UIUC:
                </span>{' '}
                Studied distributed algorithms, MapReduce, gossip protocols,
                P2P/DHTs, key-value stores, and Paxos consensus with C++
                implementations.
              </li>
              <li>
                <span className="font-bold text-slate-950">
                  Hardware &amp; Semiconductor Foundations:
                </span>{' '}
                Completed <em>Interfacing with the Arduino</em> (UC Irvine),{' '}
                <em>Raspberry Pi Platform &amp; Python</em> (UC Irvine), and{' '}
                <em>Semiconductor Characterization</em> (ASU) for embedded
                hardware integration.
              </li>
            </ul>
          </section>

          <section className="mt-4">
            <h2 className="break-after-avoid border-b border-slate-900 pb-1 text-xs font-bold uppercase tracking-wider text-slate-950">
              Languages
            </h2>
            <div className="mt-2 grid grid-cols-1 gap-1 text-xs text-slate-800 sm:grid-cols-2">
              <p>
                • <span className="font-bold text-slate-950">English:</span>{' '}
                Bilingual or Proficient (C2)
              </p>
              <p>
                • <span className="font-bold text-slate-950">Tamil:</span>{' '}
                Bilingual or Proficient (C2)
              </p>
              <p>
                • <span className="font-bold text-slate-950">Kannada:</span>{' '}
                Bilingual or Proficient (C2)
              </p>
              <p>
                • <span className="font-bold text-slate-950">Telugu:</span>{' '}
                Advanced (C1)
              </p>
            </div>
          </section>

          <footer className="mt-6 flex items-center justify-between border-t border-slate-200 pt-3 text-[11px] text-slate-500">
            <span>Chandra Mouli K A — Resume</span>
            <span>Bengaluru, India</span>
          </footer>
        </article>
      )}
    </div>
  );
}
