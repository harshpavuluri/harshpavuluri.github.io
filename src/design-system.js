// Design system barrel — used by /design-sync only.
// Excludes components whose import chains pull in src/lib/posts.js
// (which uses import.meta.glob, a Vite-only transform esbuild cannot process):
//   StatusBar, TagNetwork, Navbar
export { default as ScrollReveal } from './components/ScrollReveal.jsx'
export { default as SectionDivider } from './components/SectionDivider.jsx'
export { default as Magnetic } from './components/Magnetic.jsx'
export { default as ReadingProgress } from './components/ReadingProgress.jsx'
export { default as SpotlightCard } from './components/SpotlightCard.jsx'
export { default as AmbientGraph } from './components/AmbientGraph.jsx'
export { default as NodeDivider } from './components/NodeDivider.jsx'
export { default as KnowledgeGraph } from './components/visualizations/KnowledgeGraph.jsx'
export { default as ArchitectureDiagram } from './components/visualizations/ArchitectureDiagram.jsx'
export { default as SiteGraph } from './components/SiteGraph.jsx'
export { ThemeProvider } from './hooks/useTheme.jsx'
// Exposed so preview modules can call MotionGlobalConfig.skipAnimations = true
// to bypass Framer Motion timing (page.clock.setFixedTime freezes performance.now).
export { MotionGlobalConfig } from 'framer-motion'
