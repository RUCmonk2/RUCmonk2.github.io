把一个力沿运动方向投影，再乘位移长度，可以得到做功中的核心量。向量数量积也叫点积，它把两个向量变成一个数，衡量它们方向的配合程度。它与数乘不同：数乘的结果仍是向量，点积的结果是标量。

![向量a从原点向右上方，其水平投影在b方向上，垂线把终点与投影终点连接。](/images/k12/vector-projection.svg)

*图解：赭色线段表示沿指定方向的投影。这里只画锐角情形；钝角时有向投影和数量积可以为负。*

## 记号与几何含义

| 记号 | 含义 |
|---|---|
| $\mathbf a\cdot\mathbf b$ | 两向量数量积 |
| $\theta\in[0,\pi]$ | 两个非零向量的夹角 |
| $\lVert\mathbf a\rVert$ | 向量长度 |
| $\lVert\mathbf b\rVert\cos\theta$ | $\mathbf b$ 在 $\mathbf a$ 方向上的带符号投影长度 |
| $\mathbf a\cdot\mathbf b=\lVert\mathbf a\rVert\lVert\mathbf b\rVert\cos\theta$ | 几何定义 |

投影长度可以为负，表示与选定正方向相反；普通距离不能为负。零向量参与点积时结果定义为零，但它与其他向量没有通常的夹角。

## 符号反映方向

锐角时余弦正，点积正；直角时为零；钝角时负。若两个非零向量同向，点积等于长度乘积；反向时为其相反数。

这不意味着点积越大就一定角越小，因为长度也影响结果。比较方向相似程度时，常把长度归一化，使用点积除以两长度乘积。

## 坐标公式

在标准正交单位基底下，$\mathbf a=(a_1,a_2),\mathbf b=(b_1,b_2)$，有

$$
\mathbf a\cdot\mathbf b=a_1b_1+a_2b_2.
$$

同一位置分量相乘再求和。例 $\mathbf a=(2,1),\mathbf b=(3,-2)$，点积为 $6-2=4$。

模长分别 $\sqrt5,\sqrt{13}$，所以夹角余弦 $4/\sqrt{65}$。要得到角度还需反余弦，题目只问余弦时不必给近似角。

## 垂直判断与模长

$\mathbf a\cdot\mathbf a=\lVert\mathbf a\rVert^2$，因此点积也编码长度。若非零向量 $\mathbf a=(2,3),\mathbf b=(3,-2)$，点积六减六为零，故垂直。

向量和的模长平方为

$$
\lVert\mathbf a+\mathbf b\rVert^2
=\lVert\mathbf a\rVert^2+2\mathbf a\cdot\mathbf b+\lVert\mathbf b\rVert^2.
$$

它与完全平方公式相似，但中间是点积，结果是数。令两向量夹成三角形，还能推导余弦定理。

## 运算的类型检查

点积有交换律与分配律，却不能随意写普通乘法结合律：$(\mathbf a\cdot\mathbf b)\mathbf c$ 是标量乘向量，而 $\mathbf a(\mathbf b\cdot\mathbf c)$ 一般为另一方向的向量，不必相等。

## 自己试试

1. 求 $(1,2)\cdot(3,4)$。
2. 向量 $(1,t)$ 与 $(2,-1)$ 垂直，求 $t$。
3. 两非零向量长度分别二、三，夹角一百二十度，求点积。

<!-- solutions -->

### 第 1 题
$1\times3+2\times4=11$，答案是数，不是坐标对。

### 第 2 题
点积 $2-t=0$，所以 $t=2$；两向量均非零，垂直判定有效。

### 第 3 题
$2\times3\times\cos120^\circ=6\times(-1/2)=-3$。钝角给负点积，不能误取绝对值。

<!-- formal -->

## 内积结构与投影

欧氏数量积是对称双线性运算，满足 $\mathbf a\cdot\mathbf a\ge0$，且等号仅对零向量成立。标准正交基底下的分量求和公式与几何定义一致；非正交基底下需要加入基向量之间的点积项。

非零向量的夹角余弦由点积除以模长乘积给出。柯西不等式保证其落在 $[-1,1]$。投影到非零向量 $\mathbf a$ 张成直线上的向量为 $\frac{\mathbf a\cdot\mathbf b}{\mathbf a\cdot\mathbf a}\mathbf a$，区别于带符号投影长度。

代数上零向量与任意向量点积为零，常称正交；几何夹角定义则要求双方非零。使用“垂直当且仅当点积零”解决直线方向问题时，方向向量必须取非零。

点积连接长度、角度、做功和数据相似性，但其大小同时受尺度影响。用归一化点积比较方向，或用平方距离比较位置，是不同的建模选择，不能把同一个数无条件解释为所有意义上的相似程度。

## 从最短残差推出数量积不等式

设 $\mathbf b\ne\mathbf0$，用直线上的向量 $t\mathbf b$ 近似 $\mathbf a$。残差平方展开并配方：
$$
\begin{aligned}
\|\mathbf a-t\mathbf b\|^2
&=\|\mathbf b\|^2\left(t-\frac{\mathbf a\cdot\mathbf b}{\|\mathbf b\|^2}\right)^2\\
&\quad+\|\mathbf a\|^2-\frac{(\mathbf a\cdot\mathbf b)^2}{\|\mathbf b\|^2}.
\end{aligned}
$$
令平方项为零便得到投影系数。此时的残差长度平方仍非负，所以 $(\mathbf a\cdot\mathbf b)^2\le\|\mathbf a\|^2\|\mathbf b\|^2$。等号当且仅当残差为零，即 $\mathbf a$ 可以写成 $\mathbf b$ 的实数倍。若 $\mathbf b$ 为零，不等式直接取等，但投影系数的分式没有定义。

例如 $x^2+y^2=9$ 时，$3x+4y$ 是 $(3,4)$ 与 $(x,y)$ 的点积，故至多是 $5\cdot3=15$。要取到这个上界应同向，解得 $(x,y)=(9/5,12/5)$。反向的点给出最小值 $-15$，同样使平方形式取等。
