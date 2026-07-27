import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import AmbientGraph from '../components/AmbientGraph'
import Magnetic from '../components/Magnetic'
import ScrollReveal from '../components/ScrollReveal'
import SpotlightCard from '../components/SpotlightCard'
import GraphPanel from '../components/GraphPanel'
import NodeDivider from '../components/NodeDivider'
import { getAllPosts } from '../lib/posts'
import { projects } from '../data/projects'
import { socialLinks } from '../data/socialLinks'

const heroTags = ['Agentic AI', 'Knowledge Graphs', 'Working Memory', 'MCP', 'Enterprise Data']

const facts = [
  { label: 'Based in', value: 'Austin, TX' },
  { label: 'Role', value: 'Data Engineer, IBM' },
  { label: 'Writing on', value: 'Agentic Systems' },
  { label: 'Essays', value: '02 & counting' },
]

const marqueePhrases = [
  'Knowledge Graphs',
  'Working Memory',
  'Agentic Systems',
  'Enterprise Data',
  'MCP Servers',
]

// Duplicated 2x back-to-back so the .hp-marquee -50% translate loops seamlessly.
// Style alternates by position within the 5-phrase set so both halves are identical.
function MarqueeGroup({ groupKey }) {
  return (
    <>
      {marqueePhrases.map((phrase, i) => (
        <span key={`${groupKey}-${i}`} className="inline-flex items-center">
          <span
            className={
              i % 2 === 0
                ? 'font-display italic text-2xl text-text-primary'
                : 'font-grotesk font-bold uppercase text-xl text-text-primary'
            }
          >
            {phrase}
          </span>
          <span className="text-primary mx-6">✳</span>
        </span>
      ))}
    </>
  )
}

function formatMonthYear(date) {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

export default function Home() {
  const posts = getAllPosts()
  const featuredProjects = projects.slice(0, 2)
  const githubUrl = socialLinks.find(s => s.name === 'GitHub')?.url ?? 'https://github.com/harshpavuluri'

  return (
    <div>
      {/* 1. Hero */}
      <section className="relative overflow-hidden pt-28 pb-16 md:pt-32 md:pb-24">
        <AmbientGraph />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-[1.15fr_0.85fr] gap-10 items-center">
            {/* Left column: text */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <p className="font-mono-ui text-[11px] tracking-widest uppercase text-text-muted">
                Data Engineer — IBM Data &amp; AI<span className="cursor-blink">▌</span>
              </p>
              <h1 className="mt-5 leading-[0.92] tracking-[-0.02em] text-text-primary">
                <span className="block font-display italic text-[clamp(52px,8.2vw,116px)]">Agentic</span>
                <span className="block font-grotesk font-bold uppercase text-[clamp(44px,6.6vw,94px)]">Systems</span>
                <span className="block font-display italic text-[clamp(52px,8.2vw,116px)]">that</span>
                <span className="block font-grotesk font-bold uppercase text-[clamp(44px,6.6vw,94px)]">Remember</span>
              </h1>
              <p className="max-w-[44ch] text-text-muted mt-6 text-base leading-relaxed">
                Data engineer at IBM Data &amp; AI. I write about knowledge graphs, working memory, and the
                architecture of agents that don&apos;t start from zero every session.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {heroTags.map(tag => (
                  <span
                    key={tag}
                    className="font-mono-ui text-[11px] px-3 py-1 rounded-full border border-border text-text-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Magnetic>
                  <Link
                    to="/writing"
                    className="border border-primary/40 text-primary rounded-full px-5 py-2 font-mono-ui text-sm hover:bg-primary/10 transition-colors"
                  >
                    Read the writing →
                  </Link>
                </Magnetic>
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-border text-text-muted rounded-full px-5 py-2 font-mono-ui text-sm hover:text-primary hover:border-primary/40 transition-colors"
                >
                  GitHub ↗
                </a>
              </div>
            </motion.div>

            {/* Right column: hero visual (live site graph) */}
            <div className="mt-10 md:mt-0">
              <div className="border border-border rounded-xl bg-bg-card overflow-hidden min-h-[380px] flex flex-col">
                <GraphPanel />
              </div>
              <div className="mt-2 flex justify-between font-mono-ui text-[11px] tracking-widest uppercase text-text-muted">
                <span>fig. 01</span>
                <span>site graph</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Facts strip */}
      <section className="border-y border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4">
            {facts.map((fact, i) => (
              <div
                key={fact.label}
                className={`py-5 md:py-6 ${i > 0 ? 'md:border-l md:border-border md:pl-6' : ''}`}
              >
                <p className="font-mono-ui text-[10px] tracking-widest uppercase text-text-muted">
                  {fact.label}
                </p>
                <p className="font-mono-ui text-sm uppercase text-text-primary mt-1">{fact.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Marquee strip (decorative, duplicated text) */}
      <section className="border-b border-border overflow-hidden py-4" aria-hidden="true">
        <div className="inline-flex whitespace-nowrap items-center hp-marquee">
          <MarqueeGroup groupKey="a" />
          <MarqueeGroup groupKey="b" />
        </div>
      </section>

      {/* 4. Writing index */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display italic text-4xl text-text-primary">Selected writing</h2>
          <span className="font-mono-ui text-[11px] tracking-widest uppercase text-text-muted">
            ./writing — 02 essays
          </span>
        </div>
        <ScrollReveal className="mt-8 border-t border-border">
          {posts.map((post, i) => (
            <Link
              key={post.slug}
              to={`/writing/${post.slug}`}
              className="grid grid-cols-[40px_1fr] md:grid-cols-[56px_1.6fr_1.5fr_130px] items-baseline gap-4 md:gap-5 py-6 border-b border-border transition-colors hover:bg-bg-card"
            >
              <span className="font-mono-ui text-text-muted">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <span className="block font-display text-2xl md:text-3xl text-text-primary">{post.title}</span>
                <span className="md:hidden block mt-1 font-mono-ui text-[11px] uppercase tracking-wide text-text-muted">
                  {post.tags.join(' · ')} — {formatMonthYear(post.date)}
                </span>
              </div>
              <span className="hidden md:block font-mono-ui text-[11px] uppercase tracking-wide text-text-muted">
                {post.tags.join(' · ')}
              </span>
              <span className="hidden md:block font-mono-ui text-[11px] uppercase tracking-wide text-text-muted text-right">
                {formatMonthYear(post.date)}
              </span>
            </Link>
          ))}
        </ScrollReveal>
      </section>

      {/* 5. Divider */}
      <NodeDivider className="max-w-5xl mx-auto my-4 md:my-8" />

      {/* 6. Featured projects gallery */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display italic text-4xl text-text-primary">Selected work</h2>
          <span className="font-mono-ui text-[11px] tracking-widest uppercase text-text-muted">
            ./work — 02 projects
          </span>
        </div>
        <ScrollReveal className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {featuredProjects.map(project => (
            <SpotlightCard
              as="a"
              key={project.title}
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="block border border-border rounded-xl bg-bg-card overflow-hidden hover:border-primary/40 transition-colors"
            >
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="flex items-baseline justify-between gap-4 p-5">
                <span className="font-display text-2xl text-text-primary">{project.title}</span>
                <span className="font-mono-ui text-[11px] uppercase tracking-wide text-text-muted">
                  {project.tags.slice(0, 2).join(' · ')}
                </span>
              </div>
            </SpotlightCard>
          ))}
        </ScrollReveal>
      </section>

      {/* 7. Closing teaser */}
      <section className="relative overflow-hidden py-20 md:py-28">
        <AmbientGraph />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-2 gap-8 items-end">
            <h2 className="font-display text-4xl md:text-6xl text-text-primary leading-tight">
              Beyond the<br />
              <em className="italic">essays.</em>
            </h2>
            <div>
              <p className="text-text-muted">
                A running log of experiments in graphs, memory, and machine learning — the projects behind the
                writing.
              </p>
              <Link
                to="/portfolio"
                className="inline-block mt-4 font-mono-ui text-sm text-primary border-b border-primary/40 hover:border-primary transition-colors"
              >
                ./portfolio →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
