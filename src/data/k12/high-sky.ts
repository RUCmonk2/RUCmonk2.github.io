import { type K12Topic, k12Topics } from "./index";

export const highSkyUpdated = "2026-12-05";

export type ChartPoint = readonly [number, number];
export type SkyStar = {
  id: string;
  label: string;
  point: ChartPoint;
  topic: K12Topic;
};
export type Constellation = {
  id: string;
  title: string;
  color: string;
  point: ChartPoint;
  mobile: ChartPoint;
  question: string;
  summary: string;
  stars: SkyStar[];
};

const highTopics = new Map(
  k12Topics.filter((t) => t.stage === "high").map((t) => [t.id, t]),
);
function star(id: string, label: string, x: number, y: number): SkyStar {
  const topic = highTopics.get(id);
  if (!topic) throw new Error(`Unknown high-school topic: ${id}`);
  return { id, label, point: [x, y], topic };
}

// Each local chart has its own projection; coordinates are percentages of the plot.
export const constellations: Constellation[] = [
  {
    id: "reason",
    title: "集合与推理",
    color: "#c7bddf",
    point: [11, 30],
    mobile: [17, 9],
    question: "一个参数怎样决定两个集合的包含关系？",
    summary:
      "把量词、区间端点和不等式放进同一道题，看清充分条件与必要条件的方向。",
    stars: [
      star("sets", "集合", 12, 24),
      star("set-operations", "交并补", 34, 18),
      star("logic", "充分与必要", 16, 55),
      star("quantifiers", "量词与否定", 37, 76),
      star("proof-methods", "证明方法", 53, 49),
      star("inequality-properties", "不等式性质", 71, 29),
      star("am-gm", "基本不等式", 88, 13),
      star("quadratic-inequalities", "二次不等式", 66, 70),
      star("absolute-inequalities", "绝对值不等式", 86, 86),
    ],
  },
  {
    id: "functions",
    title: "函数与方程",
    color: "#a8cfda",
    point: [33, 17],
    mobile: [49, 18],
    question: "一条水平线能和图像相交几次？",
    summary:
      "把绝对值函数折起来，再移动一条水平线。每越过一个临界高度，根的个数都可能改变。",
    stars: [
      star("function-definition", "定义域与值域", 14, 46),
      star("function-representations", "分段与图像", 33, 20),
      star("function-transforms", "图像变换", 57, 11),
      star("function-zeros", "零点与二分", 58, 38),
      star("function-parity", "奇偶与对称", 34, 53),
      star("function-monotonicity", "单调性", 30, 84),
      star("power-functions", "幂函数", 52, 67),
      star("exponential", "指数函数", 68, 84),
      star("logarithms", "对数运算", 86, 60),
      star("log-functions", "反函数", 85, 29),
    ],
  },
  {
    id: "rotation",
    title: "三角与复数",
    color: "#f4ce8f",
    point: [57, 26],
    mobile: [79, 9],
    question: "为什么转过半圈，就有欧拉恒等式？",
    summary: "把单位圆上的点写成复数。两个转角相加，恰好对应两个单位复数相乘。",
    stars: [
      star("radians", "弧度", 12, 50),
      star("trig-definition", "单位圆", 30, 36),
      star("trig-identities", "同角与诱导", 49, 17),
      star("trig-sum", "和差与倍角", 73, 27),
      star("trig-graphs", "图像与周期", 53, 55),
      star("trig-transform", "三角方程", 88, 50),
      star("sine-rule", "正弦定理", 30, 76),
      star("cosine-rule", "余弦定理", 57, 87),
      star("complex-numbers", "复平面", 80, 74),
    ],
  },
  {
    id: "vectors",
    title: "平面向量",
    color: "#96d6c5",
    point: [78, 13],
    mobile: [18, 32],
    question: "一个数量积怎样画出一个圆？",
    summary:
      "在平面上移动一点，把一个随位置改变的角，换成与圆心距离有关的代数式。",
    stars: [
      star("vectors", "向量运算", 16, 63),
      star("vector-basis", "基底与坐标", 38, 32),
      star("vector-dot", "数量积与投影", 62, 53),
      star("vector-applications", "向量几何", 84, 29),
    ],
  },
  {
    id: "space",
    title: "立体几何",
    color: "#aec9ec",
    point: [91, 42],
    mobile: [49, 42],
    question: "正方体的一角离斜截面有多远？",
    summary: "给正方体切出一个三角形，把点到面的距离分别用体积和法向量算一遍。",
    stars: [
      star("solid-shapes", "几何体与体积", 12, 47),
      star("space-axioms", "点线面", 32, 35),
      star("space-parallel", "空间平行", 48, 13),
      star("space-perpendicular", "空间垂直", 49, 53),
      star("space-angles", "空间角", 67, 78),
      star("space-vectors", "空间向量", 33, 82),
      star("plane-normals", "法向量", 72, 31),
      star("space-vector-metric", "角与距离", 87, 58),
    ],
  },
  {
    id: "conics",
    title: "解析几何",
    color: "#eab5a1",
    point: [73, 51],
    mobile: [80, 32],
    question: "一束平行弦的中点会排成什么形状？",
    summary:
      "让直线扫过椭圆。用根与系数的关系求中点，再用点差法解释中点轨迹为什么是直线的一段。",
    stars: [
      star("line-equations", "直线方程", 12, 56),
      star("line-distance", "位置与距离", 31, 41),
      star("circle-equations", "圆的方程", 47, 22),
      star("ellipse", "椭圆", 64, 11),
      star("hyperbola", "双曲线", 84, 26),
      star("parabola", "抛物线", 36, 74),
      star("conic-lines", "直线与曲线", 65, 52),
      star("conic-chords", "弦长与中点", 86, 70),
      star("locus", "轨迹与范围", 61, 87),
    ],
  },
  {
    id: "series",
    title: "数列与递推",
    color: "#e9bf9b",
    point: [17, 63],
    mobile: [16, 55],
    question: "每次补上一半差额，什么时候能达标？",
    summary:
      "先寻找递推式中的不动点，再跟踪离它还有多远。等比数列给出达标所需的最少次数。",
    stars: [
      star("sequences", "通项与递推", 14, 46),
      star("arithmetic-sequence", "等差数列", 35, 22),
      star("geometric-sequence", "等比数列", 39, 60),
      star("sequence-sums", "数列求和", 64, 28),
      star("sequence-recurrence", "构造新数列", 81, 52),
      star("induction", "数学归纳法", 62, 81),
    ],
  },
  {
    id: "slopes",
    title: "导数与最值",
    color: "#e9c777",
    point: [40, 44],
    mobile: [49, 63],
    question: "怎样找到对所有正数都成立的不等式？",
    summary: "把参数从不等式里分离出来。最佳常数正好对应一条穿过原点的切线。",
    stars: [
      star("derivative-definition", "割线与切线", 13, 56),
      star("derivative-rules", "求导法则", 32, 39),
      star("derivative-tangent", "切线方程", 51, 16),
      star("derivative-monotone", "单调与极值", 53, 59),
      star("derivative-optimization", "区间最值", 76, 33),
      star("derivative-parameters", "参数分类", 86, 67),
      star("derivative-inequalities", "不等式与零点", 68, 85),
    ],
  },
  {
    id: "counting",
    title: "排列与组合",
    color: "#b5bfec",
    point: [30, 86],
    mobile: [79, 54],
    question: "从一排座位中挑几个，怎样保证互不相邻？",
    summary:
      "先给每个间隔留出座位，再把空位压缩。两种选法之间的一一对应直接给出计数公式。",
    stars: [
      star("counting-principles", "分类与分步", 17, 60),
      star("permutations", "排列", 40, 30),
      star("combinations", "组合", 61, 55),
      star("binomial-theorem", "二项式定理", 83, 32),
    ],
  },
  {
    id: "chance",
    title: "概率与分布",
    color: "#9bd1d3",
    point: [50, 74],
    mobile: [17, 79],
    question: "知道第二次抽到红球，会怎样改变对第一次的判断？",
    summary:
      "把两次抽球写成一棵树，沿枝相乘、合流相加，再从叶子倒推第一次的颜色。",
    stars: [
      star("events", "样本空间", 12, 43),
      star("independence", "独立性", 31, 17),
      star("conditional-probability", "条件概率", 36, 47),
      star("total-bayes", "全概率与贝叶斯", 19, 79),
      star("random-variables", "随机变量", 58, 68),
      star("expectation-variance", "期望与方差", 80, 83),
      star("binomial-distribution", "二项分布", 66, 26),
      star("hypergeometric", "超几何分布", 86, 48),
    ],
  },
  {
    id: "statistics",
    title: "统计与回归",
    color: "#c0d7a4",
    point: [73, 84],
    mobile: [50, 87],
    question: "拟合一条直线时，它为什么经过样本中心？",
    summary:
      "固定斜率，只平移直线。观察三条残差的平方和，再把这个二次式配成完全平方。",
    stars: [
      star("sampling-high", "抽样与偏差", 13, 40),
      star("data-distributions", "分布与分位数", 33, 18),
      star("statistics-high", "均值与方差", 39, 53),
      star("correlation", "相关与因果", 59, 31),
      star("regression", "最小二乘", 84, 44),
      star("normal-distribution", "正态分布", 66, 74),
      star("independence-test", "独立性检验", 30, 83),
    ],
  },
  {
    id: "models",
    title: "建模与探究",
    color: "#e8b3c0",
    point: [90, 74],
    mobile: [81, 79],
    question: "两条曲线都经过已知点，下一次观测该相信哪条？",
    summary:
      "用同一组读数拟合线性和指数模型，留出一个新读数检验，再讨论测量误差能否改变选择。",
    stars: [
      star("function-modeling", "函数模型", 17, 33),
      star("sequence-modeling", "储蓄与分期", 19, 73),
      star("modeling-high", "建模与检验", 48, 45),
      star("probability-modeling", "模拟与频率", 50, 79),
      star("math-ai-bridge", "数学与 AI", 80, 69),
      star("inquiry-high", "猜想与证明", 79, 27),
    ],
  },
];

// Undirected conceptual connections in the overview. Prerequisites in local
// charts come directly from the lesson catalog and keep their direction.
export const skyBridges = [
  ["reason", "functions", "函数的定义域可以写成集合，不等式给出区间。"],
  ["reason", "series", "归纳法把一个起点和一个递推步骤连成证明。"],
  ["functions", "series", "数列把函数的自变量限制在正整数上。"],
  ["functions", "rotation", "把角看成自变量，就得到周期函数。"],
  ["functions", "slopes", "函数在一点附近的变化率给出导数。"],
  ["series", "slopes", "数列的相邻项作差，与函数的差商可以对照。"],
  ["rotation", "vectors", "两个单位向量的数量积等于夹角的余弦。"],
  ["vectors", "space", "向量坐标和正交投影从平面延伸到空间。"],
  ["vectors", "conics", "距离和垂直条件可以写成向量方程。"],
  ["space", "conics", "平面截圆锥时，截线可以是椭圆、抛物线或双曲线。"],
  ["slopes", "conics", "曲线在切点处的斜率把导数与切线方程联系起来。"],
  ["series", "counting", "按最后一个位置分类，可以为计数问题建立递推式。"],
  ["counting", "chance", "等可能的有限样本空间中，计数之比给出概率。"],
  ["chance", "statistics", "概率模型预测频数，观测频数可以检验模型。"],
  ["statistics", "models", "残差描述模型预测与观测读数的差距。"],
  ["conics", "models", "轨迹条件决定曲线，也限制模型可以取到的点。"],
  ["slopes", "models", "可导模型中，最小化误差可以从求导入手。"],
] as const;

export const skyStars = new Map(
  constellations.flatMap((group) => group.stars.map((s) => [s.id, s] as const)),
);
export function groupForStar(id: string) {
  return constellations.find((group) =>
    group.stars.some((star) => star.id === id),
  );
}

/** Dashed lines in a local chart connect two ways of looking at a problem. */
export const companionLinks = [
  ["am-gm", "proof-methods", "从完全平方非负出发证明基本不等式，并核对等号。"],
  [
    "absolute-inequalities",
    "inequality-properties",
    "绝对值界限可以拆成两个普通不等式。",
  ],
  [
    "trig-definition",
    "complex-numbers",
    "复平面上的单位圆把实部、虚部写成余弦和正弦。",
  ],
  [
    "trig-sum",
    "complex-numbers",
    "单位复数相乘时，实部和虚部分别给出和角公式。",
  ],
  ["vector-dot", "cosine-rule", "展开两向量之差的模长平方，可以得到余弦定理。"],
  [
    "am-gm",
    "derivative-optimization",
    "定周长矩形的最大面积可用基本不等式或导数求出。",
  ],
  [
    "space-parallel",
    "plane-normals",
    "平行平面的法向量共线，方向信息可以用坐标检验。",
  ],
  ["induction", "sequence-recurrence", "猜出通项后，可用递推式完成归纳步骤。"],
  [
    "sequences",
    "counting-principles",
    "按最后一步分类计数，常能得到一个递推数列。",
  ],
  [
    "combinations",
    "hypergeometric",
    "按颜色分别选球，组合数给出不放回抽样的概率。",
  ],
  [
    "binomial-distribution",
    "hypergeometric",
    "对比放回与不放回抽样，检查各次结果是否独立。",
  ],
  [
    "data-distributions",
    "statistics-high",
    "分布图上极端读数的位置能解释均值与中位数的差异。",
  ],
  [
    "function-modeling",
    "sequence-modeling",
    "同一增长过程可以按离散时刻列成数列。",
  ],
  [
    "probability-modeling",
    "modeling-high",
    "比较模拟频率与实测频率，检查模型对数据的解释。",
  ],
  [
    "math-ai-bridge",
    "modeling-high",
    "线性模型用特征作预测，再用误差检验拟合。",
  ],
] as const;

export const observationHref = (id: string) =>
  "/learning/k12/observations/" + id;
