"use client";

import { useState } from "react";
import { useLang, T } from "./lang";
import type { Bi } from "./lang";

/* ─── data ─────────────────────────────────────────────────────────────────── */

type Voice = {
  id: string;
  role: Bi;
  blurb: Bi;
  /** Full Tailwind classes for the active tab state */
  tabActive: string;
  border: string;
  bgFrom: string;
  textAccent: string;
};

const VOICES: Voice[] = [
  {
    id: "physicist",
    role:      { en: "Physicist",               zh: "物理学家" },
    blurb:     { en: "first principles, what physics covers and what it doesn't",
                 zh: "第一性原理——物理学能覆盖的与不能覆盖的" },
    tabActive: "border-iris-500/60 bg-iris-500/10 text-iris-400",
    border:    "border-iris-500/40",
    bgFrom:    "from-iris-500/[0.07]",
    textAccent:"text-iris-400",
  },
  {
    id: "founder",
    role:      { en: "Founder",                 zh: "创始人" },
    blurb:     { en: "company-building, betting everything and re-risking",
                 zh: "建立公司，孤注一掷，反复下注" },
    tabActive: "border-flux-500/60 bg-flux-500/10 text-flux-400",
    border:    "border-flux-500/40",
    bgFrom:    "from-flux-500/[0.07]",
    textAccent:"text-flux-400",
  },
  {
    id: "engineer",
    role:      { en: "Engineer",                zh: "工程师" },
    blurb:     { en: "the Algorithm, manufacturing, the factory as product",
                 zh: "算法、制造、工厂即产品" },
    tabActive: "border-steel-500/60 bg-steel-500/10 text-steel-400",
    border:    "border-steel-500/40",
    bgFrom:    "from-steel-500/[0.07]",
    textAccent:"text-steel-400",
  },
  {
    id: "manager",
    role:      { en: "Manager",                 zh: "管理者" },
    blurb:     { en: "teams, the 'special forces' standard, ownership, human cost",
                 zh: "团队、特种部队标准、所有权、人力代价" },
    tabActive: "border-gold-500/60 bg-gold-500/10 text-gold-400",
    border:    "border-gold-500/40",
    bgFrom:    "from-gold-500/[0.07]",
    textAccent:"text-gold-400",
  },
  {
    id: "futurist",
    role:      { en: "Civilisation Futurist",   zh: "文明未来学者" },
    blurb:     { en: "multiplanetary, abundance, existential risk, the long view",
                 zh: "多星球文明、丰裕、生存风险、长远视角" },
    tabActive: "border-gold-400/60 bg-gold-400/10 text-gold-300",
    border:    "border-gold-400/40",
    bgFrom:    "from-gold-400/[0.07]",
    textAccent:"text-gold-300",
  },
  {
    id: "skeptic",
    role:      { en: "Skeptic",                 zh: "怀疑者" },
    blurb:     { en: "survivorship bias, costs paid by others, rhetoric vs. reality",
                 zh: "幸存者偏差、他人承担的代价、修辞与现实" },
    tabActive: "border-plasm-500/60 bg-plasm-500/10 text-plasm-400",
    border:    "border-plasm-500/40",
    bgFrom:    "from-plasm-500/[0.07]",
    textAccent:"text-plasm-400",
  },
];

/* ─── questions + voice answers ──────────────────────────────────────────────── */

type QA = {
  q: Bi;
  answers: Record<string, Bi>;
};

const QUESTIONS: QA[] = [
  {
    q: {
      en: "Does first-principles thinking generalise beyond physics?",
      zh: "第一性原理思维能推广到物理学之外吗？",
    },
    answers: {
      physicist: {
        en: "First-principles reasoning in physics means deriving results from established fundamental laws without relying on empirical rules of thumb — you start from Maxwell's equations, not from 'similar motors have always been built this way.' Applied to engineering, the approach is genuinely powerful: it correctly demolished the battery-cost orthodoxy by decomposing a cell into commodity materials. But physics also teaches that the method has hard limits. In complex adaptive systems — markets, organisations, human psychology — the 'fundamental laws' are contested, emergent, or simply unknown. When you apply physics-style decomposition to social or institutional problems, you risk mistaking the absence of a principled explanation for the absence of a constraint. The constraint may be real even if it cannot yet be derived.",
        zh: "物理学中的第一性原理推理意味着从已确立的基本定律出发推导结论，而不依赖经验法则——你从麦克斯韦方程组出发，而不是从\"类似的电机一直都是这样制造的\"出发。应用于工程，这种方法确实很强大：它通过将电池分解为大宗商品材料，正确地推翻了电池成本的正统观念。但物理学也告诉我们，这种方法有严格的限制。在复杂自适应系统中——市场、组织、人类心理——\"基本定律\"是有争议的、涌现的或根本不为人知的。当你将物理风格的分解应用于社会或制度问题时，你有可能把缺乏原则性解释误认为缺乏约束。即使这种约束尚无法推导，它也可能是真实存在的。",
      },
      founder: {
        en: "In practice the method feels less like pure deduction and more like forcing yourself to ask 'why' until you hit something that cannot be argued away. When we were deciding whether to build our own factories, the analogy was that every other car company outsourced this — but when we decomposed the actual cost structure and the actual control requirements, outsourcing looked expensive and slow. You don't need to solve the problem from physics; you need to be willing to distrust inherited answers long enough to check them. That discipline — not the formalism — is what most companies lack. The risk is that founders who believe they are doing first-principles thinking are sometimes just discarding expertise they haven't yet understood.",
        zh: "在实践中，这种方法感觉不那么像纯粹的演绎，更像是强迫自己不断追问\"为什么\"，直到触及某个无可辩驳的东西。当我们决定是否建立自己的工厂时，类比是所有其他汽车公司都将此外包——但当我们分解实际成本结构和实际控制要求时，外包看起来既昂贵又缓慢。你不需要从物理学解决问题；你需要愿意对继承来的答案保持足够长时间的不信任，以便检验它们。这种纪律——而非形式主义——才是大多数公司所缺乏的。风险在于，认为自己在进行第一性原理思维的创始人，有时只是在抛弃他们尚未理解的专业知识。",
      },
      engineer: {
        en: "The engineering version is more procedural than philosophical. The five-step Algorithm — question the requirement, delete parts, simplify, accelerate, automate — is first-principles applied to process: always ask whether a component is necessary before optimising it. Deleting unnecessary parts is structurally cheaper than making them more efficient. What makes this tractable in hardware is that physical systems have relatively legible constraints: mass, heat, current, tolerance stacks. The method is harder in software where the constraints are invisible until they fail. The real discipline is step zero: correctly identifying what the requirement actually is, because optimising against the wrong requirement at high speed produces waste very efficiently.",
        zh: "工程版本比哲学版本更具程序性。五步算法——质疑需求、删除零件、简化、加速、自动化——是应用于流程的第一性原理：在优化组件之前，始终询问该组件是否有必要。删除不必要的零件在结构上比让它们更高效更便宜。使这在硬件中易于操作的原因是，物理系统具有相对清晰的约束：质量、热量、电流、公差累积。这种方法在软件中更难，因为约束在失效之前是不可见的。真正的纪律是第零步：正确识别需求实际上是什么，因为以高速针对错误需求进行优化会非常高效地产生浪费。",
      },
      manager: {
        en: "First-principles thinking applied to organisations means treating every policy, process, and hierarchy as provisional until justified. That has real value: bureaucratic accretion is genuinely costly, and most large organisations accumulate procedures that serve no current purpose. But organisations are not physical systems. When you delete a part of a machine, the machine doesn't resist or mourn. When you delete a layer of management or a team, you delete relationships, institutional memory, and psychological safety simultaneously. The method works best when the founder has the technical depth to distinguish a genuinely unnecessary constraint from one that was obscure but load-bearing. The failure mode is high confidence applied to things you don't yet understand.",
        zh: "应用于组织的第一性原理思维，意味着将每项政策、流程和层级都视为临时性的，直到其被证明合理。这确实有价值：官僚积累确实代价高昂，大多数大型组织积累了不再服务于当前目的的程序。但组织不是物理系统。当你删除机器的一个零件时，机器不会抵抗或悲哀。当你删除一个管理层或一个团队时，你同时删除了关系、机构记忆和心理安全感。当创始人具有足够的技术深度，能够区分真正不必要的约束与看似模糊但实际承重的约束时，这种方法效果最好。失败模式是对你尚未理解的事物持有高度自信。",
      },
      futurist: {
        en: "The civilisational importance of first-principles thinking is that it is the only methodology that reliably produces discontinuous outcomes. Analogical thinking — improving on what exists — produces S-curve progress. First-principles thinking occasionally produces a step change. The 20th century's most important technological transitions — nuclear energy, computing, genomics — all required someone to look past the incumbent analogy and derive from fundamentals. Whether Musk's specific application of the method to rockets and cars constitutes genuine first-principles work or sophisticated engineering intuition dressed in the language of physics is a debate worth having. But the civilisational bet that the method can unlock multiplanetary capability does not depend on resolving that debate.",
        zh: "第一性原理思维的文明意义在于，它是唯一能可靠产生不连续结果的方法论。类比思维——改进现有事物——产生S曲线式进步。第一性原理思维偶尔会产生阶跃式变化。20世纪最重要的技术转型——核能、计算机、基因组学——都需要有人超越现有类比，从基础出发推导。马斯克将这种方法具体应用于火箭和汽车，是否构成真正的第一性原理工作，还是以物理学语言包装的精湛工程直觉，这是一个值得探讨的争论。但认为该方法能解锁多星球能力的文明赌注，并不依赖于解决这一争论。",
      },
      skeptic: {
        en: "The first-principles brand is doing a great deal of rhetorical work in the Musk mythology, and it is worth examining what it actually explains. Several of the most cited examples — battery cost decomposition, rocket reusability — are better described as rigorous market and engineering analysis combined with willingness to absorb losses while learning, not deduction from physics. Many engineers and startup founders do equivalent analysis without invoking the terminology. The framing also conveniently obscures what the method cannot explain: why some first-principles analyses produce billion-dollar companies and others produce expensive failures. The answer involves access to capital, timing, political relationships, and luck — none of which appear in the derivation. A methodology that predicts success only in retrospect should be held to a higher evidential standard.",
        zh: "第一性原理品牌在马斯克神话中承担了大量修辞工作，值得审视它实际上解释了什么。几个最常被引用的例子——电池成本分解、火箭可复用性——更准确地描述为严格的市场和工程分析结合愿意在学习中承担损失，而非从物理学出发的演绎。许多工程师和创业创始人在不援引这一术语的情况下进行等效分析。这种框架还方便地掩盖了该方法无法解释的内容：为什么某些第一性原理分析产生数十亿美元的公司，而另一些产生昂贵的失败。答案涉及资本获取、时机、政治关系和运气——这些都不出现在推导过程中。只在事后才能预测成功的方法论，应当被置于更高的证据标准之下。",
      },
    },
  },

  {
    q: {
      en: "Is 'bet everything again' genius or survivorship bias?",
      zh: "\"再次孤注一掷\"是天才之举，还是幸存者偏差？",
    },
    answers: {
      physicist: {
        en: "Physics is useful here only as an analogy. Survivorship bias is a statistical error: you observe the winners because the losers are absent from the sample. Whether a single individual's strategy was 'correct' depends on what would have happened across the full distribution of possible outcomes — a counterfactual that is in principle unobservable. What can be said is that reinvesting capital into technically difficult problems with long feedback loops and high upfront costs is a strategy that standard expected-value analysis in venture capital does not typically recommend. That does not make it wrong; it may reflect private information, genuine tolerance for ruin, or a different objective function. But the physics frame cannot adjudicate between genius and lucky.",
        zh: "物理学在这里只能作为类比。幸存者偏差是一种统计错误：你观察到了赢家，因为输家在样本中缺席。单个个体的策略是否\"正确\"，取决于在所有可能结果的完整分布中会发生什么——这是一个原则上不可观测的反事实。可以说的是，将资本再投入技术上困难、反馈周期长、前期成本高的问题，是标准的风险投资预期价值分析通常不推荐的策略。这并不意味着它是错误的；它可能反映了私人信息、真正的对破产的容忍度，或者不同的目标函数。但物理学框架无法裁决天才与幸运之间的区别。",
      },
      founder: {
        en: "From inside the decision, it does not feel like a calculated bet so much as a compulsion. When Tesla was weeks from bankruptcy in 2008 and SpaceX had just had its third consecutive launch failure, reinvesting the last of the PayPal money was not the output of an expected-value calculation — it was closer to an inability to imagine stopping. That psychological state is probably not generalisable as advice. The honest answer is that the outcome tells you whether the compulsion was genius; the compulsion itself tells you nothing. What the episode does demonstrate is that high-conviction founders will sometimes survive situations that rational actors would exit, because they literally do not process the situation as a choice.",
        zh: "从决策内部来看，这与其说是经过计算的赌注，不如说是一种强迫冲动。当2008年特斯拉距离破产只有数周，而SpaceX刚刚经历了第三次连续发射失败时，将PayPal的最后一笔钱重新投入，不是预期价值计算的输出——它更接近于一种无法想象停止的心理状态。这种心理状态可能无法作为可推广的建议。诚实的答案是，结果告诉你这种冲动是否是天才；冲动本身什么也告诉不了你。这段插曲确实证明了，高度信念的创始人有时会在理性行为者会选择退出的情况下幸存下来，因为他们从字面意义上不把这种情况处理为一个选择。",
      },
      engineer: {
        en: "The engineering reading of the 2008 double-down is not primarily about bet-sizing; it is about what was learned from the first three Falcon 1 failures. Each failure was extensively post-mortemed, design changes were implemented, and the fourth launch succeeded. The pattern is consistent with a rigorous iterative engineering process: fail fast, learn, update, retry. The financial structure — betting the remaining capital — is what made the iteration possible rather than the thing worth admiring on its own. Companies that run structured failure-and-learn cycles with adequate capital almost always converge on workable solutions; the question is whether they have enough runway to get there. Musk had barely enough.",
        zh: "对2008年双倍下注的工程学解读，主要不是关于赌注大小；而是关于从前三次猎鹰1号失败中学到了什么。每次失败都进行了广泛的复盘，实施了设计变更，第四次发射成功了。这种模式与严格的迭代工程流程一致：快速失败、学习、更新、重试。资金结构——押上剩余资本——使迭代成为可能，而不是本身值得钦佩的东西。以充足资本运行结构化失败-学习循环的公司，几乎总能收敛到可行的解决方案；问题是他们是否有足够的运营时间到达那里。马斯克勉强够用。",
      },
      manager: {
        en: "The parts of the story that get less attention are the people who were inside the companies during those near-death moments. Tesla's 2008 crisis involved mass layoffs, salary deferrals, and employees continuing to work under enormous uncertainty without clear communication about the company's financial state. The founder's willingness to bet personal capital is admirable on its own terms, but the people whose livelihoods depended on the bet did not have the same information, the same upside, or the same choice. The 'bet everything' narrative is compelling when told from the founder's perspective; it looks different when told from the perspective of the engineer who was let go in November 2008 to cut costs before the final round closed.",
        zh: "那些在那些濒死时刻处于公司内部的人，是故事中较少受到关注的部分。特斯拉2008年的危机涉及大规模裁员、工资延期和员工在巨大不确定性下继续工作，而没有关于公司财务状况的明确沟通。创始人愿意押上个人资本本身是令人钦佩的，但那些生计依赖于这场赌注的人，没有相同的信息、相同的上涨空间或相同的选择。\"孤注一掷\"的叙事从创始人的角度讲述时引人入胜；从2008年11月为了在最后一轮融资完成前削减成本而被解雇的工程师角度讲述时，则是另一番景象。",
      },
      futurist: {
        en: "From a long-arc civilisational perspective, what matters is not whether the strategy was rational in expectation but whether it produced outcomes that could not have been produced by the capital allocation strategies that dominate the current system — patient institutional investment, diversified portfolios, regulated risk. SpaceX's reusable orbital rockets and Tesla's acceleration of electric vehicle adoption are both outcomes that the standard funding mechanisms were not producing. Whether a different founder with the same capital would have achieved the same results is unknowable. What is knowable is that concentrated, high-tolerance-for-loss bets on deep technology occasionally produce discontinuities that diversified bets cannot. The civilisational question is not whether this is generalisable — it is not — but whether the system produces enough of these bets.",
        zh: "从文明长弧的角度来看，重要的不是该策略在预期上是否理性，而是它是否产生了主导当前体系的资本配置策略——耐心的机构投资、多元化投资组合、监管风险——无法产生的结果。SpaceX的可复用轨道火箭和特斯拉对电动汽车采用的加速，都是标准融资机制未能产生的结果。具有相同资本的不同创始人是否会取得相同结果，是不可知的。可知的是，对深度技术的集中、高损失容忍度的押注，偶尔会产生多元化押注无法产生的不连续性。文明层面的问题不是这是否可推广——它不可——而是这个系统是否产生了足够多的这类押注。",
      },
      skeptic: {
        en: "The survivorship bias case is strong and should not be minimised. For every founder who bet everything and won, there are hundreds who bet everything and lost — and whose companies are not the subject of books. The selection mechanism that makes the Musk story available to us is precisely that it succeeded; a parallel failure would be invisible. The honest intellectual move is to ask what base rate we would assign to 'bet everything on technically unproven, capital-intensive hardware startups in 2008' before seeing the outcome — and that base rate is very low. The Tesla and SpaceX outcomes are genuinely impressive, but attributing them primarily to the 'bet everything again' decision, rather than to engineering execution, recruitment, subsidy access, and timing, overfits the narrative to a single dramatic moment.",
        zh: "幸存者偏差的论点很有力，不应被最小化。对于每一个孤注一掷并获胜的创始人，都有数百人孤注一掷并失败——他们的公司不是书籍的主题。使马斯克故事对我们可见的选择机制恰恰是它成功了；平行的失败将是不可见的。诚实的智识举动是询问，在看到结果之前，我们会给\"在2008年孤注一掷于技术上未经证实、资本密集型硬件初创公司\"赋予什么基准概率——而那个基准概率非常低。特斯拉和SpaceX的结果确实令人印象深刻，但将其主要归因于\"再次孤注一掷\"的决定，而非归因于工程执行、招募、补贴获取和时机，是将叙事过拟合到单一戏剧性时刻。",
      },
    },
  },

  {
    q: {
      en: "What is the real cost of the 'special forces only' standard?",
      zh: "\"只用特种部队\"标准的真实代价是什么？",
    },
    answers: {
      physicist: {
        en: "The analogy itself is worth scrutinising. Special forces units are effective in part because they operate in small, high-autonomy, clearly-bounded missions with defined success criteria. They depend on extensive supporting infrastructure — logistics, intelligence, medical evacuation — provided by conventional forces they would not want to replace. A company composed entirely of people operating at maximum intensity without that supporting infrastructure does not become more capable; it becomes more brittle. The physics of complex systems suggests that resilience and redundancy — which the analogy discards — are load-bearing properties, not inefficiencies.",
        zh: "这个类比本身值得审视。特种部队之所以有效，部分原因是他们在小型、高度自主、边界清晰、有明确成功标准的任务中运作。他们依赖大量的支撑基础设施——后勤、情报、医疗后送——这些由他们不会想要取代的常规部队提供。一个完全由以最大强度运作的人组成、没有该支撑基础设施的公司，不会变得更有能力；它会变得更脆。复杂系统的物理学表明，韧性和冗余——这个类比所摒弃的——是承重属性，而非低效。",
      },
      founder: {
        en: "The standard works as a forcing function during the early stages of a company when every hire is consequential and mediocre execution kills you. The honest truth is that you cannot build a rocket company with average engineers — the tolerances are too tight, the problems too novel, the stakes of being wrong too immediate. The cost the standard imposes is real but it is a cost of the problem, not of the standard. The harder question is whether the standard, once culturally embedded, gets applied in contexts where it is counterproductive — in roles where breadth, relationship quality, or institutional patience matter more than peak technical intensity.",
        zh: "这个标准在公司早期阶段作为强制功能是有效的，那时每次招聘都至关重要，平庸的执行会杀死你。诚实的真相是，你无法用普通工程师建造火箭公司——公差太紧、问题太新颖、出错的代价太直接。该标准施加的代价是真实的，但它是问题的代价，而非标准的代价。更难的问题是，这个标准一旦在文化中扎根，是否会被应用于适得其反的情境——在广度、关系质量或机构耐心比峰值技术强度更重要的角色中。",
      },
      engineer: {
        en: "In manufacturing, the 'special forces' framing can create a specific failure mode: teams that are extremely good at heroic problem-solving and structurally bad at the disciplined repetition that production operations require. Building a factory is initially an engineering problem; keeping it running is primarily an operations problem, which rewards consistency, process adherence, and knowledge transfer — none of which are special-forces virtues. Tesla's production ramp difficulties in 2017–2018 at Gigafactory 1 were partly attributable to a culture that was optimised for breakthrough and not for the systematic, unglamorous work of building a reliable manufacturing process.",
        zh: "在制造业中，\"特种部队\"框架可能产生一种特定的失败模式：在英雄式问题解决方面极为出色，但在生产运营所需的纪律性重复方面结构性地不擅长。建造工厂最初是一个工程问题；保持其运转主要是一个运营问题，这奖励的是一致性、流程遵守和知识转移——这些都不是特种部队的美德。2017-2018年特斯拉在1号超级工厂的产能爬坡困难，部分可归因于一种针对突破而优化、而非针对建立可靠制造流程的系统性、不光鲜工作而优化的文化。",
      },
      manager: {
        en: "The people cost is the one most consistently underweighted in discussions of the standard. High-intensity cultures attract people who are willing to subordinate non-work life to the mission, and they produce excellent work — for a time. The attrition rate at both Tesla and SpaceX has been high by industry standards, and exit interviews consistently point to unsustainable working conditions, unclear feedback, and the experience of personal needs being treated as obstacles to mission. The talent that leaves is often not the underperformer the standard targets; it is the experienced engineer with family responsibilities, or the person with a health issue, or the one who simply wants a life outside work. The standard selects not only for excellence but for a particular life circumstance.",
        zh: "人力代价是在关于该标准的讨论中最持续被低估的因素。高强度文化吸引愿意将工作之外的生活从属于使命的人，并且产出优秀的工作——一段时间内。特斯拉和SpaceX的离职率按行业标准都很高，离职面谈持续指向不可持续的工作条件、不清晰的反馈，以及个人需求被视为使命障碍的体验。离开的人才通常不是该标准所针对的绩效不佳者；而是有家庭责任的资深工程师、有健康问题的人，或者只是想要工作之外的生活的人。该标准不仅选择优秀，还选择了特定的生活境况。",
      },
      futurist: {
        en: "Civilisational ambition at the scale Musk describes — multiplanetary species, sustainable energy transition — requires institutions that can recruit and retain talent across decades and across the full diversity of human circumstance. The special-forces standard may be appropriate for a startup phase; it is likely counterproductive for a multigenerational institution. The organisations that have accomplished long-timeline civilisational work — the scientific community, the semiconductor industry, public health infrastructure — did not do so by maintaining permanent maximum-intensity cultures. They maintained high standards while allowing participants to contribute at varying intensities over varying life stages. The mission survives; the founding culture rarely needs to.",
        zh: "马斯克所描述规模的文明雄心——多星球物种、可持续能源转型——需要能够在数十年内、跨越人类境况全部多样性招募和留住人才的机构。特种部队标准可能适合初创阶段；对于多代际机构来说，它可能适得其反。完成了长时间线文明工作的组织——科学界、半导体行业、公共卫生基础设施——并非通过维持永久最高强度文化来实现的。他们在保持高标准的同时，允许参与者在不同人生阶段以不同强度做出贡献。使命延续下去；创始文化很少需要如此。",
      },
      skeptic: {
        en: "The 'special forces only' standard has a specific rhetorical function: it makes extreme working conditions sound like a merit filter rather than an extraction mechanism. Workers who burn out or leave are reframed as not having been good enough, which conveniently removes them from the category of people to whom the organisation might owe something. This is not a neutral framing. Military special forces receive extensive support, clear legal protections, defined tour rotations, and substantial post-service benefits — none of which characterise the employment conditions the analogy is used to justify. The analogy flatters the intensity while discarding the reciprocal obligations. A more honest framing would acknowledge that sustained excellence requires sustainable conditions, and that the people who built these companies deserve credit for the outcomes in proportion to the personal costs they bore.",
        zh: "\"只用特种部队\"标准有一个特定的修辞功能：它使极端工作条件听起来像是一种精英过滤器，而非一种抽取机制。精疲力竭或离职的工人被重新定性为能力不足，这方便地将他们从组织可能欠有东西的人的类别中移除。这不是中性的框架。军事特种部队获得大量支持、明确的法律保护、确定的轮换、以及可观的退役后福利——这些都不是该类比被用于证明的雇用条件的特征。这个类比颂扬了强度，同时抛弃了对等义务。更诚实的框架会承认，持续的卓越需要可持续的条件，那些建造了这些公司的人，应当按照他们所承担的个人代价的比例，获得对结果的认可。",
      },
    },
  },

  {
    q: {
      en: "Is becoming multiplanetary visionary or escapist?",
      zh: "成为多星球物种是有远见的，还是逃避主义的？",
    },
    answers: {
      physicist: {
        en: "The physics argument for multiplanetary redundancy is straightforward and does not depend on any particular view of Musk as a person. A single-planet civilisation is vulnerable to extinction events — asteroid impact, supervolcanic eruption, pandemic — at a rate that is low per century but non-negligible over geological time. Distributing the population and the knowledge base across multiple gravitational wells is a genuine risk-reduction strategy against certain classes of catastrophe. The physics does not speak to the cost-benefit calculus, the timeline, or whether Mars is the right target compared to lunar or orbital habitation. But the underlying logic — don't keep all the eggs in one basket — is sound regardless of who proposes it.",
        zh: "多星球冗余的物理学论证是直接的，不依赖于对马斯克个人的任何特定看法。单星球文明每世纪受灭绝事件——小行星撞击、超级火山喷发、大流行病——威胁的概率虽低，但在地质时间尺度上不可忽视。将人口和知识库分布在多个引力井中，是针对某类灾难的真正风险降低策略。物理学不涉及成本效益计算、时间表，或与月球或轨道居住相比，火星是否是正确目标。但基本逻辑——不要把所有鸡蛋放在一个篮子里——无论谁提出，都是合理的。",
      },
      founder: {
        en: "The honest answer is that it started as visionary and became a forcing function. The goal of making humanity multiplanetary sets a technical requirement — reusable, high-capacity, low-cost-per-kilogram launch — that is specific enough to drive engineering decisions and ambitious enough to attract the talent and capital required to actually attempt it. Whether we get to Mars in 2030 or 2050 or 2070 matters less than whether the enabling technology exists and is improving. The civilisational insurance framing is real, but so is the simpler version: building the most capable launch system in history is a worthwhile end in itself, and the Mars goal gave the team something to reach for that a commercial launch contract could not.",
        zh: "诚实的答案是，它始于有远见，后来成为强制功能。使人类成为多星球物种的目标设定了一个技术要求——可复用、大容量、低千克成本发射——这个要求具体到足以驱动工程决策，又足够宏大到能够吸引实际尝试所需的人才和资本。我们是2030年、2050年还是2070年到达火星，不如使能技术是否存在并在改进中那么重要。文明保险的框架是真实的，但更简单的版本也是：建造历史上最有能力的发射系统本身就是有价值的目的，而火星目标给团队提供了商业发射合同无法提供的追求方向。",
      },
      engineer: {
        en: "From a systems engineering standpoint, Mars colonisation is a constraints cascade: every subsystem requirement on Mars — life support, radiation shielding, food production, power, communications — is harder than its equivalent on Earth, and the systems must be more reliable because the supply chain is orders of magnitude longer. This is not an argument against the goal; it is an argument for why the engineering work is genuinely hard and why timelines set by visionary speeches reliably slip. The engineering required to make Mars habitable is not meaningfully less challenging than the engineering required to solve the problems that make Earth uninhabitable. Whether that framing is escapism or not depends on whether you believe both problems can be worked in parallel.",
        zh: "从系统工程角度来看，火星殖民是一个约束级联：火星上每个子系统的要求——生命保障、辐射屏蔽、食品生产、电力、通信——都比地球上的等效要求更难，而且系统必须更可靠，因为供应链长出数个数量级。这不是反对该目标的论点；而是说明为什么工程工作真正困难，以及为什么由有远见的演讲设定的时间表会可靠地推迟的论点。使火星宜居所需的工程，在挑战性上并不明显少于使地球不再不宜居所需的工程。这种框架是否是逃避主义，取决于你是否相信两个问题可以并行解决。",
      },
      manager: {
        en: "Inside the companies, the multiplanetary mission functions primarily as a recruiting and retention tool — and a powerful one. The people who joined SpaceX in its early years did so at significant personal cost in compensation compared to what they could have earned at established aerospace or tech companies. The mission gave those decisions legibility. What is less discussed is the cost of mission-driven cultures when the mission becomes contested or delayed: people who made major personal and financial sacrifices on the assumption of a certain timeline can feel betrayed when timelines slip by years or decades. The mission is load-bearing for the culture; when it wobbles, so does everything built on top of it.",
        zh: "在公司内部，多星球使命主要作为招募和留人工具——而且是强有力的工具。早年加入SpaceX的人，与他们在成熟的航空航天或科技公司所能赚到的相比，在薪酬上付出了巨大的个人代价。使命使那些决定具有可理解性。较少讨论的是，当使命变得有争议或被推迟时，使命驱动文化的代价：那些基于某个时间表假设而做出重大个人和财务牺牲的人，当时间表推迟数年或数十年时，会感到被背叛。使命是文化的承重柱；当它动摇时，建立在其上的一切也会动摇。",
      },
      futurist: {
        en: "The visionary-versus-escapist framing presents a false choice. Civilisational hedging and civilisational improvement are not substitutes; they are complements. The same technological base that enables off-Earth habitation — cheap energy, advanced manufacturing, closed-loop life support, autonomous systems — also has direct terrestrial applications. The more serious objection is one of sequencing and priority: a civilisation that spends resources on Mars colonisation rather than on the climate and social systems that are currently degrading on Earth is making a prioritisation claim, whether it acknowledges it or not. The claim may be defensible on expected-value grounds — hedge against tail risks while addressing flow problems separately — but it should be stated clearly and defended, not obscured by a framing that treats the two goals as unrelated.",
        zh: "有远见与逃避主义的框架呈现了一个虚假的选择。文明对冲和文明改善不是替代品；它们是互补的。使地外居住成为可能的相同技术基础——廉价能源、先进制造、封闭循环生命保障、自主系统——也有直接的地球应用。更严肃的反对意见是关于顺序和优先级的：一个将资源花在火星殖民而非目前正在退化的地球气候和社会系统上的文明，无论是否承认，都在做优先级主张。该主张可能在预期价值基础上是可辩护的——对尾部风险进行对冲，同时分别解决流量问题——但它应当被清晰陈述和辩护，而不是被一种将两个目标视为不相关的框架所掩盖。",
      },
      skeptic: {
        en: "The existential-risk framing for Mars colonisation is doing significant rhetorical work that deserves scrutiny. The scenarios in which a Mars colony actually saves humanity — an asteroid impact, a supervolcano, a civilisation-ending pandemic — are scenarios in which a few thousand people on Mars cannot rebuild what was lost on Earth. The colony would be a memorial, not a seed. The more plausible existential risks — climate change, nuclear war, AI misalignment — are all problems that originate in human choices and that a Mars colony does nothing to address. This is not a reason to stop building launch capacity; it is a reason to be skeptical of the specific framing that positions Mars as civilisational insurance. A book assembled primarily from one man's public statements will inevitably absorb his framings; this one deserves to be held at more distance.",
        zh: "火星殖民的生存风险框架承担了大量修辞工作，值得审视。火星殖民地实际上拯救人类的情景——小行星撞击、超级火山、文明终结性大流行病——是火星上几千人无法重建地球上所失去的情景。殖民地将是一座纪念碑，而非种子。更可信的生存风险——气候变化、核战争、AI对齐失败——都是源于人类选择的问题，火星殖民地对此无能为力。这不是停止建造发射能力的理由；而是对将火星定位为文明保险的具体框架持怀疑态度的理由。一本主要由一个人的公开声明汇编而成的书，将不可避免地吸收他的框架；这个框架值得保持更大的距离。",
      },
    },
  },

  {
    q: {
      en: "Can you adopt the method without the man?",
      zh: "你能采纳方法，而不采纳这个人吗？",
    },
    answers: {
      physicist: {
        en: "In principle, methods and personalities are separable. The inverse-square law did not become wrong when Newton's private conduct was examined; semiconductor physics does not require admiring Shockley. The first-principles decomposition method, the iterative failure-and-learn cycle, the requirement to delete before optimising — these are procedural tools that can be evaluated on their engineering merits independently of who popularised them. The relevant test is whether the method produces better outcomes than its alternatives when applied by people other than its most famous proponent. The honest engineering answer is: sometimes yes, sometimes the method is inseparable from the information environment and resource base that made it work in its specific case.",
        zh: "原则上，方法和个性是可分离的。当牛顿的私人行为受到审查时，平方反比定律并没有变得错误；半导体物理不要求钦佩肖克利。第一性原理分解方法、迭代失败-学习循环、在优化之前删除的要求——这些是程序性工具，可以独立于推广它们的人来评估其工程价值。相关测试是，当这种方法由其最著名倡导者以外的人应用时，是否产生比其替代方案更好的结果。诚实的工程答案是：有时是的，有时这种方法与使其在特定情况下有效的信息环境和资源基础是不可分离的。",
      },
      founder: {
        en: "Most methods described in the book are already being used by other founders, often without the attribution or the terminology. Decomposing cost structures, being willing to fail fast, recruiting for exceptional ability rather than credentials, pushing manufacturing timelines aggressively — these are not proprietary. What is not easily separated from the man is the specific combination of public credibility, access to capital markets, political relationships, and personal tolerance for risk that determined which bets were available to make. A founder who adopts the methods but lacks those structural advantages will face different constraints. The method works; it works better with $20 billion in personal capital and a direct line to government procurement.",
        zh: "书中描述的大多数方法已经被其他创始人使用，通常没有归因或术语。分解成本结构、愿意快速失败、为卓越能力而非资历而招募、积极推进制造时间表——这些不是专有的。难以从这个人身上分离的是公众公信力、资本市场准入、政治关系和个人风险容忍度的特定组合，这些决定了哪些赌注可以下。采用这些方法但缺乏这些结构性优势的创始人，将面临不同的约束。这种方法有效；有200亿美元个人资本和政府采购直线电话，它效果更好。",
      },
      engineer: {
        en: "The Algorithm — question, delete, simplify, accelerate, automate — is genuinely portable and is being applied explicitly across a widening range of engineering organisations. What requires more care to extract is the manufacturing philosophy: the idea that the factory design is itself the primary engineering problem, and that designing for manufacturability from the first prototype is cheaper than retrofitting it. This is not original to Musk — Toyota's production system predates SpaceX by decades — but the specific application to high-complexity, low-volume aerospace hardware is genuinely novel. The lesson is transportable; the implementation requires significant engineering judgment that takes years to build and cannot be downloaded from a book.",
        zh: "算法——质疑、删除、简化、加速、自动化——确实是可移植的，并正在越来越广泛的工程组织中被明确应用。需要更谨慎提取的是制造哲学：工厂设计本身是主要工程问题的理念，以及从第一个原型开始为可制造性设计比事后改造更便宜的理念。这并非马斯克独创——丰田生产系统比SpaceX早了几十年——但对高复杂性、小批量航空航天硬件的具体应用确实是新颖的。这个教训是可转移的；实施需要大量的工程判断力，这需要多年积累，无法从一本书中下载。",
      },
      manager: {
        en: "The management philosophy is the hardest part to separate from the man, because it is the part most dependent on the specific power dynamic that a founder-CEO creates. The willingness to override expert consensus, to set deadlines that experts say are impossible, to publicly criticise performance — these behaviours produce different outcomes depending entirely on whether the person doing them has earned the technical credibility and political authority to back them up. In a company where the founder has that authority, the behaviours can produce breakthroughs. In a company where a mid-level manager adopts the same style without the same legitimacy, the outcome is usually a toxic team and high attrition. The method is not separable from the legitimacy structure it depends on.",
        zh: "管理哲学是最难从这个人身上分离的部分，因为它最依赖于创始人-CEO创造的特定权力动态。愿意推翻专家共识、设定专家说不可能的截止日期、公开批评绩效——这些行为产生的结果，完全取决于执行者是否赢得了支撑它们的技术公信力和政治权威。在创始人拥有该权威的公司中，这些行为可以产生突破。在中层管理者在没有相同合法性的情况下采用相同风格的公司中，结果通常是有毒的团队和高离职率。这种方法与它所依赖的合法性结构是不可分离的。",
      },
      futurist: {
        en: "Civilisational progress has always depended on separating methods from their originators — calculus from Newton, relativity from Einstein's politics, the double helix from Watson's conduct. The question 'can you adopt the method without the man' is really two questions: can you extract the useful tools, and should you take the full package. The answer to the first is yes, with the caveats about context-dependence already noted. The answer to the second is no — not because the man is uniquely admirable or uniquely problematic, but because uncritical adoption of any single figure's framework closes off the adaptive iteration that makes frameworks improve over time. The book is a useful analytical document precisely when read as one data point, not a template.",
        zh: "文明进步一直依赖于将方法与其发明者分离——微积分与牛顿，相对论与爱因斯坦的政治，双螺旋与沃森的行为。\"你能采纳方法而不采纳这个人吗\"这个问题实际上是两个问题：你能提取有用的工具吗，以及你应该接受完整的套餐吗。对第一个问题的回答是肯定的，但需要注意已经指出的情境依赖性。对第二个问题的回答是否定的——不是因为这个人独特地令人钦佩或独特地有问题，而是因为对任何单一人物框架的无批判采纳，关闭了使框架随时间改进的适应性迭代。这本书作为一个数据点而非模板阅读时，才是有用的分析文献。",
      },
      skeptic: {
        en: "The question itself deserves scrutiny because it presupposes that there is a coherent, separable method to adopt. Much of what is presented as method in the Musk narrative is post-hoc rationalisation of decisions that were made for reasons including intuition, external pressure, competitive dynamics, and luck, and then subsequently described in principled terms. This is normal — all leaders construct narratives about their decisions — but it means the reader is partly extracting the narrative rather than the underlying causal mechanism. A book constructed primarily from interviews with the principal subject is structurally more like a self-portrait than an audit. Useful self-portraits exist; they require the reader to be aware of what they are looking at.",
        zh: "\"你能采纳方法，而不采纳这个人\"这个问题本身值得审视，因为它预设了存在一种连贯、可分离的方法可以采纳。在马斯克叙事中被呈现为方法的很多内容，是对以直觉、外部压力、竞争动态和运气为原因做出的决定的事后合理化，随后以原则性术语描述。这是正常的——所有领导者都会构建关于其决定的叙事——但这意味着读者部分地在提取叙事而非基本的因果机制。一本主要由对主要当事人采访构建的书，结构上更像是自画像而非审计。有用的自画像是存在的；它们要求读者意识到自己正在看什么。",
      },
    },
  },
];

/* ─── component ─────────────────────────────────────────────────────────────── */

export default function MuskAnalyst() {
  const { lang } = useLang();
  const [qi, setQi] = useState(0);
  const [voiceId, setVoiceId] = useState("physicist");

  const q = QUESTIONS[qi];
  const activeVoice = VOICES.find((v) => v.id === voiceId) ?? VOICES[0];

  return (
    <div className="panel rounded-2xl p-5 md:p-8">
      <div className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">

        {/* ── left: question selector ─────────────────────────────────────── */}
        <div>
          <div className="label-mono mb-4">
            {lang === "zh" ? "选择一个问题" : "choose a question"}
          </div>
          <div className="space-y-2">
            {QUESTIONS.map((item, i) => (
              <button
                key={i}
                onClick={() => setQi(i)}
                className={`block w-full rounded-lg border px-4 py-2.5 text-left text-sm leading-snug transition ${
                  i === qi
                    ? "border-flux-500/50 bg-flux-500/10 text-flux-300"
                    : "border-ink-100/10 text-ink-400 hover:border-flux-500/30 hover:text-ink-200"
                }`}
              >
                <T v={item.q} />
              </button>
            ))}
          </div>
        </div>

        {/* ── right: voice selector + answer ──────────────────────────────── */}
        <div>
          {/* voice tabs */}
          <div className="flex flex-wrap gap-2">
            {VOICES.map((voice) => (
              <button
                key={voice.id}
                onClick={() => setVoiceId(voice.id)}
                className={`rounded-full border px-3.5 py-1.5 font-mono text-[0.64rem] uppercase tracking-[0.1em] transition ${
                  voiceId === voice.id
                    ? voice.tabActive
                    : "border-ink-100/10 text-ink-500 hover:text-ink-200"
                }`}
              >
                <T v={voice.role} />
              </button>
            ))}
          </div>

          {/* selected question heading */}
          <h3 className="display mt-5 text-xl leading-snug text-ink-50 md:text-2xl">
            <T v={q.q} />
          </h3>

          {/* answer card */}
          <div
            key={`${qi}-${voiceId}`}
            className={`lang-fade mt-4 rounded-xl border ${activeVoice.border} bg-gradient-to-br ${activeVoice.bgFrom} to-transparent p-5`}
          >
            {/* voice label */}
            <div className="flex flex-wrap items-center gap-2">
              <span className={`label-mono ${activeVoice.textAccent}`}>
                <T v={activeVoice.role} />
              </span>
              <span className="text-ink-600">·</span>
              <span className="label-mono text-ink-500">
                <T v={activeVoice.blurb} />
              </span>
            </div>

            {/* answer body */}
            <p className="mt-3 font-serif text-base leading-relaxed text-ink-100 md:text-lg">
              <T v={q.answers[activeVoice.id]} />
            </p>
          </div>

          {/* epistemic footnote */}
          <p className="mt-4 text-xs leading-relaxed text-ink-500">
            {lang === "zh"
              ? "每条回答力求忠实于该视角的主流理解，公平呈现竞争性观点，并明确标注何处仍是开放问题或推测。六位声音意见一致处，是坚实的地基；意见分歧处——尤其是怀疑者发声时——才是真正的前沿。这是一部分析性伴读，而非书中文本的转述。"
              : "Each answer aims to be faithful to its perspective's mainstream understanding, to present competing views fairly, and to flag where questions remain genuinely open. Where the six voices agree, the ground is solid. Where they diverge — especially when the Skeptic speaks — that is the real debate. This is analytical commentary, not a reproduction of the book."}
          </p>
        </div>

      </div>
    </div>
  );
}
