"use client";

import { useState } from "react";
import { useLang } from "./lang";

/* ─── types ──────────────────────────────────────────────────────────────── */

type ClusterId =
  | "purpose"
  | "first-principles"
  | "engineering"
  | "algorithm"
  | "speed"
  | "manufacturing"
  | "teams"
  | "risk";

type Law = {
  id: number;
  cluster: ClusterId;
  principle: { en: string; zh: string };
  gloss: { en: string; zh: string };
};

/* ─── cluster definitions ────────────────────────────────────────────────── */

type ClusterDef = {
  id: ClusterId;
  label: { en: string; zh: string };
  accent: string;        // CSS color for SVG / inline
  chipActive: string;    // static Tailwind bg class
  chipText: string;      // static Tailwind text class
  chipBorder: string;    // static Tailwind border class
  cardAccent: string;    // static Tailwind border-l class
  dotColor: string;      // static Tailwind bg class for dot
  numberColor: string;   // static Tailwind text class for law number
};

const CLUSTERS: ClusterDef[] = [
  {
    id: "purpose",
    label: { en: "Purpose", zh: "目标" },
    accent: "#ef3b2e",
    chipActive: "bg-flux-500/20",
    chipText: "text-flux-400",
    chipBorder: "border-flux-500/50",
    cardAccent: "border-l-flux-500",
    dotColor: "bg-flux-400",
    numberColor: "text-flux-500",
  },
  {
    id: "first-principles",
    label: { en: "First Principles", zh: "第一性原理" },
    accent: "#5b8def",
    chipActive: "bg-iris-500/20",
    chipText: "text-iris-400",
    chipBorder: "border-iris-500/50",
    cardAccent: "border-l-iris-500",
    dotColor: "bg-iris-400",
    numberColor: "text-iris-500",
  },
  {
    id: "engineering",
    label: { en: "Engineering", zh: "工程" },
    accent: "#d9a441",
    chipActive: "bg-gold-500/20",
    chipText: "text-gold-400",
    chipBorder: "border-gold-500/50",
    cardAccent: "border-l-gold-500",
    dotColor: "bg-gold-400",
    numberColor: "text-gold-500",
  },
  {
    id: "algorithm",
    label: { en: "The Algorithm", zh: "算法" },
    accent: "#f97316",
    chipActive: "bg-plasm-500/20",
    chipText: "text-plasm-400",
    chipBorder: "border-plasm-500/50",
    cardAccent: "border-l-plasm-500",
    dotColor: "bg-plasm-400",
    numberColor: "text-plasm-500",
  },
  {
    id: "speed",
    label: { en: "Speed & Urgency", zh: "速度" },
    accent: "#ff6f5e",
    chipActive: "bg-flux-400/20",
    chipText: "text-flux-400",
    chipBorder: "border-flux-400/50",
    cardAccent: "border-l-flux-400",
    dotColor: "bg-flux-500",
    numberColor: "text-flux-400",
  },
  {
    id: "manufacturing",
    label: { en: "Manufacturing", zh: "制造" },
    accent: "#9aa0b4",
    chipActive: "bg-steel-500/20",
    chipText: "text-steel-400",
    chipBorder: "border-steel-500/40",
    cardAccent: "border-l-steel-500",
    dotColor: "bg-steel-400",
    numberColor: "text-steel-500",
  },
  {
    id: "teams",
    label: { en: "Teams & Leadership", zh: "团队" },
    accent: "#93b4ff",
    chipActive: "bg-iris-400/20",
    chipText: "text-iris-400",
    chipBorder: "border-iris-400/50",
    cardAccent: "border-l-iris-400",
    dotColor: "bg-iris-500",
    numberColor: "text-iris-400",
  },
  {
    id: "risk",
    label: { en: "Risk & Resilience", zh: "风险" },
    accent: "#f0c46a",
    chipActive: "bg-gold-400/20",
    chipText: "text-gold-300",
    chipBorder: "border-gold-400/50",
    cardAccent: "border-l-gold-400",
    dotColor: "bg-gold-500",
    numberColor: "text-gold-400",
  },
];

/* ─── the 32 paraphrased laws ────────────────────────────────────────────── */

const LAWS: Law[] = [
  /* ── PURPOSE ── */
  {
    id: 1,
    cluster: "purpose",
    principle: {
      en: "Create more than you consume.",
      zh: "创造要多于消耗。",
    },
    gloss: {
      en: "Net positive contribution to civilization is the baseline standard of a worthwhile life.",
      zh: "对文明净正向贡献，是有价值人生的底线标准。",
    },
  },
  {
    id: 2,
    cluster: "purpose",
    principle: {
      en: "Pick problems by their effect on the long run.",
      zh: "以问题对长远的影响来选择它。",
    },
    gloss: {
      en: "The size of the mission sets the ceiling on everything else you can achieve.",
      zh: "使命的规模决定了你所能成就的一切上限。",
    },
  },
  {
    id: 3,
    cluster: "purpose",
    principle: {
      en: "Act to raise the probability that the future is good.",
      zh: "行动以提升未来向好的概率。",
    },
    gloss: {
      en: "Decisions should be evaluated against their expected impact on humanity's trajectory, not quarterly returns.",
      zh: "决策应以对人类轨迹的预期影响来衡量，而非季度回报。",
    },
  },
  {
    id: 4,
    cluster: "purpose",
    principle: {
      en: "A life of value, not a life of status.",
      zh: "活出价值，而非活出地位。",
    },
    gloss: {
      en: "Status is how others rank you; value is what you actually leave behind.",
      zh: "地位是别人给你的排名，价值是你真正留下的东西。",
    },
  },

  /* ── FIRST PRINCIPLES ── */
  {
    id: 5,
    cluster: "first-principles",
    principle: {
      en: "Reason from physics, not from analogy.",
      zh: "从物理出发推理，而非借助类比。",
    },
    gloss: {
      en: "Analogy inherits the constraints of whoever built the previous thing; physics only inherits the constraints of reality.",
      zh: "类比继承了前人的局限；物理只继承现实本身的局限。",
    },
  },
  {
    id: 6,
    cluster: "first-principles",
    principle: {
      en: "Treat every belief as provisional; update relentlessly.",
      zh: "把每个信念视为暂定的；不断更新它。",
    },
    gloss: {
      en: "The discipline is not being right — it is getting less wrong faster than your competitors.",
      zh: "功夫不在于正确，而在于比竞争者更快地减少错误。",
    },
  },
  {
    id: 7,
    cluster: "first-principles",
    principle: {
      en: "Physics doesn't negotiate.",
      zh: "物理定律不讲谈判。",
    },
    gloss: {
      en: "Financial models, market conventions, and industry norms can all be argued with — thermodynamics cannot.",
      zh: "财务模型、市场惯例、行业规范都可以辩论——热力学不行。",
    },
  },
  {
    id: 8,
    cluster: "first-principles",
    principle: {
      en: "Know what the theoretical limit is, then aim there.",
      zh: "知道理论极限在哪里，然后以此为目标。",
    },
    gloss: {
      en: "The theoretical-best number defines your north star; any gap between it and current practice is exploitable.",
      zh: "理论最优值定义了你的北极星；与现实之间的任何差距都是可利用的机会。",
    },
  },

  /* ── ENGINEERING ── */
  {
    id: 9,
    cluster: "engineering",
    principle: {
      en: "Know the true cost of every component.",
      zh: "了解每个零件的真实成本。",
    },
    gloss: {
      en: "If a part costs 10× what physics requires, that gap is a design failure waiting to be fixed.",
      zh: "若一个零件的成本是物理下限的十倍，那差距就是等待修复的设计失败。",
    },
  },
  {
    id: 10,
    cluster: "engineering",
    principle: {
      en: "Great engineers are the constraint — not capital.",
      zh: "顶尖工程师才是瓶颈，而非资金。",
    },
    gloss: {
      en: "Compressing the best technical talent onto one hard problem moves faster than any budget can.",
      zh: "把最优秀的技术人才压缩到一个难题上，比任何预算都推进得更快。",
    },
  },
  {
    id: 11,
    cluster: "engineering",
    principle: {
      en: "Taste is not innate — it is learned by building.",
      zh: "品味不是天生的——它是在建造中习得的。",
    },
    gloss: {
      en: "Aesthetic judgment sharpens exactly like engineering judgment: by making things, getting feedback, and iterating.",
      zh: "审美判断和工程判断的磨砺方式完全相同：制造、获得反馈、迭代。",
    },
  },
  {
    id: 12,
    cluster: "engineering",
    principle: {
      en: "The best part is the part you eliminated.",
      zh: "最好的零件是那个你删掉的零件。",
    },
    gloss: {
      en: "Every component that does not exist cannot fail, cannot be sourced, and cannot drive cost.",
      zh: "每一个不存在的零部件都不会失效、不需要采购、不会推高成本。",
    },
  },

  /* ── THE ALGORITHM ── */
  {
    id: 13,
    cluster: "algorithm",
    principle: {
      en: "Question every requirement before accepting it.",
      zh: "在接受任何需求之前先质疑它。",
    },
    gloss: {
      en: "Every constraint came from a person; that person's assumptions may be outdated or simply wrong.",
      zh: "每一项约束都来自某个人；那个人的假设可能已经过时，或者根本就是错的。",
    },
  },
  {
    id: 14,
    cluster: "algorithm",
    principle: {
      en: "Delete before you simplify.",
      zh: "先删除，再简化。",
    },
    gloss: {
      en: "Simplifying a step that should not exist is a waste; deletion costs nothing and removes complexity at the root.",
      zh: "简化一个本不该存在的步骤是浪费；删除零成本且从根本上消除了复杂性。",
    },
  },
  {
    id: 15,
    cluster: "algorithm",
    principle: {
      en: "Simplify before you accelerate.",
      zh: "先简化，再提速。",
    },
    gloss: {
      en: "Automating a flawed process at high speed just produces flawed outputs faster.",
      zh: "以高速自动化一个有缺陷的流程，只会更快地产生有缺陷的输出。",
    },
  },
  {
    id: 16,
    cluster: "algorithm",
    principle: {
      en: "Automate last, not first.",
      zh: "自动化应最后做，而非最先做。",
    },
    gloss: {
      en: "The sequence matters: requirements → delete → simplify → optimize → then automate.",
      zh: "顺序至关重要：质疑需求 → 删除 → 简化 → 优化 → 最后才自动化。",
    },
  },
  {
    id: 17,
    cluster: "algorithm",
    principle: {
      en: "Over-delete; then add back only what is essential.",
      zh: "过度删除；然后只把必要的加回来。",
    },
    gloss: {
      en: "Under-deleting is the more common failure mode — most organizations never cut deep enough.",
      zh: "删除不够才是更常见的失败模式——大多数组织从未削减到足够深的程度。",
    },
  },

  /* ── SPEED & URGENCY ── */
  {
    id: 18,
    cluster: "speed",
    principle: {
      en: "Innovation rate is the metric that matters.",
      zh: "创新速率才是真正重要的指标。",
    },
    gloss: {
      en: "How fast you iterate, not how perfect each iteration is, determines whether you win.",
      zh: "你迭代的速度，而非每次迭代的完美程度，决定了你是否能够赢。",
    },
  },
  {
    id: 19,
    cluster: "speed",
    principle: {
      en: "Identify the worst bottleneck and smash it.",
      zh: "找出最严重的瓶颈并打破它。",
    },
    gloss: {
      en: "Improving anything other than the current constraint is invisible to the system's output.",
      zh: "改善当前瓶颈之外的任何事物，对系统产出都是不可见的。",
    },
  },
  {
    id: 20,
    cluster: "speed",
    principle: {
      en: "Parallelize everything that can run in parallel.",
      zh: "凡可并行之事皆并行推进。",
    },
    gloss: {
      en: "Sequential thinking is a cognitive habit, not a physical law; most complex problems have parallel paths.",
      zh: "串行思维是认知习惯，不是物理定律；大多数复杂问题都有并行路径。",
    },
  },
  {
    id: 21,
    cluster: "speed",
    principle: {
      en: "Aggressive deadlines force better designs.",
      zh: "激进的截止日期倒逼更好的设计。",
    },
    gloss: {
      en: "Constraint is generative: a timeline that seems impossible pressures teams to drop unnecessary complexity.",
      zh: "约束具有创造性：看似不可能的时间线迫使团队舍弃不必要的复杂性。",
    },
  },

  /* ── MANUFACTURING ── */
  {
    id: 22,
    cluster: "manufacturing",
    principle: {
      en: "The factory is the product.",
      zh: "工厂本身就是产品。",
    },
    gloss: {
      en: "Building the machine that makes the machine is the harder and more valuable engineering challenge.",
      zh: "建造制造机器的机器，是更难也更有价值的工程挑战。",
    },
  },
  {
    id: 23,
    cluster: "manufacturing",
    principle: {
      en: "A prototype proves possible; a production line proves real.",
      zh: "原型证明可能性；生产线证明现实性。",
    },
    gloss: {
      en: "Getting to volume is an entirely different problem from getting to one — and usually the harder one.",
      zh: "量产是一个与制造单件完全不同的问题——通常更难。",
    },
  },
  {
    id: 24,
    cluster: "manufacturing",
    principle: {
      en: "Manufacturing capability is the deepest moat.",
      zh: "制造能力是最深的护城河。",
    },
    gloss: {
      en: "Software can be copied overnight; the ability to build complex physical things at scale cannot.",
      zh: "软件可以一夜之间被复制；大规模制造复杂实物的能力无法被这样复制。",
    },
  },
  {
    id: 25,
    cluster: "manufacturing",
    principle: {
      en: "You must touch the thing you are building.",
      zh: "你必须亲手接触你正在建造的东西。",
    },
    gloss: {
      en: "Physical proximity to the process surfaces problems that dashboards and reports permanently hide.",
      zh: "与制造过程的物理接近能暴露出仪表板和报告永久隐藏的问题。",
    },
  },

  /* ── TEAMS & LEADERSHIP ── */
  {
    id: 26,
    cluster: "teams",
    principle: {
      en: "A small team of extraordinary people outperforms an army of average ones.",
      zh: "一支由非凡之人组成的小团队，胜过一支平庸者大军。",
    },
    gloss: {
      en: "Talent density, not headcount, is the true measure of organizational strength.",
      zh: "人才密度，而非人员规模，才是组织实力的真实衡量标准。",
    },
  },
  {
    id: 27,
    cluster: "teams",
    principle: {
      en: "Lead from the front, not from the conference room.",
      zh: "从一线领导，而非从会议室领导。",
    },
    gloss: {
      en: "Credibility with builders requires being a builder — proximity to the hard work is not optional.",
      zh: "在建造者中建立公信力，要求自己也是建造者——靠近艰难工作不是可选项。",
    },
  },
  {
    id: 28,
    cluster: "teams",
    principle: {
      en: "Treat stated requirements as opening bids.",
      zh: "将既定要求视为开价，而非定论。",
    },
    gloss: {
      en: "Most requirements encode someone's current understanding, not physics; they should be renegotiated freely.",
      zh: "大多数需求编码的是某人当前的认知，而非物理规律；它们应当可以自由重新协商。",
    },
  },
  {
    id: 29,
    cluster: "teams",
    principle: {
      en: "Ability over ego, always.",
      zh: "能力永远优先于自我。",
    },
    gloss: {
      en: "Protecting the ego of a weak performer costs the entire team its output ceiling.",
      zh: "保护一个表现弱者的自我，代价是整个团队的产出上限。",
    },
  },
  {
    id: 30,
    cluster: "teams",
    principle: {
      en: "Bad news travels fast — that is the design.",
      zh: "坏消息要快速传播——这是系统的设计目标。",
    },
    gloss: {
      en: "A culture where problems surface immediately is far more robust than one that surfaces them in the post-mortem.",
      zh: "一个问题能立即浮出水面的文化，远比问题在事后总结时才出现的文化更健壮。",
    },
  },

  /* ── RISK & RESILIENCE ── */
  {
    id: 31,
    cluster: "risk",
    principle: {
      en: "Facing fear dissolves it.",
      zh: "直面恐惧，恐惧便消散。",
    },
    gloss: {
      en: "Most feared outcomes, examined clearly, are either survivable or already being avoided by preparation.",
      zh: "大多数令人恐惧的结果，经过清晰审视，要么是可承受的，要么已在准备中被规避。",
    },
  },
  {
    id: 32,
    cluster: "risk",
    principle: {
      en: "Once you've bet everything and survived, bet again.",
      zh: "一旦你押上了一切并活了下来，就再押一次。",
    },
    gloss: {
      en: "Risk tolerance compounds: each survived existential bet expands the envelope of what seems possible.",
      zh: "风险承受力会复利增长：每一次存活下来的生死押注，都扩展了可能性的边界。",
    },
  },
  {
    id: 33,
    cluster: "risk",
    principle: {
      en: "Quit only when you are dead or incapacitated.",
      zh: "只有死亡或丧失能力时才放弃。",
    },
    gloss: {
      en: "The option to quit should never exist in the decision set; it distorts every downstream choice.",
      zh: "放弃的选项不应该存在于决策集合里；它会扭曲每一个后续选择。",
    },
  },
  {
    id: 34,
    cluster: "risk",
    principle: {
      en: "Catastrophic failure is the only failure worth avoiding.",
      zh: "灾难性失败是唯一值得规避的失败。",
    },
    gloss: {
      en: "Recoverable failures are tuition; non-recoverable ones end the game entirely.",
      zh: "可恢复的失败是学费；不可恢复的失败则彻底终结游戏。",
    },
  },
  {
    id: 35,
    cluster: "risk",
    principle: {
      en: "Treat life as a game you can replay and iterate.",
      zh: "把生命当作一场可以重玩和迭代的游戏。",
    },
    gloss: {
      en: "The play-frame lowers the emotional cost of failure and keeps experimentation running at full speed.",
      zh: "游戏框架降低了失败的情绪成本，并让实验保持全速运行。",
    },
  },
  {
    id: 36,
    cluster: "risk",
    principle: {
      en: "Humor is load-bearing infrastructure.",
      zh: "幽默是承重的基础设施。",
    },
    gloss: {
      en: "A sense of absurdity under pressure keeps judgment clear when everything around you is collapsing.",
      zh: "在压力下保持对荒诞感的觉察，能在一切崩塌时维持清醒的判断。",
    },
  },
];

/* ─── cluster lookup helper ──────────────────────────────────────────────── */

function getCluster(id: ClusterId): ClusterDef {
  return CLUSTERS.find((c) => c.id === id)!;
}

/* ─── cluster chip ───────────────────────────────────────────────────────── */

function ClusterChip({
  cluster,
  count,
  active,
  onClick,
  lang,
}: {
  cluster: ClusterDef;
  count: number;
  active: boolean;
  onClick: () => void;
  lang: string;
}) {
  const label = lang === "zh" ? cluster.label.zh : cluster.label.en;

  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`
        inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs
        transition-all duration-200 cursor-pointer select-none
        ${active
          ? `${cluster.chipActive} ${cluster.chipText} ${cluster.chipBorder}`
          : "bg-void-800/60 text-ink-500 border-void-600/60 hover:text-ink-300 hover:border-steel-500/30"
        }
      `}
    >
      {active && (
        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cluster.dotColor}`} />
      )}
      <span className={`label-mono text-[0.56rem] tracking-widest ${lang === "zh" ? "zh" : ""}`}>
        {label}
      </span>
      <span
        className={`label-mono text-[0.52rem] px-1 py-0.5 rounded-md ${
          active ? cluster.chipActive : "bg-void-700/60"
        }`}
        style={{ letterSpacing: "0.1em" }}
      >
        {count}
      </span>
    </button>
  );
}

/* ─── law card ───────────────────────────────────────────────────────────── */

function LawCard({ law, lang }: { law: Law; lang: string }) {
  const cluster = getCluster(law.cluster);

  return (
    <article
      className={`
        panel rounded-xl border-l-2 ${cluster.cardAccent}
        px-4 py-4 flex flex-col gap-2.5 rise-in
      `}
    >
      {/* number + cluster badge row */}
      <div className="flex items-center justify-between gap-2">
        <span className={`label-mono text-[0.52rem] ${cluster.numberColor}`}>
          LAW {String(law.id).padStart(2, "0")}
        </span>
        <span
          className={`label-mono text-[0.48rem] px-2 py-0.5 rounded-full border ${cluster.chipText} ${cluster.chipBorder}`}
          style={{ background: cluster.accent + "14" }}
        >
          <span className={lang === "zh" ? "zh" : ""}>
            {lang === "zh" ? cluster.label.zh : cluster.label.en}
          </span>
        </span>
      </div>

      {/* principle */}
      <p
        className={`text-ink-50 text-sm font-medium leading-snug ${lang === "zh" ? "zh" : "display"}`}
        style={{ fontFamily: lang === "zh" ? undefined : '"Fraunces", ui-serif, serif', fontWeight: 600 }}
      >
        {lang === "zh" ? law.principle.zh : law.principle.en}
      </p>

      {/* hairline divider */}
      <div
        className="h-px"
        style={{ background: cluster.accent + "25" }}
      />

      {/* gloss */}
      <p
        className={`text-ink-500 text-xs leading-relaxed ${lang === "zh" ? "zh leading-loose" : ""}`}
        style={{ fontFamily: lang === "zh" ? undefined : '"Newsreader", ui-serif, serif' }}
      >
        {lang === "zh" ? law.gloss.zh : law.gloss.en}
      </p>
    </article>
  );
}

/* ─── main export ────────────────────────────────────────────────────────── */

export default function MuskLaws() {
  const { lang } = useLang();
  const L = (en: string, zh: string) => lang === "zh" ? zh : en;

  const [activeCluster, setActiveCluster] = useState<ClusterId | "all">("all");

  const filteredLaws =
    activeCluster === "all"
      ? LAWS
      : LAWS.filter((l) => l.cluster === activeCluster);

  const countFor = (id: ClusterId) => LAWS.filter((l) => l.cluster === id).length;

  const activeClusterDef =
    activeCluster !== "all" ? getCluster(activeCluster) : null;

  return (
    <section className="w-full max-w-5xl mx-auto px-4 py-12 flex flex-col gap-10">

      {/* ── section header ── */}
      <div className="flex flex-col gap-4 max-w-3xl">
        <div className="label-mono text-flux-400">
          {L("System 10 · Operating Principles", "系统 10 · 运营原则")}
        </div>
        <h2 className="display text-4xl md:text-5xl spark-text leading-none">
          {L("The Musk Laws", "马斯克法则")}
        </h2>
        <p
          className={`text-base text-ink-300 leading-relaxed max-w-2xl ${lang === "zh" ? "zh" : ""}`}
          style={{ fontFamily: lang === "zh" ? undefined : '"Newsreader", ui-serif, serif' }}
        >
          {L(
            "A distillation of the operating principles running through Elon Musk's decisions — paraphrased as analytical observations, grouped into eight thematic clusters.",
            "贯穿埃隆·马斯克决策的运营原则精粹——以分析性观察的形式重新表述，归纳为八个主题群组。"
          )}
        </p>

        {/* attribution */}
        <div
          className="inline-flex items-center gap-2 rounded-lg border border-steel-500/20 bg-void-800/50 px-3 py-2 self-start"
        >
          <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
            <circle cx="6" cy="6" r="5" fill="none" stroke="#9aa0b4" strokeWidth="1.2" />
            <line x1="6" y1="5" x2="6" y2="9" stroke="#9aa0b4" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="6" cy="3.5" r="0.8" fill="#9aa0b4" />
          </svg>
          <span
            className={`text-[0.65rem] text-ink-500 ${lang === "zh" ? "zh" : ""}`}
            style={{ fontFamily: lang === "zh" ? undefined : '"Newsreader", ui-serif, serif' }}
          >
            {L(
              "Principles paraphrased in original words — based on Eric Jorgenson's «The Book of Elon»",
              "原创措辞转述原则——基于埃里克·乔根森所著《马斯克之书》"
            )}
          </span>
        </div>
      </div>

      {/* ── cluster filter chips ── */}
      <div className="flex flex-col gap-3">
        <div className="label-mono text-[0.55rem] text-ink-500">
          {L("FILTER BY CLUSTER", "按主题筛选")}
        </div>

        <div className="flex flex-wrap gap-2">
          {/* All chip */}
          <button
            onClick={() => setActiveCluster("all")}
            aria-pressed={activeCluster === "all"}
            className={`
              inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5
              transition-all duration-200 cursor-pointer select-none
              ${activeCluster === "all"
                ? "bg-flux-500/15 text-flux-400 border-flux-500/40"
                : "bg-void-800/60 text-ink-500 border-void-600/60 hover:text-ink-300 hover:border-steel-500/30"
              }
            `}
          >
            <span className="label-mono text-[0.56rem] tracking-widest">
              {L("ALL", "全部")}
            </span>
            <span
              className={`label-mono text-[0.52rem] px-1 py-0.5 rounded-md ${
                activeCluster === "all" ? "bg-flux-500/20" : "bg-void-700/60"
              }`}
            >
              {LAWS.length}
            </span>
          </button>

          {CLUSTERS.map((c) => (
            <ClusterChip
              key={c.id}
              cluster={c}
              count={countFor(c.id)}
              active={activeCluster === c.id}
              onClick={() =>
                setActiveCluster(activeCluster === c.id ? "all" : c.id)
              }
              lang={lang}
            />
          ))}
        </div>
      </div>

      {/* ── active cluster description strip ── */}
      {activeClusterDef && (
        <div
          className="rounded-xl border px-4 py-3 flex items-center gap-3 rise-in"
          style={{
            borderColor: activeClusterDef.accent + "30",
            background: activeClusterDef.accent + "08",
          }}
        >
          <span
            className="w-2 h-2 rounded-full flex-shrink-0 pulse"
            style={{ background: activeClusterDef.accent, boxShadow: `0 0 6px 2px ${activeClusterDef.accent}55` }}
          />
          <div className="flex items-baseline gap-2 flex-wrap">
            <span
              className={`label-mono text-[0.6rem] ${activeClusterDef.chipText}`}
            >
              {lang === "zh" ? activeClusterDef.label.zh : activeClusterDef.label.en}
            </span>
            <span className="text-ink-500 text-xs" style={{ fontFamily: '"Newsreader", ui-serif, serif' }}>
              —
            </span>
            <span
              className={`text-ink-300 text-xs ${lang === "zh" ? "zh" : ""}`}
              style={{ fontFamily: lang === "zh" ? undefined : '"Newsreader", ui-serif, serif' }}
            >
              {L(
                `${filteredLaws.length} laws in this cluster`,
                `此主题共 ${filteredLaws.length} 条法则`
              )}
            </span>
          </div>
        </div>
      )}

      {/* ── law cards grid ── */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        aria-live="polite"
        aria-label={L("Filtered laws", "已筛选法则")}
      >
        {filteredLaws.map((law) => (
          <LawCard key={law.id} law={law} lang={lang} />
        ))}
      </div>

      {/* ── rule divider ── */}
      <div className="h-px rule-flux rounded-full opacity-30" />

      {/* ── closing note ── */}
      <div
        className="rounded-2xl border px-6 py-5 text-sm leading-relaxed"
        style={{
          borderColor: "rgba(239,59,46,0.10)",
          background: "rgba(239,59,46,0.03)",
        }}
      >
        <p
          className={`text-ink-300 ${lang === "zh" ? "zh leading-loose" : ""}`}
          style={{ fontFamily: lang === "zh" ? undefined : '"Newsreader", ui-serif, serif' }}
        >
          {L(
            "These are analytical paraphrases — not the book's verbatim text. They represent the underlying logic of each principle as observed across Musk's ventures. For the primary source, see Eric Jorgenson's «The Book of Elon» (2025).",
            "这些是分析性转述——并非原书的逐字文本。它们代表了从马斯克各项事业中观察到的每条原则的底层逻辑。原始资料请参阅埃里克·乔根森所著《马斯克之书》（2025年）。"
          )}
        </p>
      </div>

    </section>
  );
}
