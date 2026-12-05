// Each explanation belongs to one directed edge in the lesson catalog.
export const priorReason: Record<string, Record<string, string>> = {
  "set-operations": { sets: "先明确全集和元素，交、并、补才有确定的对象。" },
  logic: {
    sets: "把命题的真值条件写成集合，P 推出 Q 就对应 P 的解集包含在 Q 的解集里。",
  },
  quantifiers: {
    logic: "全称命题的反例会让整句话为假，否定存在命题则要排除所有可能。",
  },
  "quadratic-inequalities": {
    "set-operations":
      "开口和根给出若干区间，再用并集记录同号的部分，用端点的取舍表达严格不等号。",
  },
  "am-gm": {
    "inequality-properties":
      "正数可以同除或开平方。相应变形保持不等号方向，等号还要代回原约束。",
  },
  "absolute-inequalities": {
    "quadratic-inequalities":
      "绝对值按零点分段，二次式按根分段，两种方法都要把每段解与该段范围取交集。",
  },
  "function-definition": {
    sets: "函数为定义域里的每个输入指定唯一输出，定义域和值域都是集合。",
  },
  "function-representations": {
    "function-definition":
      "写分段式时，每个允许的输入都应落入一段并得到唯一的函数值。",
  },
  "function-monotonicity": {
    "function-definition":
      "比较前先确认两个输入同属所研究的区间，再比较对应的两个函数值。",
    "inequality-properties":
      "作差、作商或比较指数时，每步都要保留大小关系成立的条件。",
  },
  "function-parity": {
    "function-definition":
      "比较 f(x) 与 f(−x) 之前，要先确认两个自变量都在定义域。",
  },
  "function-transforms": {
    "function-representations":
      "沿对应点追踪图像，先使新式的内部输入等于原来的输入，再调整输出。",
  },
  exponential: {
    "power-functions":
      "把指数从整数扩展到实数后，固定正底数的幂才能定义整条指数曲线。",
    "function-monotonicity": "底数超过 1 和介于 0、1 之间对应相反的比较方向。",
  },
  logarithms: {
    exponential: "已知倍率和终值反求次数，就是由指数函数的输出反查输入。",
  },
  "log-functions": {
    logarithms: "对数是指数运算的逆运算，据此可以直接读出定义域和值域。",
    "function-monotonicity":
      "底数在 0 与 1 之间时，对数函数递减，比较对数要反向比较真数。",
  },
  "function-zeros": {
    "function-representations":
      "方程 f(x)=0 的解对应图像与横轴的交点，分段处要另检函数值。",
    "quadratic-inequalities":
      "函数过零时可能变号也可能保持同号，二次式的单根和二重根分别提供例子。",
  },
  "function-modeling": {
    exponential: "相同时间间隔若有固定倍率，可以用指数式外推下一次观测。",
    "log-functions":
      "取对数后，指数模型转成直线。误差的含义也从绝对差转向倍率差。",
  },
  "trig-definition": {
    radians: "在单位圆上用弧长量转角，再用终点的横纵坐标定义余弦与正弦。",
  },
  "trig-identities": {
    "trig-definition": "单位圆方程给出平方和，关于坐标轴反射给出符号变化。",
  },
  "trig-graphs": {
    "trig-definition":
      "让圆上点连续移动，将纵坐标按角度顺次画出，就得到正弦曲线。",
    "function-transforms":
      "从 y=sin x 变为 A sin(ωx+φ) 时，要同时处理输入尺度、相位和输出尺度。",
  },
  "trig-sum": {
    "trig-identities": "合成旋转得到和角公式，再用负角和对称关系得到差角公式。",
  },
  "trig-transform": {
    "trig-sum": "把不同角化为同一个角的函数，才方便提取因子或合成辅助角。",
    "trig-graphs": "基本解要按周期平移，最后只保留落在指定区间里的角。",
  },
  "sine-rule": {
    "trig-definition":
      "在钝角三角形中，高也可以用正弦表示，正弦的定义需要覆盖钝角。",
  },
  "cosine-rule": {
    "sine-rule":
      "同一道解三角形题可以从正弦比或余弦的边长关系入手，后者保留了锐角与钝角的符号差异。",
  },
  "vector-basis": {
    vectors: "坐标就是给定基底下的线性组合系数，更换基底时应保持同一个向量。",
  },
  "vector-dot": {
    "vector-basis": "在正交单位基底下，数量积等于各对应坐标的乘积之和。",
    "trig-definition":
      "非零向量的数量积含有夹角余弦，正负可区分锐角、直角与钝角。",
  },
  "vector-applications": {
    "vector-dot":
      "写出点与点之间的向量后，垂直变成数量积为零，长度平方变成向量与自身的数量积。",
  },
  "space-axioms": {
    "solid-shapes":
      "以正方体的棱和面为例，分清点属于直线、直线在平面内这两层关系。",
  },
  "space-parallel": {
    "space-axioms": "由线线平行判定线面平行时，要先排除待判直线包含在平面内。",
  },
  "space-perpendicular": {
    "space-axioms":
      "平面内两条相交直线给出两个独立的方向，向它们都垂直才能判线面垂直。",
  },
  "space-angles": {
    "space-perpendicular":
      "要量二面角，先在两个半平面内作公共棱的垂线，再取指定方向上的夹角。",
  },
  "line-distance": {
    "line-equations":
      "将直线写成一般式后，系数给出法向量，方程左侧可用来读出有符号距离。",
    "vector-dot": "点到直线的距离可由位移向单位法向量投影后取绝对值得到。",
  },
  "circle-equations": {
    "line-distance": "圆心到直线的距离与半径的比较，依次区分相交、相切和相离。",
  },
  events: {
    "set-operations":
      "事件是样本空间的子集，交表示同时发生，并表示至少一个发生。",
  },
  independence: {
    events: "比较交事件概率与两事件概率的乘积，可以判断是否独立。",
  },
  "probability-modeling": {
    events:
      "要比较模型概率与模拟频率，必须先规定每次试验中哪些结果算作目标事件。",
  },
  "space-vectors": {
    "vector-basis":
      "三维坐标需要三个不共面的基向量，线性组合的系数给出位置或位移。",
    "space-axioms":
      "直线用一个方向表示，平面用两个独立方向张成。重合与平行还取决于基点。",
  },
  "plane-normals": {
    "space-vectors":
      "让未知向量与平面上两个独立方向的点积都为零，可解出一个非零法向量。",
    "space-perpendicular":
      "法向量所取的方向正是平面的垂线方向，正反两向都可选。",
  },
  "space-vector-metric": {
    "plane-normals":
      "在单位法向量上的投影给出有符号距离，选定两侧后才能还原指定的二面角。",
    "space-angles":
      "线面角与直线方向、法向量夹角互余，正弦和余弦的选择来自角的定义。",
  },
  ellipse: {
    "circle-equations":
      "沿两个坐标方向按不同比例拉伸圆，可以读出椭圆的标准方程。",
  },
  hyperbola: {
    ellipse:
      "比较两焦距之和与两焦距之差的绝对值，可以解释椭圆闭合而双曲线有两个分支。",
  },
  parabola: {
    "line-distance":
      "动点到准线的距离与到焦点的距离相等，平方整理可得到抛物线方程。",
  },
  "conic-lines": {
    ellipse: "将直线代入椭圆方程，所得二次方程可用判别式分类。",
    hyperbola: "直线平行于渐近线时二次项可能消失，只剩一个交点也可能并非相切。",
    parabola: "将直线代入抛物线时先看方程次数，沿轴方向可能得到一次方程。",
  },
  "conic-chords": {
    "conic-lines": "联立得到的两根给出两个端点，根的和与积决定中点与弦长。",
    "line-distance":
      "把横坐标差换成弦长时，非竖直弦需要乘上由斜率决定的长度因子。",
  },
  locus: {
    "conic-lines":
      "消元得到候选轨迹后，要用直线与曲线确实相交的条件找出可取的那一段。",
    sets: "轨迹是所有满足原条件的点组成的集合，需要验证必要性和充分性。",
  },
  sequences: {
    "function-definition":
      "数列可看作定义在正整数或其有限初段上的函数，因此项号必须取整数。",
  },
  "arithmetic-sequence": {
    sequences:
      "把相邻两项之差固定后，反复累加得到通项。反序相加得到前 n 项和。",
  },
  "geometric-sequence": {
    sequences: "相邻项按同一非零倍率变化，沿着递推从首项得到第 n 项。",
    exponential: "固定正公比时，等比数列正是指数型函数取整数输入所得的值。",
  },
  "sequence-sums": {
    "arithmetic-sequence": "等差项可首尾配对，同一组配对的和恒定。",
    "geometric-sequence":
      "对带有等比因子的和，乘公比再错位相减能消去大部分项。",
  },
  "sequence-recurrence": {
    sequences: "猜出通项后需要同时核对初值与从第 n 项到第 n+1 项的递推。",
    "geometric-sequence": "从仿射递推中减去不动点，偏差序列就变为等比数列。",
  },
  "sequence-modeling": {
    "geometric-sequence":
      "每笔存款经历的计息次数不同，先画时间线，再把终值按等比数列相加。",
  },
  "derivative-definition": {
    "function-definition":
      "差商同时需要 f(a+h) 与 f(a)，先确认输入在定义域且 h 非零。",
    "line-equations":
      "两点割线的斜率为平均变化率，割线转向切线时得到瞬时变化率。",
  },
  "derivative-rules": {
    "derivative-definition":
      "乘积法则中的两项来自两个因子各自变化一次，差商极限解释了它们为何相加。",
    exponential: "指数函数出现在乘积或复合表达式中时，须保留整项随输入的变化。",
    logarithms: "对数求导要求真数为正，复合时还要乘内层导数。",
  },
  "derivative-tangent": {
    "derivative-rules":
      "先在切点处求导数，再用切点坐标写点斜式。只知道斜率还不能确定直线。",
  },
  "derivative-monotone": {
    "derivative-rules": "求导后要给导数分区间判号，导数等于零只产生候选点。",
    "function-monotonicity":
      "导数判号得到单调区间，仍需结合端点和定义域来比较函数值。",
  },
  "derivative-optimization": {
    "derivative-monotone":
      "区间内的极值点与可取端点都要代入，才能选出全局最值。",
  },
  "derivative-parameters": {
    "derivative-monotone": "参数改变导数的符号表时，原函数的升降区间随之变化。",
    "quadratic-inequalities":
      "导数为二次式时，首项系数、判别式和根的位置共同决定分段。",
  },
  "derivative-inequalities": {
    "derivative-monotone":
      "把不等式移到一侧，用单调性寻找差函数的最小值或最大值。",
    "function-zeros":
      "证明存在根要给出连续与异号等理由，证明根唯一还需排除第二个根。",
  },
  permutations: {
    "counting-principles": "按先后顺序填位置，每一步选择数相乘得到排列数。",
  },
  combinations: {
    permutations: "对选中的同一组人有 m! 种内部次序，将有序选法除去这些重复。",
  },
  "binomial-theorem": {
    combinations:
      "展开每一项时选出哪些因式提供第二项，选择位置的数目就是二项式系数。",
  },
  "conditional-probability": {
    events: "已知 B 后只保留 B 中的结果，把交事件的原概率除以 B 的概率。",
  },
  "total-bayes": {
    "conditional-probability":
      "按互斥且完备的来源把联合概率加起来，再对目标来源的那一项归一化。",
  },
  "random-variables": {
    events: "把每个样本结果映成数值，取相同数值的那一组结果构成同一个事件。",
  },
  "expectation-variance": {
    "random-variables": "知道各个取值及其概率，才能给取值和偏差平方加权。",
    "statistics-high":
      "样本平均用频率作权，分布的期望用概率作权，两者对应不同对象。",
  },
  "binomial-distribution": {
    independence: "独立性让一条成功失败序列的概率分解为若干单次概率的乘积。",
    combinations: "恰好成功 k 次的序列有多少条，等于从 n 个位置中选出 k 个。",
    "random-variables":
      "把成功总次数作为随机变量，各次序的概率要按相同次数合并。",
  },
  hypergeometric: {
    combinations:
      "分别从目标类和其他类选出固定个数，再除以总体中的等可能子集数。",
    "random-variables":
      "随机变量只记录抽到的目标个数，各颜色与样本容量一起限制它的取值。",
  },
  "normal-distribution": {
    "statistics-high":
      "均值决定曲线中心，正的标准差给出尺度，标准化后才能比较区间。",
    "function-representations":
      "连续分布的区间概率是曲线下的面积，单点的曲线高度是密度。",
  },
  correlation: {
    "sampling-high": "若取样受某种因素控制，散点图中的相关性可能不能代表总体。",
    "statistics-high": "中心化、标准化后的成对偏差决定相关系数。",
  },
  regression: {
    correlation: "散点图先显示关联的形状，近似线性时再尝试用直线预测。",
  },
  "independence-test": {
    "conditional-probability":
      "独立时各组条件比例相同，这给出了列联表中各格的期望频数。",
    "statistics-high":
      "需要同时看观察频数、样本量及偏离的尺度，才能解释检验结果。",
  },
  "modeling-high": {
    "function-modeling":
      "选择固定增量还是固定倍率，会给出不同外推。新数据用来检验这个选择。",
    regression: "估计参数后，用残差及留出观测检查预测是否系统地偏离。",
  },
  "proof-methods": {
    logic: "反证法保留已知前提，暂取结论的否定，再推出矛盾。",
    quantifiers:
      "否定全称断言只需一个合格反例，证明存在性则要给出构造或存在定理。",
  },
  induction: {
    sequences: "递推性质可以传到下一项，但还需要实际验证一个起点。",
    "proof-methods": "归纳步骤证明的是一个蕴含，单有这一步并不能建立首个命题。",
  },
  "math-ai-bridge": {
    "vector-dot": "特征向量和权重的数量积给出线性预测。",
    "derivative-rules": "对预测误差求导，能判断参数微调会让误差如何变化。",
    "expectation-variance":
      "以概率或样本权重平均损失，可比较不同参数的总体表现。",
  },
  "inquiry-high": {
    "modeling-high": "把假设写成可检查的预测，再选择新数据去检验。",
    "proof-methods": "计算有助于猜想，推广到全部允许取值仍需证明或找到反例。",
  },
};
