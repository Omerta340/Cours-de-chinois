// Les mots de mesure (量词) : entre un nombre et un nom, il en faut un (一本书, 一只猫).
// Affichés sur la fiche des noms, et travaillés dans le mini-jeu « Les mots de mesure ».
import { tx } from './i18n.js';

// [mot de mesure, pinyin, ce qu'il compte, ses noms (chacun une seule fois, à son mot de mesure le plus courant)]
export const MESURES = [
  ['本', 'ben3', tx('livres, cahiers : ce qui est relié'), '书 笔记本 杂志 词典 小说 日记 护照 教材 著作'],
  ['张', 'zhang1', tx('choses plates : papier, table, lit, photo'), '票 桌子 床 照片 地图 纸 信用卡 登机牌 名片 脸 嘴 试卷 发票 支票 表格 光盘 收据'],
  ['件', 'jian4', tx('vêtements du haut, cadeaux, affaires'), '衣服 衬衫 外套 毛衣 礼物 行李 事情 家具 乐器 羽绒服 旗袍 玩具 作品'],
  ['条', 'tiao2', tx('choses longues et souples : pantalon, poisson, rue, rivière'), '裤子 裙子 鱼 路 街 街道 河 毛巾 围巾 短信 消息 新闻 信息 龙 项链 腿 船 牛仔裤 蛇 绳子 规定 尾巴 胡同 被子 彩虹'],
  ['只', 'zhi1', tx('petits animaux, et un objet d’une paire'), '猫 狗 鸟 鸡 羊 兔子 猴子 熊猫 老虎 老鼠 蝴蝶 狮子 蜜蜂 昆虫 烤鸭 动物'],
  ['头', 'tou2', tx('gros animaux de ferme, et l’éléphant'), '牛 猪 大象'],
  ['匹', 'pi3', tx('chevaux'), '马'],
  ['双', 'shuang1', tx('choses qui vont par deux'), '筷子 袜子 鞋 皮鞋 手套 眼睛 手 脚 耳朵'],
  ['杯', 'bei1', tx('boissons, servies dans un verre ou une tasse'), '水 茶 咖啡 牛奶 果汁 饮料'],
  ['瓶', 'ping2', tx('ce qui est en bouteille'), '矿泉水 啤酒 醋 酱油'],
  ['碗', 'wan3', tx('ce qu’on sert dans un bol'), '米饭 面条 汤 牛肉面 粥 炸酱面 云吞面 卤肉饭 油泼面'],
  ['盘', 'pan2', tx('ce qu’on sert dans une assiette'), '饺子 菜 回锅肉 白切鸡 叉烧 地三鲜 大盘鸡'],
  ['辆', 'liang4', tx('véhicules à roues'), '自行车 出租车 公共汽车 卡车 摩托车 救护车'],
  ['架', 'jia4', tx('avions, et grands instruments sur pieds'), '飞机'],
  ['台', 'tai2', tx('machines et appareils'), '电脑 电视 空调 冰箱 照相机 机器'],
  ['部', 'bu4', tx('films, séries et téléphones'), '手机 电影 电话 动画片'],
  ['把', 'ba3', tx('ce qu’on tient par une poignée'), '椅子 雨伞 伞 钥匙 刀 剪刀 勺子 扇子 梳子 锁 尺子 叉子'],
  ['支', 'zhi1', tx('choses fines et raides : stylo, crayon'), '铅笔 牙膏'],
  ['根', 'gen1', tx('choses fines et longues : cheveu, banane'), '香蕉 头发 骨头 蜡烛 香肠 火柴'],
  ['首', 'shou3', tx('chansons et poèmes'), '诗'],
  ['家', 'jia1', tx('commerces et entreprises'), '公司 商店 饭店 银行 超市 宾馆 酒店 餐厅 药店 电影院 报社 酒吧 工厂 企业 邮局'],
  ['所', 'suo3', tx('écoles et hôpitaux'), '学校 医院 大学 幼儿园'],
  ['座', 'zuo4', tx('grandes choses qui ne bougent pas : montagne, pont, ville'), '山 城市 桥 楼 塔 寺庙 宫殿 博物馆 图书馆 岛屿 城堡'],
  ['间', 'jian1', tx('pièces'), '房间 教室 厨房 办公室 卧室 客厅 屋子 宿舍 试衣间 卫生间'],
  ['棵', 'ke1', tx('arbres et plantes'), '树 草 竹子 植物'],
  ['朵', 'duo3', tx('fleurs et nuages'), '花 云'],
  ['颗', 'ke1', tx('petites choses rondes'), '星星 葡萄 花生 牙 牙齿 糖 心 珍珠 种子 钻石'],
  ['块', 'kuai4', tx('morceaux'), '蛋糕 面包 豆腐 巧克力 手表 石头 饼干 橡皮 牛肉 羊肉 猪肉 肥皂 布 玻璃 木头 黑板 地毯'],
  ['片', 'pian4', tx('tranches, feuilles, grandes étendues'), '叶子 森林 沙漠 土地 海洋 沙滩'],
  ['列', 'lie4', tx('trains entiers'), '火车 列车'],
  ['面', 'mian4', tx('choses plates et dressées : miroir, drapeau, mur'), '镜子 墙'],
  ['顶', 'ding3', tx('chapeaux'), '帽子 帐篷'],
  ['盏', 'zhan3', tx('lampes'), '灯 灯笼'],
  ['封', 'feng1', tx('lettres et e-mails'), '电子邮件'],
  ['份', 'fen4', tx('portions, exemplaires, documents'), '工作 报纸 材料 合同 作业 文件 报告 传真 菜单 资料 简历 计划'],
  ['顿', 'dun4', tx('repas'), '早饭 午饭 晚饭'],
  ['节', 'jie2', tx('heures de cours'), '课'],
  ['门', 'men2', tx('matières et savoirs'), '语言 专业 技术 艺术 科学 学问'],
  ['场', 'chang3', tx('évènements : match, spectacle, pluie'), '比赛 演出 考试 雪 会议 战争 表演 聚会 婚礼 讲座 地震'],
  ['篇', 'pian1', tx('textes'), '文章 论文 作文 报道'],
  ['幅', 'fu2', tx('tableaux'), '画'],
  ['位', 'wei4', tx('personnes, avec respect'), '老师 医生 客人 先生 小姐 经理 教授 顾客 作家 律师 校长 大夫 博士 阿姨 叔叔 专家 女士 总裁 老板 冠军 模特 领导 嘉宾 作者 观众'],
  ['名', 'ming2', tx('personnes, par leur métier ou leur rôle'), '学生 护士 警察 士兵 志愿者 工程师 服务员 售货员 员工 记者 司机 演员 导游 教练'],
  ['个', 'ge5', tx('presque tout le reste : en cas de doute, 个'), '人 充电宝 充电器 包裹 馒头 土豆 桔子 工具 戒指 零件 角色 公主 姑娘 国王 王子 英雄 敌人 传说 神话 秘密 奇迹 概念 借口 结论 特征 细节 现象 原则 优点 缺点 项目 步骤 话题 愿望 池塘 朋友 孩子 同学 同事 邻居 男人 女人 儿子 女儿 哥哥 姐姐 弟弟 妹妹 儿童 小伙子 苹果 鸡蛋 西瓜 包子 肉夹馍 蛋挞 菠萝包 西红柿 问题 国家 名字 杯子 盘子 瓶子 盒子 包 钱包 行李箱 信封 塑料袋 垃圾桶 地方 星期 月 字 词语 句子 故事 机会 办法 梦 习惯 爱好 节日 季节 公园 广场 机场 市场 笑话 号码 密码 地址 答案 错误 标准 方法 任务 目的 条件 结果 重点 主意 理想 民族 社会 世界 节目 游戏 网站 座位 入口 路口 加油站 动作 厕所 洗手间 冬天 夏天 春天 秋天'],
];

// Ces noms acceptent aussi ces mots de mesure (parfois avec un autre sens) : jamais proposés comme mauvaise réponse
const AUSSI = {
  本: '画', 张: '地毯 画 报纸 菜单 嘴', 件: '工作', 条: '狗 毛巾 意见', 只: '眼睛 手 脚 耳朵 袜子 鞋 皮鞋 手套 猪 牛 船 行李箱 手表', 头: '狮子 熊猫 羊', 双: '翅膀', 杯: '啤酒 矿泉水',
  瓶: '水 牛奶 果汁 饮料 茶 咖啡', 碗: '水 茶 饺子 豆腐 菜 粥', 盘: '水果 面条 米饭 鱼 烤鸭 油泼面 炸酱面', 辆: '火车', 架: '照相机', 台: '手机 电话 演出', 部: '小说 作品 照相机 机器 词典 著作 法律', 把: '尺子 手 花 草 糖 头发 铅笔',
  支: '蜡烛 花 舞蹈', 根: '铅笔 绳子 尾巴 竹子 项链 草 尺子', 家: '医院 工厂 博物馆 图书馆 网站 幼儿园', 所: '图书馆 办公室', 座: '工厂 公园 机场 学校 医院 大学 图书馆 酒店 宾馆 电影院 商店', 间: '商店 宿舍 厕所 洗手间 公司 餐厅 药店 酒店 饭店',
  棵: '花 牙', 颗: '巧克力 石头 葡萄 鸡蛋 橡皮 西红柿 树', 块: '骨头 地图 西瓜 糖 土地 毛巾 肥皂 草 纸 菜', 片: '面包 山 楼 城市 药 饼干 云 树 花 草 牛肉 西红柿 竹子 光盘 羊肉 豆腐 纸 玻璃 雪 地方 心 巧克力', 盏: '茶',
  份: '水 茶 咖啡 牛奶 果汁 饮料 葡萄 香蕉 礼物 早饭 午饭 晚饭 杂志 饺子 菜 米饭 面条 试卷 表格 牛肉 蛋糕 回锅肉 白切鸡 叉烧 地三鲜 大盘鸡 卤肉饭 云吞面 牛肉面 烤鸭 豆腐 水果 心 小吃 论文 护照 作文 汤 炸酱面 油泼面 合同 简历 信用卡 菠萝包 蛋挞 包子 肉夹馍 答案', 门: '课 生意 考试 婚礼', 场: '电影 梦 游戏 演出 动画片 战争', 篇: '日记 小说 报告 新闻 故事 作业', 幅: '地图 照片 作品 布',
  位: '学生 护士 警察 士兵 志愿者 工程师 服务员 售货员 员工 记者 司机 演员 导游 教练 朋友 同学 同事 邻居 女人 男人', 名: '老师 医生 经理 教授 顾客 作家 律师 校长 大夫 博士 专家 领导 嘉宾 作者 观众 儿童 同学 同事 孩子', 节: '香肠',
};

const COMPTE = new Map(MESURES.flatMap(m => m[3].split(' ').map(n => [n, m])));
// Le mot de mesure d'un nom : { c, py, usage, zh: « une unité de ce nom » (一本书), zhPy }, ou null
export function mesureDe(w) {
  const m = COMPTE.get(w.hanzi);
  if (!m) return null;
  const [c, py, usage] = m;
  return { c, py, usage, zh: '一' + c + w.hanzi, zhPy: `yi${/4$/.test(py) || c === '个' ? 2 : 4}|${py}|${w.py}` };
}
// Les mauvaises réponses possibles : des choses à manger ou des plantes ne se mélangent qu'avec les mots de mesure d'objets, et l'inverse
const OBJETS = '本张件条只头辆架台部支首家座间顶封幅双', NATURE = '杯瓶碗盘根颗朵棵块片把';
export const piegesDe = w => {
  const c = COMPTE.get(w.hanzi)[0];
  return [...OBJETS, ...(NATURE.includes(c) ? '' : NATURE)].filter(x => x !== c && !AUSSI[x]?.split(' ').includes(w.hanzi));
};
