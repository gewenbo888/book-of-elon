"use client";

import { useState, useRef, useEffect } from "react";
import { useLang } from "./lang";

/* ─── types ──────────────────────────────────────────────────────── */
type NodeKind = "exit" | "found" | "crisis" | "win" | "milestone";

interface ElonMilestone {
  year: number;
  age: number | null;
  label: { en: string; zh: string };
  title: { en: string; zh: string };
  significance: { en: string; zh: string };
  detail: { en: string; zh: string };
  kind: NodeKind;
  company?: { en: string; zh: string };
}

/* ─── helpers ─────────────────────────────────────────────────────── */
function L(lang: "en" | "zh", en: string, zh: string): string {
  return lang === "zh" ? zh : en;
}

/* ─── palette by node kind ───────────────────────────────────────── */
const KIND_COLOR: Record<NodeKind, string> = {
  exit:      "#ef3b2e",   // flux-500 mars-red — exits recycled into next mission
  found:     "#5b8def",   // iris-500 steel-blue — new company founded
  crisis:    "#f97316",   // plasm-500 ember — near-zero moments
  win:       "#d9a441",   // gold-500 amber — civilizational-scale wins
  milestone: "#9aa0b4",   // steel-500 silver — operational milestones
};

const KIND_LABEL: { en: Record<NodeKind, string>; zh: Record<NodeKind, string> } = {
  en: { exit: "EXIT → REINVEST", found: "FOUNDED", crisis: "CRISIS", win: "WIN", milestone: "MILESTONE" },
  zh: { exit: "退出→再投入", found: "创立", crisis: "危机", win: "里程碑胜利", milestone: "里程碑" },
};

/* ─── chronology data ────────────────────────────────────────────── */
const MILESTONES: ElonMilestone[] = [
  {
    year: 1971, age: null,
    label: { en: "Born", zh: "出生" },
    title: { en: "Pretoria, South Africa", zh: "南非比勒陀利亚" },
    significance: { en: "Origin — the city of departure.", zh: "起点——离开的城市。" },
    detail: {
      en: "Elon Reeve Musk is born on June 28, 1971 in Pretoria, South Africa. He grows up voracious — reading the Encyclopaedia Britannica end to end, coding a video game at twelve, leaving South Africa at seventeen for Canada to avoid compulsory military service, and transferring to the University of Pennsylvania. The biographical record establishes a consistent pattern: deliberate relocation toward leverage.",
      zh: "伊隆·里夫·马斯克1971年6月28日生于南非比勒陀利亚。他贪婪地成长——通读《不列颠百科全书》，十二岁编写电子游戏，十七岁为逃避义务兵役移居加拿大，后转学宾夕法尼亚大学。传记记录显示出一个一贯的模式：有意迁移，寻找杠杆支点。",
    },
    kind: "milestone",
  },
  {
    year: 1995, age: 24,
    label: { en: "Zip2 founded", zh: "创立Zip2" },
    title: { en: "Defers Stanford PhD; founds Zip2", zh: "推迟斯坦福博士；创立Zip2" },
    significance: { en: "First bet: software can replace the Yellow Pages.", zh: "第一注：软件可以取代黄页。" },
    detail: {
      en: "Two days after arriving in Palo Alto to begin a Stanford physics PhD, Musk defers enrollment — permanently, as it turns out — and founds Zip2 with his brother Kimbal. The company builds maps, business directories, and online publishing software for newspapers. It has no notable early traction, and Musk sleeps at the office to save costs. The pattern is already visible: accelerate entry, accept discomfort as a cost of speed.",
      zh: "抵达帕洛阿尔托准备攻读斯坦福物理学博士两天后，马斯克推迟入学——事实证明是永久推迟——与弟弟金巴尔共同创立Zip2。该公司为报纸构建地图、商业目录和在线发布软件。早期几乎毫无起色，马斯克为节省开支睡在办公室。模式已经清晰：加速进入，接受不适作为速度的代价。",
    },
    kind: "found",
    company: { en: "Zip2", zh: "Zip2" },
  },
  {
    year: 1999, age: 28,
    label: { en: "Zip2 → $22M", zh: "Zip2退出→$22M" },
    title: { en: "Zip2 sold to Compaq · $307M", zh: "Zip2以$307M卖给康柏" },
    significance: { en: "First exit recycled entirely into the next mission.", zh: "第一次退出所得几乎全部再投入下一个使命。" },
    detail: {
      en: "Compaq acquires Zip2 for $307 million in cash — the largest acquisition of a web software company at that time. Musk's personal proceeds are approximately $22 million. Within weeks, he writes a $12 million personal check to found X.com, an online bank with the ambition to replace the entire financial system. The recycling is nearly complete: roughly 55 percent of his liquid net worth goes immediately into the next venture.",
      zh: "康柏以3.07亿美元现金收购Zip2——这是当时金额最大的网络软件公司收购案。马斯克个人所得约2200万美元。数周内，他开出1200万美元个人支票创立X.com，一家立志颠覆整个金融体系的网络银行。再投入几乎是完整的：约55%的流动净资产立即进入下一个项目。",
    },
    kind: "exit",
    company: { en: "Zip2 → X.com", zh: "Zip2 → X.com" },
  },
  {
    year: 2000, age: 29,
    label: { en: "X.com + Confinity", zh: "X.com合并Confinity" },
    title: { en: "X.com merges with Confinity → PayPal", zh: "X.com与Confinity合并→PayPal" },
    significance: { en: "Two rival payment startups merge to dominate internet payments.", zh: "两家竞争初创公司合并，主导互联网支付。" },
    detail: {
      en: "X.com and Confinity — founded by Peter Thiel, Max Levchin, and Luke Nosek — are competing for the same PayPal product niche. Rather than fight to the death, the companies merge in March 2000. Musk becomes CEO of the combined company. He is ousted in a boardroom coup later that year while on his honeymoon, replaced by Thiel. The company retains the PayPal brand. Musk stays on as a major shareholder. The lesson he cites: being right is not the same as being in control.",
      zh: "X.com与彼得·蒂尔、马克斯·莱夫钦、卢克·诺塞克创立的Confinity在同一产品定位上竞争。2000年3月，两家公司合并而非鱼死网破。马斯克出任合并后公司CEO，随后在蜜月期间被董事会政变赶下台，由蒂尔接任。公司保留PayPal品牌，马斯克作为主要股东留任。他引用的教训：正确和掌控不是一回事。",
    },
    kind: "milestone",
    company: { en: "PayPal", zh: "PayPal" },
  },
  {
    year: 2002, age: 31,
    label: { en: "PayPal → $170M · SpaceX", zh: "PayPal退出→$170M · 创立SpaceX" },
    title: { en: "PayPal sold to eBay · $1.5B · SpaceX founded", zh: "PayPal以$1.5B卖给eBay · 创立SpaceX" },
    significance: { en: "Second exit recycled into the hardest possible mission: making humanity multiplanetary.", zh: "第二次退出所得再投入最艰难的使命：让人类成为多星球物种。" },
    detail: {
      en: "eBay acquires PayPal for $1.5 billion in stock in October 2002. Musk's pre-tax proceeds are approximately $250 million; after tax, roughly $170 million. He simultaneously founds Space Exploration Technologies Corp. (SpaceX) in May 2002, months before the eBay deal closes, investing $100 million. The timing is deliberate: he has done the physics of why rockets are so expensive and concluded the answer is not physics but factory economics. The recycling pattern intensifies.",
      zh: "2002年10月，eBay以15亿美元股票收购PayPal。马斯克税前所得约2.5亿美元，税后约1.7亿美元。他同年5月已提前数月在eBay交割完成前创立太空探索技术公司（SpaceX），投入1亿美元。时机是刻意的：他已完成火箭为何如此昂贵的物理推演，结论是问题在工厂经济学而非物理学。再投入模式愈加强烈。",
    },
    kind: "exit",
    company: { en: "PayPal → SpaceX", zh: "PayPal → SpaceX" },
  },
  {
    year: 2004, age: 33,
    label: { en: "Tesla Series A", zh: "特斯拉A轮" },
    title: { en: "Leads Tesla's Series A · $6.5M", zh: "领投特斯拉A轮融资$650万" },
    significance: { en: "Bet two: electric vehicles can be desirable — and must be.", zh: "第二注：电动车可以令人向往——而且必须如此。" },
    detail: {
      en: "Musk leads Tesla Motors' Series A funding round of $6.5 million and joins the board as chairman. The company was founded by Martin Eberhard and Marc Tarpenning. Musk does not found Tesla — a distinction that has been legally adjudicated. His investment thesis: until electric cars are better than internal-combustion cars, not just cheaper to run, the transition will not happen. The decision to invest in Tesla is taken simultaneously with running SpaceX, which is burning cash rapidly.",
      zh: "马斯克领投特斯拉汽车650万美元A轮融资，以董事长身份加入董事会。特斯拉由马丁·艾伯哈德与马克·塔彭宁创立——马斯克并非创始人，这一区别已经过法律认定。他的投资逻辑：除非电动车在性能上优于内燃机汽车，而不仅仅是运行成本更低，否则转型不会发生。投资特斯拉的决定与运营烧钱迅速的SpaceX同步进行。",
    },
    kind: "found",
    company: { en: "Tesla", zh: "特斯拉" },
  },
  {
    year: 2008, age: 37,
    label: { en: "2008 · Near Zero", zh: "2008·濒临归零" },
    title: { en: "Falcon 1 reaches orbit · Tesla CEO · days from bankruptcy", zh: "猎鹰1号入轨 · 出任特斯拉CEO · 距破产仅剩数日" },
    significance: { en: "The near-zero moment — both companies almost die simultaneously; he does not quit.", zh: "濒临归零时刻——两家公司几乎同时濒死；他没有退出。" },
    detail: {
      en: "2008 is the stress-test that defines everything that follows. SpaceX's first three Falcon 1 launches fail. In September, the fourth flight succeeds — the first privately developed liquid-fuel rocket to reach orbit. Tesla is simultaneously running out of money during the financial crisis. Musk invests his last ~$15 million-plus into Tesla's emergency round to keep it alive, becomes CEO, and comes within 'days' of personal bankruptcy by his own account. He is also going through a divorce. Both companies survive by the narrowest possible margin. This is the node the rest of the arc radiates from.",
      zh: "2008年是定义此后一切的压力测试。SpaceX前三次猎鹰1号发射均以失败告终。9月，第四次飞行成功——首枚由私人开发的液体燃料火箭进入地球轨道。特斯拉在金融危机中同时告急。马斯克将最后约1500万美元以上积蓄投入特斯拉紧急融资轮以维持运营，出任CEO，据他本人描述距个人破产仅剩'数日'。彼时他同时经历离婚。两家公司以最微弱的余量存活。这是此后整段弧线的辐射原点。",
    },
    kind: "crisis",
  },
  {
    year: 2012, age: 41,
    label: { en: "Model S delivered", zh: "Model S交付" },
    title: { en: "Tesla Model S first deliveries", zh: "特斯拉Model S首批交付" },
    significance: { en: "Electric cars are confirmed desirable — the thesis vindicated.", zh: "电动车被确认令人向往——命题得到验证。" },
    detail: {
      en: "Tesla delivers the first Model S sedans in June 2012. The car wins Motor Trend Car of the Year, Consumer Reports' highest score ever recorded, and a NHTSA safety rating of 5.4 stars (the agency subsequently revised its methodology). The product disproves the assumption that electric vehicles are necessarily compromised. Tesla's market capitalisation, for the first time, reflects a viable future. The company had been four years from the 2008 near-death. The distance between zero and vindication was four years.",
      zh: "特斯拉于2012年6月交付首批Model S轿车。该车获得《汽车趋势》年度汽车奖、《消费者报告》有史以来最高评分，以及NHTSA 5.4星安全评级（该机构随后修订了评级方法）。这款产品推翻了电动车必然有所妥协的假设。特斯拉市值首次反映出可信的未来。距2008年濒死已经过去四年。从归零到验证的距离：四年。",
    },
    kind: "milestone",
    company: { en: "Tesla", zh: "特斯拉" },
  },
  {
    year: 2015, age: 44,
    label: { en: "Reusable rocket · OpenAI", zh: "可重复使用火箭 · OpenAI" },
    title: { en: "SpaceX lands first reusable booster · co-founds OpenAI", zh: "SpaceX首枚可重复使用助推器着陆 · 联合创立OpenAI" },
    significance: { en: "Rockets proven reusable — the economic premise of cheap access to space validated.", zh: "火箭可重复使用得到验证——廉价进入太空的经济前提成立。" },
    detail: {
      en: "In December 2015, SpaceX's Falcon 9 booster returns to Cape Canaveral and lands upright — the first time an orbital-class rocket booster has returned to the launch site intact. The economics of spaceflight change permanently: the booster, the most expensive component, becomes reusable. In the same year, Musk co-founds OpenAI as a nonprofit AI safety lab with Sam Altman and others, contributing $100 million. The two bets — cheap space and safe AI — share an underlying anxiety about civilisational risk.",
      zh: "2015年12月，SpaceX猎鹰9号助推器返回卡纳维拉尔角并垂直着陆——轨道级火箭助推器首次完整返回发射场。航天经济学永久改变：成本最高的组件变得可重复使用。同年，马斯克与萨姆·奥特曼等人联合创立非营利AI安全实验室OpenAI，出资1亿美元。两个赌注——廉价航天与安全AI——共享一个底层焦虑：文明风险。",
    },
    kind: "win",
    company: { en: "SpaceX · OpenAI", zh: "SpaceX · OpenAI" },
  },
  {
    year: 2016, age: 45,
    label: { en: "Neuralink founded", zh: "创立Neuralink" },
    title: { en: "Co-founds Neuralink", zh: "联合创立Neuralink" },
    significance: { en: "Third frontier opened: the brain-machine interface.", zh: "第三条前沿线开启：脑机接口。" },
    detail: {
      en: "Musk co-founds Neuralink Corporation in 2016 with a team of neuroscientists and engineers. The stated mission is to develop ultra-high bandwidth brain-machine interfaces — initially to treat neurological conditions, ultimately to address what Musk calls the 'existential risk' of AI leaving biological cognition behind. The company operates in relative secrecy for two years before publicising its work. The founding follows the pattern established with OpenAI: identify a civilisational bottleneck, fund it personally.",
      zh: "马斯克于2016年与一批神经科学家和工程师联合创立Neuralink公司。明确使命是开发超高带宽脑机接口——初期用于治疗神经系统疾病，最终应对马斯克所称AI令生物认知落后的'生存风险'。公司秘密运营两年后才公开其工作。创立模式与OpenAI一脉相承：识别文明瓶颈，亲自出资。",
    },
    kind: "found",
    company: { en: "Neuralink", zh: "Neuralink" },
  },
  {
    year: 2017, age: 46,
    label: { en: "Model 3 · refly", zh: "Model 3 · 火箭复飞" },
    title: { en: "First Model 3 · SpaceX reflies a recovered rocket", zh: "首辆Model 3交付 · SpaceX复飞回收火箭" },
    significance: { en: "Mass market electric car begins; reuse proven in operational flight.", zh: "大众市场电动车起步；重复使用在实际飞行中得到验证。" },
    detail: {
      en: "In July 2017, Tesla delivers the first Model 3 — the $35,000 mass-market electric sedan that the company's long-term strategy had always depended upon. Production hell follows: Musk sleeps at the factory for months, and Tesla nearly misses its production targets catastrophically. Simultaneously, in March, SpaceX launches and lands a Falcon 9 booster for the second time — proving not just that rockets can land, but that a previously flown rocket can fly again. Both milestones arrive in the same year.",
      zh: "2017年7月，特斯拉交付首辆Model 3——这款公司长期战略始终依赖的3.5万美元大众市场电动轿车。随后进入生产炼狱：马斯克在工厂睡了数月，特斯拉几乎灾难性地错过产量目标。与此同时，3月，SpaceX第二次发射并着陆猎鹰9号助推器——不仅证明火箭可以着陆，更证明曾经飞行过的火箭可以再次飞行。两个里程碑同年到来。",
    },
    kind: "milestone",
    company: { en: "Tesla · SpaceX", zh: "特斯拉 · SpaceX" },
  },
  {
    year: 2020, age: 49,
    label: { en: "Crew Dragon · ISS", zh: "载人龙飞船 · 国际空间站" },
    title: { en: "SpaceX first crewed flight to the ISS", zh: "SpaceX首次载人飞行抵达国际空间站" },
    significance: { en: "United States crewed spaceflight capability restored — privately.", zh: "美国载人航天能力恢复——由私企完成。" },
    detail: {
      en: "On May 30, 2020, SpaceX's Crew Dragon capsule carries NASA astronauts Doug Hurley and Bob Behnken to the International Space Station — the first crewed orbital launch from American soil since the Space Shuttle's retirement in 2011. The mission is called Demo-2. It represents the first time a commercial company, rather than a national space agency, has transported astronauts to the ISS. The cost-per-seat is significantly below prior Soyuz contracts. The original SpaceX investment thesis — that economics, not engineering, was the limiting factor — is publicly verified.",
      zh: "2020年5月30日，SpaceX载人龙飞船将NASA宇航员道格·赫利与鲍勃·本肯送往国际空间站——这是2011年航天飞机退役以来首次从美国本土进行载人轨道发射。任务代号Demo-2，标志着商业公司首次而非国家航天机构将宇航员运送至国际空间站。每座成本显著低于此前的联盟号合同。SpaceX最初的投资逻辑——限制因素是经济学而非工程学——获得公开验证。",
    },
    kind: "win",
    company: { en: "SpaceX", zh: "SpaceX" },
  },
  {
    year: 2021, age: 50,
    label: { en: "World's richest · Time", zh: "全球首富 · 时代人物" },
    title: { en: "World's richest person · Time Person of the Year", zh: "全球首富 · 《时代》年度人物" },
    significance: { en: "The improbable arc reaches the highest formal recognition.", zh: "这段不可能的弧线到达最高的正式认可。" },
    detail: {
      en: "In 2021 Musk becomes the world's richest person by net worth — a position he reaches not through inheritance or financial engineering but through equity accumulation in companies he built or led from near-failure. Time magazine names him Person of the Year, citing his role in reshaping both the automotive and aerospace industries simultaneously. The wealth is almost entirely paper — Tesla and SpaceX equity — which means it is also a floating measure of market belief in the missions rather than cash. A Forbes estimation at the time puts his net worth above $250 billion.",
      zh: "2021年，马斯克以净资产成为全球首富——这一位置不是通过继承或金融操作取得，而是通过他从濒临失败中建立或领导的公司所积累的股权。《时代》杂志评选他为年度人物，称其同时重塑了汽车和航天两个行业。这些财富几乎全部是纸面资产——特斯拉和SpaceX股权——这意味着它也是市场对这些使命的信念的浮动度量，而非现金。《福布斯》当时估计其净资产超过2500亿美元。",
    },
    kind: "win",
  },
  {
    year: 2022, age: 51,
    label: { en: "Twitter → X · $44B", zh: "推特→X · $440亿" },
    title: { en: "Acquires Twitter (now X) · $44B", zh: "收购推特（现X）$440亿" },
    significance: { en: "Largest leveraged media acquisition in history; thesis: public discourse infrastructure must not be opaque.", zh: "史上最大杠杆媒体收购；命题：公共话语基础设施不得不透明。" },
    detail: {
      en: "After a months-long legal dispute following an attempted withdrawal, Musk completes the acquisition of Twitter for $44 billion on October 27, 2022 — the largest leveraged buyout of a media or social network company in history. He fires approximately 75 percent of the staff, dissolves the content-moderation trust-and-safety council, reinstates thousands of previously banned accounts, and renames the platform X. The move draws intense criticism and accelerates advertiser departures. Musk frames it as a defence of free speech and as infrastructure for what he calls 'the digital town square.'",
      zh: "在尝试撤资后经历数月法律纠纷，马斯克于2022年10月27日以440亿美元完成对推特的收购——史上最大媒体或社交网络公司杠杆收购案。他解雇了约75%的员工，解散内容审核信任与安全委员会，恢复数千个此前被封禁的账号，并将平台更名为X。此举引发强烈批评，加速了广告商的离开。马斯克将其定性为对言论自由的捍卫，以及他所称'数字城市广场'基础设施的建设。",
    },
    kind: "exit",
    company: { en: "X (Twitter)", zh: "X（推特）" },
  },
  {
    year: 2023, age: 52,
    label: { en: "xAI · Neuralink trials", zh: "xAI · Neuralink临床试验" },
    title: { en: "Founds xAI · FDA approves Neuralink human trials", zh: "创立xAI · FDA批准Neuralink人体试验" },
    significance: { en: "AI and the brain-machine interface advance in tandem.", zh: "AI与脑机接口齐步推进。" },
    detail: {
      en: "In July 2023, Musk founds xAI, described as an artificial intelligence company aimed at understanding the true nature of the universe. Its first product, Grok, is integrated into X. The founding follows Musk's public split with OpenAI, which he had co-founded in 2015 and departed the board of in 2018, later suing the organisation over its shift to a for-profit model. In the same year, the US Food and Drug Administration approves Neuralink's application to begin human clinical trials — a regulatory milestone seven years after the company's founding.",
      zh: "2023年7月，马斯克创立xAI，定位为旨在理解宇宙本质的人工智能公司。其首款产品Grok集成于X平台。创立之举紧随马斯克与OpenAI的公开决裂——他于2015年联合创立该组织，2018年离开董事会，后以其向营利模式转变为由提起诉讼。同年，美国食品药品监督管理局批准Neuralink开展人体临床试验申请——这是该公司创立七年后的监管里程碑。",
    },
    kind: "found",
    company: { en: "xAI · Neuralink", zh: "xAI · Neuralink" },
  },
  {
    year: 2024, age: 53,
    label: { en: "Neuralink implant · Starship catch", zh: "Neuralink植入 · 星舰接住" },
    title: { en: "First human Neuralink implant · Starship booster caught by launch-tower", zh: "首例人体Neuralink植入 · 星舰助推器被发射塔接住" },
    significance: { en: "Brain-computer interface in a living human; rocket engineering at the extreme.", zh: "脑机接口进入活体人类；火箭工程抵达极限。" },
    detail: {
      en: "In January 2024, Neuralink implants its N1 chip in the first human patient — a quadriplegic individual who subsequently demonstrates the ability to control a computer cursor using thought alone. In October 2024, SpaceX's Starship — the largest rocket ever built — completes its fifth test flight, and the Super Heavy booster is caught mid-air by the launch-tower's mechanical arms ('chopsticks') rather than landing on legs. The manoeuvre had been considered by many aerospace engineers as implausible. Both events represent engineering at the outer boundary of contemporary possibility.",
      zh: "2024年1月，Neuralink将N1芯片植入首位人类患者——一名四肢瘫痪者，随后展示了仅凭思维控制电脑光标的能力。2024年10月，SpaceX星舰——有史以来最大的火箭——完成第五次试飞，超重型助推器被发射塔机械臂（'筷子'）在空中接住，而非用支脚着陆。这一操作此前被许多航天工程师认为不可能实现。两个事件均代表当代工程能力的外边界。",
    },
    kind: "win",
    company: { en: "Neuralink · SpaceX", zh: "Neuralink · SpaceX" },
  },
  {
    year: 2025, age: 54,
    label: { en: "Starbase city · $500B", zh: "星际基地城市 · $5000亿" },
    title: { en: "Founds city of Starbase, Texas · net worth passes $500B", zh: "在德克萨斯州创立星际基地市 · 净资产突破$5000亿" },
    significance: { en: "First person to reach $500B net worth; the mission has its own city.", zh: "首位达到5000亿美元净资产的人；使命拥有了自己的城市。" },
    detail: {
      en: "In 2025, Boca Chica, Texas — the launch site SpaceX has operated since 2014 — is formally incorporated as the city of Starbase following a local referendum. Musk, who has relocated to Texas from California, is its de facto architect. In the same year, his net worth surpasses $500 billion, making him the first person in recorded history to reach that threshold. The figure derives primarily from Tesla and SpaceX equity. The city of Starbase is a literal infrastructure-of-ambition: the place where the first Mars missions are intended to launch from.",
      zh: "2025年，德克萨斯州博卡奇卡——SpaceX自2014年运营的发射场——经地方公投正式建制为星际基地市。已从加利福尼亚迁居德克萨斯的马斯克是其事实上的设计者。同年，他的净资产突破5000亿美元，成为有记录以来首位达到这一门槛的人。这一数字主要来自特斯拉和SpaceX股权。星际基地市是字面意义上的野心基础设施：第一批火星任务预计从此起飞的地方。",
    },
    kind: "win",
    company: { en: "SpaceX / Starbase", zh: "SpaceX / 星际基地" },
  },
];

/* ─── NodeGlow ────────────────────────────────────────────────────── */
function NodeGlow({
  color,
  active,
  isCrisis,
  isWin,
}: {
  color: string;
  active: boolean;
  isCrisis?: boolean;
  isWin?: boolean;
}) {
  return (
    <div
      className="relative flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full transition-all duration-300"
      style={{
        background: active
          ? `radial-gradient(circle, ${color}28 0%, ${color}05 70%)`
          : "transparent",
        border: isCrisis
          ? `2px solid ${color}`
          : `2px solid ${active ? color : color + "40"}`,
        boxShadow: active
          ? `0 0 24px 6px ${color}55, 0 0 48px 14px ${color}18`
          : isCrisis
          ? `0 0 16px 4px ${color}44`
          : isWin && !active
          ? `0 0 10px 2px ${color}30`
          : "none",
      }}
    >
      {/* inner dot */}
      <div
        className="h-3 w-3 rounded-full transition-all duration-300"
        style={{
          background: color,
          opacity: active ? 1 : 0.55,
          boxShadow: active ? `0 0 12px 5px ${color}88` : "none",
        }}
      />

      {/* ping ring when active */}
      {active && (
        <div
          className="absolute inset-0 animate-ping rounded-full"
          style={{ border: `1px solid ${color}44`, animationDuration: "1.8s" }}
        />
      )}

      {/* crisis: outer pulse ring */}
      {isCrisis && !active && (
        <div
          className="pulse absolute inset-[-5px] rounded-full"
          style={{ border: `1px solid ${color}55` }}
        />
      )}
    </div>
  );
}

/* ─── ConnectorLine ───────────────────────────────────────────────── */
function ConnectorLine({
  fromColor,
  toColor,
  isCrisisPre,
  isCrisisPost,
}: {
  fromColor: string;
  toColor: string;
  isCrisisPre?: boolean;
  isCrisisPost?: boolean;
}) {
  const gradId = `ctl-${fromColor.replace("#", "")}-${toColor.replace("#", "")}`;
  const dashed = isCrisisPre || isCrisisPost;
  return (
    <div className="flex flex-shrink-0 items-center" style={{ width: "40px" }}>
      <svg width="40" height="14" viewBox="0 0 40 14" fill="none">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={fromColor} stopOpacity="0.7" />
            <stop offset="100%" stopColor={toColor} stopOpacity="0.7" />
          </linearGradient>
        </defs>
        <line
          x1="0"
          y1="7"
          x2="40"
          y2="7"
          stroke={`url(#${gradId})`}
          strokeWidth={isCrisisPre || isCrisisPost ? "1" : "1.5"}
          strokeDasharray={dashed ? "3 5" : undefined}
          className={dashed ? "" : "flow"}
        />
      </svg>
    </div>
  );
}

/* ─── throughline annotation ──────────────────────────────────────── */
function ThroughlineBadge({ lang }: { lang: "en" | "zh" }) {
  return (
    <div
      className="mx-auto mb-6 flex max-w-xl items-start gap-3 rounded-xl px-4 py-3"
      style={{
        background: "linear-gradient(120deg, rgba(239,59,46,0.07), rgba(91,141,239,0.06))",
        border: "1px solid rgba(239,59,46,0.18)",
      }}
    >
      <div
        className="mt-0.5 h-2 w-2 flex-shrink-0 rounded-full"
        style={{ background: "#ef3b2e", boxShadow: "0 0 8px 3px #ef3b2e66" }}
      />
      <p className={`text-xs leading-relaxed text-steel-400 ${lang === "zh" ? "zh" : ""}`}>
        {L(
          lang,
          "Each exit was recycled, almost entirely, into a larger and less-probable mission. 2008 is the near-zero moment that almost ended it.",
          "每一次退出所得几乎全部再投入更宏大、更不可能的使命。2008年是几乎终结一切的濒临归零时刻。"
        )}
      </p>
    </div>
  );
}

/* ─── detail card ─────────────────────────────────────────────────── */
function DetailCard({
  m,
  lang,
  onClose,
  onPrev,
  onNext,
  index,
  total,
}: {
  m: ElonMilestone;
  lang: "en" | "zh";
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  index: number;
  total: number;
}) {
  const color = KIND_COLOR[m.kind];
  const isCrisis = m.kind === "crisis";

  return (
    <div
      className="panel mx-auto max-w-2xl rounded-2xl p-6 rise-in"
      style={{
        borderColor: `${color}30`,
        boxShadow: isCrisis
          ? `0 0 80px -20px ${color}55, 0 0 120px -40px ${color}22`
          : `0 0 60px -24px ${color}40`,
      }}
    >
      {/* crisis callout */}
      {isCrisis && (
        <div
          className="mb-4 flex items-center gap-3 rounded-lg px-3 py-2"
          style={{
            background: "rgba(249,115,22,0.10)",
            border: "1px solid rgba(249,115,22,0.35)",
          }}
        >
          <span
            className="pulse h-2 w-2 flex-shrink-0 rounded-full"
            style={{ background: color }}
          />
          <span
            className={`text-[0.62rem] font-mono uppercase tracking-widest ${lang === "zh" ? "zh" : ""}`}
            style={{ color }}
          >
            {L(lang, "Near-Zero Moment — both companies almost died simultaneously", "濒临归零时刻——两家公司几乎同时濒死")}
          </span>
        </div>
      )}

      {/* year + age */}
      <div className="mb-1 flex items-baseline gap-3">
        <span
          className="font-mono text-[0.58rem] uppercase tracking-[0.22em]"
          style={{ color }}
        >
          {m.year}
        </span>
        {m.age !== null && (
          <span className="font-mono text-[0.52rem] tracking-wider text-steel-500">
            {L(lang, `Age ${m.age}`, `${m.age}岁`)}
          </span>
        )}
      </div>

      {/* title */}
      <h3 className={`display mt-0.5 text-xl text-ink-50 md:text-2xl ${lang === "zh" ? "zh" : ""}`}>
        {m.title[lang]}
      </h3>

      {/* significance */}
      <p
        className={`mt-2 text-sm font-medium leading-snug ${lang === "zh" ? "zh" : ""}`}
        style={{ color }}
      >
        {m.significance[lang]}
      </p>

      {/* kind badge */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1"
          style={{
            background: `${color}10`,
            border: `1px solid ${color}25`,
          }}
        >
          <div
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: color }}
          />
          <span
            className="font-mono text-[0.52rem] uppercase tracking-widest"
            style={{ color }}
          >
            {KIND_LABEL[lang][m.kind]}
          </span>
        </div>
        {m.company && (
          <div
            className="inline-flex items-center rounded-md px-2.5 py-1"
            style={{
              background: "rgba(194,198,212,0.06)",
              border: "1px solid rgba(194,198,212,0.15)",
            }}
          >
            <span className={`font-mono text-[0.52rem] uppercase tracking-widest text-steel-400 ${lang === "zh" ? "zh" : ""}`}>
              {m.company[lang]}
            </span>
          </div>
        )}
      </div>

      {/* detail prose */}
      <p className={`mt-4 text-sm leading-relaxed text-ink-300 ${lang === "zh" ? "zh" : ""}`}>
        {m.detail[lang]}
      </p>

      {/* nav bar */}
      <div className="mt-5 flex items-center justify-between">
        <div className="flex gap-1.5">
          <button
            onClick={onPrev}
            className="font-mono text-[0.58rem] uppercase tracking-wider text-steel-500 transition hover:text-ink-300 disabled:opacity-30"
            disabled={index === 0}
            aria-label={L(lang, "Previous", "上一条")}
          >
            ← {L(lang, "prev", "上一")}
          </button>
          <span className="font-mono text-[0.52rem] tracking-wider text-steel-500 opacity-40">
            {index + 1} / {total}
          </span>
          <button
            onClick={onNext}
            className="font-mono text-[0.58rem] uppercase tracking-wider text-steel-500 transition hover:text-ink-300 disabled:opacity-30"
            disabled={index === total - 1}
            aria-label={L(lang, "Next", "下一条")}
          >
            {L(lang, "next", "下一")} →
          </button>
        </div>
        <button
          onClick={onClose}
          className="font-mono text-[0.58rem] uppercase tracking-wider text-steel-500 transition hover:text-ink-300"
        >
          {L(lang, "× close", "× 收起")}
        </button>
      </div>
    </div>
  );
}

/* ─── main component ─────────────────────────────────────────────── */
export default function CompanyTimeline() {
  const { lang } = useLang();
  const [active, setActive] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  // Scroll active node into view
  useEffect(() => {
    if (active === null || !trackRef.current) return;
    const nodes = trackRef.current.querySelectorAll("[data-node]");
    const el = nodes[active] as HTMLElement | undefined;
    if (el) {
      el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }, [active]);

  return (
    <section className="w-full">
      {/* ── header ── */}
      <div className="mb-6 text-center">
        <p className="label-mono mb-3">
          {L(lang, "The Entrepreneurial Arc", "创业弧线")}
        </p>
        <h2 className="display text-2xl text-ink-50 md:text-3xl">
          {L(lang, "Company Timeline", "公司时间线")}
        </h2>
        <p className={`mt-2 text-sm text-ink-500 ${lang === "zh" ? "zh" : ""}`}>
          {L(
            lang,
            "1971 – 2025 · Click any node to read the record.",
            "1971–2025 · 点击任意节点阅读详情。"
          )}
        </p>
        <div className="rule-flux mx-auto mt-4 h-px w-24" />
      </div>

      {/* ── throughline ── */}
      <ThroughlineBadge lang={lang} />

      {/* ── horizontal scrollable track ── */}
      <div
        ref={trackRef}
        className="scrollbar-thin overflow-x-auto pb-4"
        style={{ scrollSnapType: "x mandatory", WebkitOverflowScrolling: "touch" }}
      >
        <div
          className="flex items-center"
          style={{ minWidth: "max-content", padding: "24px 36px" }}
        >
          {MILESTONES.map((m, i) => {
            const color = KIND_COLOR[m.kind];
            const isActive = active === i;
            const isCrisis = m.kind === "crisis";
            const isWin = m.kind === "win";
            return (
              <div key={i} className="flex items-center" data-node={i}>
                {/* node button */}
                <button
                  onClick={() => setActive(isActive ? null : i)}
                  className="flex flex-shrink-0 flex-col items-center gap-1.5 focus:outline-none"
                  style={{ scrollSnapAlign: "center", width: "90px" }}
                  aria-label={m.title[lang]}
                  aria-pressed={isActive}
                >
                  <NodeGlow
                    color={color}
                    active={isActive}
                    isCrisis={isCrisis}
                    isWin={isWin}
                  />
                  {/* year */}
                  <span
                    className="font-mono text-[0.47rem] uppercase leading-tight tracking-wider"
                    style={{ color: isActive ? color : "#6b7293" }}
                  >
                    {m.year}
                  </span>
                  {/* label */}
                  <span
                    className={`text-center text-[0.58rem] font-semibold leading-tight ${lang === "zh" ? "zh" : ""}`}
                    style={{
                      color: isActive ? color : isCrisis ? "#fdaa5e" : "#a8add0",
                      maxWidth: "82px",
                      filter: isActive ? `drop-shadow(0 0 6px ${color}88)` : "none",
                    }}
                  >
                    {m.label[lang]}
                  </span>
                </button>

                {/* connector */}
                {i < MILESTONES.length - 1 && (
                  <ConnectorLine
                    fromColor={color}
                    toColor={KIND_COLOR[MILESTONES[i + 1].kind]}
                    isCrisisPre={m.kind === "crisis"}
                    isCrisisPost={MILESTONES[i + 1].kind === "crisis"}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── detail card ── */}
      <div
        className={`transition-all duration-500 ${
          active !== null
            ? "mt-6 opacity-100"
            : "pointer-events-none mt-0 h-0 overflow-hidden opacity-0"
        }`}
      >
        {active !== null && (
          <DetailCard
            m={MILESTONES[active]}
            lang={lang}
            onClose={() => setActive(null)}
            onPrev={() => setActive((prev) => (prev !== null && prev > 0 ? prev - 1 : prev))}
            onNext={() =>
              setActive((prev) =>
                prev !== null && prev < MILESTONES.length - 1 ? prev + 1 : prev
              )
            }
            index={active}
            total={MILESTONES.length}
          />
        )}
      </div>

      {/* ── legend ── */}
      <div className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2">
        {(
          [
            { kind: "exit" as NodeKind,      en: "Exit → Reinvest",  zh: "退出→再投入" },
            { kind: "found" as NodeKind,     en: "Founded",           zh: "创立" },
            { kind: "crisis" as NodeKind,    en: "Near-Zero Crisis",  zh: "濒临归零危机" },
            { kind: "win" as NodeKind,       en: "Civilisational Win",zh: "文明级胜利" },
            { kind: "milestone" as NodeKind, en: "Milestone",         zh: "里程碑" },
          ] as { kind: NodeKind; en: string; zh: string }[]
        ).map(({ kind, en, zh }) => (
          <div key={kind} className="flex items-center gap-2">
            <div
              className="h-2.5 w-2.5 rounded-full"
              style={{
                background: KIND_COLOR[kind],
                boxShadow: `0 0 6px ${KIND_COLOR[kind]}88`,
              }}
            />
            <span className={`font-mono text-[0.56rem] uppercase tracking-wider text-ink-500 ${lang === "zh" ? "zh" : ""}`}>
              {L(lang, en, zh)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
