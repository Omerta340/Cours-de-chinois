// Jeu de rôle « Une journée en Chine » : dix scènes, de l'hôtel le matin au retour à l'hôtel le soir.
// Chaque scène est un petit arbre de répliques :
//   say    : réplique du personnage [caractères, pinyin, français]
//   note   : remarque culturelle (facultative)
//   choices: réponses proposées. go = scène suivante ; oops = réponse maladroite (le personnage
//            réagit avec reply, une explication s'affiche, et on peut réessayer).
//   end    : dernière réplique de la scène.
// Les textes sont écrits en français ; dans une autre langue, ils sont remplacés par leur traduction (voir js/i18n.js).
import { tx, isFr } from './i18n.js';

export const SCENES = [
  {
    id: 'hotel', time: '8 h', title: 'À l’hôtel', zh: '酒店', py: 'jiu3 dian4', decor: 'hotel', sky: 'matin',
    npc: { e: 'receptionniste', zh: '前台', py: 'qian2 tai2', fr: 'la réceptionniste' },
    intro: 'Vous vous réveillez à Pékin. Avant de sortir, vous passez à l’accueil de l’hôtel.',
    nodes: {
      start: {
        say: ['早上好！', 'zao3 shang5 hao3!', 'Bonjour ! (le matin)'],
        choices: [
          { h: '早上好！', py: 'zao3 shang5 hao3!', fr: 'Bonjour !', go: 'besoin' },
          { h: '晚安！', py: 'wan3 an1!', fr: 'Bonne nuit !', reply: ['晚安？现在是早上！', 'wan3 an1?|xian4 zai4|shi4|zao3 shang5!', 'Bonne nuit ? Mais c’est le matin !'], oops: '晚安 se dit le soir, avant d’aller dormir. Le matin, on dit 早上好.' },
        ],
      },
      besoin: {
        say: ['请问，您需要什么？', 'qing3 wen4,|nin2|xu1 yao4|shen2 me5?', 'Que puis-je faire pour vous ?'],
        note: '您 est la forme polie de 你 (« vous » au lieu de « tu »).',
        choices: [
          { h: '请问，早饭在哪儿？', py: 'qing3 wen4,|zao3 fan4|zai4|nar3?', fr: 'Où est le petit-déjeuner, s’il vous plaît ?', go: 'petitdej' },
          { h: '请问，地铁站在哪儿？', py: 'qing3 wen4,|di4 tie3 zhan4|zai4|nar3?', fr: 'Où est la station de métro, s’il vous plaît ?', go: 'metro' },
          { h: '我需要一只猫。', py: 'wo3|xu1 yao4|yi4|zhi1|mao1.', fr: 'J’ai besoin d’un chat.', reply: ['一只猫？对不起，我们没有猫。', 'yi4|zhi1|mao1?|dui4 bu5 qi3,|wo3 men5|mei2 you3|mao1.', 'Un chat ? Désolée, nous n’avons pas de chat.'], oops: 'Drôle, mais inattendu à l’accueil ! Pour demander où se trouve quelque chose : … 在哪儿？' },
        ],
      },
      petitdej: {
        say: ['早饭在二楼，七点到十点。', 'zao3 fan4|zai4|er4 lou2,|qi1 dian3|dao4|shi2 dian3.', 'Le petit-déjeuner est au premier étage, de 7 h à 10 h.'],
        note: 'En Chine, le rez-de-chaussée est le « premier étage » (一楼) : 二楼 correspond donc à notre premier étage.',
        choices: [
          { h: '太好了，谢谢！', py: 'tai4|hao3|le5,|xie4 xie5!', fr: 'Parfait, merci !', go: 'fin' },
          { h: '谢谢您！', py: 'xie4 xie5|nin2!', fr: 'Merci beaucoup !', go: 'fin' },
        ],
      },
      metro: {
        say: ['地铁站很近，出门往左走。', 'di4 tie3 zhan4|hen3|jin4,|chu1 men2|wang3|zuo3|zou3.', 'La station est tout près : en sortant, allez à gauche.'],
        choices: [
          { h: '往左走，谢谢您！', py: 'wang3|zuo3|zou3,|xie4 xie5|nin2!', fr: 'À gauche, merci beaucoup !', go: 'fin' },
          { h: '往右走？', py: 'wang3|you4|zou3?', fr: 'À droite ?', reply: ['不是右，是左！', 'bu2|shi4|you4,|shi4|zuo3!', 'Pas à droite, à gauche !'], oops: 'Elle a dit 左 (zuǒ) : à gauche. 右 (yòu), c’est à droite.' },
        ],
      },
      fin: { say: ['不客气！祝您今天愉快！', 'bu2|ke4 qi5!|zhu4|nin2|jin1 tian1|yu2 kuai4!', 'Je vous en prie ! Bonne journée !'], end: true },
    },
  },
  {
    id: 'marche', time: '10 h', title: 'Au marché', zh: '市场', py: 'shi4 chang3', decor: 'panier', sky: 'matin',
    npc: { e: 'marchand', zh: '老板', py: 'lao3 ban3', fr: 'le marchand de fruits' },
    intro: 'Petite faim : vous vous arrêtez devant un étal de fruits.',
    nodes: {
      start: {
        say: ['你好！要什么？', 'ni3 hao3!|yao4|shen2 me5?', 'Bonjour ! Qu’est-ce qu’il vous faut ?'],
        choices: [
          { h: '我要苹果。', py: 'wo3|yao4|ping2 guo3.', fr: 'Je voudrais des pommes.', go: 'pommes' },
          { h: '我要香蕉。', py: 'wo3|yao4|xiang1 jiao1.', fr: 'Je voudrais des bananes.', go: 'bananes' },
          { h: '我要一辆车。', py: 'wo3|yao4|yi2|liang4|che1.', fr: 'Je voudrais une voiture.', reply: ['车？这里是水果店！', 'che1?|zhe4 li5|shi4|shui3 guo3 dian4!', 'Une voiture ? Ici, on vend des fruits !'], oops: 'Au marché, demandez des fruits : 苹果 (pommes), 香蕉 (bananes)…' },
        ],
      },
      pommes: {
        say: ['苹果三块钱一斤。要几斤？', 'ping2 guo3|san1|kuai4|qian2|yi4|jin1.|yao4|ji3|jin1?', 'Les pommes sont à 3 yuans la livre. Combien de livres ?'],
        note: 'Sur les marchés, on compte en 斤 (jīn), la livre chinoise : 500 grammes.',
        choices: [
          { h: '两斤。', py: 'liang3|jin1.', fr: 'Deux livres.', go: 'payer6' },
          { h: '太贵了！便宜一点吧。', py: 'tai4|gui4|le5!|pian2 yi5|yi4 dian3|ba5.', fr: 'Trop cher ! Faites-moi un petit prix.', go: 'marchander' },
        ],
      },
      marchander: {
        say: ['好吧，两块五一斤。', 'hao3|ba5,|liang3|kuai4|wu3|yi4|jin1.', 'Bon, d’accord : 2,50 yuans la livre.'],
        note: 'Marchander est courant sur les marchés, beaucoup moins dans les magasins.',
        choices: [
          { h: '好，我要两斤。', py: 'hao3,|wo3|yao4|liang3|jin1.', fr: 'D’accord, j’en prends deux livres.', go: 'payer5' },
        ],
      },
      bananes: {
        say: ['香蕉五块钱一把。', 'xiang1 jiao1|wu3|kuai4|qian2|yi4|ba3.', 'Les bananes : 5 yuans le régime.'],
        choices: [
          { h: '我要一把。', py: 'wo3|yao4|yi4|ba3.', fr: 'J’en prends un régime.', go: 'payer5' },
          { h: '有没有苹果？', py: 'you3 mei2 you3|ping2 guo3?', fr: 'Vous avez des pommes ?', go: 'pommes' },
        ],
      },
      payer6: {
        say: ['一共六块。', 'yi2 gong4|liu4|kuai4.', 'Ça fait 6 yuans en tout.'],
        choices: [
          { h: '给你六块。', py: 'gei3|ni3|liu4|kuai4.', fr: 'Voici 6 yuans.', go: 'fin' },
          { h: '我可以用手机付吗？', py: 'wo3|ke3 yi3|yong4|shou3 ji1|fu4|ma5?', fr: 'Je peux payer avec mon téléphone ?', go: 'telephone' },
          { h: '给你九块。', py: 'gei3|ni3|jiu3|kuai4.', fr: 'Voici 9 yuans.', reply: ['九块？不对，是六块。', 'jiu3|kuai4?|bu2|dui4,|shi4|liu4|kuai4.', 'Neuf ? Non, c’est six.'], oops: 'Il a dit 六 (liù) : six. 九 (jiǔ), c’est neuf.' },
        ],
      },
      payer5: {
        say: ['一共五块。', 'yi2 gong4|wu3|kuai4.', 'Ça fait 5 yuans en tout.'],
        choices: [
          { h: '给你五块。', py: 'gei3|ni3|wu3|kuai4.', fr: 'Voici 5 yuans.', go: 'fin' },
          { h: '我可以用手机付吗？', py: 'wo3|ke3 yi3|yong4|shou3 ji1|fu4|ma5?', fr: 'Je peux payer avec mon téléphone ?', go: 'telephone' },
        ],
      },
      telephone: {
        say: ['可以，扫这里。', 'ke3 yi3,|sao3|zhe4 li5.', 'Bien sûr, scannez ici.'],
        note: 'En Chine, presque tout se paie en scannant un QR code avec son téléphone, même au marché.',
        choices: [
          { h: '好的，谢谢！', py: 'hao3 de5,|xie4 xie5!', fr: 'D’accord, merci !', go: 'fin' },
        ],
      },
      fin: { say: ['谢谢！慢走！', 'xie4 xie5!|man4|zou3!', 'Merci ! Bonne journée !'], note: '慢走 (« marchez lentement ») : la formule pour saluer un client qui s’en va.', end: true },
    },
  },
  {
    id: 'pharmacie', time: '11 h', title: 'À la pharmacie', zh: '药店', py: 'yao4 dian4', decor: 'pharmacie', sky: 'matin',
    npc: { e: 'pharmacienne', zh: '药剂师', py: 'yao4 ji4 shi1', fr: 'la pharmacienne' },
    intro: 'Le vent de Pékin vous a donné mal à la tête. Vous entrez dans une pharmacie.',
    nodes: {
      start: {
        say: ['你好！你怎么了？', 'ni3 hao3!|ni3|zen3 me5|le5?', 'Bonjour ! Qu’est-ce qui ne va pas ?'],
        choices: [
          { h: '我头疼。', py: 'wo3|tou2|teng2.', fr: 'J’ai mal à la tête.', go: 'fievre' },
          { h: '我感冒了。', py: 'wo3|gan3 mao4|le5.', fr: 'J’ai un rhume.', go: 'fievre' },
          { h: '我很饿。', py: 'wo3|hen3|e4.', fr: 'J’ai très faim.', reply: ['饿？这里是药店，不是饭馆！', 'e4?|zhe4 li5|shi4|yao4 dian4,|bu2|shi4|fan4 guan3!', 'Faim ? Ici, c’est une pharmacie, pas un restaurant !'], oops: '饿 (è), c’est avoir faim. Pour dire que vous avez mal à la tête : 我头疼 (wǒ tóuténg).' },
        ],
      },
      fievre: {
        say: ['发烧吗？', 'fa1 shao1|ma5?', 'Vous avez de la fièvre ?'],
        note: '疼 (téng) = avoir mal. Partie du corps + 疼 : 头疼 (mal à la tête), 肚子疼 (mal au ventre)…',
        choices: [
          { h: '不发烧。', py: 'bu4|fa1 shao1.', fr: 'Pas de fièvre.', go: 'medoc' },
          { h: '有一点儿。', py: 'you3|yi4 dianr3.', fr: 'Un peu.', go: 'medoc' },
        ],
      },
      medoc: {
        say: ['这个药一天三次，一次两片。', 'zhe4 ge5|yao4|yi4|tian1|san1|ci4,|yi2|ci4|liang3|pian4.', 'Ce médicament : trois fois par jour, deux comprimés à chaque fois.'],
        note: '次 (cì) = fois ; 片 (piàn) = comprimé. 一天三次 se lit « un jour, trois fois ».',
        choices: [
          { h: '一天三次，好的。', py: 'yi4|tian1|san1|ci4,|hao3 de5.', fr: 'Trois fois par jour, d’accord.', go: 'prix' },
          { h: '一天三十次？', py: 'yi4|tian1|san1 shi2|ci4?', fr: 'Trente fois par jour ?', reply: ['不是三十，是三！', 'bu2|shi4|san1 shi2,|shi4|san1!', 'Pas trente, trois !'], oops: '三 (sān) = 3 ; 三十 (sānshí) = 30. Écoutez bien la fin du nombre.' },
        ],
      },
      prix: {
        say: ['一共二十八块。', 'yi2 gong4|er4 shi2 ba1|kuai4.', 'Ça fait 28 yuans en tout.'],
        choices: [
          { h: '可以用支付宝吗？', py: 'ke3 yi3|yong4|Zhi1 fu4 bao3|ma5?', fr: 'Je peux payer avec Alipay ?', go: 'alipay' },
          { h: '给你钱。', py: 'gei3|ni3|qian2.', fr: 'Voici l’argent.', go: 'fin' },
        ],
      },
      alipay: {
        say: ['可以，扫这里。', 'ke3 yi3,|sao3|zhe4 li5.', 'Oui, scannez ici.'],
        note: 'En Chine, presque tout se paie avec le téléphone : on scanne un code QR (扫码, sǎo mǎ).',
        choices: [
          { h: '好的，谢谢！', py: 'hao3 de5,|xie4 xie5!', fr: 'D’accord, merci !', go: 'fin' },
        ],
      },
      fin: { say: ['多喝水，多休息！', 'duo1|he1|shui3,|duo1|xiu1 xi5!', 'Buvez beaucoup d’eau et reposez-vous !'], end: true },
    },
  },
  {
    id: 'restaurant', time: '12 h', title: 'Au restaurant', zh: '餐厅', py: 'can1 ting1', decor: 'nouilles', sky: 'midi',
    npc: { e: 'serveur', zh: '服务员', py: 'fu2 wu4 yuan2', fr: 'le serveur' },
    intro: 'Midi : une bonne odeur sort d’un petit restaurant. Vous entrez.',
    nodes: {
      start: {
        say: ['欢迎光临！几位？', 'huan1 ying2|guang1 lin2!|ji3|wei4?', 'Bienvenue ! Combien de personnes ?'],
        note: '位 (wèi) est la façon polie de compter les personnes.',
        choices: [
          { h: '一位。', py: 'yi2|wei4.', fr: 'Une personne.', go: 'menu' },
          { h: '两位。', py: 'liang3|wei4.', fr: 'Deux personnes.', go: 'menu' },
          { h: '我是法国人。', py: 'wo3|shi4|Fa3 guo2 ren2.', fr: 'Je suis français.', reply: ['欢迎！请问，几位？', 'huan1 ying2!|qing3 wen4,|ji3|wei4?', 'Bienvenue ! Mais… vous êtes combien ?'], oops: '几位？ demande combien vous êtes. Répondez avec un nombre suivi de 位.' },
        ],
      },
      menu: {
        say: ['请坐。您想吃什么？', 'qing3|zuo4.|nin2|xiang3|chi1|shen2 me5?', 'Asseyez-vous. Que voulez-vous manger ?'],
        choices: [
          { h: '我想吃饺子。', py: 'wo3|xiang3|chi1|jiao3 zi5.', fr: 'Je voudrais des raviolis.', go: 'raviolis' },
          { h: '我想吃面条。', py: 'wo3|xiang3|chi1|mian4 tiao2.', fr: 'Je voudrais des nouilles.', go: 'nouilles' },
          { h: '我想吃菜单。', py: 'wo3|xiang3|chi1|cai4 dan1.', fr: 'Je voudrais manger le menu.', reply: ['吃菜单？哈哈，菜单不能吃！', 'chi1|cai4 dan1?|ha1 ha1,|cai4 dan1|bu4|neng2|chi1!', 'Manger le menu ? Ha ha, le menu ne se mange pas !'], oops: '菜单 (càidān), c’est la carte. Choisissez plutôt un plat : 饺子, 面条…' },
        ],
      },
      raviolis: {
        say: ['要几个？十个还是二十个？', 'yao4|ji3|ge4?|shi2|ge4|hai2 shi5|er4 shi2|ge4?', 'Combien ? Dix ou vingt ?'],
        choices: [
          { h: '十个，谢谢。', py: 'shi2|ge4,|xie4 xie5.', fr: 'Dix, merci.', go: 'boisson' },
          { h: '二十个！我很饿。', py: 'er4 shi2|ge4!|wo3|hen3|e4.', fr: 'Vingt ! J’ai très faim.', go: 'boisson' },
        ],
      },
      nouilles: {
        say: ['要辣的还是不辣的？', 'yao4|la4 de5|hai2 shi5|bu2 la4 de5?', 'Épicées ou pas épicées ?'],
        choices: [
          { h: '不要太辣。', py: 'bu2|yao4|tai4|la4.', fr: 'Pas trop épicées.', go: 'boisson' },
          { h: '越辣越好！', py: 'yue4|la4|yue4|hao3!', fr: 'Le plus épicé possible !', go: 'boisson' },
        ],
      },
      boisson: {
        say: ['喝什么？茶还是啤酒？', 'he1|shen2 me5?|cha2|hai2 shi5|pi2 jiu3?', 'Et à boire ? Du thé ou de la bière ?'],
        choices: [
          { h: '一杯茶。', py: 'yi4|bei1|cha2.', fr: 'Un thé.', go: 'servi' },
          { h: '一瓶啤酒。', py: 'yi4|ping2|pi2 jiu3.', fr: 'Une bière.', go: 'servi' },
          { h: '一杯水就好。', py: 'yi4|bei1|shui3|jiu4|hao3.', fr: 'Juste un verre d’eau.', go: 'servi' },
        ],
      },
      servi: {
        say: ['您的菜来了。请慢用！', 'nin2 de5|cai4|lai2|le5.|qing3|man4|yong4!', 'Voici votre plat. Bon appétit !'],
        choices: [
          { h: '谢谢！很好吃！', py: 'xie4 xie5!|hen3|hao3 chi1!', fr: 'Merci ! C’est délicieux !', go: 'autre' },
        ],
      },
      autre: {
        say: ['还要别的吗？', 'hai2|yao4|bie2 de5|ma5?', 'Vous désirez autre chose ?'],
        choices: [
          { h: '不要了，买单！', py: 'bu2|yao4|le5,|mai3 dan1!', fr: 'Non merci, l’addition !', go: 'fin' },
          { h: '我要睡觉。', py: 'wo3|yao4|shui4 jiao4.', fr: 'Je veux dormir.', reply: ['睡觉？这里是餐厅，不是酒店！', 'shui4 jiao4?|zhe4 li5|shi4|can1 ting1,|bu2|shi4|jiu3 dian4!', 'Dormir ? Ici c’est un restaurant, pas un hôtel !'], oops: 'Pour demander l’addition, dites simplement 买单 (mǎidān).' },
        ],
      },
      fin: { say: ['一共四十五块。谢谢光临！', 'yi2 gong4|si4 shi2 wu3|kuai4.|xie4 xie5|guang1 lin2!', 'Ça fait 45 yuans. Merci de votre visite !'], note: 'En Chine, on ne laisse généralement pas de pourboire.', end: true },
    },
  },
  {
    id: 'taxi', time: '14 h', title: 'En taxi', zh: '出租车', py: 'chu1 zu1 che1', decor: 'taxi', sky: 'midi',
    npc: { e: 'chauffeur', zh: '司机', py: 'si1 ji1', fr: 'le chauffeur' },
    intro: 'Cet après-midi, visite ! Vous levez la main et un taxi s’arrête.',
    nodes: {
      start: {
        say: ['你好，去哪儿？', 'ni3 hao3,|qu4|nar3?', 'Bonjour, où allez-vous ?'],
        choices: [
          { h: '我去天安门。', py: 'wo3|qu4|Tian1 an1 men2.', fr: 'Je vais à Tian’anmen.', go: 'bouchons' },
          { h: '我去长城。', py: 'wo3|qu4|Chang2 cheng2.', fr: 'Je vais à la Grande Muraille.', go: 'loin' },
          { h: '我去你家。', py: 'wo3|qu4|ni3|jia1.', fr: 'Je vais chez vous.', reply: ['我家？不行不行！', 'wo3|jia1?|bu4|xing2|bu4|xing2!', 'Chez moi ? Ah non, pas question !'], oops: 'Donnez plutôt un lieu de la ville : 天安门, 长城…' },
        ],
      },
      loin: {
        say: ['长城很远，要两个小时。可以吗？', 'Chang2 cheng2|hen3|yuan3,|yao4|liang3|ge4|xiao3 shi2.|ke3 yi3|ma5?', 'La Grande Muraille, c’est loin : il faut deux heures. Ça vous va ?'],
        choices: [
          { h: '没问题，走吧！', py: 'mei2|wen4 ti2,|zou3|ba5!', fr: 'Pas de problème, allons-y !', go: 'arrivee' },
          { h: '太远了，去天安门吧。', py: 'tai4|yuan3|le5,|qu4|Tian1 an1 men2|ba5.', fr: 'C’est trop loin, allons plutôt à Tian’anmen.', go: 'bouchons' },
        ],
      },
      bouchons: {
        say: ['现在堵车，有一点慢。', 'xian4 zai4|du3 che1,|you3|yi4 dian3|man4.', 'Il y a des bouchons, ça va être un peu lent.'],
        choices: [
          { h: '没关系，我不着急。', py: 'mei2|guan1 xi5,|wo3|bu4|zhao2 ji2.', fr: 'Pas grave, je ne suis pas pressé.', go: 'arrivee' },
          { h: '请开快一点！', py: 'qing3|kai1|kuai4|yi4 dian3!', fr: 'Plus vite, s’il vous plaît !', go: 'vite' },
        ],
      },
      vite: {
        say: ['我也想快，可是前面都是车！', 'wo3|ye3|xiang3|kuai4,|ke3 shi4|qian2 mian4|dou1|shi4|che1!', 'Moi aussi, je voudrais bien, mais devant c’est plein de voitures !'],
        choices: [
          { h: '好吧，没关系。', py: 'hao3|ba5,|mei2|guan1 xi5.', fr: 'Bon, tant pis.', go: 'arrivee' },
        ],
      },
      arrivee: {
        say: ['到了！一共五十块。', 'dao4|le5!|yi2 gong4|wu3 shi2|kuai4.', 'Nous y sommes ! Ça fait 50 yuans.'],
        choices: [
          { h: '给你五十块。谢谢！', py: 'gei3|ni3|wu3 shi2|kuai4.|xie4 xie5!', fr: 'Voici 50 yuans. Merci !', go: 'fin' },
          { h: '给你十五块。', py: 'gei3|ni3|shi2 wu3|kuai4.', fr: 'Voici 15 yuans.', reply: ['十五？不对，是五十！', 'shi2 wu3?|bu2|dui4,|shi4|wu3 shi2!', 'Quinze ? Non, c’est cinquante !'], oops: '五十 = 5 × 10 = 50. 十五 = 10 + 5 = 15. L’ordre change tout !' },
        ],
      },
      fin: { say: ['谢谢！再见！', 'xie4 xie5!|zai4 jian4!', 'Merci ! Au revoir !'], end: true },
    },
  },
  {
    id: 'vetements', time: '15 h', title: 'Au magasin de vêtements', zh: '服装店', py: 'fu2 zhuang1 dian4', decor: 'vetements', sky: 'apresmidi',
    npc: { e: 'vendeuse', zh: '售货员', py: 'shou4 huo4 yuan2', fr: 'la vendeuse' },
    intro: 'En sortant du taxi, une vitrine pleine de couleurs attire votre regard.',
    nodes: {
      start: {
        say: ['欢迎光临！随便看看！', 'huan1 ying2|guang1 lin2!|sui2 bian4|kan4 kan5!', 'Bienvenue ! Regardez tranquillement !'],
        note: '欢迎光临 (« bienvenue ») : la formule d’accueil de presque tous les magasins et restaurants.',
        choices: [
          { h: '这件衣服多少钱？', py: 'zhe4|jian4|yi1 fu5|duo1 shao5|qian2?', fr: 'Combien coûte ce vêtement ?', go: 'prix' },
          { h: '我只是看看。', py: 'wo3|zhi3 shi4|kan4 kan5.', fr: 'Je regarde seulement.', go: 'regarder' },
          { h: '我要一碗面。', py: 'wo3|yao4|yi4|wan3|mian4.', fr: 'Je voudrais un bol de nouilles.', reply: ['面？这里是服装店！', 'mian4?|zhe4 li5|shi4|fu2 zhuang1 dian4!', 'Des nouilles ? Ici, on vend des vêtements !'], oops: 'Dans un magasin de vêtements, demandez plutôt le prix : 多少钱 (duōshao qián).' },
        ],
      },
      regarder: {
        say: ['好的。这件红色的很漂亮！', 'hao3 de5.|zhe4|jian4|hong2 se4|de5|hen3|piao4 liang5!', 'D’accord. Celui-ci, en rouge, est très joli !'],
        note: '件 (jiàn) sert à compter les vêtements : 一件衣服, « un vêtement ».',
        choices: [
          { h: '多少钱？', py: 'duo1 shao5|qian2?', fr: 'Combien ?', go: 'prix' },
        ],
      },
      prix: {
        say: ['三百块。', 'san1|bai3|kuai4.', '300 yuans.'],
        choices: [
          { h: '太贵了！便宜一点吧。', py: 'tai4|gui4|le5!|pian2 yi5|yi4 dian3|ba5.', fr: 'Trop cher ! Faites-moi un petit prix.', go: 'remise' },
          { h: '可以试试吗？', py: 'ke3 yi3|shi4 shi5|ma5?', fr: 'Je peux l’essayer ?', go: 'essayer' },
        ],
      },
      remise: {
        say: ['两百六十块，可以吗？', 'liang3|bai3|liu4 shi2|kuai4,|ke3 yi3|ma5?', '260 yuans, ça vous va ?'],
        choices: [
          { h: '好，我买了！', py: 'hao3,|wo3|mai3|le5!', fr: 'D’accord, je le prends !', go: 'fin' },
          { h: '可以试试吗？', py: 'ke3 yi3|shi4 shi5|ma5?', fr: 'Je peux l’essayer ?', go: 'essayer' },
        ],
      },
      essayer: {
        say: ['可以，试衣间在那儿。', 'ke3 yi3,|shi4 yi1 jian1|zai4|nar4.', 'Bien sûr, la cabine d’essayage est là-bas.'],
        note: '那儿 (nàr) = là-bas ; 哪儿 (nǎr) = où ? Seul le ton change !',
        choices: [
          { h: '有大一点的吗？', py: 'you3|da4|yi4 dian3|de5|ma5?', fr: 'Vous l’avez un peu plus grand ?', go: 'taille' },
          { h: '很合适，我买了！', py: 'hen3|he2 shi4,|wo3|mai3|le5!', fr: 'Il me va très bien, je le prends !', go: 'fin' },
        ],
      },
      taille: {
        say: ['有，给你。', 'you3,|gei3|ni3.', 'Oui, voici.'],
        choices: [
          { h: '很合适，我买了！', py: 'hen3|he2 shi4,|wo3|mai3|le5!', fr: 'Il me va très bien, je le prends !', go: 'fin' },
        ],
      },
      fin: { say: ['谢谢惠顾！', 'xie4 xie5|hui4 gu4!', 'Merci de votre visite !'], end: true },
    },
  },
  {
    id: 'the', time: '16 h', title: 'Au salon de thé', zh: '茶馆', py: 'cha2 guan3', decor: 'the', sky: 'apresmidi',
    npc: { e: 'mamie', zh: '王奶奶', py: 'Wang2|nai3 nai5', fr: 'Mamie Wang' },
    intro: 'Une pause dans un vieux salon de thé. La patronne, Mamie Wang, vient vous servir.',
    nodes: {
      start: {
        say: ['请喝茶！这是绿茶。', 'qing3|he1|cha2!|zhe4|shi4|lv4 cha2.', 'Je vous en prie, buvez ! C’est du thé vert.'],
        choices: [
          { h: '谢谢，很好喝！', py: 'xie4 xie5,|hen3|hao3 he1!', fr: 'Merci, il est très bon !', go: 'nom' },
          { h: '我不喜欢绿茶。', py: 'wo3|bu4|xi3 huan5|lv4 cha2.', fr: 'Je n’aime pas le thé vert.', go: 'fleurs' },
        ],
      },
      fleurs: {
        say: ['没关系，试试这个花茶吧！', 'mei2|guan1 xi5,|shi4 shi5|zhe4 ge5|hua1 cha2|ba5!', 'Pas grave, goûtez donc ce thé aux fleurs !'],
        choices: [
          { h: '哇，这个很好喝！', py: 'wa1,|zhe4 ge5|hen3|hao3 he1!', fr: 'Oh, celui-ci est délicieux !', go: 'nom' },
        ],
      },
      nom: {
        say: ['你叫什么名字？', 'ni3|jiao4|shen2 me5|ming2 zi5?', 'Comment vous appelez-vous ?'],
        choices: [
          { h: '我叫小龙。', py: 'wo3|jiao4|Xiao3 long2.', fr: 'Je m’appelle Xiaolong (« Petit Dragon »).', go: 'pays' },
          { h: '我叫茶。', py: 'wo3|jiao4|cha2.', fr: 'Je m’appelle Thé.', reply: ['你叫茶？真有意思！', 'ni3|jiao4|cha2?|zhen1|you3 yi4 si5!', 'Vous vous appelez « Thé » ? Très original !'], oops: '叫 + votre nom : 我叫小龙. Ici, vous avez dit « je m’appelle Thé » !' },
        ],
      },
      pays: {
        say: ['你是哪国人？', 'ni3|shi4|na3|guo2|ren2?', 'De quel pays êtes-vous ?'],
        choices: [
          { h: '我是法国人。', py: 'wo3|shi4|Fa3 guo2 ren2.', fr: 'Je suis français(e).', go: 'apprendre' },
          { h: '我是比利时人。', py: 'wo3|shi4|Bi3 li4 shi2 ren2.', fr: 'Je suis belge.', go: 'apprendre' },
          { h: '我是加拿大人。', py: 'wo3|shi4|Jia1 na2 da4 ren2.', fr: 'Je suis canadien(ne).', go: 'apprendre' },
        ],
      },
      apprendre: {
        say: ['你的中文很好！你学了多久？', 'ni3 de5|Zhong1 wen2|hen3|hao3!|ni3|xue2|le5|duo1|jiu3?', 'Votre chinois est très bon ! Vous l’apprenez depuis combien de temps ?'],
        note: 'Face à un compliment, on répond modestement : 哪里哪里 (« où ça, où ça ? »).',
        choices: [
          { h: '哪里哪里，我刚开始学。', py: 'na3 li3|na3 li3,|wo3|gang1|kai1 shi3|xue2.', fr: 'Oh, pas du tout, je viens de commencer.', go: 'fin' },
          { h: '谢谢，我学了一个月。', py: 'xie4 xie5,|wo3|xue2|le5|yi2|ge4|yue4.', fr: 'Merci, j’apprends depuis un mois.', go: 'fin' },
        ],
      },
      fin: { say: ['加油！欢迎再来！', 'jia1 you2!|huan1 ying2|zai4|lai2!', 'Courage ! Revenez quand vous voulez !'], note: '加油 (« ajouter de l’huile ») : la façon chinoise de dire « courage ! ».', end: true },
    },
  },
  {
    id: 'gare', time: '18 h', title: 'À la gare', zh: '火车站', py: 'huo3 che1 zhan4', decor: 'train', sky: 'soir',
    npc: { e: 'guichetiere', zh: '售票员', py: 'shou4 piao4 yuan2', fr: 'la guichetière' },
    intro: 'Fin d’après-midi : acheter un billet de train pour continuer le voyage.',
    nodes: {
      start: {
        say: ['你好，去哪里？', 'ni3 hao3,|qu4|na3 li3?', 'Bonjour, quelle destination ?'],
        choices: [
          { h: '我要一张去上海的票。', py: 'wo3|yao4|yi4|zhang1|qu4|Shang4 hai3|de5|piao4.', fr: 'Je voudrais un billet pour Shanghai.', go: 'quand' },
          { h: '我要一张去西安的票。', py: 'wo3|yao4|yi4|zhang1|qu4|Xi1 an1|de5|piao4.', fr: 'Je voudrais un billet pour Xi’an.', go: 'quand' },
          { h: '我要一碗面。', py: 'wo3|yao4|yi4|wan3|mian4.', fr: 'Je voudrais un bol de nouilles.', reply: ['面？这里卖票，不卖面！', 'mian4?|zhe4 li5|mai4|piao4,|bu2|mai4|mian4!', 'Des nouilles ? Ici on vend des billets, pas des nouilles !'], oops: 'Pour un billet : 一张去 + ville + 的票.' },
        ],
      },
      quand: {
        say: ['今天晚上八点的，可以吗？', 'jin1 tian1|wan3 shang5|ba1 dian3|de5,|ke3 yi3|ma5?', 'Celui de ce soir à 20 h, ça vous va ?'],
        choices: [
          { h: '可以。多少钱？', py: 'ke3 yi3.|duo1 shao5|qian2?', fr: 'D’accord. Combien ça coûte ?', go: 'prix' },
          { h: '有没有明天早上的？', py: 'you3 mei2 you3|ming2 tian1|zao3 shang5|de5?', fr: 'Vous en avez un demain matin ?', go: 'demain' },
        ],
      },
      demain: {
        say: ['有，明天早上九点的。', 'you3,|ming2 tian1|zao3 shang5|jiu3 dian3|de5.', 'Oui, il y a celui de demain, 9 h.'],
        choices: [
          { h: '好，就要这个。多少钱？', py: 'hao3,|jiu4|yao4|zhe4 ge5.|duo1 shao5|qian2?', fr: 'Bien, je prends celui-là. Combien ?', go: 'prix' },
        ],
      },
      prix: {
        say: ['五百五十块。请给我您的护照。', 'wu3 bai3|wu3 shi2|kuai4.|qing3|gei3|wo3|nin2 de5|hu4 zhao4.', '550 yuans. Votre passeport, s’il vous plaît.'],
        note: 'En Chine, il faut présenter son passeport pour acheter un billet de train.',
        choices: [
          { h: '好的，给您。', py: 'hao3 de5,|gei3|nin2.', fr: 'Bien, voici.', go: 'fin' },
          { h: '我没有钱。', py: 'wo3|mei2 you3|qian2.', fr: 'Je n’ai pas d’argent.', reply: ['没有钱？那不能买票啊！', 'mei2 you3|qian2?|na4|bu4|neng2|mai3|piao4|a5!', 'Pas d’argent ? Alors impossible d’acheter un billet !'], oops: 'Il fallait répondre 好的，给您 (« bien, voici ») en tendant le passeport.' },
        ],
      },
      fin: { say: ['这是您的票。一路平安！', 'zhe4|shi4|nin2 de5|piao4.|yi2|lu4|ping2 an1!', 'Voici votre billet. Bon voyage !'], note: '一路平安 (« la paix tout au long de la route ») : on le dit pour souhaiter bon voyage.', end: true },
    },
  },
  {
    id: 'diner', time: '20 h', title: 'Le dîner entre amis', zh: '聚餐', py: 'ju4 can1', decor: 'baguettes', sky: 'nuit',
    npc: { e: 'ami', zh: '小王', py: 'Xiao3 Wang2', fr: 'votre ami Xiao Wang' },
    intro: 'Le soir, votre ami Xiao Wang vous attend dans un restaurant animé pour dîner ensemble.',
    nodes: {
      start: {
        say: ['你来了！饿不饿？', 'ni3|lai2|le5!|e4 bu5 e4?', 'Te voilà ! Tu as faim ?'],
        note: '饿不饿 : en répétant le mot avec 不 au milieu, on pose une question (« faim ou pas faim ? »).',
        choices: [
          { h: '饿死了！', py: 'e4|si3|le5!', fr: 'Je meurs de faim !', go: 'menu' },
          { h: '有点儿饿。', py: 'you3 dianr3|e4.', fr: 'Un peu.', go: 'menu' },
          { h: '我吃饱了。', py: 'wo3|chi1|bao3|le5.', fr: 'J’ai bien mangé, je n’ai plus faim.', reply: ['吃饱了？我们还没吃呢！', 'chi1|bao3|le5?|wo3 men5|hai2|mei2|chi1|ne5!', 'Plus faim ? Mais on n’a encore rien mangé !'], oops: '我吃饱了 se dit à la fin du repas. Pour dire que vous avez faim : 饿死了 !' },
        ],
      },
      menu: {
        say: ['这是菜单。你想吃什么菜？川菜还是粤菜？', 'zhe4|shi4|cai4 dan1.|ni3|xiang3|chi1|shen2 me5|cai4?|chuan1 cai4|hai2 shi5|yue4 cai4?', 'Voici la carte. Quelle cuisine te tente ? Sichuan ou Canton ?'],
        note: '川菜, la cuisine du Sichuan, pique ; 粤菜, la cuisine de Canton, est douce et délicate.',
        choices: [
          { h: '川菜！我想吃麻婆豆腐。', py: 'chuan1 cai4!|wo3|xiang3|chi1|ma2 po2 dou4 fu5.', fr: 'Sichuan ! Je voudrais un mapo tofu.', go: 'sichuan' },
          { h: '粤菜吧，我不太能吃辣。', py: 'yue4 cai4|ba5,|wo3|bu2|tai4|neng2|chi1|la4.', fr: 'Plutôt Canton, je ne supporte pas trop le piment.', go: 'canton' },
          { h: '我想吃筷子。', py: 'wo3|xiang3|chi1|kuai4 zi5.', fr: 'Je voudrais manger des baguettes.', reply: ['吃筷子？筷子是用来吃饭的！', 'chi1|kuai4 zi5?|kuai4 zi5|shi4|yong4 lai2|chi1 fan4|de5!', 'Manger des baguettes ? Elles servent à manger !'], oops: '筷子 (kuàizi), ce sont les baguettes. Choisissez plutôt une cuisine : 川菜 ou 粤菜.' },
        ],
      },
      sichuan: {
        say: ['好！再来一个宫保鸡丁。你能吃辣吗？', 'hao3!|zai4|lai2|yi2|ge4|gong1 bao3 ji1 ding1.|ni3|neng2|chi1|la4|ma5?', 'Parfait ! On prend aussi un poulet Gongbao. Tu supportes le piment ?'],
        note: 'Au restaurant, on peut demander 微辣 (un peu épicé), 中辣 (moyen) ou 特辣 (très épicé).',
        choices: [
          { h: '能！越辣越好！', py: 'neng2!|yue4|la4|yue4|hao3!', fr: 'Oui ! Le plus épicé possible !', go: 'ganbei' },
          { h: '微辣就好。', py: 'wei1 la4|jiu4|hao3.', fr: 'Un peu épicé, ça ira.', go: 'ganbei' },
        ],
      },
      canton: {
        say: ['好，那就点白切鸡和虾饺。', 'hao3,|na4|jiu4|dian3|bai2 qie1 ji1|he2|xia1 jiao3.', 'D’accord, alors on commande du poulet blanc et des raviolis aux crevettes.'],
        note: '点菜 (diǎn cài) : commander des plats. On commande pour toute la table, et tout le monde partage.',
        choices: [
          { h: '好主意！', py: 'hao3|zhu3 yi5!', fr: 'Bonne idée !', go: 'ganbei' },
          { h: '太好了，我最喜欢虾饺！', py: 'tai4|hao3|le5,|wo3|zui4|xi3 huan5|xia1 jiao3!', fr: 'Super, j’adore les raviolis aux crevettes !', go: 'ganbei' },
        ],
      },
      ganbei: {
        say: ['菜来了！来，干杯！', 'cai4|lai2|le5!|lai2,|gan1 bei1!', 'Les plats arrivent ! Allez, santé !'],
        note: '干杯 veut dire « verre sec ». Par respect, on lève son verre un peu plus bas que celui d’une personne plus âgée.',
        choices: [
          { h: '干杯！', py: 'gan1 bei1!', fr: 'Santé !', go: 'manger' },
          { h: '我不喝酒，我喝茶。', py: 'wo3|bu4|he1|jiu3,|wo3|he1|cha2.', fr: 'Je ne bois pas d’alcool, je prends du thé.', go: 'manger' },
          { h: '慢走！', py: 'man4|zou3!', fr: 'Bonne route !', reply: ['慢走？你要走吗？我们刚开始吃！', 'man4|zou3?|ni3|yao4|zou3|ma5?|wo3 men5|gang1|kai1 shi3|chi1!', 'Bonne route ? Tu pars déjà ? On commence à peine !'], oops: '慢走 se dit à quelqu’un qui s’en va. Ici, on trinque : 干杯 !' },
        ],
      },
      manger: {
        say: ['多吃点儿！好吃吗？', 'duo1|chi1|dianr3!|hao3 chi1|ma5?', 'Mange encore un peu ! C’est bon ?'],
        note: 'Servir les autres avant soi et insister pour qu’ils reprennent : c’est la politesse à table.',
        choices: [
          { h: '太好吃了！', py: 'tai4|hao3 chi1|le5!', fr: 'C’est trop bon !', go: 'payer' },
          { h: '好吃！你也多吃点儿。', py: 'hao3 chi1!|ni3|ye3|duo1|chi1|dianr3.', fr: 'Délicieux ! Toi aussi, mange encore.', go: 'payer' },
        ],
      },
      payer: {
        say: ['服务员，买单！今天我请客。', 'fu2 wu4 yuan2,|mai3 dan1!|jin1 tian1|wo3|qing3 ke4.', 'Serveur, l’addition ! Ce soir, c’est moi qui invite.'],
        note: 'Entre amis, on se dispute souvent l’addition : chacun veut inviter. La prochaine fois, c’est l’autre qui paie.',
        choices: [
          { h: '不行，我请客！', py: 'bu4|xing2,|wo3|qing3 ke4!', fr: 'Pas question, c’est moi qui invite !', go: 'fin' },
          { h: '谢谢！下次我请你。', py: 'xie4 xie5!|xia4 ci4|wo3|qing3|ni3.', fr: 'Merci ! La prochaine fois, c’est moi qui t’invite.', go: 'fin' },
          { h: '我要买这些。', py: 'wo3|yao4|mai3|zhe4 xie1.', fr: 'Je voudrais acheter tout ça.', reply: ['买这些？这里是饭馆，不是超市！', 'mai3|zhe4 xie1?|zhe4 li5|shi4|fan4 guan3,|bu2|shi4|chao1 shi4!', 'Acheter tout ça ? C’est un restaurant ici, pas un supermarché !'], oops: 'Pour remercier, dites 谢谢 ; pour inviter à votre tour : 我请客.' },
        ],
      },
      fin: { say: ['好吧！今天吃得真开心。明天见！', 'hao3|ba5!|jin1 tian1|chi1|de5|zhen1|kai1 xin1.|ming2 tian1|jian4!', 'Bon, d’accord ! On a passé un super repas. À demain !'], end: true },
    },
  },
  {
    id: 'hotelsoir', time: '22 h', title: 'Retour à l’hôtel', zh: '回酒店', py: 'hui2 jiu3 dian4', decor: 'lune', sky: 'nuit',
    npc: { e: 'receptionniste', zh: '前台', py: 'qian2 tai2', fr: 'la réceptionniste de nuit' },
    intro: 'La journée est finie. De retour à l’hôtel, un petit souci vous attend dans la chambre…',
    nodes: {
      start: {
        say: ['晚上好！今天怎么样？', 'wan3 shang5 hao3!|jin1 tian1|zen3 me5 yang4?', 'Bonsoir ! Comment s’est passée votre journée ?'],
        choices: [
          { h: '很好，就是有点儿累。', py: 'hen3|hao3,|jiu4 shi4|you3 dianr3|lei4.', fr: 'Très bien, juste un peu fatigué.', go: 'besoin' },
          { h: '早上好！', py: 'zao3 shang5 hao3!', fr: 'Bonjour !', reply: ['早上好？现在是晚上！', 'zao3 shang5 hao3?|xian4 zai4|shi4|wan3 shang5!', 'Bonjour ? Mais c’est le soir !'], oops: 'Le soir, on dit 晚上好 (wǎnshang hǎo) : bonsoir. 早上好, c’est seulement le matin.' },
        ],
      },
      besoin: {
        say: ['有什么需要吗？', 'you3|shen2 me5|xu1 yao4|ma5?', 'Vous avez besoin de quelque chose ?'],
        choices: [
          { h: '空调坏了。', py: 'kong1 tiao2|huai4|le5.', fr: 'La climatisation est en panne.', go: 'reparer' },
          { h: '无线网密码是多少？', py: 'wu2 xian4 wang3|mi4 ma3|shi4|duo1 shao5?', fr: 'Quel est le mot de passe du wifi ?', go: 'wifi' },
        ],
      },
      reparer: {
        say: ['对不起！我马上叫人来修。', 'dui4 bu5 qi3!|wo3|ma3 shang4|jiao4|ren2|lai2|xiu1.', 'Désolée ! J’envoie tout de suite quelqu’un pour la réparer.'],
        note: '坏了 (huài le) = « c’est cassé, ça ne marche plus » : très utile en voyage !',
        choices: [
          { h: '谢谢，辛苦了！', py: 'xie4 xie5,|xin1 ku3|le5!', fr: 'Merci, et désolé pour le dérangement !', go: 'fin' },
        ],
      },
      wifi: {
        say: ['密码是八个八。', 'mi4 ma3|shi4|ba1|ge4|ba1.', 'Le mot de passe, c’est huit fois le 8.'],
        note: '8 (八, bā) est le chiffre porte-bonheur en Chine : il sonne presque comme 发 (fā), « faire fortune ».',
        choices: [
          { h: '八个八？太好记了！', py: 'ba1|ge4|ba1?|tai4|hao3|ji4|le5!', fr: 'Huit fois 8 ? Très facile à retenir !', go: 'fin' },
        ],
      },
      fin: { say: ['晚安！明天见！', 'wan3 an1!|ming2 tian1|jian4!', 'Bonne nuit ! À demain !'], note: '晚安 (« bonne nuit ») : votre journée en Chine se termine. Bravo !', end: true },
    },
  },
];

if (!isFr) for (const s of SCENES) {
  for (const k of ['time', 'title', 'intro']) s[k] = tx(s[k]);
  s.npc.fr = tx(s.npc.fr);
  for (const n of Object.values(s.nodes)) {
    n.say[2] = tx(n.say[2]);
    if (n.note) n.note = tx(n.note);
    for (const c of n.choices || []) {
      c.fr = tx(c.fr);
      if (c.reply) c.reply[2] = tx(c.reply[2]);
      if (c.oops) c.oops = tx(c.oops);
    }
  }
}
