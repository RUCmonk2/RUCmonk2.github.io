---
trail: [vectors, vector-dot, circle-equations, locus]
level: 基础主干与选择性必修
---
固定 $A=(-2,0)$ 与 $B=(2,0)$，让点 $P=(x,y)$ 在平面内移动。先猜 $\overrightarrow{PA}\cdot\overrightarrow{PB}=0$ 的位置，再想想把右边改成 5 会发生什么。

## 把数量积写成半径的平方

两个向量都以 $P$ 为起点，因此坐标分别为 $(-2-x,-y)$ 和 $(2-x,-y)$。按分量相乘相加可得
$$
\overrightarrow{PA}\cdot\overrightarrow{PB}
=(-2-x)(2-x)+y^2=x^2+y^2-4.
$$
原点 $O$ 正是 $AB$ 的中点，于是上式等于 $OP^2-OA^2$。这解释了为何绕 $O$ 转动 $P$ 时，数量积不会改变。

## 三种轨迹，一条边界

设数量积为 $c$。当 $c>-4$ 时，轨迹是圆心为 $O$、半径为 $\sqrt{c+4}$ 的圆。当 $c=-4$ 时只有点 $O$。当 $c<-4$ 时没有实点。取 $c=5$ 就得到半径为 3 的圆。

在 $c=0$ 的圆上，只要 $P$ 与 $A,B$ 都不重合，两向量非零，数量积为零就等价于夹角为直角。这正是直径所对圆周角的结论。代数方程还包含 $A$ 和 $B$。在这两处，其中一个向量为零，几何角 $\angle APB$ 没有定义。

## 换一个坐标系仍然成立

若 $A,B$ 的位置任意，取 $O$ 为中点，令 $\mathbf u=\overrightarrow{OA}$、$\mathbf v=\overrightarrow{OP}$。则 $\overrightarrow{OB}=-\mathbf u$，并且
$$
(\mathbf u-\mathbf v)\cdot(-\mathbf u-\mathbf v)
=\lVert\mathbf v\rVert^2-\lVert\mathbf u\rVert^2.
$$
交叉项抵消，仍然得到 $OP^2-OA^2$。选取中点作为原点，能让这一消去直接出现在式子里。

换成两条夹角为 $60^\circ$ 的单位基向量 $\mathbf e_1,\mathbf e_2$，仍然能用两个坐标表示每个点。可是 $\mathbf v=x\mathbf e_1+y\mathbf e_2$ 的长度平方要算成 $x^2+xy+y^2$，因为展开后有 $2xy\cos 60^\circ$。中点和圆的几何结论都保留。要把长度平方直接写成 $x^2+y^2$，两个基向量必须互相垂直且长度都是 1。

<!-- transfer -->
## 留给你算

若 $AB=6$，哪些点 $P$ 满足 $\angle APB>90^\circ$ 且 $\angle APB<180^\circ$？数量积为负的点是否全都可以写进答案？

<!-- solution -->
有 $OA=3$。两向量非零时，数量积为负给出 $OP<3$，即直径圆的内部。开线段 $AB$ 上的点满足数量积为负，但两向量方向相反，夹角恰为 $180^\circ$。故应从开圆盘内去掉开线段 $AB$。两个端点原本就在圆周上。
