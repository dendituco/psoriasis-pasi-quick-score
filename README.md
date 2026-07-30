# 银屑病 PASI 快速评分

供皮肤科专业人员在手机端快速计算银屑病皮损面积和严重程度指数（PASI）。

上线地址：

<https://dendituco.github.io/psoriasis-pasi-quick-score/>

## 使用边界

- 由皮肤科专业人员完成红斑、浸润／皮损增厚、鳞屑和分区面积评估。
- 工具只计算 PASI，不收集姓名、手机号、病历号或其他身份信息。
- 计算在当前浏览器本地完成，不上传或保存评分数据。
- PASI 结果不能单独代替银屑病诊断、综合严重程度判定或治疗决策。
- 综合评估还应考虑 BSA、DLQI、特殊部位、关节受累和其他临床因素。

## 计算规则

四个区域的权重分别为：头部 0.1、上肢 0.2、躯干 0.3、下肢 0.4。

```text
PASI =
0.1 × (头部红斑 + 头部增厚 + 头部鳞屑) × 头部面积分
+ 0.2 × (上肢红斑 + 上肢增厚 + 上肢鳞屑) × 上肢面积分
+ 0.3 × (躯干红斑 + 躯干增厚 + 躯干鳞屑) × 躯干面积分
+ 0.4 × (下肢红斑 + 下肢增厚 + 下肢鳞屑) × 下肢面积分
```

红斑、增厚和鳞屑各为 0～4 分；区域面积为 0～6 分；总分范围为 0～72 分。

## 医学依据

1. 中华医学会皮肤性病学分会银屑病专业委员会. 中国银屑病诊疗指南（2023版）. 中华皮肤科杂志, 2023, 56(7): 573-625. DOI: [10.35541/cjd.20220839](https://www.pifukezazhi.com/CN/10.35541/cjd.20220839).
2. European Medicines Agency. [Guideline on clinical investigation of medicinal products indicated for the treatment of psoriasis](https://www.ema.europa.eu/en/documents/scientific-guideline/guideline-clinical-investigation-medicinal-products-indicated-treatment-psoriasis_en.pdf).

## 本地验证

使用 Node.js 运行：

```bash
node --test
```
