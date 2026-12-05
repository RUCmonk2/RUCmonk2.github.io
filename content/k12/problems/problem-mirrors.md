---
level: 拓展
trail: [complex-numbers, trig-sum, vectors, function-transforms]
---
在复平面上，先关于过原点、与实轴成角 $\alpha$ 的直线反射，再关于角为 $\beta$ 的直线反射。点最终去了哪里？交换两次反射的次序，有没有可能得到不同结果？

## 把一面斜镜子转到水平

记 $u(\theta)=\cos\theta+i\sin\theta$。乘 $u(-\alpha)$ 把镜轴转到实轴。取共轭完成关于实轴的反射。乘 $u(\alpha)$ 再转回。合起来
$$
S_\alpha(z)=u(\alpha)\,\overline{u(-\alpha)z}
            =u(2\alpha)\bar z.
$$
若原点以外的点辐角为 $\theta$，反射后的辐角便是 $2\alpha-\theta$。代入位于镜轴上的点 $\theta=\alpha$，可见它确实保持不动。

## 第二次共轭抵消第一次

复合后得到
$$
S_\beta(S_\alpha(z))
 =u(2\beta)\,\overline{u(2\alpha)\bar z}
 =u\bigl(2(\beta-\alpha)\bigr)z.
$$
所以这两次反射等于绕原点旋转两镜轴有向夹角的两倍。交换次序，转角变号。例如先关于实轴，再关于 $y=x$ 反射，把 $(1,0)$ 送到 $(0,1)$。反过来则送到 $(0,-1)$。

镜轴的角度只确定到 $\pi$ 的整数倍，但转角被乘以 2 后，差别恰是整圈，所以所得变换不受轴的代表角选择影响。

<!-- transfer -->
## 变式

两镜轴改成平行线 $\operatorname{Im}z=a$ 和 $\operatorname{Im}z=b$。先关于前者再关于后者反射，所得仍是绕某一点的非零旋转吗？

<!-- solution -->
令 $z=x+iy$。第一次反射把纵坐标变成 $2a-y$，第二次把它变成 $2b-(2a-y)=y+2(b-a)$。横坐标始终不变，因此合成是竖直平移 $2(b-a)$。当 $a\ne b$，平面上没有固定点。先前的旋转有公共交点作固定点。换序后平移方向相反。
