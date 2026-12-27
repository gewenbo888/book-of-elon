"use client";

import { ReactNode } from "react";
import { LangProvider, LangToggle, T, useLang } from "./lang";
import { SECTIONS, PANELS } from "./content";
import ElonField from "./ElonField";
import TheAlgorithm from "./TheAlgorithm";
import CompanyTimeline from "./CompanyTimeline";
import MuskLaws from "./MuskLaws";
import PurposeLedger from "./PurposeLedger";
import FirstPrinciplesLab from "./FirstPrinciplesLab";
import IdiotIndexLab from "./IdiotIndexLab";
import BottleneckSim from "./BottleneckSim";
import FactoryProduct from "./FactoryProduct";
import FounderJourney from "./FounderJourney";
import MultiplanetaryViz from "./MultiplanetaryViz";
import RiskLandscape from "./RiskLandscape";
import MuskAnalyst from "./MuskAnalyst";
import MuskOSRadar from "./MuskOSRadar";
import RecursiveMissionEngine from "./RecursiveMissionEngine";

const BOOK_URL = "https://www.thebookofelon.com";

function ConceptPanels({ id }: { id: string }) {
  const { lang } = useLang();
  const set = PANELS[id];
  if (!set) return null;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {set.map((c, i) => (
        <div key={i} className="panel rounded-xl p-5">
          <div key={lang} className={`display text-base text-flux-400 lang-fade ${lang === "zh" ? "zh" : ""}`}>{c.t[lang]}</div>
          <p key={`d-${lang}`} className={`mt-2 text-sm leading-relaxed text-ink-300 lang-fade ${lang === "zh" ? "zh" : ""}`}>{c.d[lang]}</p>
        </div>
      ))}
    </div>
  );
}

const VIS: Record<string, ReactNode> = {
  purpose: <PurposeLedger />,
  physics: <FirstPrinciplesLab />,
  engineering: <IdiotIndexLab />,
  urgency: <BottleneckSim />,
  manufacturing: <FactoryProduct />,
  teams: <ConceptPanels id="teams" />,
  founder: <FounderJourney />,
  humanity: <MultiplanetaryViz />,
  risk: <RiskLandscape />,
};

function Header() {
  return (
    <header className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between border-b border-ink-100/10 bg-void-950/85 px-5 py-3 backdrop-blur md:px-9">
      <div className="flex items-center gap-3">
        <div className="grid h-8 w-8 place-items-center rounded-md border border-flux-500/30 bg-void-800">
          <svg viewBox="0 0 32 32" className="h-5 w-5">
            <circle cx="23" cy="9" r="3.4" fill="none" stroke="#ef3b2e" strokeWidth="1.4" />
            <path d="M5 26 C 11 24, 16 18, 23 11" fill="none" stroke="#5b8def" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="5" cy="26" r="1.8" fill="#f0c46a" />
            <path d="M19.5 12.5 l3.5 -1.5 l-1.2 3.6 z" fill="#ef3b2e" />
          </svg>
        </div>
        <div className="leading-tight">
          <div className="display text-base text-ink-50">The Book of Elon</div>
          <div className="zh text-[0.6rem] text-ink-500">《埃隆之书》深度解读</div>
        </div>
      </div>
      <nav className="hidden gap-5 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-ink-500 lg:flex">
        <a href="#algorithm" className="hover:text-flux-400">Algorithm</a>
        <a href="#founder" className="hover:text-flux-400">Founder</a>
        <a href="#laws" className="hover:text-flux-400">69 Laws</a>
        <a href="#analyst" className="hover:text-flux-400">Analyst</a>
        <a href="#model" className="hover:text-flux-400">OS Model</a>
        <a href="#synthesis" className="hover:text-flux-400">Synthesis</a>
      </nav>
      <div className="flex items-center gap-3">
        <LangToggle />
        <a href="https://psyverse.fun" className="hidden font-mono text-[0.6rem] uppercase tracking-[0.18em] text-flux-500 hover:text-flux-400 sm:block">← Psyverse</a>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden pt-24">
      <div className="absolute inset-0 z-0">
        <ElonField />
      </div>
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-void-950/30 via-transparent to-void-950" />
      <div className="relative z-20 mx-auto w-full max-w-6xl px-6 md:px-12">
        <div className="label-mono">Psyverse · an analytical companion</div>
        <div className="mt-2 font-mono text-[0.6rem] uppercase tracking-[0.3em] text-ink-500">
          EN · 中文 · a study guide to Eric Jorgenson's «The Book of Elon»
        </div>
        <h1 className="display mt-6 text-5xl leading-[0.95] text-ink-50 md:text-8xl">
          The Book of <span className="spark-text">Elon</span>
        </h1>
        <h2 className="zh mt-3 text-2xl text-ink-200 md:text-4xl">《埃隆之书》深度解读 · 马斯克操作系统</h2>

        <p className="mt-9 max-w-2xl font-serif text-lg leading-relaxed text-ink-100 md:text-xl">
          <T v={{
            en: "Eric Jorgenson's «The Book of Elon» assembles Elon Musk's own words into a manual of operating principles. This is an independent companion to that book — a structural map of its four-part framework, the Algorithm, first-principles thinking, the Zip2-to-SpaceX arc and the distilled Musk Laws, rebuilt as original interactive visualizations and read with a fair, two-handed eye: the engine taken seriously, the mission audited.",
            zh: "埃里克·乔根森的《埃隆之书》，把马斯克本人的言辞，集成为一本操作原理手册。这是一份对那本书的独立解读——它的四部框架、算法之道、第一性原理思维、从 Zip2 到 SpaceX 的弧线，以及被提炼的马斯克法则，被重建为原创的交互可视化，并以一种公允、两手并存的眼光来读：认真对待那台引擎，也审计那个使命。",
          }} />
        </p>

        <div className="mt-10 max-w-2xl panel rounded-lg p-6">
          <div className="label-mono">Central thesis · 核心论点</div>
          <p className="mt-3 font-serif text-xl leading-relaxed text-ink-50 md:text-2xl">
            <T v={{
              en: "Read whole, the book is less a biography than an attempt to reverse-engineer an operating system — a small set of principles that compose.",
              zh: "整体读来，本书与其说是一部传记，不如说是一次对操作系统的逆向工程——一小组可以彼此组合的原理。",
            }} />
          </p>
        </div>

        <div className="mt-12 flex flex-wrap gap-x-8 gap-y-2 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-ink-500">
          <span>4 parts · 10 themes · 69 laws</span>
          <span>Zip2 1995 → $500B 2025</span>
          <span>commentary, not the book itself</span>
        </div>
      </div>
    </section>
  );
}

function SectionBlock({ s, vis }: { s: (typeof SECTIONS)[number]; vis?: ReactNode }) {
  return (
    <section id={s.id} className="relative border-t border-ink-100/8 px-6 py-24 md:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="label-mono"><T v={s.kicker} /></div>
        <div className="mt-3 flex items-baseline gap-4">
          <span className="display text-5xl text-flux-500/30">{s.num}</span>
          <div>
            <h2 className="display text-3xl text-ink-50 md:text-5xl"><T v={s.title} /></h2>
            <h3 className="mt-1 text-base text-flux-400 md:text-lg"><T v={s.sub} /></h3>
          </div>
        </div>
        <div className="mt-5 h-px rule-flux opacity-60" />
        <p className="mt-8 max-w-3xl font-serif text-lg leading-relaxed text-ink-200"><T v={s.body} /></p>
        <div className="mt-5 flex items-start gap-3 max-w-3xl">
          <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-gold-400" />
          <p className="font-serif text-base italic leading-relaxed text-gold-300/90"><T v={s.ask} /></p>
        </div>
        {vis && <div className="mt-12">{vis}</div>}
      </div>
    </section>
  );
}

function Body() {
  const { lang } = useLang();
  const synthesis = SECTIONS.find((s) => s.id === "synthesis")!;
  const rest = SECTIONS.filter((s) => s.id !== "synthesis");

  return (
    <main className="relative bg-void-950 text-ink-100">
      <Header />
      <Hero />

      {/* attribution banner */}
      <div className="border-y border-flux-500/20 bg-void-900/70 px-6 py-4 md:px-12">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="font-serif text-sm leading-relaxed text-ink-300">
            <T v={{
              en: "Based on «The Book of Elon: A Guide to Purpose and Success» by Eric Jorgenson (© 2026). This site is independent commentary and analysis — not affiliated with, nor a substitute for, the book.",
              zh: "基于埃里克·乔根森的《埃隆之书：目标与成功指南》（© 2026）。本站为独立的评论与分析——与本书无隶属关系，亦非其替代品。",
            }} />
          </p>
          <a href={BOOK_URL} target="_blank" rel="noopener noreferrer"
            className="flex-none rounded-full border border-flux-500/40 px-4 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-flux-400 transition hover:bg-flux-500/15">
            {lang === "zh" ? "获取原书 →" : "Get the book →"}
          </a>
        </div>
      </div>

      {/* chronology climb */}
      <section className="relative border-t border-ink-100/8 px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="label-mono">The arc · 轨迹</div>
          <h2 className="display mt-3 text-4xl text-ink-50 md:text-5xl">
            <T v={{ en: "From a farm in Pretoria to half a trillion", zh: "从比勒陀利亚的农场，到五千亿" }} />
          </h2>
          <p className="mt-6 max-w-3xl font-serif text-lg leading-relaxed text-ink-200">
            <T v={{
              en: "The book's chronology, read as a single curve: each company sold to fund a larger, less probable one — and a 2008 that came within days of taking the whole thing to zero. The dates and figures are the book's; the reading is ours.",
              zh: "本书的年表，读作一条单一的曲线：每一家公司被出售，去资助一家更大、更不可能的公司——以及一个差数日便把整盘归零的 2008 年。日期与数字出自本书；这番解读出自我们。",
            }} />
          </p>
          <div className="mt-12"><CompanyTimeline /></div>
        </div>
      </section>

      {/* ticker */}
      <div className="border-y border-ink-100/10 bg-void-900 py-2.5 overflow-hidden">
        <div className="whitespace-nowrap font-mono text-[0.65rem] uppercase tracking-[0.3em] text-flux-400/80">
          {(lang === "zh"
            ? "为目标而活 · 创造多于消耗 · 第一性原理 · 白痴指数 · 工程即魔法 · 算法之道 · 删除→简化→加速→自动化 · 极致紧迫感 · 攻克瓶颈 · 工厂即产品 · 只留特种部队 · 再次押上全部 · 成为多行星物种 · 取走引擎，审计使命 · "
            : "LIVE FOR PURPOSE · CREATE MORE THAN YOU CONSUME · FIRST PRINCIPLES · THE IDIOT INDEX · ENGINEERING IS MAGIC · THE ALGORITHM · DELETE→SIMPLIFY→ACCELERATE→AUTOMATE · EXTREME URGENCY · BREAK THE BOTTLENECK · THE FACTORY IS THE PRODUCT · SPECIAL FORCES ONLY · BET EVERYTHING AGAIN · BECOME MULTIPLANETARY · TAKE THE ENGINE, AUDIT THE MISSION · ").repeat(2)}
        </div>
      </div>

      {/* Feature — the Algorithm */}
      <section id="algorithm" className="relative border-t border-ink-100/8 px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="label-mono">The signature method · 标志性方法</div>
          <h2 className="display mt-3 text-4xl text-ink-50 md:text-5xl">
            <T v={{ en: "The Algorithm", zh: "算法之道" }} />
          </h2>
          <p className="mt-6 max-w-3xl font-serif text-lg leading-relaxed text-ink-200">
            <T v={{
              en: "The book's most-quoted procedure, in five steps and a strict order: question every requirement, delete what you can, simplify what survives, accelerate the cycle, and only then automate. Run it on a process below and watch parts and steps fall away — the order matters, and most teams automate before they delete, which is the classic mistake the method is built to prevent.",
              zh: "本书被引用最多的一套流程，五个步骤，次序严格：质疑每一条要求，删除你能删的，简化幸存下来的，加速这一循环，最后才去自动化。在下面对一道流程运行它，看着零件与步骤纷纷脱落——次序至关重要，而多数团队在删除之前就先自动化了，这正是该方法所要预防的那个经典错误。",
            }} />
          </p>
          <div className="mt-10"><TheAlgorithm /></div>
        </div>
      </section>

      {/* Sections 01–09 */}
      {rest.map((s) => (
        <SectionBlock key={s.id} s={s} vis={VIS[s.id]} />
      ))}

      {/* Feature — the 69 Laws */}
      <section id="laws" className="relative border-t border-ink-100/8 px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="label-mono">The distilled laws · 提炼的法则</div>
          <h2 className="display mt-3 text-4xl text-ink-50 md:text-5xl">
            <T v={{ en: "The 69 Musk Laws, clustered", zh: "69 项马斯克法则，分簇" }} />
          </h2>
          <p className="mt-6 max-w-3xl font-serif text-lg leading-relaxed text-ink-200">
            <T v={{
              en: "The book closes with sixty-nine aphorisms — its principles compressed to memorable lines. We've grouped our own paraphrases into thematic clusters so the shape of the system is visible at a glance. Filter by cluster; each is a pointer back into the book, not a replacement for its full text.",
              zh: "本书以六十九条格言收尾——把它的原理，压缩为易记的句子。我们把自己的转述，归入若干主题簇，好让这套系统的形状一目了然。按簇筛选；每一条，都是指回本书的一个路标，而非对其全文的替代。",
            }} />
          </p>
          <div className="mt-10"><MuskLaws /></div>
        </div>
      </section>

      {/* Analyst */}
      <section id="analyst" className="relative border-t border-ink-100/8 px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="label-mono">The analyst · 分析者</div>
          <h2 className="display mt-3 text-4xl text-ink-50 md:text-5xl">
            <T v={{ en: "Six readings of the same principle", zh: "对同一原理的六种读法" }} />
          </h2>
          <p className="mt-6 max-w-3xl font-serif text-lg leading-relaxed text-ink-200">
            <T v={{
              en: "Pick a question the book raises, then hear it from six angles in turn — a physicist, a founder, an engineer, a manager, a civilisation futurist, and a skeptic. The skeptic is deliberate: the book is admiring by design, and a fair companion keeps the dissenting chair occupied.",
              zh: "选一个本书引出的问题，再依次从六个角度听它——一位物理学家、一位创始人、一位工程师、一位管理者、一位文明未来学者，以及一位怀疑者。那位怀疑者是刻意安排的：本书在设计上即带赞许，而一份公允的解读，会让那把异议的椅子始终有人坐着。",
            }} />
          </p>
          <div className="mt-10"><MuskAnalyst /></div>
        </div>
      </section>

      {/* Meta-model — the operating-system radar */}
      <section id="model" className="relative border-t border-ink-100/8 px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="label-mono">The OS model · 操作系统模型</div>
          <h2 className="display mt-3 text-4xl text-ink-50 md:text-5xl">
            <T v={{ en: "The operating system, scored", zh: "为操作系统打分" }} />
          </h2>
          <p className="mt-6 max-w-3xl font-serif text-lg leading-relaxed text-ink-200">
            <T v={{
              en: "If the book describes one machine, it has parts. We score eight of them — purpose, first-principles reasoning, engineering, manufacturing, extreme urgency, team standard, risk appetite, and mission scale — and let you trace how different builders (a lean startup, a finance-led firm, a big-tech incumbent, the book's own ideal) light up very different shapes.",
              zh: "如果本书描述的是一台机器，它便有部件。我们为其中八者打分——目标、第一性原理推理、工程、制造、极致紧迫感、团队标准、风险偏好、使命尺度——并让你描摹：不同的建造者（一家精益创业公司、一家金融主导的企业、一家大科技在位者、以及本书自己的理想），如何点亮截然不同的形状。",
            }} />
          </p>
          <div className="mt-12"><MuskOSRadar /></div>
        </div>
      </section>

      {/* Section 10 — synthesis */}
      <section id={synthesis.id} className="relative border-t border-ink-100/8 px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="label-mono"><T v={synthesis.kicker} /></div>
          <div className="mt-3 flex items-baseline gap-4">
            <span className="display text-5xl text-flux-500/30">{synthesis.num}</span>
            <div>
              <h2 className="display text-3xl text-ink-50 md:text-5xl"><T v={synthesis.title} /></h2>
              <h3 className="mt-1 text-base text-flux-400 md:text-lg"><T v={synthesis.sub} /></h3>
            </div>
          </div>
          <div className="mt-5 h-px rule-flux opacity-60" />
          <p className="mt-8 max-w-3xl font-serif text-lg leading-relaxed text-ink-200"><T v={synthesis.body} /></p>
          <div className="mt-5 flex items-start gap-3 max-w-3xl">
            <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-gold-400" />
            <p className="font-serif text-base italic leading-relaxed text-gold-300/90"><T v={synthesis.ask} /></p>
          </div>
          <div className="mt-12"><RecursiveMissionEngine /></div>
        </div>
      </section>

      {/* Closing */}
      <section className="relative border-t border-ink-100/8 px-6 py-32 md:px-12">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="display text-4xl leading-snug text-ink-50 md:text-6xl">
            <T v={{ en: "Take the engine; audit the mission yourself.", zh: "取走那台引擎；至于那使命，请你自己审计。" }} />
          </h2>
          <p className="mx-auto mt-8 max-w-2xl font-serif text-lg leading-relaxed text-ink-300">
            <T v={{
              en: "As a manual for building hard physical things at scale, the operating system Jorgenson assembles is one of the most coherent on record. As a complete philosophy of life and society it is partial by construction — built from one man's words, admiring by design, quiet on the people and tradeoffs that don't fit the arc. Study the method closely; keep your own judgement about where to point it.",
              zh: "作为一本『在规模上建造困难实物』的手册，乔根森所集成的这套操作系统，是有记录以来最自洽者之一。作为一套完整的人生与社会哲学，它在构造上便是片面的——由一个人的言辞建成，设计上即带赞许，对那些不合于这条弧线的人与权衡，保持沉默。细究那套方法；而把它对准何处，请保留你自己的判断。",
            }} />
          </p>
          <div className="mx-auto mt-10 max-w-xl rounded-lg border border-flux-500/25 bg-void-900 p-5">
            <p className="text-xs leading-relaxed text-ink-500">
              <T v={{
                en: "An independent, educational study companion to «The Book of Elon» by Eric Jorgenson (© 2026 Eric Jorgenson). All principles are paraphrased and synthesised in our own words with original commentary and visualizations; this site is not affiliated with the author or publisher, and is not a substitute for the book. Quotations and figures are attributed to the book and its cited sources.",
                zh: "一份针对埃里克·乔根森《埃隆之书》（© 2026 埃里克·乔根森）的、独立的教育性研读伴侣。所有原理均以我们自己的语言转述与综合，配以原创评论与可视化；本站与作者或出版方无隶属关系，亦非本书的替代品。引文与数据均归属于本书及其所引来源。",
              }} />
            </p>
          </div>
          <a href={BOOK_URL} target="_blank" rel="noopener noreferrer"
            className="mt-8 inline-block rounded-full border border-flux-500/40 px-6 py-2.5 font-mono text-[0.66rem] uppercase tracking-[0.2em] text-flux-400 transition hover:bg-flux-500/15">
            {lang === "zh" ? "获取《埃隆之书》原书 →" : "Get «The Book of Elon» →"}
          </a>
          <div className="mx-auto mt-12 h-px w-40 rule-flux" />
          <p className="mt-6 font-mono text-[0.6rem] uppercase tracking-[0.4em] text-flux-500/70">
            The Book of Elon · companion · Psyverse · 2026
          </p>
        </div>
      </section>

      
      {/* Sovereign Infrastructure Funnel */}
      <section id="psyverse-sovereign-funnel" className="mx-auto max-w-6xl px-6 py-12">
        <div className="rounded-2xl border border-white/15 bg-white/[0.03] p-6 md:p-8">
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] opacity-70 mb-2">
            <T v={{ en: "Sovereign Infrastructure", zh: "主权数字底座" }} />
          </div>
          <h2 className="text-2xl md:text-3xl font-semibold mb-2">
            <T v={{ en: "Stop Losing $400+/mo on 12% Platform Fees", zh: "别再让 12% 平台抽成吞噬你的现金流" }} />
          </h2>
          <p className="text-sm opacity-80 leading-relaxed mb-5">
            <T v={{
              en: "After 29 days testing 83 live tools across 180 runs, we open-sourced all 83 MCP/x402 APIs and bundled 81 self-hosted kits ($59 vs $1,739 — save $1,680) plus the 180k-word Reality Sovereignty Digital OS ($29), so 100% margin stays yours.",
              zh: "别再让 12% 平台抽成吞噬你的现金流：经过 29 天 180 轮实测 83 款在线工具，所以我们将 83 个 MCP/x402 接口、81 套自托管源码包（$59 对比 $1,739 立省 $1,680）与 18 万字《现实主权》数字版（¥99 / $29）直接打包交付，利润 100% 归你。"
            }} />
          </p>
          <div className="grid sm:grid-cols-2 gap-3 mb-4">
            <a href="https://psyverse.fun/pay?src=book-of-elon&sku=master#checkout" target="_blank" rel="noopener noreferrer" className="block rounded-xl border border-white/15 bg-white/[0.04] p-4 hover:opacity-90 transition-opacity">
              <div className="font-mono text-[10px] uppercase tracking-wider opacity-70"><T v={{ en: "FLAGSHIP TREATISE · $29 / ¥99", zh: "旗舰著作 · ¥99 / $29" }} /></div>
              <div className="text-sm md:text-base font-semibold mt-1"><T v={{ en: "Reality Sovereignty Digital Edition →", zh: "《现实主权》五卷本数字自贩机 →" }} /></div>
            </a>
            <a href="https://psyverse.fun/pay?src=book-of-elon&sku=sovereign-ai#arsenal" target="_blank" rel="noopener noreferrer" className="block rounded-xl border border-white/15 bg-white/[0.04] p-4 hover:opacity-90 transition-opacity">
              <div className="font-mono text-[10px] uppercase tracking-wider opacity-70"><T v={{ en: "PRODUCTION BUNDLE · $59 VS $1,739", zh: "生产源码合辑 · $59 对比 $1,739" }} /></div>
              <div className="text-sm md:text-base font-semibold mt-1"><T v={{ en: "Sovereign AI Hub (83 Tools · 81 Kits) →", zh: "Sovereign AI Hub（83 工具 · 81 源码包）→" }} /></div>
            </a>
          </div>
          <div className="flex flex-wrap gap-5 font-mono text-xs opacity-75">
            <a href="https://sovereign-ai.psyverse.fun/?src=book-of-elon" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4"><T v={{ en: "Sovereign AI Hub (83 APIs) ↗", zh: "Sovereign AI Hub（83 工具）↗" }} /></a>
            <a href="https://ai-for-money.psyverse.fun/?src=book-of-elon" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4"><T v={{ en: "AI for Money Playbooks ↗", zh: "AI 搞钱实战配方库 ↗" }} /></a>
            <a href="https://psyverse.fun/payment?src=book-of-elon" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4"><T v={{ en: "Official Settlement (WeChat · Alipay · USDC · PayPal) ↗", zh: "官方收款通道（微信 · 支付宝 · USDC · PayPal）↗" }} /></a>
          </div>
        </div>
      </section>

      <footer className="border-t border-ink-100/10 bg-void-950 px-6 py-16 md:px-12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 md:grid-cols-3">
          <div>
            <div className="display text-xl text-ink-50">The Book of Elon</div>
            <div className="zh mt-1 text-sm text-ink-300">《埃隆之书》深度解读</div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-500">
              <T v={{ en: "An independent bilingual companion to Eric Jorgenson's anthology of Elon Musk's operating principles — the four-part framework, the Algorithm, first principles, the founder's arc, and the Musk Laws, rebuilt as original interactive analysis.", zh: "一份对埃里克·乔根森《马斯克操作原理选集》的独立双语解读——四部框架、算法之道、第一性原理、创始人的弧线，以及马斯克法则，重建为原创的交互分析。" }} />
            </p>
          </div>
          <div>
            <div className="label-mono">Themes · 主题</div>
            <ul className="mt-4 space-y-1.5 font-mono text-[0.65rem] uppercase tracking-[0.15em] text-ink-500">
              {SECTIONS.slice(0, 6).map((s) => (
                <li key={s.id}><a href={`#${s.id}`} className="hover:text-flux-400">{s.num} · <T v={s.title} /></a></li>
              ))}
            </ul>
          </div>
          <div>
            <div className="label-mono">Companion archives</div>
            <ul className="mt-4 space-y-1.5 text-sm text-ink-300">
              <li><a href="https://innovation-engines.psyverse.fun" className="hover:text-flux-400">Innovation Engines · 创新引擎</a></li>
              <li><a href="https://wealth-engine.psyverse.fun" className="hover:text-flux-400">Wealth Engine · 财富引擎</a></li>
              <li><a href="https://first-principles.psyverse.fun" className="hover:text-flux-400">First Principles · 第一性原理</a></li>
              <li><a href="https://elon-observatory.psyverse.fun" className="hover:text-flux-400">Elon Observatory · 马斯克观测站</a></li>
              <li className="pt-3"><a href="https://psyverse.fun" className="text-flux-500 hover:text-flux-400">↩ All Psyverse archives</a></li>
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-12 h-px max-w-7xl rule-flux" />
        <div className="mx-auto mt-6 flex max-w-7xl items-center justify-between text-[0.58rem] uppercase tracking-[0.3em] text-ink-500">
          <div>© 2026 Gewenbo · Psyverse · commentary</div>
          <div>EN · 中文 · educational</div>
        </div>
      </footer>
    </main>
  );
}

export default function ElonEngine() {
  return (
    <LangProvider>
      <Body />
    </LangProvider>
  );
}
