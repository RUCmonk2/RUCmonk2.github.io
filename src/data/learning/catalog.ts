import type { LearningLocale, Localized } from "./types";

export type LearningCategory =
  "course" | "guide" | "math" | "school" | "people" | "atlas";
export type LearningItem = {
  id: string;
  category: LearningCategory;
  href: string;
  localized: boolean;
  title: Localized;
  description: Localized;
  topic: Localized;
  scope: Localized;
  updated: string;
  featuredOrder?: number;
};

// The homepage, learning directory, reader metadata, and sitemap share this list.
// Dates track content revisions, not cosmetic changes to the directory.
export const learningCatalog: readonly LearningItem[] = [
  {
    id: "deep-learning",
    category: "course",
    href: "/learning/deep-learning",
    localized: true,
    title: { zh: "深度学习导论", en: "Introduction to Deep Learning" },
    description: {
      zh: "前七周考前复习：公式与推导分层展开，配手算题、CNN/RNN关键图及六小时复习路线。",
      en: "Weeks 1–7: formulas, hidden derivations, worked problems, CNN/RNN diagrams, and a six-hour review route. Notes are in Chinese.",
    },
    topic: { zh: "机器学习", en: "Machine learning" },
    scope: {
      zh: "前七周 · 公式自推与考前练习",
      en: "Weeks 1–7 · derivations and exam practice",
    },
    updated: "2026-11-08",
    featuredOrder: 1,
  },
  {
    id: "robotics",
    category: "course",
    href: "/learning/robotics",
    localized: true,
    title: { zh: "机器人学导论", en: "Introduction to Robotics" },
    description: {
      zh: "从系统与数学基础走到第四周：逐步推导欧拉角、四元数、D-H、正逆运动学与动力学，配三组交互实验。",
      en: "Robot systems through week 4: rotations, quaternions, D-H, kinematics, and dynamics, with worked examples and three interactive labs. Notes are in Chinese.",
    },
    topic: { zh: "具身智能", en: "Embodied intelligence" },
    scope: {
      zh: "更新至第四周 · 机器人学基础详解",
      en: "Through week 4 · robotics foundations",
    },
    updated: "2026-09-28",
    featuredOrder: 2,
  },
  {
    id: "ai-practice",
    category: "course",
    href: "/learning/ai-practice",
    localized: true,
    title: {
      zh: "人工智能实践与应用选讲",
      en: "AI Practice and Applications",
    },
    description: {
      zh: "依据前三讲课件，串起跨学科 AI、机器学习与张量基础；有页码、精选课件图和自测题。",
      en: "A Chinese study companion to the first three lectures on interdisciplinary AI, machine learning, and tensors.",
    },
    topic: { zh: "人工智能", en: "Artificial intelligence" },
    scope: { zh: "Lecture 1–3 · 课件伴读", en: "Lectures 1–3 · study notes" },
    updated: "2026-09-27",
  },
  {
    id: "programming-2026",
    category: "course",
    href: "/teaching/programming-2026",
    localized: true,
    title: { zh: "程序设计 · 2026", en: "Programming · 2026" },
    description: {
      zh: "从基础输入输出开始，按讲次和课件编号查看、复制或下载 C++ 示例代码。",
      en: "Browse, copy, or download introductory C++ examples organized by lecture and slide number.",
    },
    topic: { zh: "程序设计", en: "Programming" },
    scope: { zh: "2026 学年 · C++ 代码伴读", en: "2026 · C++ code companion" },
    updated: "2026-09-07",
  },
  {
    id: "k12",
    category: "school",
    href: "/learning/k12",
    localized: true,
    title: { zh: "中小学全科学习导航", en: "School Learning Atlas" },
    description: {
      zh: "16 个学科入口、40 张学段知识图谱、870 个知识点，提供双模式讲解、例子、自测与跨学科项目。",
      en: "Sixteen subjects, forty stage maps and 870 concepts with two reading modes, examples, practice and interdisciplinary projects in Chinese.",
    },
    topic: { zh: "全科学习", en: "School subjects" },
    scope: {
      zh: "全科知识图谱 · 自学与家教",
      en: "Knowledge maps · study and tutoring",
    },
    updated: "2026-09-28",
  },
  {
    id: "k12-mathematics",
    category: "math",
    href: "/learning/k12/mathematics",
    localized: true,
    title: { zh: "中小学数学知识网", en: "School Mathematics Atlas" },
    description: {
      zh: "小学、初中、高中 199 节双模式讲义，连接先修知识、逐步例题、常见误区与练习解答。",
      en: "199 Chinese school-mathematics lessons, connected prerequisites, worked examples and practice.",
    },
    topic: { zh: "中小学数学", en: "School mathematics" },
    scope: {
      zh: "3 个学段 · 自学与家教",
      en: "Three stages · study and tutoring",
    },
    updated: "2026-09-28",
  },
  {
    id: "math-lab",
    category: "math",
    href: "/learning/math-lab",
    localized: true,
    title: { zh: "数学实验室", en: "Mathematics Lab" },
    description: {
      zh: "从算例做 FFT、最小生成树、DAG、SCC、有向生成树、矩阵乘法和 LU／SVD，也可以体验 Lean 证明、旋转、代数与谜题。",
      en: "Work through FFT, spanning trees, directed graph algorithms, and matrix multiplication or LU and SVD, then explore Lean proofs, geometry, algebra, and puzzles.",
    },
    topic: { zh: "动手探索", en: "Hands-on exploration" },
    scope: {
      zh: "10 个交互实验",
      en: "Ten interactive experiments",
    },
    updated: "2026-11-26",
  },
  {
    id: "lean-lab",
    category: "math",
    href: "/learning/lean-lab",
    localized: true,
    title: { zh: "Lean 实验室", en: "Lean Lab" },
    description: {
      zh: "逐步对照 Lean 代码、证明状态和纸笔推理。从逻辑与归纳入门，动手验证《算法导论》第四版里的插入排序等算法。",
      en: "Follow Lean code, proof states, and reasoning side by side, from basic logic and induction to insertion sort in CLRS, fourth edition.",
    },
    topic: { zh: "形式化证明", en: "Formal proof" },
    scope: { zh: "Lean 4 入门 · 算法验证", en: "Lean 4 basics · Algorithm verification" },
    updated: "2026-11-27",
  },
  {
    id: "math-map",
    category: "math",
    href: "/learning/math-map",
    localized: true,
    title: { zh: "数学知识网", en: "Mathematics Map" },
    description: {
      zh: "沿着概念关系探索数分、线代、多元微积分、∇ 算子、矩阵微分、群论与 AI 数学基础。",
      en: "Explore analysis, linear algebra, multivariable calculus, vector operators, matrix differentials, groups, and mathematics for AI.",
    },
    topic: { zh: "数学基础", en: "Mathematical foundations" },
    scope: { zh: "交互图谱 · 7 个领域", en: "Interactive map · 7 subjects" },
    updated: "2026-09-27",
  },
  {
    id: "tcs-map",
    category: "atlas",
    href: "/learning/tcs-map",
    localized: true,
    title: { zh: "TCS 研究图谱", en: "TCS Research Atlas" },
    description: {
      zh: "沿着星图学摊还分析、NP 与归约和随机算法，也可以从 Log-rank 猜想与证明简化一路读到原论文。",
      en: "Study amortization, NP reductions, and randomized algorithms, then follow research questions such as log-rank back to their original papers.",
    },
    topic: { zh: "理论计算机科学", en: "Theoretical computer science" },
    scope: {
      zh: "研究主线 · 经典问题 · 学科分支",
      en: "Research, problems and fields",
    },
    updated: "2026-12-04",
  },
  {
    id: "ai-map",
    category: "atlas",
    href: "/learning/ai-map",
    localized: true,
    title: {
      zh: "人工智能知识地图",
      en: "Artificial Intelligence Knowledge Atlas",
    },
    description: {
      zh: "从本科基础到博士研究起步，连接数学、机器学习、深度学习、大模型、视觉、强化学习、系统与研究方法，沿先修关系逐步学习。",
      en: "Connected AI foundations and research topics, with prerequisites, examples and study paths. Explanatory notes are in Chinese.",
    },
    topic: { zh: "人工智能专业体系", en: "AI curriculum" },
    scope: {
      zh: "14 个领域 · 194 个知识点 · 6 条阅读路线",
      en: "14 fields · 194 concepts · 6 study paths",
    },
    updated: "2026-10-19",
  },
  {
    id: "mathematicians",
    category: "people",
    href: "/learning/mathematicians",
    localized: true,
    title: { zh: "数学家人物志", en: "Lives of Mathematicians" },
    description: {
      zh: "从欧几里得、刘徽、牛顿到高斯、诺特、图灵与米尔扎哈尼。沿学术关系探索50位人物的成果与人生，按年代筛选，也可沿问题阅读。",
      en: "Explore 50 mathematical lives across civilizations, from Euclid and Liu Hui to Newton, Noether, Turing and Mirzakhani. Follow academic connections, periods and shared questions.",
    },
    topic: { zh: "数学史", en: "History of mathematics" },
    scope: {
      zh: "50 位人物 · 关系图谱与分期阅读",
      en: "50 lives · connections and historical periods",
    },
    updated: "2026-10-19",
  },
  {
    id: "physicists",
    category: "people",
    href: "/learning/physicists",
    localized: true,
    title: { zh: "物理学家人物志", en: "Lives of Physicists" },
    description: {
      zh: "从力、电磁与热，到量子、粒子和宇宙，沿50位物理学家的发现与学术关系阅读。",
      en: "Explore fifty physicists through mechanics, electromagnetism, heat, quantum theory, particles and cosmology.",
    },
    topic: { zh: "物理学史", en: "History of physics" },
    scope: {
      zh: "50位人物 · 6张主题子图",
      en: "50 lives · 6 thematic subgraphs",
    },
    updated: "2026-10-19",
  },
  {
    id: "chemists",
    category: "people",
    href: "/learning/chemists",
    localized: true,
    title: { zh: "化学家人物志", en: "Lives of Chemists" },
    description: {
      zh: "从元素、原子和化学键，到反应、结构与生命分子，沿50位化学家的成果与学术联系探索。",
      en: "Explore fifty chemists through elements, atoms, bonds, reactions, structures and the molecules of life.",
    },
    topic: { zh: "化学史", en: "History of chemistry" },
    scope: {
      zh: "50位人物 · 6张主题子图",
      en: "50 lives · 6 thematic subgraphs",
    },
    updated: "2026-10-19",
  },
  {
    id: "computer-scientists",
    category: "people",
    href: "/learning/computer-scientists",
    localized: true,
    title: { zh: "信息学家人物志", en: "Computer & Information Scientists" },
    description: {
      zh: "从逻辑与计算，到算法、软件、网络和人工智能，沿50位计算机科学与信息论人物的工作探索。",
      en: "Explore fifty pioneers of computer science and information theory through logic, algorithms, software, networks and AI.",
    },
    topic: { zh: "计算机与信息科学史", en: "History of computing" },
    scope: {
      zh: "50位人物 · 6张主题子图",
      en: "50 lives · 6 thematic subgraphs",
    },
    updated: "2026-10-19",
  },
  {
    id: "shuowen",
    category: "atlas",
    href: "/learning/shuowen",
    localized: true,
    title: { zh: "说文解字 · 字里观道", en: "Shuowen · A Character Atlas" },
    description: {
      zh: "从72个精选汉字进入说文与老庄：对照小篆字形、原典与哲理解读，沿义理关系和六条阅读路线探索，附叶耀之三字专线。",
      en: "Explore 72 Chinese characters through historical forms, Shuowen entries, Laozi and Zhuangzi, with six guided reading paths. Notes are in Chinese.",
    },
    topic: { zh: "汉字与道家", en: "Chinese characters and Daoist thought" },
    scope: {
      zh: "72字 · 字形与义理图谱 · 6条路线",
      en: "72 characters · 6 reading paths",
    },
    updated: "2026-10-27",
  },
  {
    id: "shanhai",
    category: "guide",
    href: "/learning/shanhai",
    localized: true,
    title: { zh: "山海经", en: "Shanhaijing" },
    description: {
      zh: "沿山川、异兽、草木与神话的关系，探索 32 则原典条目；有今译、细读与三条导读路线。",
      en: "Explore 32 connected entries from the Classic of Mountains and Seas, with original passages, reading notes and three guided paths. Content is in Chinese.",
    },
    topic: { zh: "古籍阅读", en: "Reading a Chinese classic" },
    scope: {
      zh: "水墨图谱 · 原典伴读",
      en: "Interactive atlas · Chinese reading guide",
    },
    updated: "2026-10-19",
  },
  {
    id: "vscode-cpp",
    category: "guide",
    href: "/tutorials/vscode-cpp",
    localized: true,
    title: {
      zh: "VS Code C/C++ 环境配置伴读",
      en: "VS Code C/C++ setup companion",
    },
    description: {
      zh: "按 macOS 与 Windows 分流，把资料原意、解释和成功检查点放在同一阅读位置。",
      en: "Set up C/C++ on macOS or Windows with source instructions, explanations, and checkpoints together.",
    },
    topic: { zh: "开发环境", en: "Development environments" },
    scope: { zh: "双平台 · 分步完成", en: "Two platforms · step by step" },
    updated: "2026-08-25",
  },
  {
    id: "deepseek-harness",
    category: "guide",
    href: "/tutorials/deepseek-harness",
    localized: true,
    title: {
      zh: "DeepSeek Harness 本地部署伴读",
      en: "Run DeepSeek Harness locally",
    },
    description: {
      zh: "分 npx 快速启动与源码构建两条路线，讲清本地运行、模型端点、工作区安全和插件边界。",
      en: "Choose an npx quick start or a source build, with local runtime and workspace safety explained.",
    },
    topic: { zh: "AI 工具", en: "AI tools" },
    scope: { zh: "双路线 · 分步完成", en: "Two guided routes" },
    updated: "2026-08-25",
  },
  {
    id: "lean-ai4math-ai4tcs",
    category: "guide",
    href: "/tutorials/lean-ai4math-ai4tcs",
    localized: true,
    title: {
      zh: "Lean × AI4Math / AI4TCS 自学教程",
      en: "Lean for AI4Math and AI4TCS",
    },
    description: {
      zh: "从 Lean 与 mathlib 的共同基础出发，分流到形式数学或可验证算法，完成一个可审计小项目。",
      en: "Build a Lean and mathlib foundation, then pursue formal mathematics or verified algorithms in a small project.",
    },
    topic: { zh: "形式化方法", en: "Formal methods" },
    scope: {
      zh: "约 6 周 · 按检查点推进",
      en: "About 6 weeks · checkpoint-paced",
    },
    updated: "2026-08-25",
  },
  {
    id: "codex-guide",
    category: "guide",
    href: "/assets/codex-guide.html",
    localized: false,
    title: { zh: "Codex 项目交接指南", en: "Codex project handoff guide" },
    description: {
      zh: "用一套可复用的结构，整理项目上下文、决策、文件地图和临时资料。",
      en: "Organize project context, decisions, file maps, and temporary materials with a reusable structure.",
    },
    topic: { zh: "项目协作", en: "Project collaboration" },
    scope: { zh: "实践指南 · 含模板", en: "Chinese guide · templates" },
    updated: "2026-08-25",
  },
  {
    id: "personal-site-guide",
    category: "guide",
    href: "/assets/personal-site-guide.html",
    localized: false,
    title: { zh: "个人主页搭建指南", en: "Personal site guide" },
    description: {
      zh: "从页面整理到 GitHub Pages 发布，记录维护个人主页的流程与域名设置注意事项。",
      en: "A practical guide to a personal site, GitHub Pages publishing, and domain setup.",
    },
    topic: { zh: "网站维护", en: "Site maintenance" },
    scope: {
      zh: "实践指南 · 含操作提示",
      en: "Chinese guide · practical steps",
    },
    updated: "2026-08-25",
  },
  {
    id: "latex-style-notes",
    category: "guide",
    href: "/assets/latex-style-notes.html",
    localized: false,
    title: { zh: "LaTeX 讲义格式速记", en: "LaTeX lecture formatting notes" },
    description: {
      zh: "整理讲义排版的常用格式，直接在网页预览 PDF，也可下载留存。",
      en: "A compact formatting reference with an embedded PDF preview and a downloadable copy.",
    },
    topic: { zh: "技术写作", en: "Technical writing" },
    scope: { zh: "PDF 速查", en: "Chinese PDF reference" },
    updated: "2026-08-24",
  },
];

export const learningCategories = [
  { id: "course", anchor: "courses", title: { zh: "课程学习", en: "Courses" } },
  {
    id: "school",
    anchor: "schools",
    title: { zh: "中小学学习", en: "School learning" },
  },
  {
    id: "math",
    anchor: "mathematics",
    title: { zh: "数学探索", en: "Mathematics" },
  },
  {
    id: "atlas",
    anchor: "atlases",
    title: { zh: "专业知识网络", en: "Knowledge atlases" },
  },
  {
    id: "people",
    anchor: "people",
    title: { zh: "科学人物志", en: "Scientific lives" },
  },
  {
    id: "guide",
    anchor: "guides",
    title: { zh: "实践指南", en: "Practical guides" },
  },
] as const;

export function getLearningItem(id: string): LearningItem {
  const item = learningCatalog.find((entry) => entry.id === id);
  if (!item) throw new Error(`Unknown learning item: ${id}`);
  return item;
}

export function learningItemHref(
  item: LearningItem,
  locale: LearningLocale,
): string {
  return (item.localized && locale === "en" ? "/en" : "") + item.href;
}

export function getFeaturedLearning(): LearningItem[] {
  return learningCatalog
    .filter((item) => item.featuredOrder !== undefined)
    .toSorted((a, b) => a.featuredOrder! - b.featuredOrder!)
    .slice(0, 3);
}
