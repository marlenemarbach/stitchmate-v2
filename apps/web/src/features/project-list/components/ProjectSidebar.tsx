"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useProjectList } from "../contexts/ProjectListContext";
import { ProjectListPanel } from "./ProjectListPanel";

// w-80 panel + ml-4 gutter
const SIDEBAR_WIDTH = 336;

export function ProjectSidebar() {
  const { sidebarOpen } = useProjectList();
  const reduceMotion = useReducedMotion();

  const transition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.3, ease: [0.32, 0.72, 0, 1] as const };

  return (
    <AnimatePresence initial={false}>
      {sidebarOpen && (
        <motion.div
          key="project-sidebar"
          id="project-sidebar"
          className="hidden shrink-0 lg:flex"
          initial={{ width: 0 }}
          animate={{ width: SIDEBAR_WIDTH }}
          exit={{ width: 0 }}
          transition={transition}
        >
          <motion.div
            className="my-4 ml-4 flex w-80 shrink-0 flex-col rounded-xl bg-sidebar elevation-subtle"
            initial={{ x: -SIDEBAR_WIDTH }}
            animate={{ x: 0 }}
            exit={{ x: -SIDEBAR_WIDTH }}
            transition={transition}
          >
            <ProjectListPanel variant="sidebar" className="flex-1" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
