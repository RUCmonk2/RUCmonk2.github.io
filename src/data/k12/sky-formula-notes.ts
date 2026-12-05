// Conditions students need while reading the displayed formula.
export const formulaNotes: Record<string, string> = {
  "function-definition":
    "D 是全体允许输入，实际取得的值组成值域。右侧给出的目标集合可以比值域大。",
  "function-monotonicity": "这条关系需对同一区间 I 中每一对这样的输入都成立。",
  "function-parity":
    "这是偶函数的判据。定义域须关于零对称，且等式要在整个定义域上成立。",
  "function-zeros":
    "这里 a < b，函数在闭区间 [a,b] 上连续。结论是至少一根，根的个数还要另判。",
  "log-functions":
    "底数 a 为正且不等于 1。左式要求 x 为正，右式允许任意实数 t。",
  "power-functions":
    "正底数保证一般有理指数都能按统一规则运算。若把底数扩展到零或负数，应针对具体指数重新判断。",
  "am-gm": "等号当且仅当 a=b。把它用于最值时，还要检查等号点能否满足原限制。",
  radians:
    "这里 l 为弧长、r 为正半径，算得角的大小以弧度为单位。讨论有向转角时另取正负号。",
  "trig-graphs": "只有 A 和 ω 都非零时，最小正周期才是 2π/|ω|。",
  "sine-rule": "a 对角 A，R 是非退化三角形的外接圆半径。",
  "vector-basis": "平面中的两个基向量必须不共线，坐标系数才存在且唯一。",
  "vector-dot":
    "用夹角表达时两向量都须非零。含零向量的数量积直接规定为零，此时夹角无定义。",
  "vector-applications":
    "读作几何夹角为直角时，先检查两向量非零。方程本身可能额外包含退化端点。",
  "space-angles":
    "θ 是线面角，取 0 至 90°。h 是线段两端沿单位法向的高度差绝对值，l 是该线段的长度且大于零。",
  "line-distance":
    "A 与 B 不同时为零。分母把法向量归一化，所以整体倍乘方程不会改变距离。",
  "sampling-high":
    "这是按比例分配的理想名额。若结果不是整数，还要按实际抽样方案调整，同时保持总样本量。",
  "probability-modeling":
    "这是目标事件在 N 次试验中的实际频率。用它估计模型概率还要说明试验机制和抽样波动。",
  "statistics-high":
    "这一变换规律要求方差存在。平移改变中心，缩放会使偏差平方同乘 a²。",
  independence:
    "等式成立是两个事件独立的定义。由两两独立推出多个事件相互独立，还缺少更高阶交事件的条件。",
  "space-vectors":
    "分量相对于空间直角坐标系给出。斜基底下应保留基向量间的数量积。",
  "plane-normals":
    "A 是平面上的已知点，n 是非零法向量。满足点积为零的动点 P 组成这个平面。",
  "space-vector-metric":
    "A 在平面上，P 是待测点，n 是非零法向量。只求距离才取绝对值。",
  "conic-chords": "k 是非竖直弦的斜率。竖直弦要直接取两个纵坐标之差的绝对值。",
  locus:
    "这里 A、B 不同，M 是 AB 中点。这是垂直平分线上的等距轨迹。若题目另有方向或区间限制，也要保留。",
  "geometric-sequence": "公比为 1 时各项都等于首项，前 n 项和为 n 倍首项。",
  "sequence-recurrence":
    "原递推是 aₙ₊₁ = qaₙ+c，先找满足右式的不动点 L，再计算离它的偏差。",
  "derivative-definition":
    "差商中 h 不为零。若该双侧极限存在并为有限实数，才定义此处的通常导数。",
  "derivative-tangent": "这是有限导数对应的切线方程，a 是切点横坐标。",
  "derivative-monotone":
    "符号条件需在区间内部处处成立，若包含端点还需端点连续。严格递增也可能有导数为零的孤立点。",
  "derivative-optimization":
    "连续函数在闭区间上能取得最大值和最小值。计算时检查端点、内部驻点及不可导点。",
  "counting-principles":
    "互不相交的两类选法相加。分两步且每种第一步选择都配有同样多的第二步选法时，两数相乘。",
  permutations: "取 n、m 为整数，0≤m≤n。从不同对象中不重复、有顺序地取 m 个。",
  combinations: "取 n、m 为整数，0≤m≤n。不计组内次序，并约定 0!=1。",
  "binomial-theorem":
    "这里 n 为非负整数。项的最终系数还取决于括号里有无负号和常数因子。",
  "total-bayes":
    "各 Bᵢ 构成互斥、完备的划分，出现的条件概率须有正分母。观察到的事件 A 的概率也须为正。",
  "random-variables": "对应不同取值的概率均非负，覆盖所有可能取值后总和为 1。",
  "expectation-variance":
    "这是离散分布的期望。有限分布可直接求和，无穷多个取值时须检查期望存在。",
  "binomial-distribution":
    "固定 n 次相互独立的试验，每次成功概率同为 p，k 是 0 至 n 的整数。",
  hypergeometric:
    "从 N 个对象（其中 M 个目标）中等可能、不放回地抽 n 个。k 与 n−k 都不能超过可供选择的相应数量。",
  correlation:
    "Sxx、Syy 是两列数据各自的离差平方和，Sxy 是离差乘积和。常量列没有通常的相关系数。",
  "independence-test":
    "O 是观察频数，E 是独立假设下的期望频数。各格 E 须为正，使用渐近临界值还应核对期望频数是否足够大。",
};
