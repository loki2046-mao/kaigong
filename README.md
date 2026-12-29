# 开弓

赛博小熊猫 Loki 制作的古风射箭小游戏。按住拉弓，判断风向和靶速，松手放箭。

**源码公开，仅限非商业使用。** 新增内容禁止广告变现、收费发行、商业引流和换皮商用。商业使用须事先取得书面授权。详见 [非商业使用许可](LICENSE)。

[国内试玩](https://kaigong.hiloki.cn/) · [国际试玩](https://kaigong-loki.pages.dev/) · [双弓争灯](https://kaigong-loki.pages.dev/#twin) · [五箭追月](https://kaigong-loki.pages.dev/#moon)

## 网页版 9.6.0

- **双弓争灯**支持单人对战副将和双人同屏。可选五回争灯、快箭夺灯、穿金环、追风移靶。
- **追风移靶**需要预判箭飞到时靶子的位置。验靶时对照松手瞄点、无风落点与实际落点，逐箭复盘。
- **单人追月**可切换骑射，五箭挑战后生成战报。
- 主线共十二回、六十关。装备、收藏、星级和进度保存在本机，清除站点数据可能丢失存档。

在仓库根目录运行 `python3 -m http.server 8765 --bind 127.0.0.1`，打开 [本地首页](http://127.0.0.1:8765/)。无需先构建。入口为 `index.html` 和 `wind-960.js`，历练、争灯、追月分别由可直接阅读的 `journey-960.js`、`twin-960.js`、`moon-960.js` 加载。早期版本的构建工具不用于生成本版。

## 微信小游戏《拉弓别手抖》9.6.1

[微信运行包](wechat-minigame/) 将首页、追月和战报的游戏名称统一为「拉弓别手抖」。本地自动存档，只有玩家主动选择保存时才将战报写入相册。使用微信开发者工具按小游戏项目导入该目录，使用自己的测试配置。仓库不包含开发者账号配置，版本号不代表微信审核或上架状态。

## 权利与来源

此前按 MIT 发布的代码仍适用[原许可](LICENSE-MIT.txt)，参见 [7.0.1 快照](https://github.com/loki2046-mao/kaigong/tree/e846afac77ca639ae887c7d90fdb43bc48b129cf)。字体见 [Ma Shan Zheng](fonts/OFL-MaShanZheng.txt) 和 [霞鹜文楷](fonts/OFL-LXGWWenKai.txt)，第三方音效见[来源记录](audio/SOURCES.md)。这些材料继续适用各自许可。

## 作者与相关作品

由[赛博小熊猫 Loki](https://hiloki.ai/about)制作与维护。用 AI 做产品、做内容，把真实制作中的修改、取舍和方法留下来。

[个人网站 · 海外](https://hiloki.ai/) · [个人网站 · 国内](https://hiloki.cn/) · [作品与制作记录](https://hiloki.ai/works) · [公众号文章](https://hiloki.ai/articles/) · [GitHub](https://github.com/loki2046-mao)
