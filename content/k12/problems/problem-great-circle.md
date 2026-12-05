---
level: 拓展
trail: [radians, trig-definition, vector-dot, space-vectors, trig-sum]
---
在单位球面上，两个点都在北纬 $60^\circ$，经度相差 $120^\circ$。如果分别沿纬线短弧和过两点的大圆劣弧行走，两段弧各有多长？直接把经度差当作球心角，会把哪两种角弄混？

## 同纬度的圆半径是多少

纬度 $\varphi$ 是半径与赤道面的夹角。离赤道面的高度为 $\sin\varphi$，纬线圆半径为 $\cos\varphi$。本题纬线半径为 $1/2$，其自身圆心处的转角是经度差 $2\pi/3$，故纬线短弧长为 $\pi/3$。

过球心与两个位置点的平面截出大圆。由于半径为 1，这个大圆劣弧的长度等于在**球心处**量到的夹角，用弧度表示。纬线的圆心却在北纬 $60^\circ$ 那个平面里，两种转角一般不相同。

## 用两个单位向量求真正的球心角

令经度为 $\lambda$。取单位向量
$$
\mathbf p=(\cos\varphi\cos\lambda,\ \cos\varphi\sin\lambda,\ \sin\varphi).
$$
点积只与经度之差有关。对球心角 $\theta\in[0,\pi]$，有
$$
\cos\theta=\sin^2\varphi+\cos^2\varphi\cos(\Delta\lambda)
=\frac34+\frac14\left(-\frac12\right)=\frac58.
$$
故大圆劣弧长为 $\arccos(5/8)\approx0.896$，小于纬线短弧长 $\pi/3\approx1.047$。若把球半径换成 $R$，上述长度各乘 $R$，角度不变。过两点的大圆在两点重合或互为对跖点时不会唯一，这两种情况需要单独说。

<!-- transfer -->
## 变式

仍在单位球上，A、B 都位于北纬 $60^\circ$，经度相差 $180^\circ$。沿大圆劣弧能否经过北极？它与走半圈纬线相比差多少？

<!-- solution -->
两个点和北极在同一个经线大圆上。每点距北极的球心角都是 $30^\circ$，经过北极的短路程为 $2\cdot\pi/6=\pi/3$。纬线半圈长度为 $\pi/2$，相差 $\pi/6$。此时经差虽为 $180^\circ$，两点仍非对跖点，因为它们都在北半球。
