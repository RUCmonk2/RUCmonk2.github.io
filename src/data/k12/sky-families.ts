// The first lesson in each family is a main star. Zooming towards it reveals
// the lessons whose arguments use the same object or operation.
export const families: Record<
  string,
  {
    center: readonly [number, number, number];
    branches: string[][];
    lead: string;
  }
> = {
  reason: {
    center: [-645, -155, -180],
    branches: [
      ["logic", "sets", "set-operations", "quantifiers", "proof-methods"],
      [
        "quadratic-inequalities",
        "inequality-properties",
        "am-gm",
        "absolute-inequalities",
      ],
    ],
    lead: "由条件 P 能推出条件 Q，意味着 P 的解集包含在 Q 的解集里。把端点画成实心或空心，就能看出一个等号为什么会改变整句话的真假。",
  },
  functions: {
    center: [-330, -225, 100],
    branches: [
      [
        "function-definition",
        "function-representations",
        "function-parity",
        "function-transforms",
        "function-zeros",
      ],
      [
        "function-monotonicity",
        "power-functions",
        "exponential",
        "logarithms",
        "log-functions",
      ],
    ],
    lead: "解方程 f(x)=a，就是数水平线与图像的交点。先把定义域分成函数单调的几段，再检查端点，根的个数就能逐段算清。",
  },
  rotation: {
    center: [130, -205, 65],
    branches: [
      [
        "trig-definition",
        "radians",
        "trig-identities",
        "trig-graphs",
        "sine-rule",
        "cosine-rule",
      ],
      ["complex-numbers", "trig-sum", "trig-transform"],
    ],
    lead: "单位圆上同一个点可以用一个角、两个坐标或一个复数表示。转过两个角时，坐标给出和角公式，复数给出一次乘法。",
  },
  vectors: {
    center: [510, -220, -130],
    branches: [
      ["vectors", "vector-basis"],
      ["vector-dot", "vector-applications"],
    ],
    lead: "从 P 指向两个固定点的向量，既记录边长也记录夹角。把它们的数量积写成坐标，就能把一个角度条件变成一条圆的方程。",
  },
  space: {
    center: [735, 25, -280],
    branches: [
      [
        "space-axioms",
        "solid-shapes",
        "space-parallel",
        "space-perpendicular",
        "space-angles",
      ],
      ["plane-normals", "space-vectors", "space-vector-metric"],
    ],
    lead: "空间角要先选对方向。法向量能迅速算出两个平面的较小夹角，要判断指定的二面角是哪一侧，还得回到公共棱两边的射线。",
  },
  conics: {
    center: [335, 72, 70],
    branches: [
      ["line-equations", "line-distance", "circle-equations", "locus"],
      ["ellipse", "hyperbola", "parabola", "conic-lines", "conic-chords"],
    ],
    lead: "一条割线在曲线上截出两个点，联立方程后，它们的横坐标成为同一二次方程的两根。判别式管相交与相切，根的和与积管中点和弦长。",
  },
  series: {
    center: [-675, 152, -45],
    branches: [
      ["sequences", "arithmetic-sequence", "induction"],
      ["geometric-sequence", "sequence-sums", "sequence-recurrence"],
    ],
    lead: "递推式直接告诉你下一项，却常常把第 n 项藏起来。若每次变化都朝同一个不动点靠近，就先计算与不动点的差。",
  },
  slopes: {
    center: [-125, 25, 160],
    branches: [
      ["derivative-definition", "derivative-rules", "derivative-tangent"],
      [
        "derivative-monotone",
        "derivative-optimization",
        "derivative-parameters",
        "derivative-inequalities",
      ],
    ],
    lead: "一条切线给出局部斜率，要让不等式对整个区间成立，还需要导数符号表。临界点与端点都得回到原式检查。",
  },
  counting: {
    center: [-405, 350, -235],
    branches: [
      ["counting-principles", "permutations"],
      ["combinations", "binomial-theorem"],
    ],
    lead: "先约定怎样才算同一个结果。座位之间要留空时可以压缩编号，掷骰子有上限时可以先放开约束，再扣去越界的结果。",
  },
  chance: {
    center: [-60, 315, 60],
    branches: [
      ["conditional-probability", "events", "independence", "total-bayes"],
      [
        "random-variables",
        "expectation-variance",
        "binomial-distribution",
        "hypergeometric",
      ],
    ],
    lead: "已知第二球是红色，相当于删去树上所有以蓝球结束的路径。保留下来的路径仍有各自的权重，重新归一化后才得到条件概率。",
  },
  statistics: {
    center: [330, 350, -160],
    branches: [
      [
        "statistics-high",
        "sampling-high",
        "data-distributions",
        "normal-distribution",
      ],
      ["regression", "correlation", "independence-test"],
    ],
    lead: "合并两个组时，平均数会随组的大小改变。拟合一条直线时，这些平均数又决定它经过哪一点。看清权重，才能解释一个总体指标。",
  },
  models: {
    center: [690, 305, -320],
    branches: [
      ["function-modeling", "sequence-modeling", "probability-modeling"],
      ["modeling-high", "math-ai-bridge", "inquiry-high"],
    ],
    lead: "两个模型可以完全吻合同一批观测，却给出不同的下一步预测。留出一次测量，并把仪器误差算进去，才有机会作出选择。",
  },
};
