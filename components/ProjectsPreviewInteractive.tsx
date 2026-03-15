"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import ProjectCard from "@/components/ProjectCard";
import type { Project } from "@/lib/projects";

type ProjectsPreviewInteractiveProps = {
  projects: Project[];
};

export default function ProjectsPreviewInteractive({
  projects
}: ProjectsPreviewInteractiveProps) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  return (
    <div
      className="grid gap-5 md:grid-cols-2"
      onMouseLeave={() => setActiveSlug(null)}
    >
      {projects.map((project) => {
        const isActive = activeSlug === project.slug;
        const hasActive = activeSlug !== null;
        const scale = hasActive ? (isActive ? 1.06 : 0.94) : 1;
        const opacity = hasActive ? (isActive ? 1 : 0.7) : 1;

        return (
          <motion.div
            key={project.slug}
            style={{ scale, opacity }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="transform-gpu"
            onMouseEnter={() => setActiveSlug(project.slug)}
            onFocusCapture={() => setActiveSlug(project.slug)}
          >
            <ProjectCard project={project} />
          </motion.div>
        );
      })}
    </div>
  );
}
