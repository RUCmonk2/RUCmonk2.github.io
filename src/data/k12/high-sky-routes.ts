import { k12Routes } from "./index";
import steps from "./sky-route-steps.json";

export type SkyRoute = {
  id: string;
  title: string;
  question: string;
  nodes: readonly string[];
  steps: Record<string, { question: string; solution: string }>;
  finish: string;
};
const routeNodes = (id: string) => k12Routes.find((r) => r.id === id)!.nodes;
export const skyRoutes: SkyRoute[] = [
  {
    id: "calculus",
    title: "函数、导数与最值",
    question: "要使 ln x ≤ ax 对所有正数成立，斜率 a 最小可以取多少？",
    nodes: routeNodes("calculus-route"),
    finish: "case-slopes",
    steps: steps["calculus"],
  },
  {
    id: "probability",
    title: "从计数到概率分布",
    question:
      "从三红两蓝中不放回抽两球。知道第二球为红后，第一次为红的机会怎样改变？",
    nodes: routeNodes("chance-route"),
    finish: "case-chance",
    steps: steps["probability"],
  },
  {
    id: "model-fit",
    title: "从平面向量到拟合模型",
    question:
      "用 (0,1)、(1,3)、(2,2) 三个点拟合一条直线。为什么最佳直线经过平均位置？",
    nodes: routeNodes("ai-route"),
    finish: "case-statistics",
    steps: steps["model-fit"],
  },
  {
    id: "turn",
    title: "从一次转动到欧拉公式",
    question:
      "在单位圆上从 1 出发，先转 60° 再转 120°，怎样只用一次乘法记录这两步？",
    nodes: [
      "radians",
      "trig-definition",
      "trig-identities",
      "trig-sum",
      "complex-numbers",
    ],
    finish: "case-rotation",
    steps: steps["turn"],
  },
  {
    id: "chord",
    title: "从坐标到弦中点",
    question: "平移直线 y=x/2+b 让它扫过椭圆 x²/4+y²=1。整束弦的中点在哪里？",
    nodes: [
      "line-equations",
      "ellipse",
      "conic-lines",
      "conic-chords",
      "locus",
    ],
    finish: "case-conics",
    steps: steps["chord"],
  },
  {
    id: "fixed",
    title: "从递推到达标次数",
    question: "从空电量开始，每轮补上剩余缺口的一半。至少达到 99% 需要几轮？",
    nodes: [
      "sequences",
      "geometric-sequence",
      "sequence-recurrence",
      "logarithms",
      "induction",
    ],
    finish: "case-series",
    steps: steps["fixed"],
  },
{id:"dihedral",title:"从公共棱到指定二面角",question:"两个半平面的公共棱是 x 轴，分别经过 C′=(3,1,0)、D′=(−2,−1,1)。怎样保留朝向，求出指定的角？",finish:"problem-dihedral",nodes:["space-axioms", "space-perpendicular", "space-vectors", "vector-dot", "space-angles", "plane-normals"],steps:steps["dihedral"]},
{id:"bounded-count",title:"从有界计数到三个骰子的和",question:"三枚独立公平骰子的点数和为 10。哪些结果等可能，怎样数出真正可取的那些？",finish:"problem-dice",nodes:["counting-principles", "permutations", "combinations", "binomial-theorem", "events"],steps:steps["bounded-count"]},
{id:"weighted-groups",title:"从分层抽样到合并比例",question:"容易题甲 9/10、乙 80/100，困难题甲 30/100、乙 2/10。怎样比较两人的总体表现？",finish:"problem-pooling",nodes:["sampling-high", "statistics-high", "conditional-probability", "total-bayes", "correlation", "modeling-high"],steps:steps["weighted-groups"]},
{id:"universal",title:"从全称命题到参数边界",question:"要求 x²−2ax+b 在 [0,2] 上恒非负。参数平面上应当取哪一侧？",finish:"problem-envelope",nodes:["logic", "quantifiers", "set-operations", "function-transforms", "quadratic-inequalities", "derivative-optimization"],steps:steps["universal"]},
];
