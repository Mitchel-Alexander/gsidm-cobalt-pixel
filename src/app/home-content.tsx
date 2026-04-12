"use client";

import Link from "next/link";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/animate";
import { CellularCanvas } from "@/components/cellular-canvas";

const sections = [
  {
    title: "Start Here",
    description: "New to digital minds? A quick orientation to the field, what it covers, and how to use this guide.",
    href: "/start-here",
  },
  {
    title: "Research Areas",
    description: "Explore the key questions driving digital minds research, from AI consciousness to welfare and policy.",
    href: "/research-areas",
  },
  {
    title: "Open Questions",
    description: "36 consolidated questions synthesised from 10 published research agendas, with suggested reading and sources.",
    href: "/open-questions",
  },
  {
    title: "Pathways",
    description: "Find your way into the field, whether you come from philosophy, neuroscience, computer science, or beyond.",
    href: "/pathways",
  },
  {
    title: "Events",
    description: "Conferences, workshops, fellowships, and programmes happening across the digital minds community.",
    href: "/events",
  },
  {
    title: "Field Map",
    description: "An interactive directory of organisations working on AI consciousness, welfare, and related research.",
    href: "/field-map",
  },
];

export function HomeContent() {
  return (
    <>
      {/* Hero */}
      <section
        className="grid"
        style={{
          height: "calc(100vh - 4rem)",
          gridTemplateColumns: "1fr 1fr",
        }}
      >
        {/* Text block — left half, solid white */}
        <div className="flex items-start bg-white pt-[8vh]">
          <div className="w-full px-8 sm:px-12 lg:px-16">
            <h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight text-[#0c7dfb] sm:text-5xl lg:text-6xl">
              Getting Started in Digital Minds
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#0c7dfb]/80">
              A guide for newcomers to the field of AI consciousness, AI welfare,
              and digital minds research. Whether you come from philosophy,
              neuroscience, computer science, law, or policy, this resource will
              help you find your way in.
            </p>
            <a
                href="#explore"
                className="group mt-10 inline-flex items-center gap-3 text-lg font-medium uppercase tracking-widest text-[#0c7dfb]"
              >
                Explore
                <svg
                  width="28"
                  height="16"
                  viewBox="0 0 7 4"
                  shapeRendering="crispEdges"
                  aria-hidden="true"
                >
                  {[
                    [0, 0], [6, 0],
                    [1, 1], [5, 1],
                    [2, 2], [4, 2],
                    [3, 3],
                  ].map(([x, y], i) => (
                    <rect
                      key={`${x}-${y}`}
                      x={x}
                      y={y}
                      width={1}
                      height={1}
                      fill="#0c7dfb"
                      className="group-hover:[animation:pixel-flicker_0.9s_1]"
                      style={{ animationDelay: `${i * 0.08}s` }}
                    />
                  ))}
                  {[
                    [0, 3], [6, 3],
                    [1, 2], [5, 2],
                    [2, 1], [4, 1],
                    [3, 0],
                  ].map(([x, y], i) => (
                    <rect
                      key={`alt-${x}-${y}`}
                      x={x}
                      y={y}
                      width={1}
                      height={1}
                      fill="#0c7dfb"
                      opacity={0}
                      className="group-hover:[animation:pixel-flicker-alt_0.9s_1]"
                      style={{ animationDelay: `${i * 0.08}s` }}
                    />
                  ))}
                </svg>
              </a>
          </div>
        </div>

        {/* Animated network — right half, clipped to triangle */}
        <div
          className="relative overflow-hidden bg-white"
          style={{ clipPath: "polygon(0% 100%, 100% 100%, 100% 0%)" }}
        >
          <CellularCanvas
            cellSize={8}
            background="#ffffff"
            foreground="#0c7dfb"
            speed={0.5}
            preset={1}
          />
        </div>
      </section>

      {/* Section rows */}
      <section
        id="explore"
        className="scroll-mt-16 grid bg-background"
        style={{
          minHeight: "calc(100vh - 4rem)",
          gridTemplateColumns: "1fr 1fr",
        }}
      >
        <div className="flex items-center bg-white px-8 sm:px-12 lg:px-16">
          <StaggerContainer className="w-full divide-y divide-border border-y border-border">
            {sections.map((section) => (
              <StaggerItem key={section.title}>
                <Link
                  href={section.href}
                  className="group flex items-center gap-6 py-8 pr-4 -mx-4 px-4 sm:gap-8"
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-semibold text-[#0c7dfb] sm:text-2xl">
                      {section.title}
                    </h3>
                    <p className="mt-2 text-base leading-relaxed text-[#0c7dfb]/70">
                      {section.description}
                    </p>
                  </div>
                  <svg
                    width="14"
                    height="24"
                    viewBox="0 0 4 7"
                    shapeRendering="crispEdges"
                    aria-hidden="true"
                    className="shrink-0 group-hover:translate-x-1 transition-transform"
                  >
                    {[
                      [0, 0], [0, 6],
                      [1, 1], [1, 5],
                      [2, 2], [2, 4],
                      [3, 3],
                    ].map(([x, y], i) => (
                      <rect
                        key={`${x}-${y}`}
                        x={x}
                        y={y}
                        width={1}
                        height={1}
                        fill="#0c7dfb"
                        className="group-hover:[animation:pixel-flicker_0.9s_1]"
                        style={{ animationDelay: `${i * 0.08}s` }}
                      />
                    ))}
                    {[
                      [3, 0], [3, 6],
                      [2, 1], [2, 5],
                      [1, 2], [1, 4],
                      [0, 3],
                    ].map(([x, y], i) => (
                      <rect
                        key={`alt-${x}-${y}`}
                        x={x}
                        y={y}
                        width={1}
                        height={1}
                        fill="#0c7dfb"
                        opacity={0}
                        className="group-hover:[animation:pixel-flicker-alt_0.9s_1]"
                        style={{ animationDelay: `${i * 0.08}s` }}
                      />
                    ))}
                  </svg>
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
        <div
          className="relative overflow-hidden bg-white"
          style={{ clipPath: "polygon(0% 0%, 100% 0%, 100% 100%)" }}
        >
          <CellularCanvas
            cellSize={8}
            background="#ffffff"
            foreground="#0c7dfb"
            speed={0.5}
            preset={4}
          />
        </div>
      </section>

      {/* CTA text */}
      <section className="mt-16 bg-background">
        <div className="mx-auto max-w-6xl px-6 py-16 text-center">
          <FadeIn>
            <h2 className="text-3xl font-semibold tracking-tight text-[#0c7dfb] sm:text-4xl">
              A growing field needs new voices
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-[#0c7dfb]/75">
              Digital minds research is young, interdisciplinary, and moving
              fast. There has never been a better time to get involved.
            </p>
            <div className="mt-8">
              <Link
                href="/pathways"
                className="inline-flex h-11 items-center rounded-full bg-[#0c7dfb] px-6 text-sm font-medium text-white transition-all duration-300 hover:opacity-90 hover:scale-105"
              >
                Find Your Pathway
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Footer animation strip */}
      <section className="relative h-48 overflow-hidden bg-white">
        <CellularCanvas
          cellSize={8}
          background="#ffffff"
          foreground="#0c7dfb"
          speed={0.5}
          preset={2}
        />
      </section>
    </>
  );
}
