import { constellations } from "./high-sky";

export type SkyStudy = {
  id: string;
  field: string;
  label: string;
  title: string;
  question: string;
  source: "observations" | "problems";
  orbit?: string;
  connections: readonly (readonly [string, string])[];
};
type Guide = readonly [string, ...(readonly [string, string])[]];
const observationGuide: Record<string, Guide> = {
  reason: [
    "区间包含",
    ["logic", "P 推出 Q，要求每个满足 P 的数也落入 Q 的解集。"],
    ["set-operations", "开区间碰到闭区间时，是否包含端点要逐个判断。"],
  ],
  functions: [
    "折叠图像的根数",
    ["function-zeros", "绝对值方程的实根对应水平线与折叠图像的交点。"],
    ["function-transforms", "只翻折在横轴下方的部分，原来重合的两个根要去重。"],
    [
      "function-representations",
      "按平方项减一的符号分段，再把同一条水平线与各段图像分别求交。",
    ],
    [
      "absolute-inequalities",
      "把水平线以下的部分写成双向不等式，可以看见两个解区间何时接成一个。",
    ],
  ],
  rotation: [
    "欧拉公式",
    ["complex-numbers", "乘单位复数时模长不变，辐角增加。"],
    [
      "trig-sum",
      "展开两个单位复数的积，实部和虚部分别给出余弦、正弦的和角式。",
    ],
    ["trig-definition", "单位圆终点的横、纵坐标分别给出复数的实部和虚部。"],
  ],
  vectors: [
    "直径圆",
    ["vector-dot", "两个非零向量垂直，当且仅当它们的数量积为零。"],
    [
      "circle-equations",
      "以两端点的中点为原点，数量积正好等于到圆心距离的平方减去半径平方。",
    ],
    [
      "vectors",
      "用中点作原点，两条从动点出发的向量可写为同一个位移加上方向相反的半径。",
    ],
    [
      "vector-basis",
      "坐标平方和表示长度依赖所选基底正交且单位化，换成斜基要补交叉项。",
    ],
  ],
  space: [
    "截面的距离",
    ["plane-normals", "垂足位于通过顶点、沿截面法向量的直线上。"],
    ["solid-shapes", "同一个四面体换底后体积不变，可以反求到斜面的高。"],
    [
      "space-axioms",
      "三个截点不共线，代入同一个一次方程才足以确定截面所在的平面。",
    ],
    [
      "space-parallel",
      "把三个截距同乘一个介于零和一之间的数，法向量不变，新旧截面互相平行。",
    ],
    [
      "am-gm",
      "将两个互为倒数的截距比配成一对，基本不等式给出下界，并确定三个截距相等的取等条件。",
    ],
  ],
  conics: [
    "平行弦中点",
    ["conic-chords", "两端点的椭圆方程相减，坐标差给弦方向，坐标和给中点。"],
    ["locus", "中点方程只给出一条直线，判别式再把轨迹截成开线段。"],
  ],
  series: [
    "递推达标",
    [
      "geometric-sequence",
      "每次补上一半缺口，剩余量构成公比为二分之一的等比数列。",
    ],
    ["logarithms", "对数给出连续的阈值，实际轮数还要取满足不等式的最小整数。"],
  ],
  slopes: [
    "最佳对数界",
    [
      "derivative-monotone",
      "对 ln(x)/x 求导，最大值决定所有正数都适用的斜率。",
    ],
    [
      "derivative-tangent",
      "在最佳常数处既等高又同斜率，可以写出穿过原点的切线。",
    ],
    [
      "derivative-inequalities",
      "先对比值取最大值，再把最大值乘回正数，便能恢复对所有正数成立的不等式。",
    ],
  ],
  counting: [
    "不相邻选座",
    ["combinations", "第 j 个位置左移 j−1 格，隔位选择与普通组合一一对应。"],
    ["sequences", "按末位是否入选分类，会得到相邻两项相加的递推。"],
  ],
  chance: [
    "倒看抽球树",
    [
      "conditional-probability",
      "把先红后红的路径概率除以所有第二球为红的路径概率之和。",
    ],
    [
      "hypergeometric",
      "不放回的两次抽取可用无序组合重算，两种计数得到同一红球数分布。",
    ],
  ],
  statistics: [
    "样本中心与拟合",
    ["regression", "固定斜率时调整截距，误差平方和最小时残差之和为零。"],
    ["vector-dot", "最佳预测的残差向量与常数方向、数据方向都垂直。"],
    [
      "math-ai-bridge",
      "把训练数据和预测排成向量，最小平方损失对应把数据正交投影到全部线性预测组成的平面。",
    ],
  ],
  models: [
    "留出一次观测",
    ["exponential", "固定倍率模型经过两个观测点后，第三个时刻的预测就确定了。"],
    [
      "modeling-high",
      "把留出的读数连同误差区间一起与预测比较，才知道判断是否稳健。",
    ],
    [
      "function-modeling",
      "先把固定增量、固定倍率各写成函数，再用同一次新观测比较两条预测。",
    ],
    [
      "inquiry-high",
      "用建模时留出的一次读数检验预测，把测量误差也计入能否区分模型的判断。",
    ],
  ],
};
export const observationStudies: SkyStudy[] = constellations.map((g) => {
  const [label, ...connections] = observationGuide[g.id];
  return {
    id: "case-" + g.id,
    field: g.id,
    label,
    title: g.question,
    question: g.summary,
    source: "observations",
    connections,
  };
});
function problem(
  id: string,
  field: string,
  label: string,
  title: string,
  question: string,
  connections: SkyStudy["connections"],
  orbit?: string,
): SkyStudy {
  return {
    id: "problem-" + id,
    field,
    label,
    title,
    question,
    connections,
    source: "problems",
    orbit,
  };
}
export const problemStudies: SkyStudy[] = [
  problem(
    "envelope",
    "reason",
    "恒成立的参数区域",
    "要让整个区间上的二次式非负，参数能落在哪里？",
    "顶点移出区间时，决定下界的点会由顶点换成端点。",
    [
      [
        "quantifiers",
        "每一个输入对应一个半平面，全称条件要求取全部半平面的交。",
      ],
      [
        "quadratic-inequalities",
        "固定参数后，最小值非负才保证一整段输入都满足二次不等式。",
      ],
      [
        "derivative-optimization",
        "顶点和两个端点的取舍取决于顶点是否在观察区间内。",
      ],
    ],
  ),
  problem(
    "cubic-window",
    "functions",
    "区间截断与根数",
    "截掉一段三次曲线，会少算或多算哪一个根？",
    "在闭区间内移动一条水平线，分别处理极值点与区间端点。",
    [
      [
        "function-zeros",
        "不同实根与不同交点一一对应，极值点处的重根只计一次。",
      ],
      [
        "derivative-parameters",
        "固定函数而改变水平线的高度，可从各单调段的值域读出参数分类。",
      ],
      [
        "set-operations",
        "把三个输入区间拆成互不重叠的半开区间，可以避免在相接处重复计数。",
      ],
      [
        "function-monotonicity",
        "三次函数在每个单调段上连续且严格单调。把水平线的高度同两端的函数值比较，就能判断这一段是否有根。",
      ],
    ],
  ),
  problem(
    "ssa",
    "rotation",
    "边边角的两解",
    "给定两边和一个对角，究竟能画几个三角形？",
    "固定一个顶点和一条射线，跟踪活动顶点组成的圆何时相切、相交和退化。",
    [
      ["sine-rule", "角与其补角有相同的正弦，还须检查余角是否为正。"],
      [
        "cosine-rule",
        "用余弦定理求未知边可得到两个候选边长，零根与负根要舍去。",
      ],
      [
        "line-distance",
        "圆心到边所在直线的距离是第一个临界半径，到射线端点的距离是第二个。",
      ],
    ],
  ),
  problem(
    "support",
    "vectors",
    "椭圆的支持线",
    "椭圆上哪个点让一个线性式最大？",
    "在单位圆上沿法向投影，再把等号点拉回椭圆。",
    [
      ["vector-dot", "单位向量的投影最大值为一，投影取等还指定了方向。"],
      ["ellipse", "沿两轴分别缩放可把椭圆变为圆，线性目标的系数也要随之改变。"],
      ["conic-lines", "平移到极限位置的直线与椭圆相切，判别式恰为零。"],
    ],
  ),
  problem(
    "dihedral",
    "space",
    "指定二面角",
    "法向量给出 45°，指定的二面角为什么是 135°？",
    "截面里必须用朝向两个半平面的射线，整平面的法向量不能单独确定是哪一侧。",
    [
      ["space-angles", "在垂直于公共棱的截面中，半平面截出的射线保留了朝向。"],
      [
        "plane-normals",
        "相同平面允许取相反法向量，向量夹角取绝对余弦会丢失锐钝信息。",
      ],
      [
        "space-vector-metric",
        "减去沿棱方向的分量，可以把不在同一截面内的点转成可比较的方向。",
      ],
      [
        "space-perpendicular",
        "截面必须垂直于公共棱，截出的两条射线才给出题目指定的二面角。",
      ],
    ],
  ),
  problem(
    "contact",
    "conics",
    "抛物线切点弦",
    "两条切线的交点怎样决定它们的切点弦？",
    "给切点引入参数，让切线通过同一已知点，两个实根应当产生两处不同的切点。",
    [
      [
        "derivative-tangent",
        "用切点横坐标 t 得到切线 y=2tx−t²，再施加经过外点的条件。",
      ],
      [
        "conic-lines",
        "同一二次方程既能数出实切线条数，也能还原切点弦与抛物线的交点。",
      ],
      ["locus", "动直线族虽有一个代数定点，能取到的弦还要满足两切点不同。"],
      [
        "parabola",
        "用一个参数同时写出抛物线上切点的两个坐标，把切线问题变成关于切点参数的二次方程。",
      ],
    ],
  ),
  problem(
    "reciprocal",
    "series",
    "取倒数的递推",
    "为何取一次倒数就能预测第一百项？",
    "正项分式递推变成等差数列，同一恒等式还把相邻项的积变成可裂项的差。",
    [
      [
        "sequence-recurrence",
        "在允许取倒数的前提下，非线性递推可以化为每步增加常数。",
      ],
      [
        "arithmetic-sequence",
        "新数列的首项和公差一旦确定，便能直接求原数列的第 n 项。",
      ],
      ["sequence-sums", "将相邻两项的乘积写为差，可以从两端直接读出求和结果。"],
    ],
  ),
  problem(
    "second-root",
    "slopes",
    "对数曲线的第二根",
    "直线已经经过一个交点，还会在哪里与对数曲线相遇？",
    "保留已知根，分别检查极大点在已知根左边、右边或与它重合。",
    [
      [
        "derivative-monotone",
        "导数在 1/k 两侧变号，每个单调段至多容纳一个根。",
      ],
      [
        "function-zeros",
        "最高点为正只能给候选，还需要两端的符号与连续性来证明根存在。",
      ],
      [
        "derivative-tangent",
        "当斜率等于已知点处的导数，两处交点合并成一个切点。",
      ],
      [
        "log-functions",
        "对数只在正半轴有定义。寻找 1 左侧的另一个交点时，要考察输入从正侧趋近零时的函数值。",
      ],
      [
        "derivative-rules",
        "差函数的导数是 1/x − k。直线斜率 k 为正时它在 1/k 处变号，k 非正时它在正半轴恒正。",
      ],
    ],
  ),
  problem(
    "dice",
    "counting",
    "骰子和与容斥",
    "三颗骰子点数和为 10，有多少种有序结果？",
    "隔板法先放开每颗骰子的上界，再按越过六点的位置扣除无效结果。",
    [
      [
        "combinations",
        "把十个单位排成三段，选两个空隙决定三颗骰子的有序点数。",
      ],
      [
        "binomial-theorem",
        "从三个多项式因子各取一项，指数和记录点数和，系数记录选法。",
      ],
      ["events", "不同点数和并非等可能，概率的分母来自等可能的有序三元组。"],
    ],
  ),
  problem(
    "first-red",
    "chance",
    "首红的等待时间",
    "不放回摸球，平均抽到第几颗才见红？",
    "在随机排列里找较早的红球位置，或把蓝球分成长度可交换的几段。",
    [
      [
        "combinations",
        "红球位置集合等可能，固定较早的位置后可用其他位置数给它加权。",
      ],
      [
        "hypergeometric",
        "迟迟未遇红球表示前面抽出的全是蓝球，不放回使各次试验相关。",
      ],
      [
        "expectation-variance",
        "所有间隔的期望相同，而长度之和固定，线性性无需独立假设。",
      ],
    ],
  ),
  problem(
    "pooling",
    "statistics",
    "分层比例的反转",
    "两组里都领先，为什么合并后反而落后？",
    "把两人的选题比例单独写出来，比较实际总分与统一题型配比下的预期表现。",
    [
      [
        "conditional-probability",
        "总正确率是各层条件正确率按选题比例加权后的结果。",
      ],
      [
        "sampling-high",
        "分层样本量改变了总体中各层的权重，要根据比较目标决定怎样汇总。",
      ],
      [
        "correlation",
        "分组变量可能同时关联对象与成绩，因此合并后的排名不能直接作因果解释。",
      ],
    ],
  ),
  problem(
    "payments",
    "models",
    "扣款次序与终值",
    "每轮先增加额度还是先扣款，两轮末的结果相同吗？",
    "把同一轮中的两个操作交换顺序，逐笔检查它们分别经历几次增额。",
    [
      [
        "sequence-modeling",
        "相邻两次余额必须在同一记账时刻比较，才能写出正确递推。",
      ],
      ["geometric-sequence", "历次扣款到终点的影响组成一列不同次数的倍率。"],
      [
        "modeling-high",
        "实际结清时要用剩余额度截断最后一次扣款，负余额会超出规则。",
      ],
    ],
  ),
  problem(
    "odd-part",
    "reason",
    "奇数部分与抽屉",
    "任取一半再多一个数，为什么必有一对能相除？",
    "把每个正整数唯一写成二的幂乘一个奇数，选择分类方式直接决定证明能否成立。",
    [
      [
        "proof-methods",
        "用盒子数反证一定有两个数属于同类，再构造少取一个时的反例。",
      ],
      [
        "sets",
        "最大的不含整除对的集合与任意大集合里必有整除对是相邻的两个命题。",
      ],
      ["counting-principles", "同一奇数部分的数按二的幂排列，盒子只有 n 个。"],
    ],
  ),
  problem(
    "radical",
    "functions",
    "平方与增根",
    "含根号的方程有几根，为什么只看判别式会出错？",
    "把非负的平方根作为新变量，就能同时保留开口、顶点和取值边界。",
    [
      [
        "function-definition",
        "平方根的值域为非负实数。用它换元后须保留这半条数轴。",
      ],
      ["quadratic-inequalities", "抛物线与水平线的交点要经过非负条件筛选。"],
      ["function-zeros", "反代检查能剔除平方引入、符号不符合原式的候选根。"],
      [
        "power-functions",
        "平方根只取非负值，换元后只保留新变量取值范围内的交点。",
      ],
    ],
  ),
  problem(
    "sampling-wave",
    "rotation",
    "离散采样与周期",
    "两条频率不同的波，怎样给出完全相同的一串读数？",
    "每秒只看十个等间隔样点，整圈和反向转动在余弦坐标里都可能消失。",
    [
      ["trig-identities", "余弦的偶性使转角相反的两点具有相同横坐标。"],
      [
        "trig-graphs",
        "采样时刻间的整圈转动不会留在记录里，连续曲线却仍然不同。",
      ],
      [
        "sequences",
        "把自变量限制到整数时刻，会让原来不同的函数在这些输入上重合。",
      ],
      [
        "trig-transform",
        "解两个余弦值相同的方程，保留同向与反向两族角，再检查每一个整数采样时刻。",
      ],
    ],
  ),
  problem(
    "mirrors",
    "vectors",
    "两次反射",
    "交换两面镜子的次序，点会转向哪里？",
    "用共轭记录一次反射，用单位复数记录转动，合成时可以直接读出旋转的方向。",
    [
      ["complex-numbers", "关于实轴对称正是取共轭，斜镜轴可以先旋转到水平。"],
      [
        "trig-sum",
        "单位复数相乘时转角相加，两次反射合成为两倍有向夹角的旋转。",
      ],
      ["function-transforms", "调换复合顺序会改变结果，平行镜轴甚至产生平移。"],
    ],
  ),
  problem(
    "great-circle",
    "space",
    "纬线与大圆",
    "同纬度两点相隔一百二十度，球面弧长是多少？",
    "纬线圆心的转角和球心角不同。把两个位置写成三维单位向量，便可分别求出两段弧长。",
    [
      [
        "space-vectors",
        "经纬度决定半径方向的三个坐标，纬度控制水平投影的长度。",
      ],
      ["vector-dot", "两个单位半径的数量积给出球心角的余弦。"],
      ["radians", "弧长等于半径乘弧度角，必须先说明所沿的圆及其圆心。"],
    ],
  ),
  problem(
    "asymptote",
    "conics",
    "一交点与渐近线",
    "与双曲线只有一个交点，一定相切吗？",
    "当直线平行于渐近线，联立方程会降成一次，单个实交点可以是普通交点。",
    [
      ["hyperbola", "二次项消失的唯二斜率正是两条渐近线的斜率。"],
      ["conic-lines", "判别式判相切的前提是联立后仍为二次方程。"],
      ["derivative-tangent", "在真实交点处核对切线方向，可以区分重交与降次。"],
    ],
  ),
  problem(
    "weighted-sum",
    "series",
    "错位相减的尾项",
    "带权等比和的最后一项，应该保留到哪里？",
    "既可将两行错开相减，也可把第 k 项分成 k 格后逐行相加。",
    [
      ["geometric-sequence", "每一行都是有限等比和，首尾项的下标决定余量。"],
      ["sequence-sums", "两行错位后，最后多出来的一项只有一个来源。"],
      ["expectation-variance", "截断实验还要计入没有成功也被迫停止的情形。"],
    ],
  ),
  problem(
    "newton",
    "slopes",
    "切线迭代与二分",
    "用切线追零点，为什么可能反复回到起点？",
    "同一个三次函数上，切线迭代会出现二周期，而夹根区间可以保证误差界。",
    [
      [
        "derivative-tangent",
        "切线的横截距就是下一次迭代值，导数为零时这个公式失效。",
      ],
      [
        "function-zeros",
        "夹根方法依赖区间连续与异号。缩短区间不能替代存在性论证。",
      ],
      ["sequences", "求根过程给出递推数列，能写出下一项并不保证数列收敛。"],
      [
        "derivative-definition",
        "差商的极限给出切线斜率。沿这条切线走一大步时，被略去的高次项可能很大。",
      ],
    ],
  ),
  problem(
    "necklaces",
    "counting",
    "项链的旋转",
    "把带编号的排法绕成项链，为什么不能一律除以珠数？",
    "周期花纹会比普通花纹提前重合，改数照片及保持它的旋转可以统一处理重复次数。",
    [
      ["combinations", "先在编号位置上选黑色位置，得到尚未合并旋转的结果数。"],
      ["permutations", "对次序去重前，要确认每个最终对象对应几种有序表示。"],
      [
        "counting-principles",
        "同一批照片和旋转的配对，既可按旋转类型，也可按项链分类。",
      ],
    ],
  ),
  problem(
    "alarms",
    "chance",
    "两次报警",
    "一条罕见信号触发报警，再报一次能增加多少证据？",
    "先追踪真实与误报两条来源，再判断重复测量是否真正提供新信息。",
    [
      [
        "total-bayes",
        "报警的总概率由真实信号和背景两部分贡献，后验要除以二者之和。",
      ],
      [
        "independence",
        "只有在分别给定真实状态后的两次测量独立，才可把条件概率平方。",
      ],
      [
        "conditional-probability",
        "已知报警求真实信号的概率，和已知有信号的报警率，使用不同分母。",
      ],
    ],
  ),
  problem(
    "reverse-fit",
    "statistics",
    "反向回归",
    "用 x 预测 y 的直线，反过来就能用于预测 x 吗？",
    "纵向残差和横向残差代表不同预测误差，交换输入与输出需要重新拟合。",
    [
      ["regression", "交换被预测的变量后，最小化的平方和也改变。"],
      [
        "correlation",
        "两个回归系数的乘积是相关系数的平方，只有完全线性相关时才可能互逆。",
      ],
      ["function-definition", "代数反函数与最优反向预测是两种不同的问题。"],
      [
        "data-distributions",
        "把纵坐标倒序配对，两列数据各自的箱线图都没变，回归斜率却可能由正变负。",
      ],
    ],
  ),
  problem(
    "error-band",
    "models",
    "内插与外推误差",
    "两个端点都有读数误差，区间内外能预测多准？",
    "直接对两端真值加权，能找到可达到的上界，也能看出误差之间的联系如何改变答案。",
    [
      ["line-equations", "直线在任意时刻的值可写成两个端点真值的仿射组合。"],
      [
        "inequality-properties",
        "外推时一个权重变负，寻找上界就应在该端选较小读数。",
      ],
      ["modeling-high", "两个测量若共享同一零点偏移，真实斜率的范围会缩小。"],
    ],
  ),
  problem(
    "two-axes",
    "functions",
    "两条对称轴与周期",
    "知道两条对称轴，能推出哪个周期？",
    "连续作两次反射，能得到全图的平移关系。得到的正周期却未必最小。",
    [
      [
        "function-parity",
        "把反射后的横坐标代入函数，对称条件就成为可以复合的等式。",
      ],
      [
        "function-transforms",
        "两条平行轴的反射按次序合成，横向位移是轴间距的两倍。",
      ],
      ["trig-graphs", "余弦函数的一组较远对称轴能给出最小正周期的整数倍。"],
    ],
    "case-functions",
  ),
  problem(
    "ellipse-light",
    "conics",
    "椭圆的反射性质",
    "为什么从椭圆一个焦点出发的光会指向另一个焦点？",
    "把第一个焦点映到另一条焦半径的延长线上，用距离和构造切线。",
    [
      ["ellipse", "距离和固定为长轴长，在切线上的比较可用三角不等式完成。"],
      [
        "vector-dot",
        "两条焦半径的单位向量之和与切线垂直，决定了出入射方向的法向分量。",
      ],
      [
        "derivative-tangent",
        "沿曲线对不变的距离和求导，得到切向速度与法向量的正交条件。",
      ],
      [
        "vector-applications",
        "两条焦半径的单位向量之和垂直于切线，沿切线比较分量就能检查光线的方向。",
      ],
    ],
    "problem-contact",
  ),
  problem(
    "table-size",
    "statistics",
    "样本量与列联表",
    "完成率差相同，独立性检验的结论也会相同吗？",
    "区分比例差、样本量和抽样机制，检查真实新样本与重复粘贴记录的差别。",
    [
      [
        "independence-test",
        "每格观察和期望同时扩大 k 倍，卡方统计量也扩大 k 倍。",
      ],
      [
        "sampling-high",
        "独立观察的数量决定抽样波动，重复同一条记录不会带来新信息。",
      ],
      [
        "conditional-probability",
        "两组完成率是组别条件下的比例，检验比较它们是否可以用同一总体比例解释。",
      ],
    ],
    "problem-pooling",
  ),
  problem(
    "runs",
    "chance",
    "连续两个正面",
    "等到连续两个正面，平均要抛多久？",
    "用最后一枚硬币的状态表示已经取得的进展，固定窗口的概率不能直接取倒数。",
    [
      [
        "conditional-probability",
        "按下一次抛掷的结果分别计算剩余等待时间，再合并两个条件期望。",
      ],
      [
        "expectation-variance",
        "将已经花的一步加上后续的平均次数，就能列出两个状态方程。",
      ],
      [
        "independence",
        "单次抛掷彼此独立，相邻两个长度为二的窗口却共享一次结果。",
      ],
      [
        "binomial-distribution",
        "三抛里的正面总数服从二项分布。即使正面数相同，排列次序仍会改变它们是否相邻。",
      ],
      [
        "probability-modeling",
        "模拟时记录每轮完整的等待。若到第三抛就截止并剔除未完成的轮次，留下的等待都只有两抛或三抛。",
      ],
    ],
    "problem-first-red",
  ),
  problem(
    "variance-tail",
    "statistics",
    "方差与尾部概率",
    "只知道均值和方差，能给偏离两倍标准差的概率多紧的界？",
    "把事件上的平方偏差下界与总方差比较，再构造恰好达到这个界的离散分布。",
    [
      [
        "expectation-variance",
        "事件内每个平方偏差至少为某个固定值，用期望的非负性可限制事件概率。",
      ],
      [
        "normal-distribution",
        "均值和方差相同并不保证正态，分布信息决定区间概率能否精确计算。",
      ],
      [
        "random-variables",
        "用两个对称端点和一个中心点构造分布列，可以检查上界是否可达。",
      ],
      [
        "statistics-high",
        "把每个取值减去均值再除以标准差，就能在同一尺度上比较两种分布的尾部。",
      ],
    ],
    "case-statistics",
  ),
  problem(
    "discrete-squares",
    "series",
    "平方和与三次差",
    "不预先猜系数，如何推出前 n 个平方数之和？",
    "相邻三次幂作差会留下二次项。将有限差分相加后，左边只剩两个端点。",
    [
      [
        "binomial-theorem",
        "展开相邻整数的三次幂，可分离出平方、一次和常数三项。",
      ],
      ["sequence-sums", "沿着有限范围相加，差分抵消给出首尾项。"],
      ["induction", "由初始值和相邻差也能验证求得的和式。"],
    ],
    "problem-weighted-sum",
  ),
];
export const skyStudies = [...observationStudies, ...problemStudies];
export const studyById = new Map(skyStudies.map((s) => [s.id, s]));
export function studySlug(study: SkyStudy) {
  return study.source === "observations" ? study.field : study.id;
}

// The same line of reasoning, carried from one worked problem to another.
export const studyConnections = [
  [
    "problem-envelope",
    "case-slopes",
    "把“对每个输入都成立”改写为取上界。一个上界由移动的顶点或端点给出，另一个由过原点的切线给出。",
  ],
  [
    "problem-cubic-window",
    "case-functions",
    "把根数改成水平线的交点数。折返、相切和被截断的端点都要单独检查，才能数不同实根。",
  ],
  [
    "problem-ssa",
    "problem-asymptote",
    "真正相切会使两根合并。若负根落在射线外或联立方程降为一次，也可能只见一个交点。",
  ],
  [
    "problem-support",
    "case-conics",
    "把单位圆沿两轴拉伸。中点与平行关系保留，距离和角度则要重新计算。",
  ],
  [
    "problem-contact",
    "case-conics",
    "两个切点和一条弦的两端点都能编码为二次方程的两根，先辨认这两个根代表哪两个点。",
  ],
  [
    "problem-dihedral",
    "case-space",
    "法向量可以帮助计算距离，也可以计算角。距离取绝对值，指定二面角的锐钝还依赖半平面的朝向。",
  ],
  [
    "problem-great-circle",
    "problem-dihedral",
    "两条指定射线的夹角要用带符号的数量积。不加说明地取绝对值会把钝角折成锐角。",
  ],
  [
    "problem-necklaces",
    "case-counting",
    "隔位选座通过一一对应去掉间隔。旋转项链时，一条项链却可能对应不同数量的照片，要改换计数对象。",
  ],
  [
    "problem-dice",
    "case-counting",
    "隔板可以为每个正整数解编号，选座压缩可以为每组不相邻位置编号。把限制带到新问题里，双射才成立。",
  ],
  [
    "problem-alarms",
    "case-chance",
    "先把观察到的结果拆成几条可能来源，再在留下的路径中求比例。重复观察还要知道两次结果怎样关联。",
  ],
  [
    "problem-reverse-fit",
    "case-statistics",
    "最佳线通过样本中心。改变预测方向后，中心不变，所要最小化的残差平方和改变了。",
  ],
  [
    "problem-support",
    "case-vectors",
    "取中点为原点可消去交叉项，缩放半轴可将椭圆最值化为单位圆投影。两题都先选坐标，再做数量积。",
  ],
  [
    "problem-payments",
    "case-series",
    "仿射递推可以逐项展开成等比和，也可以减去不动点。两种写法都需要先定准初值所在的时刻。",
  ],
  [
    "problem-first-red",
    "problem-weighted-sum",
    "总抽取次数可以按在哪一步停止来加权，也可以按每一步是否进行来加权。两种拆法算的是同一随机变量。",
  ],
  [
    "problem-radical",
    "problem-reciprocal",
    "换元须能还原原量。平方根换元要保留非负半轴，倒数换元要检查每一项非零。",
  ],
  [
    "problem-sampling-wave",
    "case-models",
    "不同连续曲线可以给出相同的有限读数。增加观测能否区分两者，取决于何时测、测什么。",
  ],
  [
    "problem-pooling",
    "problem-alarms",
    "分层概率相同也可能有不同的总概率。先验比例或选题构成决定各分支的权重。",
  ],
  [
    "problem-error-band",
    "case-models",
    "观测点带误差时，对未来值的预测本身也有范围。用这个范围比较模型才看得出结论是否稳健。",
  ],
  [
    "problem-mirrors",
    "case-rotation",
    "单位复数的乘法记录转角，取共轭记录反射。两者合用可算出两次反射的净转角。",
  ],
  [
    "problem-newton",
    "problem-second-root",
    "切线揭示局部斜率，存在性与唯一性仍需要连续性、端点符号和整个区间上的单调性。",
  ],
  [
    "problem-two-axes",
    "problem-mirrors",
    "平行镜轴的两次反射给出平移。函数图像若在两次反射下都不变，就获得周期。",
  ],
  [
    "problem-ellipse-light",
    "problem-contact",
    "切线可以通过一个局部导数确定，也可以从支持线与几何反射构造，两者要在同一点吻合。",
  ],
  [
    "problem-table-size",
    "problem-pooling",
    "组内比例、组的权重、总样本量是三个不同因素，分别改变它们会得到不同结论。",
  ],
  [
    "problem-runs",
    "problem-first-red",
    "等待时间取决于已经看到了什么。有限球袋追踪剩余组成，连续正面则只需记住最后一抛。",
  ],
  [
    "problem-variance-tail",
    "case-chance",
    "期望不变而方差可以改变，方差相同而尾部概率也可以不同，要分清已知信息在哪一层。",
  ],
  [
    "problem-discrete-squares",
    "problem-weighted-sum",
    "一个从相邻幂的差制造抵消，另一个通过错位制造抵消，首尾边界都可由小项数核对。",
  ],
] as const;
