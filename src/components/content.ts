import { Bi } from "./lang";

export type Panel = { t: Bi; d: Bi };

/* ═══════════════════════════════ THE TEN THEMES ═══════════════════════════════
   An ANALYTICAL COMPANION to Eric Jorgenson's "The Book of Elon" (© 2026 Eric
   Jorgenson). Each section is original commentary and synthesis — a structural map
   of the book's four-part framework and its operating principles, in our own words,
   with a fair critical edge. This is a study guide, NOT the book; we distil and
   paraphrase, attribute throughout, and point readers to the source. id maps to a
   visualization in ElonEngine.tsx. */

export interface Section {
  num: string;
  id: string;
  kicker: Bi;
  title: Bi;
  sub: Bi;
  body: Bi;
  ask: Bi;
}

export const SECTIONS: Section[] = [
  {
    num: "01",
    id: "purpose",
    kicker: { en: "Part I · the quest for purpose", zh: "第一部 · 追寻目标" },
    title: { en: "Live for Purpose", zh: "为目标而活" },
    sub: { en: "Create more than you consume; a life that adds value", zh: "创造多于消耗；一种增添价值的人生" },
    body: {
      en: "The book opens not with rockets but with a moral premise: the point of a life is to create more than it consumes. Jorgenson frames Musk's whole career as the working-out of one self-assigned question — what will most affect the future of humanity? — and treats purpose as a forcing function, the thing that makes brutal hours and repeated near-bankruptcy tolerable. The principles here are about orientation before action: pick problems by their effect on the future, not their odds of success; do the obviously-needed thing without waiting for permission or market demand; measure a life by value produced rather than status accumulated. Read charitably, it is a humanist argument that ambition is a duty. Read critically, 'purpose' can also license overwork, collateral damage, and the conviction that one's mission justifies the cost others pay for it — a tension the book mostly admires past. The companion keeps both readings in view.",
      zh: "全书并非以火箭开篇，而是以一个道德前提起步：人生的意义，在于创造多于消耗。乔根森把马斯克的整个生涯，框定为对一个自我指派的问题的求解——什么最能影响人类的未来？——并把『目标』视作一种强制函数：正是它，使残酷的工时与一再濒临破产变得可以忍受。此处的原理，关乎『行动之前的方向』：以问题对未来的影响、而非其成功几率来选择问题；不等许可、不等市场需求，去做那些显然应当存在之事；以所创造的价值、而非所累积的地位，来衡量一生。善意地读，这是一种人文主义的论证：雄心是一种责任。批判地读，『目标』也可能为过度工作、附带伤害，以及『使命正当化他人所付代价』的信念背书——这是一处张力，而本书大多带着赞许越过了它。本解读则让两种读法并存。",
    },
    ask: { en: "When does 'purpose' justify the cost — and who decides who pays it?", zh: "『目标』在何时正当化代价——又由谁来决定，由谁来承受？" },
  },
  {
    num: "02",
    id: "physics",
    kicker: { en: "Part I · the method", zh: "第一部 · 方法" },
    title: { en: "Think Like a Physicist", zh: "像物理学家一样思考" },
    sub: { en: "First principles, not analogy; truth over comfort", zh: "第一性原理，而非类比；真相先于安慰" },
    body: {
      en: "The book's intellectual core is a method borrowed from physics: reason up from the things you are certain are true — the laws, the raw materials, the irreducible costs — instead of reasoning by analogy from what others already do. The famous worked example is the battery pack: don't accept the market price, decompose it into its constituent metals at commodity rates, and the 'floor' is far below what everyone assumed. Around this sit companion habits the book repeats: chase the theoretical-best 'magic number' for any metric; assume you are wrong and work to be less wrong; treat physics as the only law that doesn't negotiate. As analysis, first-principles thinking is genuinely powerful and underused. The honest caveat the companion adds: it works cleanly for physical systems with knowable costs, and far less cleanly for messy human ones — markets, politics, people — where 'just reason from physics' can become a way to dismiss expertise the reasoner lacks.",
      zh: "本书的智识内核，是一套借自物理学的方法：从你确信为真之物向上推理——定律、原材料、不可再降的成本——而非从他人已有的做法出发、以类比推理。最著名的范例是电池组：不要接受市场价格，把它分解为按大宗商品价计的各种金属，那个『地板价』便远低于所有人的假设。围绕这一点，是本书反复重申的若干习惯：为任一指标追逐理论最优的『魔杖数字』；先假设自己是错的，再努力少错一些；把物理学当作唯一不讨价还价的定律。作为分析，第一性原理思维确实强大、且被低估。本解读补上一句诚实的告诫：它对成本可知的物理系统运作得干净利落，而对杂乱的人类系统——市场、政治、人——则远没那么干净；在那里，『从物理出发推理就好』可能沦为一种借口，去轻慢推理者自己所不具备的专业。",
    },
    ask: { en: "Where does reasoning from first principles end and dismissing expertise begin?", zh: "从第一性原理出发的推理，在何处终结，对专业的轻慢又在何处开始？" },
  },
  {
    num: "03",
    id: "engineering",
    kicker: { en: "Part I · the craft", zh: "第一部 · 手艺" },
    title: { en: "Engineering Is the Magic", zh: "工程即魔法" },
    sub: { en: "Value is created by making things real", zh: "价值，由把事物造为现实而生" },
    body: {
      en: "A recurring claim: the act of turning an idea into a working physical thing is where value is actually created — and engineering, not finance or marketing, is the discipline that does it. The book elevates a few sharp tools here. The 'idiot index' — the ratio of a finished part's cost to the cost of its raw materials — flags where a design is paying for complexity rather than physics; a high ratio is an opportunity, not a fact of life. 'Capital is not the constraint; great engineers are.' And taste — the ability to perceive what is genuinely good — is presented as learnable, not innate. As a corrective to a culture that often rewards the deck over the device, this is bracing and largely right. The companion notes the flip side the book underplays: an engineering-supremacist view can discount the unglamorous work — safety, labor conditions, regulation, care — that turns a clever device into something a society can live with.",
      zh: "一个反复出现的主张：把一个想法变成一件能运转的实物，这一行为，正是价值真正被创造之处——而做这件事的学科，是工程，不是金融或营销。本书在此推崇几样锋利的工具。『白痴指数』——一个成品零件的成本与其原材料成本之比——标记出一处设计在为复杂性、而非为物理付费；高比值是机会，而非命中注定。『资金并非制约；卓越的工程师才是。』而品味——感知何为真正之好的能力——被呈现为可习得，而非天生。作为对一种『常奖励幻灯片胜于器物』的文化的纠偏，这令人振奋，且大体正确。本解读指出本书轻描淡写的另一面：一种工程至上的视角，可能低估那些不光鲜的工作——安全、劳动条件、监管、关怀——正是它们，把一件巧妙的器物，变成一个社会能与之共处之物。",
    },
    ask: { en: "Is making the thing enough — or does value also live in who can live with it?", zh: "把东西造出来就够了吗——抑或价值也住在『谁能与之共处』之中？" },
  },
  {
    num: "04",
    id: "urgency",
    kicker: { en: "Part II · the tempo", zh: "第二部 · 节奏" },
    title: { en: "Extreme Urgency", zh: "极致紧迫感" },
    sub: { en: "Speed is both offense and defense", zh: "速度，既是进攻，也是防守" },
    body: {
      en: "Part II turns from why to how, and its first move is tempo. The book treats the rate of innovation — not the current state — as the metric that matters, and extreme urgency as an explicit operating principle rather than a mood. A few of its sharper formulations: a factory running at twice the speed is, in effect, two factories; progress is gated by your single worst bottleneck, so find and break it rather than optimising what already works; run things in parallel instead of in series; set deadlines aggressive enough that they force the design to change. Speed here is not recklessness for its own sake but compounding — small accelerations, repeated, dominate. The fair critique the companion keeps in frame: relentless urgency is also how deadlines get missed publicly, how 'move fast' shades into burnout and shortcuts, and how the people sustaining the tempo pay a cost that rarely appears in the founder's retelling.",
      zh: "第二部从『为何』转向『如何』，而它的第一着，是节奏。本书把创新的速率——而非当下的状态——视作真正要紧的指标，并把极致紧迫感当作一条明确的运营准则，而非一种情绪。它几个更锋利的表述：以两倍速运转的工厂，本质上等于两家工厂；进度由你那唯一最糟的瓶颈所限，因此要去找到并打破它，而非优化那些本已正常之处；让事情并行、而非串行；把截止期设得激进到足以迫使设计本身改变。此处的速度，并非为鲁莽而鲁莽，而是复利——微小的加速，反复进行，终将主导一切。本解读始终保留的公允批评是：不懈的紧迫感，也正是截止期被公开错过的方式，是『快速行动』滑向倦怠与捷径的方式，也是那些维系这一节奏的人付出代价的方式——而那代价，在创始人的复述里，鲜少现身。",
    },
    ask: { en: "Compounding speed or compounding burnout — who can tell the difference in the moment?", zh: "是复利的速度，还是复利的倦怠——身处其中时，谁分得清？" },
  },
  {
    num: "05",
    id: "manufacturing",
    kicker: { en: "Part II · the machine that builds", zh: "第二部 · 造物之机" },
    title: { en: "You Must Make the Thing", zh: "你必须把它造出来" },
    sub: { en: "The factory is the product; manufacturing is the moat", zh: "工厂即产品；制造即护城河" },
    body: {
      en: "One of the book's most distinctive arguments is that prototypes are easy and production is the real frontier — so the machine that builds the machine deserves at least as much design effort as the product itself. 'The factory is the product.' Manufacturing, done at scale and at quality, is a moat competitors cannot copy from a spec sheet; a prototype merely proves an idea is possible, while a production line proves it is real. This reframes a whole company's centre of gravity from the design studio to the line. As analysis it explains a great deal about why Tesla and SpaceX are hard to imitate, and it is an unfashionable, correct emphasis in a software-besotted era. The companion's caveat is about generalisation: 'production is everything' is a lesson learned in atoms, and founders in bits, services, or research can over-apply it — not every domain has a factory, and treating one as if it does can be its own mistake.",
      zh: "本书最具特色的论证之一是：原型容易，量产才是真正的前沿——因此，『造机器的机器』，至少值得与产品本身一样多的设计投入。『工厂即产品。』在规模与质量上做成的制造，是一道竞争者无法从规格表上抄走的护城河；原型只证明一个想法可能，而一条产线证明它真实。这把整家公司的重心，从设计工作室，重新框定到产线上。作为分析，它在很大程度上解释了，为何特斯拉与 SpaceX 难以被模仿，且在一个沉迷软件的时代，这是一种不合时宜而正确的强调。本解读的告诫，关乎推广：『量产即一切』是一条在原子世界里学到的教训，而身处比特、服务或研究中的创始人，可能过度套用它——并非每个领域都有一座工厂，而把一个没有工厂的领域当作有，本身也可能是一种错误。",
    },
    ask: { en: "If the factory is the product, what is the product where there is no factory?", zh: "若工厂即产品，那么在没有工厂之处，何为产品？" },
  },
  {
    num: "06",
    id: "teams",
    kicker: { en: "Part II · the people", zh: "第二部 · 人" },
    title: { en: "Special Forces Only", zh: "只留特种部队" },
    sub: { en: "Ownership, the front line, and the cost of the standard", zh: "担当、前线，以及那套标准的代价" },
    body: {
      en: "On organisation, the book is a coherent and demanding system. Hire only for demonstrated exceptional ability and keep teams small — 'special forces, not a large army'. Lead from the front: be physically present at the problem, even sleeping on the factory floor during a crisis. Internalise responsibility; treat all requirements as suggestions to be challenged, including your own. Build clear, fast feedback loops with reality, and insist that ability outrank ego. Communicate in the shortest true sentence; let bad news travel loudly and fast. As a blueprint for a high-output engineering culture, much of this is genuinely instructive. But this is also the chapter where the companion presses hardest: 'special forces only' and the relentless standard are, by many firsthand accounts, also a recipe for fear, churn, and harm to the people who don't survive the filter — and a book assembled from the founder's own words is structurally unable to weigh that cost. Read it as one half of a conversation.",
      zh: "在组织上，本书是一套自洽而苛刻的系统。只为被证明的卓越能力而招聘，并让团队保持精干——『特种部队，而非庞大军队』。身先士卒：亲临问题现场，危机时甚至睡在工厂车间。把责任内化于心；把一切要求都视作有待挑战的建议，包括你自己的。与现实建立清晰、迅捷的反馈回路，并坚持能力高于自尊。以最短的真话沟通；让坏消息大声而迅速地传开。作为一种高产出工程文化的蓝图，其中许多确有教益。但这也正是本解读施压最重的一章：『只留特种部队』与那套不懈的标准，依据许多第一手叙述，也是恐惧、人员流失，以及对那些未能通过筛选者造成伤害的配方——而一本由创始人自己言辞集成的书，在结构上无法权衡那一份代价。请把它读作一场对话的其中一半。",
    },
    ask: { en: "A standard that only the survivors describe — how would we ever hear the rest?", zh: "一套只有幸存者来描述的标准——其余的声音，我们又如何听见？" },
  },
  {
    num: "07",
    id: "founder",
    kicker: { en: "Part III · building companies", zh: "第三部 · 企业建设" },
    title: { en: "Bet Everything Again", zh: "再次押上全部" },
    sub: { en: "Zip2 → PayPal → Tesla & SpaceX, each stake recycled into a bigger mission", zh: "Zip2 → PayPal → 特斯拉与 SpaceX，每一笔筹码都被投入更大的使命" },
    body: {
      en: "Part III is the narrative spine: how the principles played out across real companies. The pattern the companion finds most revealing is capital recycling at escalating ambition. Zip2 sold to Compaq (1999) funded X.com; the PayPal exit (2002) seeded both Tesla and SpaceX; and in the 2008 crisis Musk poured nearly his entire remaining fortune back in, reaching the edge of personal bankruptcy as SpaceX's fourth launch finally reached orbit and Tesla closed funding within days of insolvency. The recurring move is to take the proceeds of one win and stake them, almost entirely, on a larger and less probable mission — 'from exile to exit', then exit to a bigger exile. As analysis this explains the trajectory better than any single trait: not genius alone but a willingness to re-risk everything, repeatedly, plus the survivorship that lets us hear about the bets that paid. The companion flags exactly that survivorship: the same strategy, run by thousands, mostly ends in the bankruptcies we never read about.",
      zh: "第三部是叙事的脊柱：这些原理，如何在一家家真实的公司中上演。本解读觉得最具揭示性的模式，是『在不断升级的雄心上回收资本』。Zip2 售予康柏（1999）资助了 X.com；PayPal 的退出（2002）为特斯拉与 SpaceX 同时播种；而在 2008 年的危机中，马斯克把几乎全部剩余财富重新投入，逼至个人破产的边缘——正当 SpaceX 第四次发射终于入轨、特斯拉在资不抵债前数日完成融资。那个反复出现的动作，是把一次胜利的所得，几乎全部押在一个更大、更不可能的使命上——『从放逐到退出』，再从退出走向更大的放逐。作为分析，这比任何单一特质都更好地解释了那条轨迹：不只是天赋，而是一种一再把一切重新置于风险中的意愿，加上那份让我们得以听闻『押中之注』的幸存性。本解读恰恰要标出这份幸存性：同样的策略，由成千上万人执行，大多终结于我们从未读到的那些破产之中。",
    },
    ask: { en: "Re-risking everything looks like genius when it works — what is it called the other times?", zh: "一再押上全部，成功时看似天才——其余时候，它又叫什么？" },
  },
  {
    num: "08",
    id: "humanity",
    kicker: { en: "Part IV · on behalf of humanity", zh: "第四部 · 代表人类" },
    title: { en: "On Behalf of Humanity", zh: "代表人类" },
    sub: { en: "Abundance, sustainable energy, and becoming multiplanetary", zh: "富足、可持续能源，与成为多行星物种" },
    body: {
      en: "The final part scales the argument from companies to civilisation. Its thesis: businesses, properly aimed, are how a society actually creates wealth and drives progress — and a few problems are large enough to be worth a life. The book's chosen set: accelerate the transition to sustainable energy (Tesla, solar), push toward an age of abundance where automation and intelligence end material scarcity, and make humanity multiplanetary (SpaceX, Mars) as an evolutionary insurance policy against extinction. The framing treats becoming multiplanetary not as escapism but as the kind of expansion of life that, on geological timescales, is simply what living things do when they can. As an articulation of techno-optimism it is unusually concrete about means, not just ends. The companion adds the standard, fair objections: abundance and Mars are promissory, the timelines have slipped repeatedly, and 'business creates progress' can quietly assume that what is good for the founder's companies is good for everyone — an assumption worth examining rather than inheriting.",
      zh: "终部把论证从公司放大到文明。其论点是：方向正确的企业，是一个社会真正创造财富、驱动进步的方式——而少数几个问题，大到值得以一生相赴。本书选定的那一组：加速向可持续能源的转型（特斯拉、太阳能）；推向一个富足的时代——自动化与智能在其中终结物质稀缺；并使人类成为多行星物种（SpaceX、火星），作为对抗灭绝的一份演化保险。这一框定，把『成为多行星物种』视作的，并非逃避主义，而是那种生命的扩张——在地质尺度上，那不过就是生命在力所能及时所做之事。作为对技术乐观主义的表述，它在『手段』、而不只是『目的』上，异乎寻常地具体。本解读补上那些标准而公允的异议：富足与火星仍是期票，时间表一再延后，而『企业创造进步』可能悄悄假定了——对创始人公司有利者，即对所有人有利——这是一个值得审视、而非继承的假设。",
    },
    ask: { en: "Whose abundance, and whose Mars — does 'humanity' include the people who disagree?", zh: "谁的富足，谁的火星——『人类』，是否包含那些不同意的人？" },
  },
  {
    num: "09",
    id: "risk",
    kicker: { en: "Part IV · the stakes", zh: "第四部 · 利害" },
    title: { en: "The Existential Stakes", zh: "生存的利害" },
    sub: { en: "The risks that make the mission urgent — read with a skeptic's eye", zh: "令使命变得紧迫的风险——以怀疑者之眼读之" },
    body: {
      en: "Underneath Part IV's optimism is a darker ledger that gives the whole project its urgency: the things that could end or stall the human story. The book's list runs across great-power war, misaligned artificial superintelligence, regulatory and bureaucratic sclerosis, dependence on unsustainable energy, demographic collapse from falling birth rates, and the perennial asteroid or comet — with becoming multiplanetary offered as a hedge against the whole category. As a map of tail risks it is a useful prompt: most institutions are organised around the urgent, not the catastrophic, and naming the catastrophic has value. The companion reads it with two correctives. First, these are genuinely contested claims — experts disagree sharply on AI timelines, on population dynamics, on which risks dominate — and the book presents one confident view among many. Second, existential framing is rhetorically powerful and easily misused: 'we might all die' can justify almost any means, and a careful reader should ask, each time, whether the risk is being measured or being deployed.",
      zh: "在第四部的乐观之下，是一本更暗的账簿——正是它，赋予整个事业以紧迫：那些可能终结或拖住人类故事之物。本书的清单，横跨大国战争、错位的人工超级智能、监管与官僚的硬化、对不可持续能源的依赖、出生率下降导致的人口崩溃，以及那永恒的小行星或彗星——并把『成为多行星物种』作为对这一整类风险的对冲。作为一张尾部风险地图，它是一个有用的提示：多数机构是围绕『紧急』、而非『灾难』来组织的，而为灾难命名，本身有其价值。本解读以两点纠偏读之。其一，这些都是确有争议的主张——专家在 AI 时间表、人口动力学、何种风险占主导上，分歧尖锐——而本书呈现的，是众多自信观点中的一种。其二，生存论的框定，在修辞上极具力量，也极易被滥用：『我们可能都会死』，几乎能正当化任何手段，而一个审慎的读者，应当每一次都追问：那风险，是正在被测量，还是正在被调用。",
    },
    ask: { en: "Is the risk being measured, or being deployed?", zh: "那风险，是正在被测量，还是正在被调用？" },
  },
  {
    num: "10",
    id: "synthesis",
    kicker: { en: "Synthesis · the operating system", zh: "综合 · 操作系统" },
    title: { en: "The Operating System", zh: "操作系统" },
    sub: { en: "What the four parts are, read as one machine", zh: "把四部当作一台机器来读" },
    body: {
      en: "Read whole, the book is less a biography than an attempt to reverse-engineer an operating system: a small set of principles that compose. Purpose selects the problem; physics and first-principles thinking find the real constraints; engineering and manufacturing turn the analysis into a thing that exists; extreme urgency and a special-forces team set the tempo and the muscle; the founder's willingness to re-risk everything supplies the fuel; and a civilisational frame supplies the why that makes the cost bearable. The pieces reinforce each other — that is the book's genuine insight, and why it reads as a system rather than a list of tips. The companion's closing position is deliberately two-handed. As a manual for building hard physical things at scale, the operating system is one of the most coherent on record and worth studying closely. As a complete philosophy of life and society it is partial by construction — assembled from one man's words, admiring by design, silent on the people and tradeoffs that don't fit the arc. Take the engine; audit the mission yourself.",
      zh: "整体读来，本书与其说是一部传记，不如说是一次对操作系统的逆向工程：一小组可以彼此组合的原理。目标选择问题；物理与第一性原理思维找到真实的约束；工程与制造把分析变成一件存在之物；极致紧迫感与一支特种部队设定节奏与肌肉；创始人一再把一切重新置于风险的意愿提供燃料；而一个文明尺度的框架，提供那个『为何』——正是它，使代价可以承受。这些部件彼此强化——这是本书真正的洞见，也是它读起来像一套系统、而非一列贴士的原因。本解读的收尾立场，刻意是两手并存的。作为一本『在规模上建造困难实物』的手册，这套操作系统，是有记录以来最自洽者之一，值得细读。作为一套完整的人生与社会哲学，它在构造上便是片面的——由一个人的言辞集成，设计上即带赞许，对那些不合于这条弧线的人与权衡，保持沉默。取走那台引擎；至于那使命，请你自己审计。",
    },
    ask: { en: "Take the engine — but whose mission will you point it at?", zh: "取走那台引擎——但你将把它，对准谁的使命？" },
  },
];

/* ─────────────────────── concept panels (team / org principles) ─────────────────── */

export const PANELS: Record<string, Panel[]> = {
  teams: [
    {
      t: { en: "Special forces, not an army", zh: "特种部队，而非军队" },
      d: { en: "Hire only for demonstrated exceptional ability and keep teams small. A reading of the principle — and a flag that the filter has a human cost the book can't tally.", zh: "只为被证明的卓越能力招聘，并保持团队精干。这是对该原则的一种解读——也标出：那道筛选，有一份本书无法计入的人力代价。" },
    },
    {
      t: { en: "Lead from the front", zh: "身先士卒" },
      d: { en: "Be physically present at the problem — on the floor, in the crisis. Decisions should hurt the decider, so don't insulate yourself from them.", zh: "亲临问题现场——在车间，在危机里。决策应当让决策者也感到痛，因此不要把自己与它隔开。" },
    },
    {
      t: { en: "Requirements are suggestions", zh: "要求皆是建议" },
      d: { en: "Treat every requirement as a suggestion to be challenged — including your own, and especially the smart-sounding ones from a department.", zh: "把每一条要求都当作有待挑战的建议——包括你自己的，尤其是来自某个部门、听起来很聪明的那些。" },
    },
    {
      t: { en: "Ability over ego", zh: "能力高于自尊" },
      d: { en: "Build fast feedback loops with reality and keep dismantling your own ego, so that competence — not status — wins arguments.", zh: "与现实建立迅捷的反馈回路，并不断拆解自己的自尊，好让能力、而非地位，赢得争论。" },
    },
    {
      t: { en: "Bad news, loud and fast", zh: "坏消息，大声而迅速" },
      d: { en: "Let bad news travel loudly and often; good news can be said quietly once. The point is to surface problems before they compound.", zh: "让坏消息大声而频繁地传开；好消息轻声说一次足矣。要点在于：在问题复利之前，让它浮现。" },
    },
    {
      t: { en: "The shortest true sentence", zh: "最短的真话" },
      d: { en: "Communicate in clear, humble, compressed language. Chains of command and jargon are friction; go to the source and say the smallest true thing.", zh: "以清晰、谦逊、压缩的语言沟通。层级链条与行话都是摩擦；直抵源头，说出那句最小的真话。" },
    },
  ],
};
