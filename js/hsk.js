// Listes officielles du HSK 2.0 (niveaux 1 et 2, version 2012), l'examen officiel de chinois.
// « 因为……所以…… » : une seule entrée, connue quand ses deux parties le sont.
const LISTES = {
  1: '一 一点儿 七 三 上 上午 下 下午 下雨 不 不客气 东西 个 中午 中国 九 书 买 了 二 五 些 人 什么 今天 他 会 住 你 做 儿子 先生 八 六 再见 写 冷 几 出租车 分钟 前面 北京 医生 医院 十 去 叫 号 吃 同学 名字 后面 吗 听 呢 和 哪 哪儿 商店 喂 喜欢 喝 四 回 在 坐 块 多 多少 大 天气 太 女儿 她 好 妈妈 字 学习 学校 学生 家 对不起 小 小姐 少 岁 工作 年 开 很 怎么 怎么样 想 我 我们 打电话 时候 明天 星期 昨天 是 月 有 朋友 本 来 杯子 桌子 椅子 水 水果 汉语 没关系 没有 漂亮 点 热 爱 爸爸 狗 猫 现在 电影 电脑 电视 的 看 看见 睡觉 米饭 老师 能 苹果 茶 菜 衣服 认识 说 请 读 谁 谢谢 这 那 都 里 钱 飞机 饭店 高兴',
  2: '一下 一起 丈夫 上班 两 为什么 也 事情 介绍 从 件 休息 便宜 公共汽车 公司 再 准备 出 别 到 千 卖 去年 可以 可能 右边 吧 告诉 咖啡 哥哥 唱歌 因为……所以…… 外 大家 女 好吃 妹妹 妻子 姐姐 姓 孩子 它 完 宾馆 对 小时 就 左边 已经 希望 帮助 开始 弟弟 往 得 忙 快 快乐 您 意思 慢 懂 房间 手机 手表 打篮球 找 报纸 教室 新 旁边 旅游 日 早上 时间 晚上 晴 最 服务员 机场 次 正在 每 比 洗 游泳 火车站 牛奶 玩 生日 生病 男 白 百 真 眼睛 着 知道 票 离 穿 笑 第一 等 累 红 给 羊肉 考试 药 虽然……但是…… 西瓜 要 觉得 让 说话 课 贵 走 起床 跑步 路 跳舞 踢足球 身体 过 运动 近 还 进 远 送 铅笔 错 长 门 问 问题 阴 雪 零 非常 面条 题 颜色 高 鱼 鸡蛋 黑',
};
export const HSK = Object.fromEntries(Object.entries(LISTES).map(([lv, s]) => [lv, s.split(' ')]));

// Niveau HSK d'un mot de l'app (0 s'il n'est pas dans les niveaux 1 et 2) ; 这儿 compte comme 这, 一点 comme 一点儿
const LEVEL = new Map();
for (const lv of [2, 1]) for (const e of HSK[lv]) for (const p of e.split('……').filter(Boolean)) LEVEL.set(p, Number(lv));
export const hskKey = h => [h, h.replace(/儿$/, ''), `${h}儿`].find(k => LEVEL.has(k)) || null;
export const hskOf = h => LEVEL.get(hskKey(h)) || 0;
