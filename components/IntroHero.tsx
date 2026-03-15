"use client";

import { useRef } from "react";
import {
  type MotionValue,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform
} from "framer-motion";
import { introSpring } from "@/lib/motion";

type GlyphChar = "织" | "辩" | "驭" | "均";

type GlyphProps = {
  char: GlyphChar;
  size: string;
  opacity: MotionValue<number>;
  y: MotionValue<number>;
};

const calligraphyFontStack = 'var(--font-gongfan-hefeng), "KaiTi", "Kaiti SC", serif';

function GlyphText({ char, size, opacity, y }: GlyphProps) {
  return (
    <motion.p
      aria-label={char}
      style={{
        opacity,
        y,
        fontSize: size,
        lineHeight: 1,
        fontFamily: calligraphyFontStack,
        fontWeight: 400
      }}
      className="select-none text-ink will-change-transform"
    >
      {char}
    </motion.p>
  );
}

export default function IntroHero() {
  const scrollContainerRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: scrollContainerRef,
    offset: ["start start", "end end"]
  });

  const smoothProgress = useSpring(scrollYProgress, introSpring);
  const progress = prefersReducedMotion ? scrollYProgress : smoothProgress;

  const moveUp = prefersReducedMotion ? -8 : -26;
  const introGlyphOffsetX = prefersReducedMotion ? -6 : -12;
  const glyphSize = "clamp(170px, 19vw, 360px)";
  const introGlyphSize = "clamp(420px, 46vw, 860px)";
  const titleClass = "font-tango text-3xl leading-[1.08] tracking-[0.01em] text-ink md:text-5xl";
  const bodyClass = "font-tango mt-6 max-w-[46rem] text-lg leading-[1.55] text-ink/88 md:text-2xl";
  const subTitleClass = "font-tango mt-4 text-base font-semibold tracking-[0.08em] text-ink/70 md:text-lg";

  const junIntroOpacity = useTransform(progress, [0, 0.14, 0.2], [1, 1, 0]);
  const junIntroY = useTransform(progress, [0, 0.2], [0, moveUp]);
  const zeroY = useTransform(progress, [0, 1], [0, 0]);
  const scrollHintOpacity = useTransform(progress, [0, 0.12, 0.18], [0.75, 0.75, 0]);
  const scrollHintY = useTransform(progress, [0, 0.14], [0, 0]);
  const introLineOpacity = useTransform(progress, [0.2, 0.24, 0.31, 0.36], [0, 1, 1, 0]);
  const introLineY = useTransform(progress, [0.2, 0.31], [18, 0]);

  const bianOpacity = useTransform(progress, [0.34, 0.4, 0.5, 0.56], [0, 1, 1, 0]);
  const bianY = useTransform(progress, [0.34, 0.5], [0, moveUp]);
  const bianTextOpacity = useTransform(progress, [0.38, 0.44, 0.5, 0.56], [0, 1, 1, 0]);
  const bianTextY = useTransform(progress, [0.38, 0.5], [18, 0]);

  const yuOpacity = useTransform(progress, [0.54, 0.6, 0.7, 0.76], [0, 1, 1, 0]);
  const yuY = useTransform(progress, [0.54, 0.7], [0, moveUp]);
  const yuTextOpacity = useTransform(progress, [0.58, 0.64, 0.7, 0.76], [0, 1, 1, 0]);
  const yuTextY = useTransform(progress, [0.58, 0.7], [18, 0]);

  const junFinalOpacity = useTransform(progress, [0.74, 0.8, 0.86, 0.9], [0, 1, 1, 0]);
  const junFinalY = useTransform(progress, [0.74, 0.86], [0, moveUp]);
  const junTextOpacity = useTransform(progress, [0.78, 0.84, 0.88, 0.92], [0, 1, 1, 0]);
  const junTextY = useTransform(progress, [0.78, 0.88], [18, 0]);

  const welcomeOpacity = useTransform(progress, [0.9, 0.94, 0.985, 1], [0, 1, 1, 0]);
  const welcomeY = useTransform(progress, [0.9, 0.985], [18, 0]);
  const welcomeSubOpacity = useTransform(progress, [0.94, 0.97, 1], [0, 1, 0]);
  const welcomeSubY = useTransform(progress, [0.94, 0.99], [14, 0]);

  return (
    <section
      ref={scrollContainerRef}
      className="relative h-[760vh]"
      aria-label="Intro narrative section"
    >
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
        <div className="relative h-full w-full max-w-5xl px-6 text-center">
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="flex flex-col items-center">
              <motion.div
                style={{
                  x: introGlyphOffsetX,
                  y: junIntroY
                }}
              >
                <motion.div
                  animate={prefersReducedMotion ? undefined : { y: [0, -4, 0, 4, 0] }}
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : {
                          duration: 2,
                          ease: "easeInOut",
                          repeat: Number.POSITIVE_INFINITY
                        }
                  }
                >
                  <GlyphText
                    char="织"
                    size={introGlyphSize}
                    opacity={junIntroOpacity}
                    y={zeroY}
                  />
                </motion.div>
              </motion.div>
              <motion.p
                style={{ opacity: scrollHintOpacity, y: scrollHintY }}
                className="font-tango mt-2 text-[10px] uppercase tracking-[0.28em] text-ink/45 md:text-xs"
              >
                Scroll Down
              </motion.p>
            </div>
          </div>

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <motion.p
              style={{ opacity: introLineOpacity, y: introLineY }}
              className={`${titleClass} max-w-3xl`}
            >
              Human as AI manager, Not User
            </motion.p>
          </div>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <GlyphText
              char="辩"
              size={glyphSize}
              opacity={bianOpacity}
              y={bianY}
            />
            <motion.div
              style={{ opacity: bianTextOpacity, y: bianTextY }}
              className="mt-8 max-w-3xl"
            >
              <h1 className={titleClass}>Discern clearly</h1>
              <p className={bodyClass}>
                It is the pause before action - the ability to know when AI is needed,
                and when it is not. In a world flooded with tools, clarity becomes the
                rarest skill.
              </p>
            </motion.div>
          </div>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <GlyphText
              char="驭"
              size={glyphSize}
              opacity={yuOpacity}
              y={yuY}
            />
            <motion.div
              style={{ opacity: yuTextOpacity, y: yuTextY }}
              className="mt-8 max-w-3xl"
            >
              <h2 className={titleClass}>Use wisely</h2>
              <p className={bodyClass}>
                It is the art of deploying AI with precision - choosing the right tool,
                at the right moment, for the right depth. Wisdom lies not in using more,
                but in using well.
              </p>
            </motion.div>
          </div>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <GlyphText
              char="均"
              size={glyphSize}
              opacity={junFinalOpacity}
              y={junFinalY}
            />
            <motion.div
              style={{ opacity: junTextOpacity, y: junTextY }}
              className="mt-8 max-w-3xl"
            >
              <h2 className={titleClass}>Human with AI</h2>
              <p className={bodyClass}>
                quiet balance between human judgment and machine intelligence. Not
                domination, not dependence - but harmony.
              </p>
            </motion.div>
          </div>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <motion.p
              style={{ opacity: welcomeOpacity, y: welcomeY }}
              className={`${titleClass} max-w-4xl`}
            >
              Welcome to Yifei Chen&apos;s World of AI.
            </motion.p>
            <motion.p
              style={{ opacity: welcomeSubOpacity, y: welcomeSubY }}
              className={subTitleClass}
            >
              Yifei Chen&apos;s AI Portfolio
            </motion.p>
          </div>
        </div>
      </div>
    </section>
  );
}
