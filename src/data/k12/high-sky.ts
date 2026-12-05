import { type K12Topic, k12Topics } from "./index";

export const highSkyUpdated = "2026-12-05";

export type SkyStar = {
  id: string;
  label: string;
  topic: K12Topic;
};
export type Constellation = {
  id: string;
  title: string;
  color: string;
  question: string;
  summary: string;
  stars: SkyStar[];
};

const highTopics = new Map(
  k12Topics.filter((t) => t.stage === "high").map((t) => [t.id, t]),
);
function star(id: string, label: string): SkyStar {
  const topic = highTopics.get(id);
  if (!topic) throw new Error(`Unknown high-school topic: ${id}`);
  return { id, label, topic };
}

// One canonical group and short label for every high-school lesson.
export const constellations: Constellation[] = [
  {
    id: "reason",
    title: "集合与推理",
    color: "#c7bddf",
    question: "一个参数怎样决定两个集合的包含关系？",
    summary:
      "把量词、区间端点和不等式放进同一道题，看清充分条件与必要条件的方向。",
    stars: [
      star("sets", "集合"),
      star("set-operations", "交并补"),
      star("logic", "充分与必要"),
      star("quantifiers", "量词与否定"),
      star("proof-methods", "证明方法"),
      star("inequality-properties", "不等式性质"),
      star("am-gm", "基本不等式"),
      star("quadratic-inequalities", "二次不等式"),
      star("absolute-inequalities", "绝对值不等式"),
    ],
  },
  {
    id: "functions",
    title: "函数与方程",
    color: "#a8cfda",
    question: "一条水平线能和图像相交几次？",
    summary:
      "把绝对值函数折起来，再移动一条水平线。每越过一个临界高度，根的个数都可能改变。",
    stars: [
      star("function-definition", "定义域与值域"),
      star("function-representations", "分段与图像"),
      star("function-transforms", "图像变换"),
      star("function-zeros", "零点与二分"),
      star("function-parity", "奇偶与对称"),
      star("function-monotonicity", "单调性"),
      star("power-functions", "幂函数"),
      star("exponential", "指数函数"),
      star("logarithms", "对数运算"),
      star("log-functions", "反函数"),
    ],
  },
  {
    id: "rotation",
    title: "三角与复数",
    color: "#f4ce8f",
    question: "为什么转过半圈，就有欧拉恒等式？",
    summary: "把单位圆上的点写成复数。两个转角相加，恰好对应两个单位复数相乘。",
    stars: [
      star("radians", "弧度"),
      star("trig-definition", "单位圆"),
      star("trig-identities", "同角与诱导"),
      star("trig-sum", "和差与倍角"),
      star("trig-graphs", "图像与周期"),
      star("trig-transform", "三角方程"),
      star("sine-rule", "正弦定理"),
      star("cosine-rule", "余弦定理"),
      star("complex-numbers", "复平面"),
    ],
  },
  {
    id: "vectors",
    title: "平面向量",
    color: "#96d6c5",
    question: "一个数量积怎样画出一个圆？",
    summary:
      "在平面上移动一点，把一个随位置改变的角，换成与圆心距离有关的代数式。",
    stars: [
      star("vectors", "向量运算"),
      star("vector-basis", "基底与坐标"),
      star("vector-dot", "数量积与投影"),
      star("vector-applications", "向量几何"),
    ],
  },
  {
    id: "space",
    title: "立体几何",
    color: "#aec9ec",
    question: "正方体的一角离斜截面有多远？",
    summary: "给正方体切出一个三角形，把点到面的距离分别用体积和法向量算一遍。",
    stars: [
      star("solid-shapes", "几何体与体积"),
      star("space-axioms", "点线面"),
      star("space-parallel", "空间平行"),
      star("space-perpendicular", "空间垂直"),
      star("space-angles", "空间角"),
      star("space-vectors", "空间向量"),
      star("plane-normals", "法向量"),
      star("space-vector-metric", "角与距离"),
    ],
  },
  {
    id: "conics",
    title: "解析几何",
    color: "#eab5a1",
    question: "一束平行弦的中点会排成什么形状？",
    summary:
      "让直线扫过椭圆。用根与系数的关系求中点，再用点差法解释中点轨迹为什么是直线的一段。",
    stars: [
      star("line-equations", "直线方程"),
      star("line-distance", "位置与距离"),
      star("circle-equations", "圆的方程"),
      star("ellipse", "椭圆"),
      star("hyperbola", "双曲线"),
      star("parabola", "抛物线"),
      star("conic-lines", "直线与曲线"),
      star("conic-chords", "弦长与中点"),
      star("locus", "轨迹与范围"),
    ],
  },
  {
    id: "series",
    title: "数列与递推",
    color: "#e9bf9b",
    question: "每次补上一半差额，什么时候能达标？",
    summary:
      "先寻找递推式中的不动点，再跟踪离它还有多远。等比数列给出达标所需的最少次数。",
    stars: [
      star("sequences", "通项与递推"),
      star("arithmetic-sequence", "等差数列"),
      star("geometric-sequence", "等比数列"),
      star("sequence-sums", "数列求和"),
      star("sequence-recurrence", "构造新数列"),
      star("induction", "数学归纳法"),
    ],
  },
  {
    id: "slopes",
    title: "导数与最值",
    color: "#e9c777",
    question: "怎样找到对所有正数都成立的不等式？",
    summary: "把参数从不等式里分离出来。最佳常数正好对应一条穿过原点的切线。",
    stars: [
      star("derivative-definition", "割线与切线"),
      star("derivative-rules", "求导法则"),
      star("derivative-tangent", "切线方程"),
      star("derivative-monotone", "单调与极值"),
      star("derivative-optimization", "区间最值"),
      star("derivative-parameters", "参数分类"),
      star("derivative-inequalities", "不等式与零点"),
    ],
  },
  {
    id: "counting",
    title: "排列与组合",
    color: "#b5bfec",
    question: "从一排座位中挑几个，怎样保证互不相邻？",
    summary:
      "先给每个间隔留出座位，再把空位压缩。两种选法之间的一一对应直接给出计数公式。",
    stars: [
      star("counting-principles", "分类与分步"),
      star("permutations", "排列"),
      star("combinations", "组合"),
      star("binomial-theorem", "二项式定理"),
    ],
  },
  {
    id: "chance",
    title: "概率与分布",
    color: "#9bd1d3",
    question: "知道第二次抽到红球，会怎样改变对第一次的判断？",
    summary:
      "把两次抽球写成一棵树，沿枝相乘、合流相加，再从叶子倒推第一次的颜色。",
    stars: [
      star("events", "样本空间"),
      star("independence", "独立性"),
      star("conditional-probability", "条件概率"),
      star("total-bayes", "全概率与贝叶斯"),
      star("random-variables", "随机变量"),
      star("expectation-variance", "期望与方差"),
      star("binomial-distribution", "二项分布"),
      star("hypergeometric", "超几何分布"),
    ],
  },
  {
    id: "statistics",
    title: "统计与回归",
    color: "#c0d7a4",
    question: "拟合一条直线时，它为什么经过样本中心？",
    summary:
      "固定斜率，只平移直线。观察三条残差的平方和，再把这个二次式配成完全平方。",
    stars: [
      star("sampling-high", "抽样与偏差"),
      star("data-distributions", "分布与分位数"),
      star("statistics-high", "均值与方差"),
      star("correlation", "相关与因果"),
      star("regression", "最小二乘"),
      star("normal-distribution", "正态分布"),
      star("independence-test", "独立性检验"),
    ],
  },
  {
    id: "models",
    title: "建模与探究",
    color: "#e8b3c0",
    question: "两条曲线都经过已知点，下一次观测该相信哪条？",
    summary:
      "用同一组读数拟合线性和指数模型，留出一个新读数检验，再讨论测量误差能否改变选择。",
    stars: [
      star("function-modeling", "函数模型"),
      star("sequence-modeling", "储蓄与分期"),
      star("modeling-high", "建模与检验"),
      star("probability-modeling", "模拟与频率"),
      star("math-ai-bridge", "数学与 AI"),
      star("inquiry-high", "猜想与证明"),
    ],
  },
];

// Undirected conceptual connections in the overview. Prerequisites in local
// charts come directly from the lesson catalog and keep their direction.
export const skyBridges = [
  [
    "reason",
    "functions",
    "在根号与分母同时出现的式子中，先求被开方数非负的集合，再剔除分母为零的点；这两步决定函数定义域。",
  ],
  [
    "reason",
    "series",
    "前 n 个正奇数之和为 n²。加上下一项 2n+1，右侧变成 (n+1)²，首项与这一步共同完成归纳。",
  ],
  [
    "functions",
    "series",
    "把函数 2ˣ 的输入限制为 0、1、2……，得到相邻两项倍率为 2 的数列；数列模型的时刻不能任意取实数。",
  ],
  [
    "functions",
    "rotation",
    "单位圆转一整圈回到原来的位置，同一横纵坐标会在角度增加 2π 后再出现，所以余弦和正弦有周期。",
  ],
  [
    "functions",
    "slopes",
    "x³ 在零点的导数为零，但两侧均递增。单点的斜率与整个区间的单调性要分别判断。",
  ],
  [
    "series",
    "slopes",
    "平方数列相邻两项之差为 2n−1。这也等于平方函数从 n−1 到 n 的平均变化率，缩短步长才过渡到瞬时变化率。",
  ],
  [
    "rotation",
    "vectors",
    "取转角为 α、β 的两个单位向量，坐标点积与夹角余弦相等，便得到余弦差角公式。",
  ],
  [
    "vectors",
    "space",
    "同一个投影算法可以量水平影长，也可以求点到平面的距离；后者用的是单位法向量。",
  ],
  [
    "vectors",
    "conics",
    "两条以动点 P 为起点的向量点积为零，展开后得到以两固定端点为直径的圆。",
  ],
  [
    "space",
    "conics",
    "用平面 z=x+1 截圆锥 x²+y²=z²，投影到 xy 平面得到 y²=2x+1。平面的方向参与决定截线形状。",
  ],
  [
    "slopes",
    "conics",
    "抛物线 y=x² 在横坐标 t 处的切线为 y=2tx−t²。把指定点代入，实参数根的个数就是可作切线的条数。",
  ],
  [
    "series",
    "counting",
    "一排座位互不相邻的选法，按最后一座是否入选分类，方案总数满足前两项相加的递推。",
  ],
  [
    "counting",
    "chance",
    "五颗带编号的球中等可能选两颗有十种；若三红两蓝，恰好一红有六种，计数之比给出概率。",
  ],
  [
    "chance",
    "statistics",
    "独立抛公平硬币一百次，正面次数的均值为 50、标准差为 5。观察到 60 次时，可用这项波动尺度判断偏离大小。",
  ],
  [
    "statistics",
    "models",
    "两条预测曲线都经过训练点时，那些点的误差不足以区分曲线；留出新读数，再比较残差。",
  ],
  [
    "conics",
    "models",
    "两测站的距离差提供双曲线定位条件，还须保留差的符号。若测得的差超过站间距离，三角不等式已能查出不相容。",
  ],
  [
    "slopes",
    "models",
    "固定拟合直线的斜率后，截距控制整体升降；令误差平方和对截距的导数为零，就得到残差和为零。",
  ],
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
  [
    "quantifiers",
    "derivative-inequalities",
    "对每个正数都成立的参数不等式，等价于参数同时越过所有输入提供的界。",
  ],
  [
    "trig-graphs",
    "sequences",
    "只在等间隔时刻取样会丢失整圈转动，不同频率的连续曲线可能给出逐项相同的数列。",
  ],
  [
    "arithmetic-sequence",
    "derivative-definition",
    "每一项都加相同的数，对应固定步长下的恒定增量；差商还要除以步长。",
  ],
  [
    "independence",
    "independence-test",
    "前者是概率乘法等式，后者检验一张样本表与该等式所预期的频数是否相容。",
  ],
  [
    "correlation",
    "vector-dot",
    "将两列样本分别减去各自均值，相关系数就是两个非零中心化向量的夹角余弦。",
  ],
  [
    "normal-distribution",
    "function-parity",
    "正态密度关于均值对称。减去均值并按标准差缩放后，标准密度成为偶函数。",
  ],
  [
    "ellipse",
    "trig-definition",
    "将单位圆坐标的横纵分量分别乘两个半轴长，得到椭圆参数式。参数角一般不等于新点的极角。",
  ],
  [
    "geometric-sequence",
    "complex-numbers",
    "单位复数的整数次幂构成等比数列；公比为非平凡 n 次单位根时，连续 n 项之和为零。",
  ],
  [
    "binomial-theorem",
    "binomial-distribution",
    "二项分布各项概率之和是 (p+(1−p))ⁿ 的展开式，所以总和为 1。",
  ],
  [
    "expectation-variance",
    "derivative-optimization",
    "用常数预测随机量时，均方误差等于方差加上预测值离均值的偏差平方，故均值最优。",
  ],
  [
    "proof-methods",
    "locus",
    "轨迹方程要双向验证：动点一定满足，而且每个留下的方程解都能还原为原题的动点。",
  ],
  [
    "absolute-inequalities",
    "ellipse",
    "数轴上两段绝对距离的和会给出区间限制，平面上到两焦点的距离和则给出椭圆及其内部。",
  ],
  [
    "am-gm",
    "space-vector-metric",
    "正截距之和固定时，把点面距离公式写成倒数平方和，可以用基本不等式找最远截面并检查等号。",
  ],
] as const;

export const observationHref = (id: string) =>
  "/learning/k12/observations/" + id;
