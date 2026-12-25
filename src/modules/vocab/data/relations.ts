/* 由旧 base_v226/phone_index.html 一次性提取生成：SIM_WORDS / SYN_WORDS */

export type SimWord = { w: string; ipa: string; pos: string; cn: string }
export type SimGroup = { g: SimWord[]; tip: string }

export type SynWord = { w: string; pos: string; cn: string }
export type SynGroup = { s: SynWord[]; diff: string; ex: string }

export const SIM_GROUPS: SimGroup[] = [
  {
    "g": [
      {
        "w": "adapt",
        "ipa": "/əˈdæpt/",
        "pos": "v.",
        "cn": "适应；改编"
      },
      {
        "w": "adopt",
        "ipa": "/əˈdɑːpt/",
        "pos": "v.",
        "cn": "采纳；收养"
      },
      {
        "w": "adept",
        "ipa": "/əˈdept/",
        "pos": "adj.",
        "cn": "熟练的；内行的"
      }
    ],
    "tip": "adapt to 强调“适应”，adapt a novel 是“改编”；adopt 强调“采纳/收养”；adept 只作形容词，be adept at 表示“擅长”。"
  },
  {
    "g": [
      {
        "w": "affect",
        "ipa": "/əˈfekt/",
        "pos": "v.",
        "cn": "影响；感动"
      },
      {
        "w": "effect",
        "ipa": "/ɪˈfekt/",
        "pos": "n./v.",
        "cn": "效果，影响；实现"
      }
    ],
    "tip": "affect 一般是动词“影响”；effect 一般是名词“效果”，作动词时意为“实现/促成”。"
  },
  {
    "g": [
      {
        "w": "principal",
        "ipa": "/ˈprɪnsəpl/",
        "pos": "adj./n.",
        "cn": "主要的；校长，本金"
      },
      {
        "w": "principle",
        "ipa": "/ˈprɪnsəpl/",
        "pos": "n.",
        "cn": "原则，原理"
      }
    ],
    "tip": "principal 表“主要的/校长”（a 结尾，联想 pal 伙伴→校长）；principle 表“原则”（le 结尾，联想 rule 规则）。"
  },
  {
    "g": [
      {
        "w": "desert",
        "ipa": "/ˈdezət/",
        "pos": "n./v.",
        "cn": "沙漠；抛弃"
      },
      {
        "w": "dessert",
        "ipa": "/dɪˈzɜːt/",
        "pos": "n.",
        "cn": "甜点"
      }
    ],
    "tip": "desert 一个 s，重音在前表“沙漠”；dessert 两个 s，重音在后表“甜点”，联想“甜点要多吃一份(s)。"
  },
  {
    "g": [
      {
        "w": "personal",
        "ipa": "/ˈpɜːsənl/",
        "pos": "adj.",
        "cn": "个人的，私人的"
      },
      {
        "w": "personnel",
        "ipa": "/ˌpɜːsəˈnel/",
        "pos": "n.",
        "cn": "全体人员，人事部门"
      }
    ],
    "tip": "personal 是形容词“个人的”；personnel 是名词“人员/人事”，重音在后，末尾 -nel。"
  },
  {
    "g": [
      {
        "w": "quite",
        "ipa": "/kwaɪt/",
        "pos": "adv.",
        "cn": "相当，很"
      },
      {
        "w": "quiet",
        "ipa": "/ˈkwaɪət/",
        "pos": "adj.",
        "cn": "安静的"
      },
      {
        "w": "quit",
        "ipa": "/kwɪt/",
        "pos": "v.",
        "cn": "退出，放弃"
      }
    ],
    "tip": "quite 表程度“相当”；quiet 表“安静”（e 在中间前后呼应）；quit 短促，重音在单音节，表“退出”。"
  },
  {
    "g": [
      {
        "w": "stationary",
        "ipa": "/ˈsteɪʃənri/",
        "pos": "adj.",
        "cn": "静止的，固定的"
      },
      {
        "w": "stationery",
        "ipa": "/ˈsteɪʃənri/",
        "pos": "n.",
        "cn": "文具，信纸"
      }
    ],
    "tip": "stationary 含 “ary”（联想 stay 停留）表“静止的”；stationery 含 “ery”表“文具/信纸”。"
  },
  {
    "g": [
      {
        "w": "complement",
        "ipa": "/ˈkɒmplɪment/",
        "pos": "v./n.",
        "cn": "补充，补足（物）"
      },
      {
        "w": "compliment",
        "ipa": "/ˈkɒmplɪment/",
        "pos": "n./v.",
        "cn": "赞美，恭维"
      }
    ],
    "tip": "complement 与 complete 同源，表“补足、使完整”；compliment 含 “i”，联想“I 来称赞你”。"
  },
  {
    "g": [
      {
        "w": "conscious",
        "ipa": "/ˈkɒnʃəs/",
        "pos": "adj.",
        "cn": "有意识的，清醒的"
      },
      {
        "w": "conscience",
        "ipa": "/ˈkɒnʃəns/",
        "pos": "n.",
        "cn": "良心，道德心"
      }
    ],
    "tip": "conscious 是形容词“有意识的”；conscience 是名词“良心”，be conscious of / have a clear conscience。"
  },
  {
    "g": [
      {
        "w": "dairy",
        "ipa": "/ˈdeəri/",
        "pos": "n.",
        "cn": "奶制品，乳品厂"
      },
      {
        "w": "diary",
        "ipa": "/ˈdaɪəri/",
        "pos": "n.",
        "cn": "日记"
      }
    ],
    "tip": "dairy 中 ai 在前，表“乳制品”；diary 中 ia 表“日记”，联想“日记里有很多 i（我）”。"
  },
  {
    "g": [
      {
        "w": "later",
        "ipa": "/ˈleɪtə/",
        "pos": "adv./adj.",
        "cn": "后来；较晚的"
      },
      {
        "w": "latter",
        "ipa": "/ˈlætə/",
        "pos": "adj.",
        "cn": "后者的；后一半的"
      },
      {
        "w": "latest",
        "ipa": "/ˈleɪtɪst/",
        "pos": "adj.",
        "cn": "最新的，最近的"
      }
    ],
    "tip": "later 是 late 的比较级“更晚/后来”；latter 表“后者的”（对 the former）；latest 表“最新的”。"
  },
  {
    "g": [
      {
        "w": "moral",
        "ipa": "/ˈmɒrəl/",
        "pos": "adj./n.",
        "cn": "道德的；寓意"
      },
      {
        "w": "morale",
        "ipa": "/məˈrɑːl/",
        "pos": "n.",
        "cn": "士气，斗志"
      }
    ],
    "tip": "moral 重音在前，表“道德的/寓意”；morale 末尾加 e，重音在后，表“士气”。"
  },
  {
    "g": [
      {
        "w": "peace",
        "ipa": "/piːs/",
        "pos": "n.",
        "cn": "和平，安宁"
      },
      {
        "w": "piece",
        "ipa": "/piːs/",
        "pos": "n.",
        "cn": "一块，一件"
      }
    ],
    "tip": "两者同音。peace 含 “ea”，联想 peace 与 peaceful 和平有关；piece 表“碎片/一块”。"
  },
  {
    "g": [
      {
        "w": "weather",
        "ipa": "/ˈweðə/",
        "pos": "n.",
        "cn": "天气"
      },
      {
        "w": "whether",
        "ipa": "/ˈweðə/",
        "pos": "conj.",
        "cn": "是否"
      }
    ],
    "tip": "两者同音。weather 含 “ea”，联想天气与自然有关；whether 常与 or not 搭配，表“是否”。"
  },
  {
    "g": [
      {
        "w": "boarder",
        "ipa": "/ˈbɔːdə/",
        "pos": "n.",
        "cn": "寄宿生，房客"
      },
      {
        "w": "border",
        "ipa": "/ˈbɔːdə/",
        "pos": "n./v.",
        "cn": "边界，边境；接壤"
      }
    ],
    "tip": "boarder 含 board（食宿）表“寄宿者”；border 含 “er/or”表“边界”。"
  },
  {
    "g": [
      {
        "w": "cite",
        "ipa": "/saɪt/",
        "pos": "v.",
        "cn": "引用，引证"
      },
      {
        "w": "site",
        "ipa": "/saɪt/",
        "pos": "n.",
        "cn": "地点，场所"
      },
      {
        "w": "sight",
        "ipa": "/saɪt/",
        "pos": "n.",
        "cn": "视力；景象"
      }
    ],
    "tip": "三者同音。cite 联想 citation 引用；site 联想 website 地点；sight 联想 eyesight 视力。"
  },
  {
    "g": [
      {
        "w": "council",
        "ipa": "/ˈkaʊnsl/",
        "pos": "n.",
        "cn": "委员会，理事会"
      },
      {
        "w": "counsel",
        "ipa": "/ˈkaʊnsl/",
        "pos": "n./v.",
        "cn": "忠告，劝告；律师"
      }
    ],
    "tip": "council 含 “cil”，表“委员会/议会”；counsel 含 “sel”，表“忠告/法律顾问”。"
  },
  {
    "g": [
      {
        "w": "device",
        "ipa": "/dɪˈvaɪs/",
        "pos": "n.",
        "cn": "装置，设备"
      },
      {
        "w": "devise",
        "ipa": "/dɪˈvaɪz/",
        "pos": "v.",
        "cn": "设计，想出"
      }
    ],
    "tip": "末尾 s 的 device 是名词“设备”；末尾 z 的 devise 是动词“设计/想出”。"
  },
  {
    "g": [
      {
        "w": "eligible",
        "ipa": "/ˈelɪdʒəbl/",
        "pos": "adj.",
        "cn": "有资格的，合格的"
      },
      {
        "w": "illegible",
        "ipa": "/ɪˈledʒəbl/",
        "pos": "adj.",
        "cn": "字迹潦草的，难辨认的"
      }
    ],
    "tip": "eligible 有 e 开头，表“有资格的”；illegible 有 il- 否定前缀，表“难以辨认的”。"
  },
  {
    "g": [
      {
        "w": "eminent",
        "ipa": "/ˈemɪnənt/",
        "pos": "adj.",
        "cn": "杰出的，著名的"
      },
      {
        "w": "imminent",
        "ipa": "/ˈɪmɪnənt/",
        "pos": "adj.",
        "cn": "迫近的，即将发生的"
      }
    ],
    "tip": "eminent “杰出”（e 开头，联想 excel 出众）；imminent “迫近”，联想 imminent danger 迫在眉睫。"
  },
  {
    "g": [
      {
        "w": "ensure",
        "ipa": "/ɪnˈʃʊə/",
        "pos": "v.",
        "cn": "确保，保证"
      },
      {
        "w": "insure",
        "ipa": "/ɪnˈʃʊə/",
        "pos": "v.",
        "cn": "给……保险"
      },
      {
        "w": "assure",
        "ipa": "/əˈʃʊə/",
        "pos": "v.",
        "cn": "使确信，向……保证"
      }
    ],
    "tip": "ensure 强调“确保某事发生”；insure 侧重“投保”；assure 侧重“使某人放心”。"
  },
  {
    "g": [
      {
        "w": "expand",
        "ipa": "/ɪkˈspænd/",
        "pos": "v.",
        "cn": "扩大，膨胀"
      },
      {
        "w": "expend",
        "ipa": "/ɪkˈspend/",
        "pos": "v.",
        "cn": "花费，消耗"
      }
    ],
    "tip": "expand 含 “a”，联想 expansion 扩张；expend 含 “e”，联想 expense 花费。"
  },
  {
    "g": [
      {
        "w": "formally",
        "ipa": "/ˈfɔːməli/",
        "pos": "adv.",
        "cn": "正式地"
      },
      {
        "w": "formerly",
        "ipa": "/ˈfɔːməli/",
        "pos": "adv.",
        "cn": "以前，从前"
      }
    ],
    "tip": "formally 与 formal 相关，表“正式地”；formerly 与 former 相关，表“从前”。"
  },
  {
    "g": [
      {
        "w": "immigrant",
        "ipa": "/ˈɪmɪɡrənt/",
        "pos": "n.",
        "cn": "（移入的）移民"
      },
      {
        "w": "emigrant",
        "ipa": "/ˈemɪɡrənt/",
        "pos": "n.",
        "cn": "（移出的）移民"
      }
    ],
    "tip": "im- 表“进入”，immigrant 是“移入者”；e-/ex- 表“向外”，emigrant 是“移出者”。"
  },
  {
    "g": [
      {
        "w": "industrial",
        "ipa": "/ɪnˈdʌstriəl/",
        "pos": "adj.",
        "cn": "工业的，产业的"
      },
      {
        "w": "industrious",
        "ipa": "/ɪnˈdʌstriəs/",
        "pos": "adj.",
        "cn": "勤劳的，勤奋的"
      }
    ],
    "tip": "industrial 与 industry（工业）相关；industrious 表“勤劳的”，联想 busy 的褒义。"
  },
  {
    "g": [
      {
        "w": "intelligent",
        "ipa": "/ɪnˈtelɪdʒənt/",
        "pos": "adj.",
        "cn": "聪明的，智能的"
      },
      {
        "w": "intelligible",
        "ipa": "/ɪnˈtelɪdʒəbl/",
        "pos": "adj.",
        "cn": "可理解的，明白易懂的"
      }
    ],
    "tip": "intelligent 表“聪明的”（有智慧的）；intelligible 表“易懂的”（能被理解的）。"
  },
  {
    "g": [
      {
        "w": "loose",
        "ipa": "/luːs/",
        "pos": "adj.",
        "cn": "松的，宽松的"
      },
      {
        "w": "lose",
        "ipa": "/luːz/",
        "pos": "v.",
        "cn": "失去，丢失"
      }
    ],
    "tip": "loose 双 o 更“松”，是形容词；lose 单 o 是动词“丢失”，注意 s 读 /z/。"
  },
  {
    "g": [
      {
        "w": "persecute",
        "ipa": "/ˈpɜːsɪkjuːt/",
        "pos": "v.",
        "cn": "迫害，残害"
      },
      {
        "w": "prosecute",
        "ipa": "/ˈprɒsɪkjuːt/",
        "pos": "v.",
        "cn": "起诉，检举"
      }
    ],
    "tip": "persecute 表“迫害”（per- 贯穿）；prosecute 表“起诉”（与 prosecution 起诉相关）。"
  },
  {
    "g": [
      {
        "w": "prescribe",
        "ipa": "/prɪˈskraɪb/",
        "pos": "v.",
        "cn": "开处方；规定"
      },
      {
        "w": "proscribe",
        "ipa": "/prəˈskraɪb/",
        "pos": "v.",
        "cn": "禁止，取缔"
      }
    ],
    "tip": "prescribe 表“开药/规定”（pre- 在前）；proscribe 表“禁止”（pro- 与 prohibit 同义联想）。"
  },
  {
    "g": [
      {
        "w": "respectful",
        "ipa": "/rɪˈspektfl/",
        "pos": "adj.",
        "cn": "恭敬的，尊重的"
      },
      {
        "w": "respectable",
        "ipa": "/rɪˈspektəbl/",
        "pos": "adj.",
        "cn": "可敬的，体面的"
      },
      {
        "w": "respective",
        "ipa": "/rɪˈspektɪv/",
        "pos": "adj.",
        "cn": "各自的，分别的"
      }
    ],
    "tip": "respectful 表“对人有礼”；respectable 表“值得尊敬/体面”；respective 表“各自的”。"
  },
  {
    "g": [
      {
        "w": "sensible",
        "ipa": "/ˈsensəbl/",
        "pos": "adj.",
        "cn": "明智的，合情理的"
      },
      {
        "w": "sensitive",
        "ipa": "/ˈsensətɪv/",
        "pos": "adj.",
        "cn": "敏感的，灵敏的"
      }
    ],
    "tip": "sensible 表“明智的”（合乎理性）；sensitive 表“敏感的”（易受触动）。"
  },
  {
    "g": [
      {
        "w": "valuable",
        "ipa": "/ˈvæljuəbl/",
        "pos": "adj.",
        "cn": "贵重的，有价值的"
      },
      {
        "w": "invaluable",
        "ipa": "/ɪnˈvæljuəbl/",
        "pos": "adj.",
        "cn": "极宝贵的，无价的"
      }
    ],
    "tip": "valuable 表“有价值的”；invaluable 并非“无价值”，而是“价值高到无法估量”，表“极宝贵”。"
  },
  {
    "g": [
      {
        "w": "vocation",
        "ipa": "/vəʊˈkeɪʃn/",
        "pos": "n.",
        "cn": "职业，使命感"
      },
      {
        "w": "vacation",
        "ipa": "/vəˈkeɪʃn/",
        "pos": "n.",
        "cn": "假期，休假"
      }
    ],
    "tip": "vocation 含 “o”，联想 vocal 召唤→使命/职业；vacation 含 “a”，联想 vacant 空闲→假期。"
  },
  {
    "g": [
      {
        "w": "coarse",
        "ipa": "/kɔːs/",
        "pos": "adj.",
        "cn": "粗糙的，粗俗的"
      },
      {
        "w": "course",
        "ipa": "/kɔːs/",
        "pos": "n.",
        "cn": "课程；进程"
      }
    ],
    "tip": "两者同音。coarse 含 “a”表“粗糙”；course 含 “u”，联想 of course 当然/课程。"
  },
  {
    "g": [
      {
        "w": "altar",
        "ipa": "/ˈɔːltə/",
        "pos": "n.",
        "cn": "祭坛"
      },
      {
        "w": "alter",
        "ipa": "/ˈɔːltə/",
        "pos": "v.",
        "cn": "改变，更改"
      }
    ],
    "tip": "altar 末尾 “ar”，表“祭坛”（名词）；alter 末尾 “er”，表“改变”（动词，联想 alternative）。"
  },
  {
    "g": [
      {
        "w": "access",
        "ipa": "/ˈækses/",
        "pos": "n./v.",
        "cn": "进入；通道；访问"
      },
      {
        "w": "excess",
        "ipa": "/ɪkˈses/",
        "pos": "n./adj.",
        "cn": "过量；超额的"
      }
    ],
    "tip": "access 重音在前，表“进入/使用权”；excess 重音在後，表“过量/超额”。"
  },
  {
    "g": [
      {
        "w": "accent",
        "ipa": "/ˈæksent/",
        "pos": "n.",
        "cn": "口音，重音"
      },
      {
        "w": "ascent",
        "ipa": "/əˈsent/",
        "pos": "n.",
        "cn": "上升，攀登"
      },
      {
        "w": "assent",
        "ipa": "/əˈsent/",
        "pos": "n./v.",
        "cn": "同意，赞成"
      }
    ],
    "tip": "accent 重音在前表“口音”；ascent 含 a 表“上升”（ascend 攀登）；assent 含 ss 表“同意”（consent 同义联想）。"
  },
  {
    "g": [
      {
        "w": "accept",
        "ipa": "/əkˈsept/",
        "pos": "v.",
        "cn": "接受，认可"
      },
      {
        "w": "except",
        "ipa": "/ɪkˈsept/",
        "pos": "prep./conj.",
        "cn": "除……之外"
      }
    ],
    "tip": "accept 与 accept 的“接受”相关（ac- 加强）；except 含 ex- 表“除外”。"
  },
  {
    "g": [
      {
        "w": "adverse",
        "ipa": "/ˈædvɜːs/",
        "pos": "adj.",
        "cn": "不利的，相反的"
      },
      {
        "w": "averse",
        "ipa": "/əˈvɜːs/",
        "pos": "adj.",
        "cn": "（对某事物）厌恶的"
      }
    ],
    "tip": "adverse 重音在前表“不利的”（adverse weather）；averse 重音在後，be averse to 表“厌恶/反对”。"
  },
  {
    "g": [
      {
        "w": "advice",
        "ipa": "/ədˈvaɪs/",
        "pos": "n.",
        "cn": "建议（名词）"
      },
      {
        "w": "advise",
        "ipa": "/ədˈvaɪz/",
        "pos": "v.",
        "cn": "建议（动词）"
      }
    ],
    "tip": "advice 末尾 -ce 是名词“建议”；advise 末尾 -se 读 /z/，是动词“劝告”。"
  },
  {
    "g": [
      {
        "w": "allusion",
        "ipa": "/əˈluːʒn/",
        "pos": "n.",
        "cn": "暗指，典故"
      },
      {
        "w": "illusion",
        "ipa": "/ɪˈluːʒn/",
        "pos": "n.",
        "cn": "错觉，幻象"
      }
    ],
    "tip": "allusion 含 al-（ad-）表“暗指/引喻”；illusion 含 il-（in-）表“错觉/幻想”。"
  },
  {
    "g": [
      {
        "w": "amend",
        "ipa": "/əˈmend/",
        "pos": "v.",
        "cn": "修改，修正（法律/文件）"
      },
      {
        "w": "emend",
        "ipa": "/ɪˈmend/",
        "pos": "v.",
        "cn": "校订，订正（文本）"
      }
    ],
    "tip": "amend 偏“修改条款/提案”；emend 专指“校订文本错误”，较书面。"
  },
  {
    "g": [
      {
        "w": "amiable",
        "ipa": "/ˈeɪmiəbl/",
        "pos": "adj.",
        "cn": "和蔼可亲的（人）"
      },
      {
        "w": "amicable",
        "ipa": "/ˈæmɪkəbl/",
        "pos": "adj.",
        "cn": "友好的（关系/方式）"
      }
    ],
    "tip": "amiable 形容“人”性情温和；amicable 形容“关系/解决办法”友好，如 amicable settlement。"
  },
  {
    "g": [
      {
        "w": "appraise",
        "ipa": "/əˈpreɪz/",
        "pos": "v.",
        "cn": "评估，鉴定"
      },
      {
        "w": "apprise",
        "ipa": "/əˈpraɪz/",
        "pos": "v.",
        "cn": "告知，通知"
      }
    ],
    "tip": "appraise 含 appraisal 表“评估”；apprise 含 i，apprise sb of sth 表“告知”。"
  },
  {
    "g": [
      {
        "w": "aural",
        "ipa": "/ˈɔːrəl/",
        "pos": "adj.",
        "cn": "听觉的，耳的"
      },
      {
        "w": "oral",
        "ipa": "/ˈɔːrəl/",
        "pos": "adj.",
        "cn": "口头的，口述的"
      }
    ],
    "tip": "两者同音。aural 含 au 联想 ear 表“听觉”；oral 表“口头的”（口 oral）。"
  },
  {
    "g": [
      {
        "w": "beside",
        "ipa": "/bɪˈsaɪd/",
        "pos": "prep.",
        "cn": "在……旁边"
      },
      {
        "w": "besides",
        "ipa": "/bɪˈsaɪdz/",
        "pos": "prep./adv.",
        "cn": "除……之外；而且"
      }
    ],
    "tip": "beside 表“在旁边”（位置）；besides 多一个 s，表“除……之外还有/此外”。"
  },
  {
    "g": [
      {
        "w": "born",
        "ipa": "/bɔːn/",
        "pos": "adj.",
        "cn": "出生的（仅用于被动）"
      },
      {
        "w": "borne",
        "ipa": "/bɔːn/",
        "pos": "v.",
        "cn": "bear 的过去分词（承担/忍受）"
      }
    ],
    "tip": "born 只用于“出生”（be born）；borne 是 bear 的过去分词，表“承担/携带/忍受”。"
  },
  {
    "g": [
      {
        "w": "brake",
        "ipa": "/breɪk/",
        "pos": "n./v.",
        "cn": "刹车；制动"
      },
      {
        "w": "break",
        "ipa": "/breɪk/",
        "pos": "v./n.",
        "cn": "打破；休息"
      }
    ],
    "tip": "两者同音。brake 含 a 联想 car 表“刹车”；break 表“打破/休息”。"
  },
  {
    "g": [
      {
        "w": "breath",
        "ipa": "/breθ/",
        "pos": "n.",
        "cn": "呼吸（名词）"
      },
      {
        "w": "breathe",
        "ipa": "/briːð/",
        "pos": "v.",
        "cn": "呼吸（动词）"
      }
    ],
    "tip": "breath 末尾清音 /θ/ 是名词；breathe 末尾浊音 /ð/ 且多一个 e，是动词。"
  },
  {
    "g": [
      {
        "w": "canvas",
        "ipa": "/ˈkænvəs/",
        "pos": "n.",
        "cn": "帆布；画布"
      },
      {
        "w": "canvass",
        "ipa": "/ˈkænvəs/",
        "pos": "v.",
        "cn": "游说；拉选票"
      }
    ],
    "tip": "canvas 一个 s 表“画布”；canvass 两个 s 是动词“游说/征询意见”。"
  },
  {
    "g": [
      {
        "w": "capital",
        "ipa": "/ˈkæpɪtl/",
        "pos": "n./adj.",
        "cn": "首都；资本；大写的"
      },
      {
        "w": "capitol",
        "ipa": "/ˈkæpɪtl/",
        "pos": "n.",
        "cn": "（美国）国会大厦"
      }
    ],
    "tip": "capital 是“首都/资本”；capitol 专指“国会大厦”一类建筑（含 o，联想 dome 圆顶）。"
  },
  {
    "g": [
      {
        "w": "censor",
        "ipa": "/ˈsensə/",
        "pos": "n./v.",
        "cn": "审查员；审查"
      },
      {
        "w": "censure",
        "ipa": "/ˈsenʃə/",
        "pos": "n./v.",
        "cn": "指责，谴责"
      }
    ],
    "tip": "censor 表“审查”（审查内容）；censure 表“严厉批评/谴责”（与 ensure 无关）。"
  },
  {
    "g": [
      {
        "w": "chord",
        "ipa": "/kɔːd/",
        "pos": "n.",
        "cn": "和弦；心弦"
      },
      {
        "w": "cord",
        "ipa": "/kɔːd/",
        "pos": "n.",
        "cn": "细绳，电线"
      }
    ],
    "tip": "两者同音。chord 含 h 表“和弦”（音乐）；cord 表“绳/线”。"
  },
  {
    "g": [
      {
        "w": "climactic",
        "ipa": "/klaɪˈmæktɪk/",
        "pos": "adj.",
        "cn": "高潮的，顶点的"
      },
      {
        "w": "climatic",
        "ipa": "/klaɪˈmætɪk/",
        "pos": "adj.",
        "cn": "气候的"
      }
    ],
    "tip": "climactic 与 climax（高潮）相关；climatic 与 climate（气候）相关。"
  },
  {
    "g": [
      {
        "w": "cloth",
        "ipa": "/klɒθ/",
        "pos": "n.",
        "cn": "布料（不可数）"
      },
      {
        "w": "clothe",
        "ipa": "/kləʊð/",
        "pos": "v.",
        "cn": "给……穿衣"
      },
      {
        "w": "clothes",
        "ipa": "/kləʊðz/",
        "pos": "n.",
        "cn": "衣服（复数）"
      }
    ],
    "tip": "cloth 表“布料”；clothe 是动词“穿衣”；clothes 恒为复数，表“衣服”。"
  },
  {
    "g": [
      {
        "w": "collision",
        "ipa": "/kəˈlɪʒn/",
        "pos": "n.",
        "cn": "碰撞，冲突"
      },
      {
        "w": "collusion",
        "ipa": "/kəˈluːʒn/",
        "pos": "n.",
        "cn": "串通，勾结"
      }
    ],
    "tip": "collision 含 i 联想 collide 表“碰撞”；collusion 含 u 表“勾结/串通”。"
  },
  {
    "g": [
      {
        "w": "command",
        "ipa": "/kəˈmɑːnd/",
        "pos": "v./n.",
        "cn": "命令；指挥"
      },
      {
        "w": "commend",
        "ipa": "/kəˈmend/",
        "pos": "v.",
        "cn": "表扬；推荐"
      }
    ],
    "tip": "command 表“命令/掌握”；commend 含 d 弱，表“称赞/推荐”（recommend 推荐）。"
  },
  {
    "g": [
      {
        "w": "confidant",
        "ipa": "/ˈkɒnfɪdænt/",
        "pos": "n.",
        "cn": "知己，密友"
      },
      {
        "w": "confident",
        "ipa": "/ˈkɒnfɪdənt/",
        "pos": "adj.",
        "cn": "自信的，有把握的"
      }
    ],
    "tip": "confidant 末尾 -ant 是名词“密友”；confident 末尾 -ent 是形容词“自信的”。"
  },
  {
    "g": [
      {
        "w": "contemptible",
        "ipa": "/kənˈtemptəbl/",
        "pos": "adj.",
        "cn": "可鄙的（引发轻蔑）"
      },
      {
        "w": "contemptuous",
        "ipa": "/kənˈtemptʃuəs/",
        "pos": "adj.",
        "cn": "轻蔑的（表示轻蔑）"
      }
    ],
    "tip": "contemptible 指人或行为“可鄙”（值得被鄙视）；contemptuous 指态度“轻蔑的”（be contemptuous of）。"
  },
  {
    "g": [
      {
        "w": "continuous",
        "ipa": "/kənˈtɪnjuəs/",
        "pos": "adj.",
        "cn": "连续不断的（无间断）"
      },
      {
        "w": "continual",
        "ipa": "/kənˈtɪnjuəl/",
        "pos": "adj.",
        "cn": "频繁反复的（有间隔）"
      }
    ],
    "tip": "continuous 强调时间/空间上“毫无间断”；continual 强调“一再发生、断断续续”。"
  },
  {
    "g": [
      {
        "w": "corps",
        "ipa": "/kɔː/",
        "pos": "n.",
        "cn": "军团，团体"
      },
      {
        "w": "corpse",
        "ipa": "/kɔːps/",
        "pos": "n.",
        "cn": "尸体"
      }
    ],
    "tip": "corps 单复数同形且 p、s 不发音，表“军团”；corpse 末尾 p 发音，表“尸体”。"
  },
  {
    "g": [
      {
        "w": "credible",
        "ipa": "/ˈkredəbl/",
        "pos": "adj.",
        "cn": "可信的"
      },
      {
        "w": "credulous",
        "ipa": "/ˈkredjələs/",
        "pos": "adj.",
        "cn": "轻信的"
      },
      {
        "w": "creditable",
        "ipa": "/ˈkredɪtəbl/",
        "pos": "adj.",
        "cn": "值得称赞的"
      }
    ],
    "tip": "credible 表“可信的”（能被相信）；credulous 表“轻信的”（容易相信别人）；creditable 表“值得赞扬的”。"
  },
  {
    "g": [
      {
        "w": "currant",
        "ipa": "/ˈkʌrənt/",
        "pos": "n.",
        "cn": "（无核）葡萄干"
      },
      {
        "w": "current",
        "ipa": "/ˈkʌrənt/",
        "pos": "adj./n.",
        "cn": "当前的；水流，电流"
      }
    ],
    "tip": "currant 含 a 表“葡萄干”；current 含 e 表“当前的/电流”（occurrence 联想）。"
  },
  {
    "g": [
      {
        "w": "decent",
        "ipa": "/ˈdiːsnt/",
        "pos": "adj.",
        "cn": "体面的，像样的"
      },
      {
        "w": "descent",
        "ipa": "/dɪˈsent/",
        "pos": "n.",
        "cn": "下降，下坡"
      },
      {
        "w": "dissent",
        "ipa": "/dɪˈsent/",
        "pos": "n./v.",
        "cn": "异议，不同意"
      }
    ],
    "tip": "decent 是形容词“像样的”；descent 是名词“下降”（descend）；dissent 表“持异议”（dissent from）。"
  },
  {
    "g": [
      {
        "w": "dedicate",
        "ipa": "/ˈdedɪkeɪt/",
        "pos": "v.",
        "cn": "奉献，致力于"
      },
      {
        "w": "delicate",
        "ipa": "/ˈdelɪkət/",
        "pos": "adj.",
        "cn": "精致的；微妙的"
      }
    ],
    "tip": "dedicate 是动词“奉献”；delicate 是形容词“精致/微妙的”。"
  },
  {
    "g": [
      {
        "w": "definite",
        "ipa": "/ˈdefɪnət/",
        "pos": "adj.",
        "cn": "明确的，确定的"
      },
      {
        "w": "definitive",
        "ipa": "/dɪˈfɪnətɪv/",
        "pos": "adj.",
        "cn": "决定性的，权威的"
      }
    ],
    "tip": "definite 表“明确的”；definitive 表“最终的/权威的”，如 definitive answer。"
  },
  {
    "g": [
      {
        "w": "dependent",
        "ipa": "/dɪˈpendənt/",
        "pos": "adj./n.",
        "cn": "依赖的；受抚养者"
      },
      {
        "w": "dependant",
        "ipa": "/dɪˈpendənt/",
        "pos": "n.",
        "cn": "（英）受抚养人"
      }
    ],
    "tip": "dependent 多作形容词“依赖的”；dependant 在英式英语中作名词“受抚养的家属”。"
  },
  {
    "g": [
      {
        "w": "deprecate",
        "ipa": "/ˈdeprəkeɪt/",
        "pos": "v.",
        "cn": "反对，不赞成"
      },
      {
        "w": "depreciate",
        "ipa": "/dɪˈpriːʃieɪt/",
        "pos": "v.",
        "cn": "贬值；贬低"
      }
    ],
    "tip": "deprecate 表“反对/不赞成”；depreciate 含 e 表“贬值/轻视”（price 价格联想）。"
  },
  {
    "g": [
      {
        "w": "detract",
        "ipa": "/dɪˈtrækt/",
        "pos": "v.",
        "cn": "减损，贬低（detract from）"
      },
      {
        "w": "distract",
        "ipa": "/dɪˈstrækt/",
        "pos": "v.",
        "cn": "分散（注意力）"
      }
    ],
    "tip": "detract from 表“减损/降低”；distract 表“使分心”，含 s 联想“散开”。"
  },
  {
    "g": [
      {
        "w": "die",
        "ipa": "/daɪ/",
        "pos": "v.",
        "cn": "死亡"
      },
      {
        "w": "dye",
        "ipa": "/daɪ/",
        "pos": "v./n.",
        "cn": "染色；染料"
      }
    ],
    "tip": "两者同音。die 表“死”；dye 含 y 表“染色/染料”。"
  },
  {
    "g": [
      {
        "w": "discreet",
        "ipa": "/dɪˈskriːt/",
        "pos": "adj.",
        "cn": "谨慎的，慎重的"
      },
      {
        "w": "discrete",
        "ipa": "/dɪˈskriːt/",
        "pos": "adj.",
        "cn": "离散的，分开的"
      }
    ],
    "tip": "两者同音。discreet 含 ee 对应“谨慎”；discrete 表“分立/不连续”，联想“crete 分开”。"
  },
  {
    "g": [
      {
        "w": "disinterested",
        "ipa": "/dɪsˈɪntrəstɪd/",
        "pos": "adj.",
        "cn": "公正无私的"
      },
      {
        "w": "uninterested",
        "ipa": "/ʌnˈɪntrəstɪd/",
        "pos": "adj.",
        "cn": "不感兴趣的"
      }
    ],
    "tip": "disinterested 表“公正无偏私”；uninterested 表“没兴趣的”。"
  },
  {
    "g": [
      {
        "w": "dual",
        "ipa": "/ˈdjuːəl/",
        "pos": "adj.",
        "cn": "双重的，双的"
      },
      {
        "w": "duel",
        "ipa": "/ˈdjuːəl/",
        "pos": "n./v.",
        "cn": "决斗"
      }
    ],
    "tip": "两者同音。dual 含 a 表“双重的”（duo/double）；duel 含 e 表“决斗”。"
  },
  {
    "g": [
      {
        "w": "economic",
        "ipa": "/ˌiːkəˈnɒmɪk/",
        "pos": "adj.",
        "cn": "经济的，经济学的"
      },
      {
        "w": "economical",
        "ipa": "/ˌiːkəˈnɒmɪkl/",
        "pos": "adj.",
        "cn": "节约的，实惠的"
      }
    ],
    "tip": "economic 表“（宏观）经济的”；economical 表“划算的/节约的”（省钱的）。"
  },
  {
    "g": [
      {
        "w": "elicit",
        "ipa": "/ɪˈlɪsɪt/",
        "pos": "v.",
        "cn": "引出，诱出（回答）"
      },
      {
        "w": "illicit",
        "ipa": "/ɪˈlɪsɪt/",
        "pos": "adj.",
        "cn": "非法的，不正当的"
      }
    ],
    "tip": "两者同音。elicit 是动词“引出”（elicit a response）；illicit 是形容词“非法的”（il- 否定）。"
  },
  {
    "g": [
      {
        "w": "emigrate",
        "ipa": "/ˈemɪɡreɪt/",
        "pos": "v.",
        "cn": "（从本国）移出，移居国外"
      },
      {
        "w": "immigrate",
        "ipa": "/ˈɪmɪɡreɪt/",
        "pos": "v.",
        "cn": "（从外国）移入，移居入境"
      }
    ],
    "tip": "e-/ex- 表“向外”→emigrate（移出）；im-/in- 表“进入”→immigrate（移入）。"
  },
  {
    "g": [
      {
        "w": "envelop",
        "ipa": "/ɪnˈveləp/",
        "pos": "v.",
        "cn": "包住，笼罩（动词）"
      },
      {
        "w": "envelope",
        "ipa": "/ˈenvələʊp/",
        "pos": "n.",
        "cn": "信封（名词）"
      }
    ],
    "tip": "envelop 末尾一个 e 且重音在后，是动词“包裹”；envelope 多一个 e 是名词“信封”。"
  },
  {
    "g": [
      {
        "w": "exalt",
        "ipa": "/ɪɡˈzɔːlt/",
        "pos": "v.",
        "cn": "赞扬，提升"
      },
      {
        "w": "exult",
        "ipa": "/ɪɡˈzʌlt/",
        "pos": "v.",
        "cn": "狂喜，欢欣"
      }
    ],
    "tip": "exalt 含 a 表“赞扬/提升”；exult 含 u 表“狂喜”（exult in 欣喜于）。"
  },
  {
    "g": [
      {
        "w": "fair",
        "ipa": "/feə/",
        "pos": "adj./n.",
        "cn": "公平的；集市"
      },
      {
        "w": "fare",
        "ipa": "/feə/",
        "pos": "n./v.",
        "cn": "车费；进展"
      }
    ],
    "tip": "两者同音。fair 表“公平的/集市”；fare 表“费用/进展”（fare well 进展顺利）。"
  },
  {
    "g": [
      {
        "w": "farther",
        "ipa": "/ˈfɑːðə/",
        "pos": "adv./adj.",
        "cn": "（距离）更远的"
      },
      {
        "w": "further",
        "ipa": "/ˈfɜːðə/",
        "pos": "adv./adj.",
        "cn": "（程度）进一步；更远的"
      }
    ],
    "tip": "farther 多指“物理距离更远”；further 多指“程度上更进一步”，也可指距离。"
  },
  {
    "g": [
      {
        "w": "faze",
        "ipa": "/feɪz/",
        "pos": "v.",
        "cn": "使慌乱，使窘迫"
      },
      {
        "w": "phase",
        "ipa": "/feɪz/",
        "pos": "n./v.",
        "cn": "阶段；分阶段进行"
      }
    ],
    "tip": "两者同音。faze 常与 not 连用表“不慌张”；phase 表“阶段”（phase in/out 逐步引入/淘汰）。"
  },
  {
    "g": [
      {
        "w": "flaunt",
        "ipa": "/flɔːnt/",
        "pos": "v.",
        "cn": "炫耀，招摇"
      },
      {
        "w": "flout",
        "ipa": "/flaʊt/",
        "pos": "v.",
        "cn": "蔑视，公然违抗"
      }
    ],
    "tip": "flaunt 表“炫耀”（炫耀财富）；flout 表“公然无视/违抗”（flout the law）。"
  },
  {
    "g": [
      {
        "w": "foreword",
        "ipa": "/ˈfɔːwɜːd/",
        "pos": "n.",
        "cn": "前言，序言"
      },
      {
        "w": "forward",
        "ipa": "/ˈfɔːwəd/",
        "pos": "adv./adj.",
        "cn": "向前（的）"
      }
    ],
    "tip": "foreword 含 e 表“前言”（fore- 前 + word 话语）；forward 表“向前”。"
  },
  {
    "g": [
      {
        "w": "forth",
        "ipa": "/fɔːθ/",
        "pos": "adv.",
        "cn": "向前，外出"
      },
      {
        "w": "fourth",
        "ipa": "/fɔːθ/",
        "pos": "num.",
        "cn": "第四"
      }
    ],
    "tip": "两者同音。forth 表“向前/离去”（back and forth）；fourth 是“第四”。"
  },
  {
    "g": [
      {
        "w": "hanged",
        "ipa": "/hæŋd/",
        "pos": "v.",
        "cn": "（人）被绞死"
      },
      {
        "w": "hung",
        "ipa": "/hʌŋ/",
        "pos": "v.",
        "cn": "悬挂（物）"
      }
    ],
    "tip": "“绞死”用 hanged；“悬挂”用 hung。注意区分人与物。"
  },
  {
    "g": [
      {
        "w": "hoard",
        "ipa": "/hɔːd/",
        "pos": "v./n.",
        "cn": "囤积，贮藏"
      },
      {
        "w": "horde",
        "ipa": "/hɔːd/",
        "pos": "n.",
        "cn": "一大群，人群"
      }
    ],
    "tip": "两者同音。hoard 含 a 表“囤积”（贮藏）；horde 含 e 表“一大群”（a horde of）。"
  },
  {
    "g": [
      {
        "w": "human",
        "ipa": "/ˈhjuːmən/",
        "pos": "adj./n.",
        "cn": "人的，人类"
      },
      {
        "w": "humane",
        "ipa": "/hjuːˈmeɪn/",
        "pos": "adj.",
        "cn": "人道的，仁慈的"
      }
    ],
    "tip": "human 表“人类的”；humane 重音在后，表“仁慈/人道的”。"
  },
  {
    "g": [
      {
        "w": "idle",
        "ipa": "/ˈaɪdl/",
        "pos": "adj./v.",
        "cn": "闲置的，懒惰的"
      },
      {
        "w": "idol",
        "ipa": "/ˈaɪdl/",
        "pos": "n.",
        "cn": "偶像，崇拜对象"
      }
    ],
    "tip": "两者同音。idle 含 le 表“空闲/懒散”；idol 含 ol 表“偶像”（圣经戒律 idol）。"
  },
  {
    "g": [
      {
        "w": "imaginary",
        "ipa": "/ɪˈmædʒɪnəri/",
        "pos": "adj.",
        "cn": "想象中的，虚构的"
      },
      {
        "w": "imaginative",
        "ipa": "/ɪˈmædʒɪnətɪv/",
        "pos": "adj.",
        "cn": "富有想象力的"
      },
      {
        "w": "imaginable",
        "ipa": "/ɪˈmædʒɪnəbl/",
        "pos": "adj.",
        "cn": "可想象的"
      }
    ],
    "tip": "imaginary 表“虚构的”；imaginative 表“有想象力的”（形容人或作品）；imaginable 表“可想象的”（常与最高级连用）。"
  },
  {
    "g": [
      {
        "w": "incite",
        "ipa": "/ɪnˈsaɪt/",
        "pos": "v.",
        "cn": "煽动，激起"
      },
      {
        "w": "insight",
        "ipa": "/ˈɪnsaɪt/",
        "pos": "n.",
        "cn": "洞察力，见解"
      }
    ],
    "tip": "incite 是动词“煽动”（incite sb to do）；insight 是名词“洞察力”（重音在前）。"
  },
  {
    "g": [
      {
        "w": "incredible",
        "ipa": "/ɪnˈkredəbl/",
        "pos": "adj.",
        "cn": "难以置信的，惊人的"
      },
      {
        "w": "incredulous",
        "ipa": "/ɪnˈkredjələs/",
        "pos": "adj.",
        "cn": "怀疑的，不轻信的"
      }
    ],
    "tip": "incredible 形容“事”难以置信；incredulous 形容“人”表示怀疑。"
  },
  {
    "g": [
      {
        "w": "ingenious",
        "ipa": "/ɪnˈdʒiːniəs/",
        "pos": "adj.",
        "cn": "聪明的，巧妙的（人或方法）"
      },
      {
        "w": "ingenuous",
        "ipa": "/ɪnˈdʒenjuəs/",
        "pos": "adj.",
        "cn": "天真的，坦率的"
      }
    ],
    "tip": "ingenious 表“机智/巧妙”；ingenuous 表“天真/单纯”（含 u，联想 genuine 真诚）。"
  },
  {
    "g": [
      {
        "w": "intense",
        "ipa": "/ɪnˈtens/",
        "pos": "adj.",
        "cn": "强烈的，紧张的"
      },
      {
        "w": "intensive",
        "ipa": "/ɪnˈtensɪv/",
        "pos": "adj.",
        "cn": "密集的，加强的"
      }
    ],
    "tip": "intense 表“强烈/激烈”（感受）；intensive 表“密集/深入”（intensive course 强化课程）。"
  },
  {
    "g": [
      {
        "w": "leak",
        "ipa": "/liːk/",
        "pos": "v./n.",
        "cn": "泄露；漏洞"
      },
      {
        "w": "leek",
        "ipa": "/liːk/",
        "pos": "n.",
        "cn": "韭葱"
      }
    ],
    "tip": "两者同音。leak 含 a 表“泄漏”；leek 含 ee 表“韭葱”（蔬菜）。"
  },
  {
    "g": [
      {
        "w": "lessen",
        "ipa": "/ˈlesn/",
        "pos": "v.",
        "cn": "减少，减轻（动词）"
      },
      {
        "w": "lesson",
        "ipa": "/ˈlesn/",
        "pos": "n.",
        "cn": "课程，教训（名词）"
      }
    ],
    "tip": "两者同音。lessen 是动词“减少”（less 的比较）；lesson 是名词“课/教训”。"
  },
  {
    "g": [
      {
        "w": "liable",
        "ipa": "/ˈlaɪəbl/",
        "pos": "adj.",
        "cn": "有责任的；易于……的"
      },
      {
        "w": "libel",
        "ipa": "/ˈlaɪbl/",
        "pos": "n./v.",
        "cn": "诽谤（文字）"
      }
    ],
    "tip": "liable 是形容词“有责任/易遭受”；libel 是名词/动词“书面诽谤”（法律用语）。"
  },
  {
    "g": [
      {
        "w": "lightening",
        "ipa": "/ˈlaɪtnɪŋ/",
        "pos": "n.",
        "cn": "变轻；减轻"
      },
      {
        "w": "lightning",
        "ipa": "/ˈlaɪtnɪŋ/",
        "pos": "n.",
        "cn": "闪电"
      }
    ],
    "tip": "lightening 含 e（使变轻 lighten）；lightning 无 e 表“闪电”（lightning 快如闪电）。"
  },
  {
    "g": [
      {
        "w": "luxuriant",
        "ipa": "/lʌɡˈʒʊəriənt/",
        "pos": "adj.",
        "cn": "茂盛的，繁茂的"
      },
      {
        "w": "luxurious",
        "ipa": "/lʌɡˈʒʊəriəs/",
        "pos": "adj.",
        "cn": "豪华的，奢侈的"
      }
    ],
    "tip": "luxuriant 表“（植物）茂盛”或“（文风）华丽”；luxurious 表“豪华/奢华的”。"
  },
  {
    "g": [
      {
        "w": "marshal",
        "ipa": "/ˈmɑːʃl/",
        "pos": "n./v.",
        "cn": "元帅；整理，集结"
      },
      {
        "w": "martial",
        "ipa": "/ˈmɑːʃl/",
        "pos": "adj.",
        "cn": "军事的，战争的"
      }
    ],
    "tip": "两者同音。marshal 含 a(r) 表“元帅/整理”；martial 含 t 表“军事的”（martial law 戒严）。"
  },
  {
    "g": [
      {
        "w": "medal",
        "ipa": "/ˈmedl/",
        "pos": "n.",
        "cn": "奖牌，勋章"
      },
      {
        "w": "meddle",
        "ipa": "/ˈmedl/",
        "pos": "v.",
        "cn": "干涉，干预"
      },
      {
        "w": "metal",
        "ipa": "/ˈmetl/",
        "pos": "n.",
        "cn": "金属"
      }
    ],
    "tip": "medal 含 a 表“奖牌”；meddle 含 dd 表“干涉”（meddle in）；metal 含 t 表“金属”。"
  },
  {
    "g": [
      {
        "w": "miner",
        "ipa": "/ˈmaɪnə/",
        "pos": "n.",
        "cn": "矿工"
      },
      {
        "w": "minor",
        "ipa": "/ˈmaɪnə/",
        "pos": "adj./n.",
        "cn": "次要的；未成年人"
      }
    ],
    "tip": "两者同音。miner 含 e 表“矿工”（mine 矿）；minor 表“次要的/未成年”。"
  },
  {
    "g": [
      {
        "w": "naval",
        "ipa": "/ˈneɪvl/",
        "pos": "adj.",
        "cn": "海军的"
      },
      {
        "w": "navel",
        "ipa": "/ˈneɪvl/",
        "pos": "n.",
        "cn": "肚脐"
      }
    ],
    "tip": "两者同音。naval 含 a 表“海军的”（navy）；navel 含 e 表“肚脐”。"
  },
  {
    "g": [
      {
        "w": "ordinance",
        "ipa": "/ˈɔːdɪnəns/",
        "pos": "n.",
        "cn": "法令，条例"
      },
      {
        "w": "ordnance",
        "ipa": "/ˈɔːdnəns/",
        "pos": "n.",
        "cn": "军火，大炮"
      }
    ],
    "tip": "ordinance 含 in 表“法令/条例”；ordnance 含 dn 表“军械/大炮”。"
  },
  {
    "g": [
      {
        "w": "palate",
        "ipa": "/ˈpælət/",
        "pos": "n.",
        "cn": "上颚；味觉"
      },
      {
        "w": "palette",
        "ipa": "/ˈpælət/",
        "pos": "n.",
        "cn": "调色板"
      },
      {
        "w": "pallet",
        "ipa": "/ˈpælɪt/",
        "pos": "n.",
        "cn": "托盘，货板"
      }
    ],
    "tip": "palate 含 a 表“上颚/口味”；palette 含 tt 表“调色板”；pallet 表“托盘”。"
  },
  {
    "g": [
      {
        "w": "passed",
        "ipa": "/pɑːst/",
        "pos": "v.",
        "cn": "pass 的过去式/分词"
      },
      {
        "w": "past",
        "ipa": "/pɑːst/",
        "pos": "n./adj./prep.",
        "cn": "过去（的）；经过"
      }
    ],
    "tip": "passed 是动词 pass 的过去式/过去分词；past 是名词/形容词/介词“过去/经过”。"
  },
  {
    "g": [
      {
        "w": "patience",
        "ipa": "/ˈpeɪʃns/",
        "pos": "n.",
        "cn": "耐心（名词）"
      },
      {
        "w": "patients",
        "ipa": "/ˈpeɪʃnts/",
        "pos": "n.",
        "cn": "病人（复数）"
      }
    ],
    "tip": "两者近音。patience 含 -ence 是抽象名词“耐心”；patients 是“病人”的复数。"
  },
  {
    "g": [
      {
        "w": "pedal",
        "ipa": "/ˈpedl/",
        "pos": "n./v.",
        "cn": "踏板；踩踏板"
      },
      {
        "w": "peddle",
        "ipa": "/ˈpedl/",
        "pos": "v.",
        "cn": "兜售，沿街叫卖"
      },
      {
        "w": "petal",
        "ipa": "/ˈpetl/",
        "pos": "n.",
        "cn": "花瓣"
      }
    ],
    "tip": "pedal 含 a 表“踏板”（脚）；peddle 含 dd 表“兜售”；petal 含 t 表“花瓣”。"
  },
  {
    "g": [
      {
        "w": "plain",
        "ipa": "/pleɪn/",
        "pos": "adj./n.",
        "cn": "朴素的；平原"
      },
      {
        "w": "plane",
        "ipa": "/pleɪn/",
        "pos": "n./adj.",
        "cn": "飞机；平面"
      }
    ],
    "tip": "两者同音。plain 含 ai 表“朴素/平原”；plane 含 e 表“飞机/平面”。"
  },
  {
    "g": [
      {
        "w": "pole",
        "ipa": "/pəʊl/",
        "pos": "n.",
        "cn": "杆；极（地极）"
      },
      {
        "w": "poll",
        "ipa": "/pəʊl/",
        "pos": "n./v.",
        "cn": "民意调查；投票"
      }
    ],
    "tip": "两者同音。pole 表“杆/极”；poll 含 ll 表“民意调查/投票”。"
  },
  {
    "g": [
      {
        "w": "pore",
        "ipa": "/pɔː/",
        "pos": "n./v.",
        "cn": "毛孔；钻研（pore over）"
      },
      {
        "w": "pour",
        "ipa": "/pɔː/",
        "pos": "v.",
        "cn": "倒，倾泻"
      }
    ],
    "tip": "两者同音。pore 表“毛孔/钻研”（pore over 仔细研读）；pour 表“倒/倾泻”。"
  },
  {
    "g": [
      {
        "w": "practice",
        "ipa": "/ˈpræktɪs/",
        "pos": "n.",
        "cn": "练习（名词，美式）"
      },
      {
        "w": "practise",
        "ipa": "/ˈpræktɪs/",
        "pos": "v.",
        "cn": "练习（动词，英式）"
      }
    ],
    "tip": "英式：practice 名词、practise 动词；美式两者均用 practice。"
  },
  {
    "g": [
      {
        "w": "pray",
        "ipa": "/preɪ/",
        "pos": "v.",
        "cn": "祈祷"
      },
      {
        "w": "prey",
        "ipa": "/preɪ/",
        "pos": "n./v.",
        "cn": "猎物；捕食"
      }
    ],
    "tip": "两者同音。pray 含 a 表“祈祷”；prey 含 e 表“猎物”（prey on 捕食）。"
  },
  {
    "g": [
      {
        "w": "precede",
        "ipa": "/prɪˈsiːd/",
        "pos": "v.",
        "cn": "先于，在……之前"
      },
      {
        "w": "proceed",
        "ipa": "/prəˈsiːd/",
        "pos": "v.",
        "cn": "继续进行；前进"
      }
    ],
    "tip": "precede 含 pre- 表“先于”（precede）；proceed 含 pro- 表“前进/继续”（proceed with）。"
  },
  {
    "g": [
      {
        "w": "presence",
        "ipa": "/ˈprezns/",
        "pos": "n.",
        "cn": "出席，存在"
      },
      {
        "w": "presents",
        "ipa": "/ˈpreznts/",
        "pos": "n.",
        "cn": "礼物（复数）；现在时"
      }
    ],
    "tip": "presence 含 -ence 表“出席/存在”；presents 是“礼物”复数/动词第三人称。"
  },
  {
    "g": [
      {
        "w": "profit",
        "ipa": "/ˈprɒfɪt/",
        "pos": "n./v.",
        "cn": "利润；获益"
      },
      {
        "w": "prophet",
        "ipa": "/ˈprɒfɪt/",
        "pos": "n.",
        "cn": "先知，预言家"
      }
    ],
    "tip": "两者同音。profit 含 fi 表“利润”（获益）；prophet 含 phe 表“先知”（预言）。"
  },
  {
    "g": [
      {
        "w": "rain",
        "ipa": "/reɪn/",
        "pos": "n./v.",
        "cn": "雨"
      },
      {
        "w": "reign",
        "ipa": "/reɪn/",
        "pos": "n./v.",
        "cn": "统治，君主统治"
      },
      {
        "w": "rein",
        "ipa": "/reɪn/",
        "pos": "n./v.",
        "cn": "缰绳；控制"
      }
    ],
    "tip": "rain 表“雨”；reign 含 g 表“统治”（君主 reign）；rein 含 i 表“缰绳/控制”（rein in）。"
  },
  {
    "g": [
      {
        "w": "raise",
        "ipa": "/reɪz/",
        "pos": "v.",
        "cn": "提高；抚养（及物）"
      },
      {
        "w": "raze",
        "ipa": "/reɪz/",
        "pos": "v.",
        "cn": "夷平，摧毁"
      },
      {
        "w": "rise",
        "ipa": "/raɪz/",
        "pos": "v.",
        "cn": "上升（不及物）"
      }
    ],
    "tip": "raise 是及物动词“举起/提高”；raze 表“夷为平地”；rise 是不及物动词“上升”。"
  },
  {
    "g": [
      {
        "w": "receipt",
        "ipa": "/rɪˈsiːt/",
        "pos": "n.",
        "cn": "收据，收条"
      },
      {
        "w": "recipe",
        "ipa": "/ˈresəpi/",
        "pos": "n.",
        "cn": "食谱；秘诀"
      }
    ],
    "tip": "receipt 含 -ceipt，p 不发音，表“收据”；recipe 重音在前，表“食谱/秘诀”。"
  },
  {
    "g": [
      {
        "w": "right",
        "ipa": "/raɪt/",
        "pos": "adj./n.",
        "cn": "正确的；权利"
      },
      {
        "w": "rite",
        "ipa": "/raɪt/",
        "pos": "n.",
        "cn": "仪式，典礼"
      },
      {
        "w": "write",
        "ipa": "/raɪt/",
        "pos": "v.",
        "cn": "写"
      }
    ],
    "tip": "三者同音。right 表“正确/权利”；rite 表“仪式”（宗教 ritual）；write 表“书写”。"
  },
  {
    "g": [
      {
        "w": "role",
        "ipa": "/rəʊl/",
        "pos": "n.",
        "cn": "角色，作用"
      },
      {
        "w": "roll",
        "ipa": "/rəʊl/",
        "pos": "n./v.",
        "cn": "滚动；卷；名单"
      }
    ],
    "tip": "两者同音。role 表“角色/作用”；roll 含 ll 表“滚动/名单”（roll call 点名）。"
  },
  {
    "g": [
      {
        "w": "root",
        "ipa": "/ruːt/",
        "pos": "n./v.",
        "cn": "根；根源"
      },
      {
        "w": "route",
        "ipa": "/ruːt/",
        "pos": "n.",
        "cn": "路线，途径"
      }
    ],
    "tip": "root 含 oo 表“根/根源”；route 含 ou 表“路线”（route）。"
  },
  {
    "g": [
      {
        "w": "shear",
        "ipa": "/ʃɪə/",
        "pos": "v.",
        "cn": "剪（羊毛）；剪切"
      },
      {
        "w": "sheer",
        "ipa": "/ʃɪə/",
        "pos": "adj.",
        "cn": "纯粹的；陡峭的"
      }
    ],
    "tip": "两者同音。shear 含 ea 对应“剪”（剪羊毛）；sheer 含 ee 表“纯粹/陡峭”（sheer luck）。"
  },
  {
    "g": [
      {
        "w": "shone",
        "ipa": "/ʃɒn/",
        "pos": "v.",
        "cn": "shine 的过去式（发光）"
      },
      {
        "w": "shown",
        "ipa": "/ʃəʊn/",
        "pos": "v.",
        "cn": "show 的过去分词（展示）"
      }
    ],
    "tip": "shone 是 shine 的过去式“发光”；shown 是 show 的过去分词“被展示”。"
  },
  {
    "g": [
      {
        "w": "soar",
        "ipa": "/sɔː/",
        "pos": "v.",
        "cn": "高飞，猛增"
      },
      {
        "w": "sore",
        "ipa": "/sɔː/",
        "pos": "adj./n.",
        "cn": "疼痛的；痛处"
      }
    ],
    "tip": "两者同音。soar 含 oa 表“高飞/飙升”；sore 含 e 表“疼痛”（sore throat）。"
  },
  {
    "g": [
      {
        "w": "sole",
        "ipa": "/səʊl/",
        "pos": "adj./n.",
        "cn": "唯一的；脚底"
      },
      {
        "w": "soul",
        "ipa": "/səʊl/",
        "pos": "n.",
        "cn": "灵魂，心灵"
      }
    ],
    "tip": "两者同音。sole 含 e 表“唯一/脚底”；soul 含 ou 表“灵魂”。"
  },
  {
    "g": [
      {
        "w": "statue",
        "ipa": "/ˈstætʃuː/",
        "pos": "n.",
        "cn": "雕像"
      },
      {
        "w": "stature",
        "ipa": "/ˈstætʃə/",
        "pos": "n.",
        "cn": "身高；声望"
      },
      {
        "w": "statute",
        "ipa": "/ˈstætʃuːt/",
        "pos": "n.",
        "cn": "法规，成文法"
      }
    ],
    "tip": "statue 表“雕像”；stature 含 r 表“身高/声望”；statute 含 t 表“法规”（law 联想）。"
  },
  {
    "g": [
      {
        "w": "storey",
        "ipa": "/ˈstɔːri/",
        "pos": "n.",
        "cn": "楼层（英式）"
      },
      {
        "w": "story",
        "ipa": "/ˈstɔːri/",
        "pos": "n.",
        "cn": "故事"
      }
    ],
    "tip": "storey 含 e 表“楼层”（建筑）；story 表“故事”。"
  },
  {
    "g": [
      {
        "w": "straight",
        "ipa": "/streɪt/",
        "pos": "adj./adv.",
        "cn": "直的；直接地"
      },
      {
        "w": "strait",
        "ipa": "/streɪt/",
        "pos": "n.",
        "cn": "海峡；困境"
      }
    ],
    "tip": "两者同音。straight 含 ght 表“直/直接”；strait 表“海峡/困境”（strait 窄）。"
  },
  {
    "g": [
      {
        "w": "symbol",
        "ipa": "/ˈsɪmbl/",
        "pos": "n.",
        "cn": "象征，符号"
      },
      {
        "w": "cymbal",
        "ipa": "/ˈsɪmbl/",
        "pos": "n.",
        "cn": "（打击乐器）铙钹"
      }
    ],
    "tip": "两者同音。symbol 表“象征/符号”；cymbal 含 cy 表“铙钹”（乐器）。"
  },
  {
    "g": [
      {
        "w": "tail",
        "ipa": "/teɪl/",
        "pos": "n./v.",
        "cn": "尾巴；尾随"
      },
      {
        "w": "tale",
        "ipa": "/teɪl/",
        "pos": "n.",
        "cn": "故事，传说"
      }
    ],
    "tip": "两者同音。tail 含 ai 表“尾巴/尾随”；tale 含 e 表“故事/传说”（fairytale）。"
  },
  {
    "g": [
      {
        "w": "tenant",
        "ipa": "/ˈtenənt/",
        "pos": "n.",
        "cn": "房客，租户"
      },
      {
        "w": "tenet",
        "ipa": "/ˈtenɪt/",
        "pos": "n.",
        "cn": "信条，原则"
      }
    ],
    "tip": "tenant 含 ant 表“房客”（租住）；tenet 含 et 表“信条/原则”。"
  },
  {
    "g": [
      {
        "w": "threw",
        "ipa": "/θruː/",
        "pos": "v.",
        "cn": "throw 的过去式（扔）"
      },
      {
        "w": "through",
        "ipa": "/θruː/",
        "pos": "prep./adv.",
        "cn": "穿过；通过"
      },
      {
        "w": "thorough",
        "ipa": "/ˈθʌrə/",
        "pos": "adj.",
        "cn": "彻底的，详尽的"
      }
    ],
    "tip": "threw 是 throw 过去式“扔”；through 表“穿过”；thorough 含 o 表“彻底/详尽”（发音不同）。"
  },
  {
    "g": [
      {
        "w": "throne",
        "ipa": "/θrəʊn/",
        "pos": "n.",
        "cn": "王位，宝座"
      },
      {
        "w": "thrown",
        "ipa": "/θrəʊn/",
        "pos": "v.",
        "cn": "throw 的过去分词（被扔）"
      }
    ],
    "tip": "两者同音。throne 表“王位/宝座”；thrown 是 throw 的过去分词“被扔”。"
  },
  {
    "g": [
      {
        "w": "vain",
        "ipa": "/veɪn/",
        "pos": "adj.",
        "cn": "徒劳的；自负的"
      },
      {
        "w": "vane",
        "ipa": "/veɪn/",
        "pos": "n.",
        "cn": "风向标"
      },
      {
        "w": "vein",
        "ipa": "/veɪn/",
        "pos": "n.",
        "cn": "血管；纹理"
      }
    ],
    "tip": "三者同音。vain 表“徒劳/自负”（in vain）；vane 表“风向标”；vein 含 ei 表“血管/静脉”。"
  },
  {
    "g": [
      {
        "w": "vary",
        "ipa": "/ˈveəri/",
        "pos": "v.",
        "cn": "变化，不同"
      },
      {
        "w": "very",
        "ipa": "/ˈveri/",
        "pos": "adv./adj.",
        "cn": "非常；正是的"
      }
    ],
    "tip": "vary 含 a 是动词“变化/改变”；very 含 e 是副词“非常”/形容词“恰好的”。"
  },
  {
    "g": [
      {
        "w": "vicious",
        "ipa": "/ˈvɪʃəs/",
        "pos": "adj.",
        "cn": "凶恶的，恶毒的"
      },
      {
        "w": "viscous",
        "ipa": "/ˈvɪskəs/",
        "pos": "adj.",
        "cn": "黏稠的"
      }
    ],
    "tip": "vicious 表“凶恶/恶毒”（vice 恶习）；viscous 含 sc 表“黏稠的”（黏度 viscosity）。"
  },
  {
    "g": [
      {
        "w": "waive",
        "ipa": "/weɪv/",
        "pos": "v.",
        "cn": "放弃（权利）；免除"
      },
      {
        "w": "wave",
        "ipa": "/weɪv/",
        "pos": "n./v.",
        "cn": "波浪；挥手"
      }
    ],
    "tip": "两者同音。waive 含 i 表“放弃权利/免除”；wave 表“波浪/挥手”。"
  },
  {
    "g": [
      {
        "w": "weak",
        "ipa": "/wiːk/",
        "pos": "adj.",
        "cn": "虚弱的，弱的"
      },
      {
        "w": "week",
        "ipa": "/wiːk/",
        "pos": "n.",
        "cn": "星期，一周"
      }
    ],
    "tip": "两者同音。weak 含 ea 表“虚弱”；week 含 ee 表“星期”（七天）。"
  },
  {
    "g": [
      {
        "w": "wood",
        "ipa": "/wʊd/",
        "pos": "n.",
        "cn": "木头，树林"
      },
      {
        "w": "would",
        "ipa": "/wʊd/",
        "pos": "v.",
        "cn": "will 的过去式（将；会）"
      }
    ],
    "tip": "两者同音。wood 含 oo 表“木头/树林”；would 是情态动词。"
  },
  {
    "g": [
      {
        "w": "yoke",
        "ipa": "/jəʊk/",
        "pos": "n./v.",
        "cn": "轭；束缚"
      },
      {
        "w": "yolk",
        "ipa": "/jəʊk/",
        "pos": "n.",
        "cn": "蛋黄"
      }
    ],
    "tip": "两者同音。yoke 表“轭/束缚”（驾驭）；yolk 含 l 表“蛋黄”。"
  },
  {
    "g": [
      {
        "w": "your",
        "ipa": "/jɔː/",
        "pos": "det.",
        "cn": "你的（形容词性物主代词）"
      },
      {
        "w": "you're",
        "ipa": "/jɔː/",
        "pos": "缩写",
        "cn": "you are 的缩写"
      }
    ],
    "tip": "两者同音。your 是“你的”；you’re 是 you are 的缩写。"
  },
  {
    "g": [
      {
        "w": "whose",
        "ipa": "/huːz/",
        "pos": "pron./det.",
        "cn": "谁的；其（关系代词）"
      },
      {
        "w": "who's",
        "ipa": "/huːz/",
        "pos": "缩写",
        "cn": "who is / who has 的缩写"
      }
    ],
    "tip": "两者同音。whose 表“谁的/其”；who’s 是 who is 或 who has 的缩写。"
  },
  {
    "g": [
      {
        "w": "their",
        "ipa": "/ðeə/",
        "pos": "det.",
        "cn": "他们的"
      },
      {
        "w": "there",
        "ipa": "/ðeə/",
        "pos": "adv.",
        "cn": "那里"
      },
      {
        "w": "they're",
        "ipa": "/ðeə/",
        "pos": "缩写",
        "cn": "they are 的缩写"
      }
    ],
    "tip": "三者同音。their 表“他们的”；there 表“那里”；they’re 是 they are 的缩写。"
  },
  {
    "g": [
      {
        "w": "all together",
        "ipa": "/ɔːl təˈɡeðə/",
        "pos": "短语",
        "cn": "一起，同时（副词短语）"
      },
      {
        "w": "altogether",
        "ipa": "/ˌɔːltəˈɡeðə/",
        "pos": "adv.",
        "cn": "完全地；总共"
      }
    ],
    "tip": "all together 表“（大家）一起”；altogether 表“完全/总共”。"
  },
  {
    "g": [
      {
        "w": "every day",
        "ipa": "/ˈevri deɪ/",
        "pos": "短语",
        "cn": "每天（时间状语）"
      },
      {
        "w": "everyday",
        "ipa": "/ˈevrideɪ/",
        "pos": "adj.",
        "cn": "日常的（形容词）"
      }
    ],
    "tip": "every day 是时间状语“每天”；everyday 是形容词“日常的”。"
  },
  {
    "g": [
      {
        "w": "costume",
        "ipa": "/ˈkɒstjuːm/",
        "pos": "n.",
        "cn": "戏服，服装"
      },
      {
        "w": "custom",
        "ipa": "/ˈkʌstəm/",
        "pos": "n.",
        "cn": "风俗，习惯"
      },
      {
        "w": "customs",
        "ipa": "/ˈkʌstəmz/",
        "pos": "n.",
        "cn": "海关；关税"
      }
    ],
    "tip": "costume 含 o，指“戏服/服装”；custom 表“风俗/习惯”；customs 复数形式专指“海关/关税”。三者重音与元音不同。"
  },
  {
    "g": [
      {
        "w": "content",
        "ipa": "/ˈkɒntent/",
        "pos": "n./adj.",
        "cn": "内容；满足的"
      },
      {
        "w": "contend",
        "ipa": "/kənˈtend/",
        "pos": "v.",
        "cn": "争辩；竞争"
      }
    ],
    "tip": "content 重音在前，表“内容/满足的”；contend 重音在后，表“争辩/竞争”（contend with 对付）。"
  },
  {
    "g": [
      {
        "w": "cereal",
        "ipa": "/ˈsɪəriəl/",
        "pos": "n.",
        "cn": "谷类食品"
      },
      {
        "w": "serial",
        "ipa": "/ˈsɪəriəl/",
        "pos": "adj./n.",
        "cn": "连续的；连载"
      }
    ],
    "tip": "两者同音。cereal 表“谷物/麦片”；serial 表“连续的/连载”（serial number 序号）。"
  },
  {
    "g": [
      {
        "w": "cease",
        "ipa": "/siːs/",
        "pos": "v.",
        "cn": "停止，终止"
      },
      {
        "w": "seize",
        "ipa": "/siːz/",
        "pos": "v.",
        "cn": "抓住，夺取"
      }
    ],
    "tip": "cease 末尾清音 /s/ 表“停止”（cease fire 停火）；seize 末尾浊音 /z/，表“抓住/夺取”。"
  },
  {
    "g": [
      {
        "w": "clash",
        "ipa": "/klæʃ/",
        "pos": "v./n.",
        "cn": "冲突，抵触"
      },
      {
        "w": "crash",
        "ipa": "/kræʃ/",
        "pos": "v./n.",
        "cn": "碰撞，坠毁"
      },
      {
        "w": "crush",
        "ipa": "/krʌʃ/",
        "pos": "v./n.",
        "cn": "压碎；拥挤"
      }
    ],
    "tip": "clash 表“冲突/意见不合”；crash 表“（交通工具）碰撞/坠毁”；crush 表“压碎/挤”。"
  },
  {
    "g": [
      {
        "w": "cue",
        "ipa": "/kjuː/",
        "pos": "n./v.",
        "cn": "提示，暗示"
      },
      {
        "w": "queue",
        "ipa": "/kjuː/",
        "pos": "n./v.",
        "cn": "队列；排队"
      }
    ],
    "tip": "两者同音。cue 表“提示/暗示”（take the cue）；queue 表“队列/排队”。"
  },
  {
    "g": [
      {
        "w": "drawn",
        "ipa": "/drɔːn/",
        "pos": "v./adj.",
        "cn": "draw 的过去分词；疲惫的"
      },
      {
        "w": "drown",
        "ipa": "/draʊn/",
        "pos": "v.",
        "cn": "溺水，淹没"
      }
    ],
    "tip": "drawn 是 draw 的过去分词“被拉/画”；drown 表“溺水/淹没”（drown out 淹没声音）。"
  },
  {
    "g": [
      {
        "w": "flower",
        "ipa": "/ˈflaʊə/",
        "pos": "n.",
        "cn": "花"
      },
      {
        "w": "flour",
        "ipa": "/ˈflaʊə/",
        "pos": "n.",
        "cn": "面粉"
      }
    ],
    "tip": "两者同音。flower 表“花”；flour 表“面粉”。"
  },
  {
    "g": [
      {
        "w": "bare",
        "ipa": "/beə/",
        "pos": "adj./v.",
        "cn": "裸露的；露出"
      },
      {
        "w": "bear",
        "ipa": "/beə/",
        "pos": "v./n.",
        "cn": "忍受；熊"
      }
    ],
    "tip": "两者同音。bare 表“赤裸/光秃”；bear 表“忍受/承担”或名词“熊”。"
  },
  {
    "g": [
      {
        "w": "beat",
        "ipa": "/biːt/",
        "pos": "v./n.",
        "cn": "打；节拍"
      },
      {
        "w": "beet",
        "ipa": "/biːt/",
        "pos": "n.",
        "cn": "甜菜"
      }
    ],
    "tip": "两者同音。beat 表“击打/节拍/打败”；beet 含 ee 表“甜菜”（蔬菜）。"
  },
  {
    "g": [
      {
        "w": "berry",
        "ipa": "/ˈberi/",
        "pos": "n.",
        "cn": "浆果"
      },
      {
        "w": "bury",
        "ipa": "/ˈberi/",
        "pos": "v.",
        "cn": "埋葬"
      }
    ],
    "tip": "两者同音。berry 表“浆果”（strawberry）；bury 表“埋葬/掩埋”。"
  },
  {
    "g": [
      {
        "w": "berth",
        "ipa": "/bɜːθ/",
        "pos": "n.",
        "cn": "卧铺；停泊位"
      },
      {
        "w": "birth",
        "ipa": "/bɜːθ/",
        "pos": "n.",
        "cn": "出生"
      }
    ],
    "tip": "两者同音。berth 表“（车船）铺位/泊位”；birth 表“出生/诞生”（give birth to）。"
  },
  {
    "g": [
      {
        "w": "blew",
        "ipa": "/bluː/",
        "pos": "v.",
        "cn": "blow 的过去式（吹）"
      },
      {
        "w": "blue",
        "ipa": "/bluː/",
        "pos": "adj./n.",
        "cn": "蓝色的；忧郁"
      }
    ],
    "tip": "两者同音。blew 是 blow 的过去式“吹”；blue 表“蓝色/忧郁”。"
  },
  {
    "g": [
      {
        "w": "boar",
        "ipa": "/bɔː/",
        "pos": "n.",
        "cn": "野猪"
      },
      {
        "w": "bore",
        "ipa": "/bɔː/",
        "pos": "v./n.",
        "cn": "使厌烦；钻孔"
      }
    ],
    "tip": "两者同音。boar 表“野猪”（动物）；bore 是 bear 的过去式 / 动词“使厌烦、钻孔”。"
  },
  {
    "g": [
      {
        "w": "bread",
        "ipa": "/bred/",
        "pos": "n.",
        "cn": "面包"
      },
      {
        "w": "bred",
        "ipa": "/bred/",
        "pos": "v.",
        "cn": "breed 的过去式（繁殖）"
      }
    ],
    "tip": "两者同音。bread 表“面包”（食物）；bred 是 breed 的过去式“繁殖/饲养”。"
  },
  {
    "g": [
      {
        "w": "cell",
        "ipa": "/sel/",
        "pos": "n.",
        "cn": "细胞；牢房"
      },
      {
        "w": "sell",
        "ipa": "/sel/",
        "pos": "v.",
        "cn": "卖"
      }
    ],
    "tip": "两者同音。cell 表“细胞/小房间”；sell 表“出售”。"
  },
  {
    "g": [
      {
        "w": "cent",
        "ipa": "/sent/",
        "pos": "n.",
        "cn": "分（货币）"
      },
      {
        "w": "scent",
        "ipa": "/sent/",
        "pos": "n.",
        "cn": "气味，香味"
      },
      {
        "w": "sent",
        "ipa": "/sent/",
        "pos": "v.",
        "cn": "send 的过去式（寄送）"
      }
    ],
    "tip": "三者同音。cent 表“分币”；scent 含 sc 表“气味/香水”；sent 是 send 的过去式。"
  },
  {
    "g": [
      {
        "w": "cheap",
        "ipa": "/tʃiːp/",
        "pos": "adj.",
        "cn": "便宜的"
      },
      {
        "w": "cheep",
        "ipa": "/tʃiːp/",
        "pos": "v./n.",
        "cn": "（鸟）吱吱叫"
      }
    ],
    "tip": "两者同音。cheap 表“廉价/便宜”；cheep 表“（小鸟）吱吱叫”。"
  },
  {
    "g": [
      {
        "w": "creak",
        "ipa": "/kriːk/",
        "pos": "v./n.",
        "cn": "嘎吱作响"
      },
      {
        "w": "creek",
        "ipa": "/kriːk/",
        "pos": "n.",
        "cn": "小溪"
      }
    ],
    "tip": "两者同音。creak 表“（门/地板）嘎吱响”；creek 表“小溪/小湾”。"
  },
  {
    "g": [
      {
        "w": "dear",
        "ipa": "/dɪə/",
        "pos": "adj./n.",
        "cn": "亲爱的；昂贵的"
      },
      {
        "w": "deer",
        "ipa": "/dɪə/",
        "pos": "n.",
        "cn": "鹿"
      }
    ],
    "tip": "两者同音。dear 表“亲爱的/昂贵的”；deer 表“鹿”（动物）。"
  },
  {
    "g": [
      {
        "w": "dew",
        "ipa": "/djuː/",
        "pos": "n.",
        "cn": "露水"
      },
      {
        "w": "due",
        "ipa": "/djuː/",
        "pos": "adj.",
        "cn": "到期的；应有的"
      }
    ],
    "tip": "两者同音。dew 表“露水”；due 表“到期的/应得的”（due to 由于）。"
  },
  {
    "g": [
      {
        "w": "doe",
        "ipa": "/dəʊ/",
        "pos": "n.",
        "cn": "母鹿"
      },
      {
        "w": "dough",
        "ipa": "/dəʊ/",
        "pos": "n.",
        "cn": "面团"
      }
    ],
    "tip": "两者同音。doe 表“母鹿/母兔”；dough 表“面团”。"
  },
  {
    "g": [
      {
        "w": "draft",
        "ipa": "/drɑːft/",
        "pos": "n./v.",
        "cn": "草稿；起草（美式）"
      },
      {
        "w": "draught",
        "ipa": "/drɑːft/",
        "pos": "n.",
        "cn": "气流；一饮（英式）"
      }
    ],
    "tip": "两者同音。draft 美式表“草稿/起草”；draught 英式表“穿堂风/一饮”。"
  },
  {
    "g": [
      {
        "w": "earn",
        "ipa": "/ɜːn/",
        "pos": "v.",
        "cn": "赚得，挣得"
      },
      {
        "w": "urn",
        "ipa": "/ɜːn/",
        "pos": "n.",
        "cn": "瓮，骨灰瓮"
      }
    ],
    "tip": "两者同音。earn 表“赚取/赢得”（earn money）；urn 表“瓮/骨灰瓮”。"
  },
  {
    "g": [
      {
        "w": "feat",
        "ipa": "/fiːt/",
        "pos": "n.",
        "cn": "功绩，成就"
      },
      {
        "w": "feet",
        "ipa": "/fiːt/",
        "pos": "n.",
        "cn": "foot 的复数（脚）"
      }
    ],
    "tip": "两者同音。feat 表“功绩/壮举”；feet 是 foot 的复数“脚”。"
  },
  {
    "g": [
      {
        "w": "fir",
        "ipa": "/fɜː/",
        "pos": "n.",
        "cn": "冷杉"
      },
      {
        "w": "fur",
        "ipa": "/fɜː/",
        "pos": "n.",
        "cn": "毛皮"
      }
    ],
    "tip": "两者同音。fir 含 i 表“冷杉”（树）；fur 含 u 表“毛皮”。"
  },
  {
    "g": [
      {
        "w": "flee",
        "ipa": "/fliː/",
        "pos": "v.",
        "cn": "逃跑"
      },
      {
        "w": "flea",
        "ipa": "/fliː/",
        "pos": "n.",
        "cn": "跳蚤"
      }
    ],
    "tip": "两者同音。flee 表“逃走/逃离”；flea 表“跳蚤”（昆虫）。"
  },
  {
    "g": [
      {
        "w": "flu",
        "ipa": "/fluː/",
        "pos": "n.",
        "cn": "流感"
      },
      {
        "w": "flew",
        "ipa": "/fluː/",
        "pos": "v.",
        "cn": "fly 的过去式（飞）"
      },
      {
        "w": "flue",
        "ipa": "/fluː/",
        "pos": "n.",
        "cn": "烟道"
      }
    ],
    "tip": "三者同音。flu 是流感；flew 是 fly 的过去式“飞”；flue 表“烟道/管道”。"
  },
  {
    "g": [
      {
        "w": "heal",
        "ipa": "/hiːl/",
        "pos": "v.",
        "cn": "治愈"
      },
      {
        "w": "heel",
        "ipa": "/hiːl/",
        "pos": "n.",
        "cn": "脚后跟"
      }
    ],
    "tip": "两者同音。heal 表“治愈/愈合”；heel 表“脚后跟/鞋跟”。"
  },
  {
    "g": [
      {
        "w": "herd",
        "ipa": "/hɜːd/",
        "pos": "n./v.",
        "cn": "兽群；放牧"
      },
      {
        "w": "heard",
        "ipa": "/hɜːd/",
        "pos": "v.",
        "cn": "hear 的过去式（听到）"
      }
    ],
    "tip": "两者同音。herd 表“兽群/牧群”；heard 是 hear 的过去式“听到”。"
  },
  {
    "g": [
      {
        "w": "knead",
        "ipa": "/niːd/",
        "pos": "v.",
        "cn": "揉，捏（面团）"
      },
      {
        "w": "need",
        "ipa": "/niːd/",
        "pos": "v./n.",
        "cn": "需要"
      }
    ],
    "tip": "两者同音。knead 含不发音 k，表“揉/捏面团”；need 表“需要”。"
  },
  {
    "g": [
      {
        "w": "lone",
        "ipa": "/ləʊn/",
        "pos": "adj.",
        "cn": "孤单的"
      },
      {
        "w": "loan",
        "ipa": "/ləʊn/",
        "pos": "n./v.",
        "cn": "贷款；借出"
      }
    ],
    "tip": "两者同音。lone 表“孤独的”；loan 表“贷款/借出”。"
  },
  {
    "g": [
      {
        "w": "meat",
        "ipa": "/miːt/",
        "pos": "n.",
        "cn": "肉"
      },
      {
        "w": "meet",
        "ipa": "/miːt/",
        "pos": "v.",
        "cn": "遇见，会面"
      }
    ],
    "tip": "两者同音。meat 表“肉”（食物）；meet 表“遇见/会面”。"
  },
  {
    "g": [
      {
        "w": "mite",
        "ipa": "/maɪt/",
        "pos": "n.",
        "cn": "螨虫；一点点"
      },
      {
        "w": "might",
        "ipa": "/maɪt/",
        "pos": "v./n.",
        "cn": "可能；力量"
      }
    ],
    "tip": "两者同音。mite 表“螨虫/少量”；might 是情态动词“可能”或名词“力量”。"
  },
  {
    "g": [
      {
        "w": "pea",
        "ipa": "/piː/",
        "pos": "n.",
        "cn": "豌豆"
      },
      {
        "w": "pee",
        "ipa": "/piː/",
        "pos": "v./n.",
        "cn": "小便"
      }
    ],
    "tip": "两者同音。pea 表“豌豆”；pee 表“小便”。注意语境区分。"
  },
  {
    "g": [
      {
        "w": "sow",
        "ipa": "/səʊ/",
        "pos": "v.",
        "cn": "播种"
      },
      {
        "w": "sew",
        "ipa": "/səʊ/",
        "pos": "v.",
        "cn": "缝纫"
      }
    ],
    "tip": "两者同音。sow 表“播种/散布”；sew 表“缝/缝纫”（sew a button）。"
  },
  {
    "g": [
      {
        "w": "steal",
        "ipa": "/stiːl/",
        "pos": "v.",
        "cn": "偷，窃取"
      },
      {
        "w": "steel",
        "ipa": "/stiːl/",
        "pos": "n.",
        "cn": "钢"
      }
    ],
    "tip": "两者同音。steal 表“偷窃”；steel 表“钢/钢铁”。"
  },
  {
    "g": [
      {
        "w": "straight",
        "ipa": "/streɪt/",
        "pos": "adj./adv.",
        "cn": "直的；直接地"
      },
      {
        "w": "strate",
        "ipa": "/streɪt/",
        "pos": "n.",
        "cn": "层（地质）"
      }
    ],
    "tip": "straight 表“直的/直接地”（straight line）；strate 表“地层”（地质用语）。"
  },
  {
    "g": [
      {
        "w": "suite",
        "ipa": "/swiːt/",
        "pos": "n.",
        "cn": "套房；组曲"
      },
      {
        "w": "sweet",
        "ipa": "/swiːt/",
        "pos": "adj./n.",
        "cn": "甜的；糖果"
      }
    ],
    "tip": "两者同音。suite 表“套房/组曲”；sweet 表“甜的/糖果”。"
  },
  {
    "g": [
      {
        "w": "taut",
        "ipa": "/tɔːt/",
        "pos": "adj.",
        "cn": "拉紧的，绷紧的"
      },
      {
        "w": "taught",
        "ipa": "/tɔːt/",
        "pos": "v.",
        "cn": "teach 的过去式（教）"
      }
    ],
    "tip": "两者同音。taut 表“拉紧的/紧绷的”；taught 是 teach 的过去式“教”。"
  },
  {
    "g": [
      {
        "w": "access",
        "ipa": "/ˈækses/",
        "pos": "n./v.",
        "cn": "进入；使用权"
      },
      {
        "w": "assess",
        "ipa": "/əˈses/",
        "pos": "v.",
        "cn": "评估；估价"
      },
      {
        "w": "asset",
        "ipa": "/ˈæset/",
        "pos": "n.",
        "cn": "资产；财富"
      },
      {
        "w": "assert",
        "ipa": "/əˈsɜːt/",
        "pos": "v.",
        "cn": "断言；坚持"
      }
    ],
    "tip": "access 表“进入/使用权”（have access to）；assess 表“评估”（assess the risk）；asset 表“资产”（常用复数 assets）；assert 表“断言/坚持主张”（assert oneself 表现自信）。"
  },
  {
    "g": [
      {
        "w": "acquire",
        "ipa": "/əˈkwaɪə/",
        "pos": "v.",
        "cn": "获得；学到"
      },
      {
        "w": "inquire",
        "ipa": "/ɪnˈkwaɪə/",
        "pos": "v.",
        "cn": "询问；调查"
      },
      {
        "w": "require",
        "ipa": "/rɪˈkwaɪə/",
        "pos": "v.",
        "cn": "需要；要求"
      },
      {
        "w": "enquire",
        "ipa": "/ɪnˈkwaɪə/",
        "pos": "v.",
        "cn": "（=inquire）询问"
      }
    ],
    "tip": "ac- 表“朝向”→acquire 得到；in-/en- 表“进入”→inquire 打听；re- 表“加强/反复”→require 要求（较正式）。"
  },
  {
    "g": [
      {
        "w": "alternate",
        "ipa": "/ˈɔːltənət/",
        "pos": "adj./v.",
        "cn": "交替的；轮流"
      },
      {
        "w": "alternative",
        "ipa": "/ɔːlˈtɜːnətɪv/",
        "pos": "n./adj.",
        "cn": "替代品；备选的"
      }
    ],
    "tip": "alternate 侧重“轮流/交替”（alternate between A and B）；alternative 侧重“可选替代”（an alternative to）。重音位置不同。"
  },
  {
    "g": [
      {
        "w": "altitude",
        "ipa": "/ˈæltɪtjuːd/",
        "pos": "n.",
        "cn": "高度；海拔"
      },
      {
        "w": "aptitude",
        "ipa": "/ˈæptɪtjuːd/",
        "pos": "n.",
        "cn": "天资；才能"
      },
      {
        "w": "attitude",
        "ipa": "/ˈætɪtjuːd/",
        "pos": "n.",
        "cn": "态度"
      },
      {
        "w": "latitude",
        "ipa": "/ˈlætɪtjuːd/",
        "pos": "n.",
        "cn": "纬度；自由"
      }
    ],
    "tip": "alt- 高；apt- 适合→天赋；att- 朝向→态度；lat- 宽→纬度/自由度。"
  },
  {
    "g": [
      {
        "w": "ambiguous",
        "ipa": "/æmˈbɪɡjuəs/",
        "pos": "adj.",
        "cn": "模棱两可的"
      },
      {
        "w": "ambitious",
        "ipa": "/æmˈbɪʃəs/",
        "pos": "adj.",
        "cn": "有雄心的"
      },
      {
        "w": "ambivalent",
        "ipa": "/æmˈbɪvələnt/",
        "pos": "adj.",
        "cn": "矛盾的（既爱又恨）"
      }
    ],
    "tip": "ambi- 表“两”→ambiguous 两种解释、ambivalent 两种情感；ambitious 表“野心/雄心”。"
  },
  {
    "g": [
      {
        "w": "anecdote",
        "ipa": "/ˈænɪkdəʊt/",
        "pos": "n.",
        "cn": "轶事"
      },
      {
        "w": "antidote",
        "ipa": "/ˈæntɪdəʊt/",
        "pos": "n.",
        "cn": "解毒剂"
      },
      {
        "w": "anecdotal",
        "ipa": "/ˌænɪkˈdəʊtl/",
        "pos": "adj.",
        "cn": "轶事的；传闻的"
      }
    ],
    "tip": "an-ec-dote 表“未发表”→轶事；anti-dote 表“抗毒”→解毒剂；anecdotal evidence 常作“传闻性证据”。"
  },
  {
    "g": [
      {
        "w": "announce",
        "ipa": "/əˈnaʊns/",
        "pos": "v.",
        "cn": "宣布"
      },
      {
        "w": "denounce",
        "ipa": "/dɪˈnaʊns/",
        "pos": "v.",
        "cn": "谴责；告发"
      },
      {
        "w": "pronounce",
        "ipa": "/prəˈnaʊns/",
        "pos": "v.",
        "cn": "发音；宣告"
      },
      {
        "w": "renounce",
        "ipa": "/rɪˈnaʊns/",
        "pos": "v.",
        "cn": "放弃；抛弃"
      }
    ],
    "tip": "an- 加强→公开宣布；de- 向下→公开谴责；pro- 向前→发音/宣判；re- 反→摒弃。"
  },
  {
    "g": [
      {
        "w": "appeal",
        "ipa": "/əˈpiːl/",
        "pos": "v./n.",
        "cn": "呼吁；上诉；吸引"
      },
      {
        "w": "appal",
        "ipa": "/əˈpɔːl/",
        "pos": "v.",
        "cn": "使惊骇"
      },
      {
        "w": "applaud",
        "ipa": "/əˈplɔːd/",
        "pos": "v.",
        "cn": "鼓掌；称赞"
      }
    ],
    "tip": "appeal to 表“对……有吸引力/向……呼吁”；appal 拼写少一个 a 但意思完全不同，appal sb 使某人震惊；applaud 表“鼓掌/赞扬”。"
  },
  {
    "g": [
      {
        "w": "arise",
        "ipa": "/əˈraɪz/",
        "pos": "v.",
        "cn": "（问题）出现；起因于"
      },
      {
        "w": "rise",
        "ipa": "/raɪz/",
        "pos": "v.",
        "cn": "上升（不及物）"
      },
      {
        "w": "raise",
        "ipa": "/reɪz/",
        "pos": "v.",
        "cn": "提高；抚养（及物）"
      },
      {
        "w": "arouse",
        "ipa": "/əˈraʊz/",
        "pos": "v.",
        "cn": "唤起（情感）"
      }
    ],
    "tip": "arise 多指“问题产生”（arise from）；rise 不及物“上升”；raise 及物“举起/提高/抚养”；arouse 常用于唤起兴趣/感情。"
  },
  {
    "g": [
      {
        "w": "ascend",
        "ipa": "/əˈsend/",
        "pos": "v.",
        "cn": "上升；攀登"
      },
      {
        "w": "descend",
        "ipa": "/dɪˈsend/",
        "pos": "v.",
        "cn": "下降；源自"
      },
      {
        "w": "transcend",
        "ipa": "/trænˈsend/",
        "pos": "v.",
        "cn": "超越"
      },
      {
        "w": "condescend",
        "ipa": "/ˌkɒndɪˈsend/",
        "pos": "v.",
        "cn": "屈尊；俯就"
      }
    ],
    "tip": "a- 向上、de- 向下、trans- 越过、con- 一起→降尊纡贵。"
  },
  {
    "g": [
      {
        "w": "assert",
        "ipa": "/əˈsɜːt/",
        "pos": "v.",
        "cn": "断言；坚称"
      },
      {
        "w": "insert",
        "ipa": "/ɪnˈsɜːt/",
        "pos": "v.",
        "cn": "插入"
      },
      {
        "w": "desert",
        "ipa": "/dɪˈzɜːt/",
        "pos": "v.",
        "cn": "抛弃；逃跑"
      },
      {
        "w": "dessert",
        "ipa": "/dɪˈzɜːt/",
        "pos": "n.",
        "cn": "甜点"
      }
    ],
    "tip": "as- 加强、in- 进入、de- 离开。dessert 双 s 表“甜点”，结尾重音。"
  },
  {
    "g": [
      {
        "w": "assume",
        "ipa": "/əˈsjuːm/",
        "pos": "v.",
        "cn": "假定；承担（责任）"
      },
      {
        "w": "consume",
        "ipa": "/kənˈsjuːm/",
        "pos": "v.",
        "cn": "消耗；消费"
      },
      {
        "w": "resume",
        "ipa": "/rɪˈzjuːm/",
        "pos": "v.",
        "cn": "恢复；继续"
      },
      {
        "w": "presume",
        "ipa": "/prɪˈzjuːm/",
        "pos": "v.",
        "cn": "推测；擅自"
      },
      {
        "w": "presumptuous",
        "ipa": "/prɪˈzʌmptʃuəs/",
        "pos": "adj.",
        "cn": "放肆的；冒昧的"
      }
    ],
    "tip": "as- 朝向、con- 完全、re- 再、pre- 先。presume 常含“未经授权即行动”的贬义。"
  },
  {
    "g": [
      {
        "w": "attain",
        "ipa": "/əˈteɪn/",
        "pos": "v.",
        "cn": "达到；获得"
      },
      {
        "w": "obtain",
        "ipa": "/əbˈteɪn/",
        "pos": "v.",
        "cn": "获得；取得"
      },
      {
        "w": "contain",
        "ipa": "/kənˈteɪn/",
        "pos": "v.",
        "cn": "包含；克制"
      },
      {
        "w": "sustain",
        "ipa": "/səˈsteɪn/",
        "pos": "v.",
        "cn": "维持；支撑"
      },
      {
        "w": "retain",
        "ipa": "/rɪˈteɪn/",
        "pos": "v.",
        "cn": "保留；记住"
      },
      {
        "w": "detain",
        "ipa": "/dɪˈteɪn/",
        "pos": "v.",
        "cn": "扣留；拘留"
      },
      {
        "w": "maintain",
        "ipa": "/meɪnˈteɪn/",
        "pos": "v.",
        "cn": "维持；主张"
      },
      {
        "w": "pertain",
        "ipa": "/pəˈteɪn/",
        "pos": "v.",
        "cn": "关于；属于"
      }
    ],
    "tip": "tain 表“持”。at- 到→达到；ob- 向→取得；con- 完全→含住；sus- 上→撑住；re- 回→留住；de- 离→扣住；main- 手→维持；per- 遍→涉及。"
  },
  {
    "g": [
      {
        "w": "attend",
        "ipa": "/əˈtend/",
        "pos": "v.",
        "cn": "出席；照料"
      },
      {
        "w": "intend",
        "ipa": "/ɪnˈtend/",
        "pos": "v.",
        "cn": "打算"
      },
      {
        "w": "contend",
        "ipa": "/kənˈtend/",
        "pos": "v.",
        "cn": "主张；竞争"
      },
      {
        "w": "extend",
        "ipa": "/ɪkˈstend/",
        "pos": "v.",
        "cn": "延伸"
      },
      {
        "w": "pretend",
        "ipa": "/prɪˈtend/",
        "pos": "v.",
        "cn": "假装"
      },
      {
        "w": "distend",
        "ipa": "/dɪˈstend/",
        "pos": "v.",
        "cn": "膨胀"
      }
    ],
    "tip": "tend 表“伸”。at- 到→出席；in- 朝向→打算；con- 加强→争；ex- 出→延伸；pre- 前→假装；dis- 分开→胀。"
  },
  {
    "g": [
      {
        "w": "attribute",
        "ipa": "/əˈtrɪbjuːt/",
        "pos": "v./n.",
        "cn": "归因于；属性"
      },
      {
        "w": "contribute",
        "ipa": "/kənˈtrɪbjuːt/",
        "pos": "v.",
        "cn": "贡献；捐款"
      },
      {
        "w": "distribute",
        "ipa": "/dɪˈstrɪbjuːt/",
        "pos": "v.",
        "cn": "分发；分配"
      }
    ],
    "tip": "at- 归因；con- 共同；dis- 分散。搭配：attribute A to B；contribute to；distribute among/to。"
  },
  {
    "g": [
      {
        "w": "board",
        "ipa": "/bɔːd/",
        "pos": "n./v.",
        "cn": "木板；董事会；登（机/船）"
      },
      {
        "w": "broad",
        "ipa": "/brɔːd/",
        "pos": "adj.",
        "cn": "宽的"
      },
      {
        "w": "aboard",
        "ipa": "/əˈbɔːd/",
        "pos": "adv./prep.",
        "cn": "上（船/机）"
      },
      {
        "w": "abroad",
        "ipa": "/əˈbrɔːd/",
        "pos": "adv.",
        "cn": "在国外"
      }
    ],
    "tip": "a- 前缀表“在/去”：aboard 上船、abroad 出国。board 与 broad 拼写近乎颠倒，注意 oa/oa 位置。"
  },
  {
    "g": [
      {
        "w": "bridal",
        "ipa": "/ˈbraɪdl/",
        "pos": "adj.",
        "cn": "新娘的"
      },
      {
        "w": "bridle",
        "ipa": "/ˈbraɪdl/",
        "pos": "n./v.",
        "cn": "马笼头；束缚"
      }
    ],
    "tip": "bridal 联 bride（新娘）；bridle 联 ride（骑马）→ 马具。"
  },
  {
    "g": [
      {
        "w": "cast",
        "ipa": "/kɑːst/",
        "pos": "v./n.",
        "cn": "投掷；演员阵容"
      },
      {
        "w": "caste",
        "ipa": "/kɑːst/",
        "pos": "n.",
        "cn": "种姓；社会等级"
      }
    ],
    "tip": "cast 表“投/派角色”；caste 含 e，专指印度种姓或等级制度。"
  },
  {
    "g": [
      {
        "w": "censor",
        "ipa": "/ˈsensə/",
        "pos": "n./v.",
        "cn": "审查员；审查"
      },
      {
        "w": "censure",
        "ipa": "/ˈsenʃə/",
        "pos": "n./v.",
        "cn": "责难；谴责"
      },
      {
        "w": "sensor",
        "ipa": "/ˈsensə/",
        "pos": "n.",
        "cn": "传感器"
      }
    ],
    "tip": "censor 表“审查/删剪”；censure 是名词/动词“谴责”；sensor 表“传感器”。"
  },
  {
    "g": [
      {
        "w": "clash",
        "ipa": "/klæʃ/",
        "pos": "v./n.",
        "cn": "冲突；抵触"
      },
      {
        "w": "crash",
        "ipa": "/kræʃ/",
        "pos": "v./n.",
        "cn": "（交通工具）撞毁"
      },
      {
        "w": "crush",
        "ipa": "/krʌʃ/",
        "pos": "v./n.",
        "cn": "压碎；拥挤"
      },
      {
        "w": "crunch",
        "ipa": "/krʌntʃ/",
        "pos": "v./n.",
        "cn": "嘎吱作响；危机时刻"
      }
    ],
    "tip": "clash 意见/时间冲突；crash 车辆/飞机坠毁、系统崩溃；crush 压碎；crunch 嘎吱声，the crunch 表“关键时刻”。"
  },
  {
    "g": [
      {
        "w": "coarse",
        "ipa": "/kɔːs/",
        "pos": "adj.",
        "cn": "粗糙的；粗俗的"
      },
      {
        "w": "course",
        "ipa": "/kɔːs/",
        "pos": "n.",
        "cn": "课程；过程；一道菜"
      },
      {
        "w": "hoarse",
        "ipa": "/hɔːs/",
        "pos": "adj.",
        "cn": "（嗓音）沙哑的"
      }
    ],
    "tip": "coarse 表“粗”；course 表“课程/过程”；hoarse 含 h，表“嗓子哑”。三者同音。"
  },
  {
    "g": [
      {
        "w": "compose",
        "ipa": "/kəmˈpəʊz/",
        "pos": "v.",
        "cn": "组成；创作；使镇定"
      },
      {
        "w": "comprise",
        "ipa": "/kəmˈpraɪz/",
        "pos": "v.",
        "cn": "包含；由…组成"
      },
      {
        "w": "composure",
        "ipa": "/kəmˈpəʊʒə/",
        "pos": "n.",
        "cn": "镇定；沉着"
      }
    ],
    "tip": "compose 主语是部分（be composed of）；comprise 主语是整体（comprise 部分）；composure 表“沉着”。"
  },
  {
    "g": [
      {
        "w": "comprehensible",
        "ipa": "/ˌkɒmprɪˈhensəbl/",
        "pos": "adj.",
        "cn": "可理解的"
      },
      {
        "w": "comprehensive",
        "ipa": "/ˌkɒmprɪˈhensɪv/",
        "pos": "adj.",
        "cn": "全面的；综合的"
      }
    ],
    "tip": "comprehensible 表“能被理解”（与 understand 有关）；comprehensive 表“涵盖面广的”（a comprehensive survey）。"
  },
  {
    "g": [
      {
        "w": "concur",
        "ipa": "/kənˈkɜː/",
        "pos": "v.",
        "cn": "同意；同时发生"
      },
      {
        "w": "conquer",
        "ipa": "/ˈkɒŋkə/",
        "pos": "v.",
        "cn": "征服；克服"
      }
    ],
    "tip": "concur 含 cur（跑）→ 一起跑→同意；conquer 含 quer（寻求）→ 征服。"
  },
  {
    "g": [
      {
        "w": "confident",
        "ipa": "/ˈkɒnfɪdənt/",
        "pos": "adj.",
        "cn": "自信的；确信的"
      },
      {
        "w": "confidant",
        "ipa": "/ˈkɒnfɪdænt/",
        "pos": "n.",
        "cn": "知己；密友"
      },
      {
        "w": "confidential",
        "ipa": "/ˌkɒnfɪˈdenʃl/",
        "pos": "adj.",
        "cn": "机密的；亲密的"
      }
    ],
    "tip": "-ent 形容词“自信的”；-ant 名词“知己”；-ial 形容词“机密的”。"
  },
  {
    "g": [
      {
        "w": "conscience",
        "ipa": "/ˈkɒnʃəns/",
        "pos": "n.",
        "cn": "良心"
      },
      {
        "w": "conscious",
        "ipa": "/ˈkɒnʃəs/",
        "pos": "adj.",
        "cn": "有意识的；神志清醒的"
      },
      {
        "w": "conscientious",
        "ipa": "/ˌkɒnʃiˈenʃəs/",
        "pos": "adj.",
        "cn": "认真的；尽责的"
      }
    ],
    "tip": "conscience 名词“良心”（a guilty conscience）；conscious 形容词“有意识的”（be conscious of）；conscientious 形容词“尽职尽责的”。"
  },
  {
    "g": [
      {
        "w": "consequent",
        "ipa": "/ˈkɒnsɪkwənt/",
        "pos": "adj.",
        "cn": "随之而来的；作为结果的"
      },
      {
        "w": "subsequent",
        "ipa": "/ˈsʌbsɪkwənt/",
        "pos": "adj.",
        "cn": "随后的；后来的"
      }
    ],
    "tip": "consequent 侧重“因果”的果；subsequent 侧重“时间上的后”。"
  },
  {
    "g": [
      {
        "w": "considerable",
        "ipa": "/kənˈsɪdərəbl/",
        "pos": "adj.",
        "cn": "相当大的；重要的"
      },
      {
        "w": "considerate",
        "ipa": "/kənˈsɪdərət/",
        "pos": "adj.",
        "cn": "体贴的；考虑周到的"
      }
    ],
    "tip": "considerable 表“数量大”（修饰物）；considerate 表“为人着想”（修饰人）。"
  },
  {
    "g": [
      {
        "w": "conserve",
        "ipa": "/kənˈsɜːv/",
        "pos": "v.",
        "cn": "保护；节约"
      },
      {
        "w": "preserve",
        "ipa": "/prɪˈzɜːv/",
        "pos": "v.",
        "cn": "保存；保护（原样）"
      },
      {
        "w": "reserve",
        "ipa": "/rɪˈzɜːv/",
        "pos": "v./n.",
        "cn": "预订；保留；保护区"
      },
      {
        "w": "deserve",
        "ipa": "/dɪˈzɜːv/",
        "pos": "v.",
        "cn": "值得；应得"
      }
    ],
    "tip": "con- 共同节约；pre- 预先保存；re- 保留备用；de- 加强“应得”（deserve）。"
  },
  {
    "g": [
      {
        "w": "consistent",
        "ipa": "/kənˈsɪstənt/",
        "pos": "adj.",
        "cn": "一致的；持续的"
      },
      {
        "w": "constant",
        "ipa": "/ˈkɒnstənt/",
        "pos": "adj.",
        "cn": "恒定的；持续不断的"
      }
    ],
    "tip": "consistent 强调“前后一致”（consistent with）；constant 强调“不变/不间断”（constant noise）。"
  },
  {
    "g": [
      {
        "w": "contact",
        "ipa": "/ˈkɒntækt/",
        "pos": "n./v.",
        "cn": "联系；接触"
      },
      {
        "w": "contract",
        "ipa": "/ˈkɒntrækt/",
        "pos": "n./v.",
        "cn": "合同；（肌肉）收缩；感染"
      },
      {
        "w": "contrast",
        "ipa": "/ˈkɒntrɑːst/",
        "pos": "n./v.",
        "cn": "对比；反差"
      },
      {
        "w": "context",
        "ipa": "/ˈkɒntekst/",
        "pos": "n.",
        "cn": "语境；上下文；背景"
      },
      {
        "w": "contest",
        "ipa": "/ˈkɒntest/",
        "pos": "n./v.",
        "cn": "比赛；争辩；质疑"
      },
      {
        "w": "content",
        "ipa": "/ˈkɒntent/",
        "pos": "n./adj.",
        "cn": "内容；满足的"
      }
    ],
    "tip": "con- 一同 + tact/tract/trast/text/test/tent。注意重音：名词多在第一音节，动词常在后。"
  },
  {
    "g": [
      {
        "w": "contempt",
        "ipa": "/kənˈtempt/",
        "pos": "n.",
        "cn": "蔑视；轻蔑"
      },
      {
        "w": "content",
        "ipa": "/kənˈtent/",
        "pos": "adj./v.",
        "cn": "满足的；使满足"
      }
    ],
    "tip": "contempt 表“鄙视”；content 表“满足”（be content with）。拼写相近，意思完全不同。"
  },
  {
    "g": [
      {
        "w": "council",
        "ipa": "/ˈkaʊnsl/",
        "pos": "n.",
        "cn": "委员会；理事会"
      },
      {
        "w": "counsel",
        "ipa": "/ˈkaʊnsl/",
        "pos": "n./v.",
        "cn": "忠告；律师；劝告"
      },
      {
        "w": "consul",
        "ipa": "/ˈkɒnsl/",
        "pos": "n.",
        "cn": "领事"
      }
    ],
    "tip": "council 含 cil 表“议事机构”；counsel 含 sel 表“忠告/法律顾问”；consul 表“领事”。"
  },
  {
    "g": [
      {
        "w": "curb",
        "ipa": "/kɜːb/",
        "pos": "v./n.",
        "cn": "抑制；路缘"
      },
      {
        "w": "kerb",
        "ipa": "/kɜːb/",
        "pos": "n.",
        "cn": "（英）路缘"
      }
    ],
    "tip": "curb 兼有动词“抑制”的用法；kerb 是英式拼写，只作名词“路缘”。"
  },
  {
    "g": [
      {
        "w": "dairy",
        "ipa": "/ˈdeəri/",
        "pos": "n.",
        "cn": "乳制品；乳品厂"
      },
      {
        "w": "diary",
        "ipa": "/ˈdaɪəri/",
        "pos": "n.",
        "cn": "日记"
      },
      {
        "w": "daily",
        "ipa": "/ˈdeɪli/",
        "pos": "adj./adv.",
        "cn": "每日的；每天"
      }
    ],
    "tip": "dairy 中 ai 连读，指“乳品”；diary 中 i-a 分开读，指“日记”；daily 结尾 -ly 表“每天”。"
  },
  {
    "g": [
      {
        "w": "deduce",
        "ipa": "/dɪˈdjuːs/",
        "pos": "v.",
        "cn": "推断；演绎"
      },
      {
        "w": "deduct",
        "ipa": "/dɪˈdʌkt/",
        "pos": "v.",
        "cn": "扣除；减除"
      },
      {
        "w": "induce",
        "ipa": "/ɪnˈdjuːs/",
        "pos": "v.",
        "cn": "引起；诱导"
      }
    ],
    "tip": "de- 向下。deduce 表“推断出来”；deduct 表“扣掉”；induce 表“引起/劝说”。"
  },
  {
    "g": [
      {
        "w": "deprive",
        "ipa": "/dɪˈpraɪv/",
        "pos": "v.",
        "cn": "剥夺；使丧失"
      },
      {
        "w": "deprave",
        "ipa": "/dɪˈpreɪv/",
        "pos": "v.",
        "cn": "使腐化；使堕落"
      }
    ],
    "tip": "deprive sb of sth 表“剥夺”；deprave 表“使堕落”（较书面）。"
  },
  {
    "g": [
      {
        "w": "desirable",
        "ipa": "/dɪˈzaɪərəbl/",
        "pos": "adj.",
        "cn": "令人满意的；可取的"
      },
      {
        "w": "desirous",
        "ipa": "/dɪˈzaɪərəs/",
        "pos": "adj.",
        "cn": "渴望的（be desirous of）"
      }
    ],
    "tip": "desirable 主语是“物”或“情况”；desirous 主语是“人”，只作表语。"
  },
  {
    "g": [
      {
        "w": "devote",
        "ipa": "/dɪˈvəʊt/",
        "pos": "v.",
        "cn": "奉献；致力于"
      },
      {
        "w": "devour",
        "ipa": "/dɪˈvaʊə/",
        "pos": "v.",
        "cn": "狼吞虎咽；吞没；贪看"
      }
    ],
    "tip": "devote 表“献身于”；devour 表“吞食/吞噬”（也指贪婪地阅读）。"
  },
  {
    "g": [
      {
        "w": "displace",
        "ipa": "/dɪsˈpleɪs/",
        "pos": "v.",
        "cn": "取代；迫使离开"
      },
      {
        "w": "replace",
        "ipa": "/rɪˈpleɪs/",
        "pos": "v.",
        "cn": "取代；更换"
      },
      {
        "w": "misplace",
        "ipa": "/ˌmɪsˈpleɪs/",
        "pos": "v.",
        "cn": "放错位置"
      }
    ],
    "tip": "displace 常指“迫使（人/群体）离开原位置”；replace 指“替换”；misplace 指“乱放/错放”。"
  },
  {
    "g": [
      {
        "w": "dissatisfied",
        "ipa": "/dɪsˈsætɪsfaɪd/",
        "pos": "adj.",
        "cn": "不满意的（对某事）"
      },
      {
        "w": "unsatisfied",
        "ipa": "/ʌnˈsætɪsfaɪd/",
        "pos": "adj.",
        "cn": "未得到满足的"
      }
    ],
    "tip": "dissatisfied 表“人不满”（be dissatisfied with）；unsatisfied 表“需求/欲望未被满足”。"
  },
  {
    "g": [
      {
        "w": "distinct",
        "ipa": "/dɪˈstɪŋkt/",
        "pos": "adj.",
        "cn": "截然不同的；清晰的"
      },
      {
        "w": "distinctive",
        "ipa": "/dɪˈstɪŋktɪv/",
        "pos": "adj.",
        "cn": "独特的；有特色的"
      },
      {
        "w": "distinguished",
        "ipa": "/dɪˈstɪŋɡwɪʃt/",
        "pos": "adj.",
        "cn": "卓越的；著名的"
      }
    ],
    "tip": "distinct 表“彼此分开/清晰”；distinctive 表“独特特征”；distinguished 表“杰出的”（修饰人）。"
  },
  {
    "g": [
      {
        "w": "dose",
        "ipa": "/dəʊs/",
        "pos": "n./v.",
        "cn": "剂量；服药"
      },
      {
        "w": "doze",
        "ipa": "/dəʊz/",
        "pos": "v./n.",
        "cn": "打盹"
      }
    ],
    "tip": "dose 含 s，表“药量”；doze 含 z，表“打瞌睡”。"
  },
  {
    "g": [
      {
        "w": "emigrate",
        "ipa": "/ˈemɪɡreɪt/",
        "pos": "v.",
        "cn": "（自本国）移居国外"
      },
      {
        "w": "immigrate",
        "ipa": "/ˈɪmɪɡreɪt/",
        "pos": "v.",
        "cn": "（自外国）移入"
      },
      {
        "w": "migrate",
        "ipa": "/maɪˈɡreɪt/",
        "pos": "v.",
        "cn": "迁移（人或动物）"
      }
    ],
    "tip": "e- 向外→移出；im- 向内→移入；migrate 中性，可指人或鸟迁徙。"
  },
  {
    "g": [
      {
        "w": "eminent",
        "ipa": "/ˈemɪnənt/",
        "pos": "adj.",
        "cn": "杰出的；著名的"
      },
      {
        "w": "imminent",
        "ipa": "/ˈɪmɪnənt/",
        "pos": "adj.",
        "cn": "即将发生的"
      },
      {
        "w": "immanent",
        "ipa": "/ˈɪmənənt/",
        "pos": "adj.",
        "cn": "内在的"
      }
    ],
    "tip": "eminent 含 e 表“出众”；imminent 含 i 表“迫近”（imminent danger）；immanent 表“内在的”（哲学）。"
  },
  {
    "g": [
      {
        "w": "endure",
        "ipa": "/ɪnˈdjʊə/",
        "pos": "v.",
        "cn": "忍受；持久"
      },
      {
        "w": "ensure",
        "ipa": "/ɪnˈʃʊə/",
        "pos": "v.",
        "cn": "确保；保证"
      },
      {
        "w": "insure",
        "ipa": "/ɪnˈʃʊə/",
        "pos": "v.",
        "cn": "给…保险"
      },
      {
        "w": "assure",
        "ipa": "/əˈʃʊə/",
        "pos": "v.",
        "cn": "使确信；保证"
      }
    ],
    "tip": "ensure 侧重“确保结果”；insure 侧重“投保”；assure 侧重“使某人放心”；endure 是“忍受/持续”。"
  },
  {
    "g": [
      {
        "w": "especially",
        "ipa": "/ɪˈspeʃəli/",
        "pos": "adv.",
        "cn": "尤其；格外"
      },
      {
        "w": "specially",
        "ipa": "/ˈspeʃəli/",
        "pos": "adv.",
        "cn": "专门地；特意地"
      }
    ],
    "tip": "especially 表“特别（程度）”；specially 表“专门（目的）”。"
  },
  {
    "g": [
      {
        "w": "exceed",
        "ipa": "/ɪkˈsiːd/",
        "pos": "v.",
        "cn": "超过；胜过"
      },
      {
        "w": "excess",
        "ipa": "/ɪkˈses/",
        "pos": "n./adj.",
        "cn": "过量；过度的"
      },
      {
        "w": "access",
        "ipa": "/ˈækses/",
        "pos": "n./v.",
        "cn": "进入；使用权"
      }
    ],
    "tip": "exceed 动词“超过”；excess 名词“过量”；access 表“进入/使用权”。"
  },
  {
    "g": [
      {
        "w": "except",
        "ipa": "/ɪkˈsept/",
        "pos": "prep./conj.",
        "cn": "除…之外"
      },
      {
        "w": "accept",
        "ipa": "/əkˈsept/",
        "pos": "v.",
        "cn": "接受"
      },
      {
        "w": "expect",
        "ipa": "/ɪkˈspekt/",
        "pos": "v.",
        "cn": "期待；预料"
      }
    ],
    "tip": "except 除…外；accept 接受；expect 预期。"
  },
  {
    "g": [
      {
        "w": "explicit",
        "ipa": "/ɪkˈsplɪsɪt/",
        "pos": "adj.",
        "cn": "明确的；直言的"
      },
      {
        "w": "implicit",
        "ipa": "/ɪmˈplɪsɪt/",
        "pos": "adj.",
        "cn": "含蓄的；不言而喻的"
      }
    ],
    "tip": "ex- 向外→明示；im- 向内→暗示。"
  },
  {
    "g": [
      {
        "w": "extend",
        "ipa": "/ɪkˈstend/",
        "pos": "v.",
        "cn": "延伸；扩展"
      },
      {
        "w": "extent",
        "ipa": "/ɪkˈstent/",
        "pos": "n.",
        "cn": "程度；范围"
      },
      {
        "w": "extant",
        "ipa": "/ekˈstænt/",
        "pos": "adj.",
        "cn": "现存的；尚存的"
      }
    ],
    "tip": "extend 动词；extent 名词（to some extent）；extant 形容词“现存的”（较书面）。"
  },
  {
    "g": [
      {
        "w": "faint",
        "ipa": "/feɪnt/",
        "pos": "adj./v.",
        "cn": "微弱的；昏厥"
      },
      {
        "w": "feint",
        "ipa": "/feɪnt/",
        "pos": "n./v.",
        "cn": "假动作；佯攻"
      }
    ],
    "tip": "两者同音。faint 表“微弱/晕倒”；feint 表“佯攻/虚招”。"
  },
  {
    "g": [
      {
        "w": "genius",
        "ipa": "/ˈdʒiːniəs/",
        "pos": "n.",
        "cn": "天才；天赋"
      },
      {
        "w": "genuine",
        "ipa": "/ˈdʒenjuɪn/",
        "pos": "adj.",
        "cn": "真正的；真诚的"
      }
    ],
    "tip": "genius 名词“天才”；genuine 形容词“真的/真诚的”。"
  },
  {
    "g": [
      {
        "w": "gentle",
        "ipa": "/ˈdʒentl/",
        "pos": "adj.",
        "cn": "温和的"
      },
      {
        "w": "genteel",
        "ipa": "/dʒenˈtiːl/",
        "pos": "adj.",
        "cn": "（过分）文雅的；上流社会的"
      }
    ],
    "tip": "gentle 表“温和”；genteel 含 ee 且重音在后，含“矫饰的上流气派”意味。"
  },
  {
    "g": [
      {
        "w": "glance",
        "ipa": "/ɡlɑːns/",
        "pos": "v./n.",
        "cn": "瞥一眼"
      },
      {
        "w": "glimpse",
        "ipa": "/ɡlɪmps/",
        "pos": "v./n.",
        "cn": "一瞥；短暂感受"
      }
    ],
    "tip": "glance 强调“主动快速看一眼”；glimpse 强调“被动看到一眼”或“短暂感受”。"
  },
  {
    "g": [
      {
        "w": "hallow",
        "ipa": "/ˈhæləʊ/",
        "pos": "v.",
        "cn": "使神圣"
      },
      {
        "w": "hollow",
        "ipa": "/ˈhɒləʊ/",
        "pos": "adj./n.",
        "cn": "空的；洞"
      }
    ],
    "tip": "hallow 含 a，表“使神圣”（hallowed ground）；hollow 含 o，表“空的/空心”。"
  },
  {
    "g": [
      {
        "w": "hear",
        "ipa": "/hɪə/",
        "pos": "v.",
        "cn": "听见"
      },
      {
        "w": "here",
        "ipa": "/hɪə/",
        "pos": "adv.",
        "cn": "在这里"
      }
    ],
    "tip": "两者同音。hear 动词“听见”；here 副词“这里”。"
  },
  {
    "g": [
      {
        "w": "hero",
        "ipa": "/ˈhɪərəʊ/",
        "pos": "n.",
        "cn": "英雄"
      },
      {
        "w": "heroin",
        "ipa": "/ˈherəʊɪn/",
        "pos": "n.",
        "cn": "海洛因"
      }
    ],
    "tip": "hero 表“英雄”；heroin 末尾多一个 -in，表“海洛因”（毒品）。"
  },
  {
    "g": [
      {
        "w": "idle",
        "ipa": "/ˈaɪdl/",
        "pos": "adj./v.",
        "cn": "闲置的；懒惰的"
      },
      {
        "w": "idol",
        "ipa": "/ˈaɪdl/",
        "pos": "n.",
        "cn": "偶像"
      },
      {
        "w": "idyll",
        "ipa": "/ˈɪdɪl/",
        "pos": "n.",
        "cn": "田园诗；田园生活"
      }
    ],
    "tip": "idle 与 idol 同音，idle 表“闲置/懒散”，idol 表“偶像”；idyll 表“田园牧歌”。"
  },
  {
    "g": [
      {
        "w": "imply",
        "ipa": "/ɪmˈplaɪ/",
        "pos": "v.",
        "cn": "暗示；意味着"
      },
      {
        "w": "infer",
        "ipa": "/ɪnˈfɜː/",
        "pos": "v.",
        "cn": "推断；推论"
      },
      {
        "w": "implicate",
        "ipa": "/ˈɪmplɪkeɪt/",
        "pos": "v.",
        "cn": "牵连；暗示"
      }
    ],
    "tip": "imply 是说话方“暗示”；infer 是听话方“推断”；implicate 表“牵涉到/暗指”。"
  },
  {
    "g": [
      {
        "w": "inherit",
        "ipa": "/ɪnˈherɪt/",
        "pos": "v.",
        "cn": "继承；遗传"
      },
      {
        "w": "inherent",
        "ipa": "/ɪnˈhɪərənt/",
        "pos": "adj.",
        "cn": "固有的；内在的"
      }
    ],
    "tip": "inherit 动词“继承”；inherent 形容词“内在的”（inherent in）。"
  },
  {
    "g": [
      {
        "w": "inspire",
        "ipa": "/ɪnˈspaɪə/",
        "pos": "v.",
        "cn": "激励；启示"
      },
      {
        "w": "aspire",
        "ipa": "/əˈspaɪə/",
        "pos": "v.",
        "cn": "渴望；立志"
      }
    ],
    "tip": "in- 进入→鼓舞人心；a- 朝向→向往（aspire to）。"
  },
  {
    "g": [
      {
        "w": "intuition",
        "ipa": "/ˌɪntjuˈɪʃn/",
        "pos": "n.",
        "cn": "直觉"
      },
      {
        "w": "tuition",
        "ipa": "/tjuˈɪʃn/",
        "pos": "n.",
        "cn": "学费；教学"
      }
    ],
    "tip": "intuition 含 in- 表“内心直觉”；tuition 表“学费/授课”。"
  },
  {
    "g": [
      {
        "w": "inverse",
        "ipa": "/ɪnˈvɜːs/",
        "pos": "adj./n.",
        "cn": "相反的；倒数"
      },
      {
        "w": "reverse",
        "ipa": "/rɪˈvɜːs/",
        "pos": "v./adj./n.",
        "cn": "颠倒；相反；倒退"
      }
    ],
    "tip": "inverse 侧重“数学意义上的反比/相反关系”；reverse 侧重“改变方向或顺序”。"
  },
  {
    "g": [
      {
        "w": "judicial",
        "ipa": "/dʒuːˈdɪʃl/",
        "pos": "adj.",
        "cn": "司法的；法庭的"
      },
      {
        "w": "judicious",
        "ipa": "/dʒuːˈdɪʃəs/",
        "pos": "adj.",
        "cn": "明智的；有判断力的"
      }
    ],
    "tip": "judicial 与 court 相关（judicial system）；judicious 与 judgement 相关（judicious choice）。"
  },
  {
    "g": [
      {
        "w": "later",
        "ipa": "/ˈleɪtə/",
        "pos": "adv./adj.",
        "cn": "后来；较晚的"
      },
      {
        "w": "latter",
        "ipa": "/ˈlætə/",
        "pos": "adj./n.",
        "cn": "后者的；后半的"
      },
      {
        "w": "latest",
        "ipa": "/ˈleɪtɪst/",
        "pos": "adj.",
        "cn": "最新的"
      },
      {
        "w": "lately",
        "ipa": "/ˈleɪtli/",
        "pos": "adv.",
        "cn": "最近"
      }
    ],
    "tip": "later 表“较晚/后来”；latter 表“后一半/后者”（与 former 相对）；latest 表“最新的”；lately 表“最近”。"
  },
  {
    "g": [
      {
        "w": "lay",
        "ipa": "/leɪ/",
        "pos": "v.",
        "cn": "放置；产（卵）（及物）"
      },
      {
        "w": "lie",
        "ipa": "/laɪ/",
        "pos": "v.",
        "cn": "躺；位于（不及物）；撒谎"
      }
    ],
    "tip": "lay 是及物动词（lay the book）；lie 表“躺/位于”时不及物（lie on the bed），表“撒谎”时规则变化（lied, lied）。"
  },
  {
    "g": [
      {
        "w": "lead",
        "ipa": "/liːd/",
        "pos": "v./n.",
        "cn": "领导；领先；铅（读/led/）"
      },
      {
        "w": "led",
        "ipa": "/led/",
        "pos": "v.",
        "cn": "lead 的过去式/过去分词"
      }
    ],
    "tip": "lead 名词“铅”读 /led/，与动词过去式 led 同音，注意语境判断。"
  },
  {
    "g": [
      {
        "w": "literal",
        "ipa": "/ˈlɪtərəl/",
        "pos": "adj.",
        "cn": "字面的；逐字的"
      },
      {
        "w": "literate",
        "ipa": "/ˈlɪtərət/",
        "pos": "adj.",
        "cn": "识字的；有文化的"
      },
      {
        "w": "literary",
        "ipa": "/ˈlɪtərəri/",
        "pos": "adj.",
        "cn": "文学的"
      },
      {
        "w": "literature",
        "ipa": "/ˈlɪtrətʃə/",
        "pos": "n.",
        "cn": "文学；文献"
      }
    ],
    "tip": "-al 表“字面的”；-ate 表“识字的”；-ary 表“文学的”；-ature 名词“文学/文献”。"
  },
  {
    "g": [
      {
        "w": "loose",
        "ipa": "/luːs/",
        "pos": "adj./v.",
        "cn": "松的；释放"
      },
      {
        "w": "lose",
        "ipa": "/luːz/",
        "pos": "v.",
        "cn": "失去；输"
      },
      {
        "w": "loss",
        "ipa": "/lɒs/",
        "pos": "n.",
        "cn": "损失；丧失"
      }
    ],
    "tip": "loose 双 o 是形容词；lose 单 o 是动词；loss 是名词。"
  },
  {
    "g": [
      {
        "w": "magnitude",
        "ipa": "/ˈmæɡnɪtjuːd/",
        "pos": "n.",
        "cn": "巨大；量级"
      },
      {
        "w": "multitude",
        "ipa": "/ˈmʌltɪtjuːd/",
        "pos": "n.",
        "cn": "众多；大量"
      },
      {
        "w": "latitude",
        "ipa": "/ˈlætɪtjuːd/",
        "pos": "n.",
        "cn": "纬度；自由度"
      }
    ],
    "tip": "magni- 大→量级；multi- 多→众多；lat- 宽→纬度/自由。"
  },
  {
    "g": [
      {
        "w": "manner",
        "ipa": "/ˈmænə/",
        "pos": "n.",
        "cn": "方式；举止"
      },
      {
        "w": "manor",
        "ipa": "/ˈmænə/",
        "pos": "n.",
        "cn": "庄园；领地"
      }
    ],
    "tip": "两者同音。manner 表“方式/礼貌”；manor 表“庄园”。"
  },
  {
    "g": [
      {
        "w": "meat",
        "ipa": "/miːt/",
        "pos": "n.",
        "cn": "肉"
      },
      {
        "w": "meet",
        "ipa": "/miːt/",
        "pos": "v.",
        "cn": "遇见；会面"
      },
      {
        "w": "mete",
        "ipa": "/miːt/",
        "pos": "v.",
        "cn": "给予；分配"
      }
    ],
    "tip": "三者同音。meat 表“肉”；meet 表“会面”；mete 表“给予”（mete out punishment）。"
  },
  {
    "g": [
      {
        "w": "meter",
        "ipa": "/ˈmiːtə/",
        "pos": "n.",
        "cn": "（美）米；仪表"
      },
      {
        "w": "metre",
        "ipa": "/ˈmiːtə/",
        "pos": "n.",
        "cn": "（英）米；格律"
      }
    ],
    "tip": "美式用 meter，英式用 metre；两者都可指“米”，metre 在文学中表“格律”。"
  },
  {
    "g": [
      {
        "w": "moral",
        "ipa": "/ˈmɒrəl/",
        "pos": "adj./n.",
        "cn": "道德的；寓意"
      },
      {
        "w": "morale",
        "ipa": "/məˈrɑːl/",
        "pos": "n.",
        "cn": "士气；斗志"
      },
      {
        "w": "mortal",
        "ipa": "/ˈmɔːtl/",
        "pos": "adj./n.",
        "cn": "致命的；凡人"
      }
    ],
    "tip": "moral 重音在前；morale 末尾加 e 且重音在后，表“士气”；mortal 表“必死的/致命的”。"
  },
  {
    "g": [
      {
        "w": "perceive",
        "ipa": "/pəˈsiːv/",
        "pos": "v.",
        "cn": "察觉；理解"
      },
      {
        "w": "peruse",
        "ipa": "/pəˈruːz/",
        "pos": "v.",
        "cn": "仔细阅读"
      }
    ],
    "tip": "perceive 表“感知/认识”；peruse 表“仔细阅读”（较书面）。"
  },
  {
    "g": [
      {
        "w": "perspective",
        "ipa": "/pəˈspektɪv/",
        "pos": "n.",
        "cn": "观点；视角；透视"
      },
      {
        "w": "prospective",
        "ipa": "/prəˈspektɪv/",
        "pos": "adj.",
        "cn": "潜在的；未来的"
      }
    ],
    "tip": "per- 贯穿→透视/视角；pro- 向前→未来的（prospective buyer 潜在买家）。"
  },
  {
    "g": [
      {
        "w": "pour",
        "ipa": "/pɔː/",
        "pos": "v.",
        "cn": "倒；倾泻"
      },
      {
        "w": "pore",
        "ipa": "/pɔː/",
        "pos": "n./v.",
        "cn": "毛孔；钻研（pore over）"
      },
      {
        "w": "poor",
        "ipa": "/pɔː/",
        "pos": "adj.",
        "cn": "贫穷的"
      }
    ],
    "tip": "三者同音。pour 表“倒”；pore over 表“钻研”；poor 表“贫穷”。"
  },
  {
    "g": [
      {
        "w": "practical",
        "ipa": "/ˈpræktɪkl/",
        "pos": "adj.",
        "cn": "实际的；实用的"
      },
      {
        "w": "practicable",
        "ipa": "/ˈpræktɪkəbl/",
        "pos": "adj.",
        "cn": "行得通的；可行的"
      }
    ],
    "tip": "practical 表“符合实际的/实用的”；practicable 表“能实行的/行得通的”。"
  },
  {
    "g": [
      {
        "w": "raise",
        "ipa": "/reɪz/",
        "pos": "v.",
        "cn": "举起；提高；抚养"
      },
      {
        "w": "raze",
        "ipa": "/reɪz/",
        "pos": "v.",
        "cn": "夷平；摧毁"
      },
      {
        "w": "rays",
        "ipa": "/reɪz/",
        "pos": "n.",
        "cn": "光线（复数）"
      }
    ],
    "tip": "raise 表“举起/提高”（及物）；raze 表“彻底摧毁”；rays 是名词“光线”复数。"
  },
  {
    "g": [
      {
        "w": "regretful",
        "ipa": "/rɪˈɡretfl/",
        "pos": "adj.",
        "cn": "后悔的（人）"
      },
      {
        "w": "regrettable",
        "ipa": "/rɪˈɡretəbl/",
        "pos": "adj.",
        "cn": "令人遗憾的（事）"
      }
    ],
    "tip": "regretful 修饰“人”（感到后悔）；regrettable 修饰“事”（令人遗憾）。"
  },
  {
    "g": [
      {
        "w": "relax",
        "ipa": "/rɪˈlæks/",
        "pos": "v.",
        "cn": "放松；缓和"
      },
      {
        "w": "lax",
        "ipa": "/læks/",
        "pos": "adj.",
        "cn": "松弛的；马虎的"
      }
    ],
    "tip": "relax 动词“放松/放宽”；lax 形容词“松懈的/马虎的”。"
  },
  {
    "g": [
      {
        "w": "sail",
        "ipa": "/seɪl/",
        "pos": "v./n.",
        "cn": "航行；帆"
      },
      {
        "w": "sale",
        "ipa": "/seɪl/",
        "pos": "n.",
        "cn": "销售；特价"
      }
    ],
    "tip": "两者同音。sail 与船有关；sale 与“卖”有关。"
  },
  {
    "g": [
      {
        "w": "scene",
        "ipa": "/siːn/",
        "pos": "n.",
        "cn": "场景；景色"
      },
      {
        "w": "seen",
        "ipa": "/siːn/",
        "pos": "v.",
        "cn": "see 的过去分词"
      }
    ],
    "tip": "两者同音。scene 名词“场景”；seen 是 see 的过去分词。"
  },
  {
    "g": [
      {
        "w": "simple",
        "ipa": "/ˈsɪmpl/",
        "pos": "adj.",
        "cn": "简单的；朴素的"
      },
      {
        "w": "simplistic",
        "ipa": "/sɪmˈplɪstɪk/",
        "pos": "adj.",
        "cn": "过分简化的；幼稚的"
      }
    ],
    "tip": "simple 中性“简单”；simplistic 含贬义，指“把问题看得过分简单”。"
  },
  {
    "g": [
      {
        "w": "sometimes",
        "ipa": "/ˈsʌmtaɪmz/",
        "pos": "adv.",
        "cn": "有时"
      },
      {
        "w": "sometime",
        "ipa": "/ˈsʌmtaɪm/",
        "pos": "adv.",
        "cn": "某个时候"
      },
      {
        "w": "some time",
        "ipa": "/sʌm taɪm/",
        "pos": "短语",
        "cn": "一段时间"
      },
      {
        "w": "some times",
        "ipa": "/sʌm taɪmz/",
        "pos": "短语",
        "cn": "好几次"
      }
    ],
    "tip": "sometimes 表“有时”（频率）；sometime 表“某个时候”（不确定）；some time 表“一段时间”；some times 表“几次”。"
  },
  {
    "g": [
      {
        "w": "spell",
        "ipa": "/spel/",
        "pos": "v./n.",
        "cn": "拼写；一段时间"
      },
      {
        "w": "spill",
        "ipa": "/spɪl/",
        "pos": "v./n.",
        "cn": "洒出；溢出"
      }
    ],
    "tip": "spell 表“拼写/一段（时间）”；spill 含 i，表“洒出”（spill the tea）。"
  },
  {
    "g": [
      {
        "w": "succeed",
        "ipa": "/səkˈsiːd/",
        "pos": "v.",
        "cn": "成功；继承"
      },
      {
        "w": "secede",
        "ipa": "/sɪˈsiːd/",
        "pos": "v.",
        "cn": "（从组织）退出；脱离"
      }
    ],
    "tip": "succeed 表“成功/继承”；secede 含 e，表“正式退出（联邦、组织）”。"
  },
  {
    "g": [
      {
        "w": "suit",
        "ipa": "/suːt/",
        "pos": "n./v.",
        "cn": "套装；适合"
      },
      {
        "w": "suite",
        "ipa": "/swiːt/",
        "pos": "n.",
        "cn": "套房；组曲"
      }
    ],
    "tip": "两者拼写相近但发音不同。suit 读 /suːt/，suite 读 /swiːt/。"
  },
  {
    "g": [
      {
        "w": "supplement",
        "ipa": "/ˈsʌplɪmənt/",
        "pos": "n./v.",
        "cn": "补充；增补"
      },
      {
        "w": "complement",
        "ipa": "/ˈkɒmplɪmənt/",
        "pos": "n./v.",
        "cn": "补足；相互配合"
      }
    ],
    "tip": "supplement 表“额外附加的补充”（补充营养）；complement 表“互相补足、使完整”（互补色）。"
  },
  {
    "g": [
      {
        "w": "sweat",
        "ipa": "/swet/",
        "pos": "n./v.",
        "cn": "汗水；出汗"
      },
      {
        "w": "sweet",
        "ipa": "/swiːt/",
        "pos": "adj./n.",
        "cn": "甜的；糖果"
      }
    ],
    "tip": "sweat 读 /swet/；sweet 读 /swiːt/。拼写少一个 e，但发音完全不同。"
  },
  {
    "g": [
      {
        "w": "tear",
        "ipa": "/tɪə/, /teə/",
        "pos": "n./v.",
        "cn": "眼泪（/tɪə/）；撕裂（/teə/）"
      },
      {
        "w": "tier",
        "ipa": "/tɪə/",
        "pos": "n.",
        "cn": "层；等级"
      }
    ],
    "tip": "tear 一词两音：名词“眼泪”读 /tɪə/，动词“撕裂”读 /teə/；tier 表“层级/等级”。"
  },
  {
    "g": [
      {
        "w": "tense",
        "ipa": "/tens/",
        "pos": "adj./n.",
        "cn": "紧张的；时态"
      },
      {
        "w": "terse",
        "ipa": "/tɜːs/",
        "pos": "adj.",
        "cn": "简洁生硬的"
      }
    ],
    "tip": "tense 表“紧张/时态”；terse 表“简短但生硬的”（a terse reply）。"
  },
  {
    "g": [
      {
        "w": "therefore",
        "ipa": "/ˈðeəfɔː/",
        "pos": "adv.",
        "cn": "因此"
      },
      {
        "w": "therefor",
        "ipa": "/ˌðeəˈfɔː/",
        "pos": "adv.",
        "cn": "为此；因此（法律）"
      }
    ],
    "tip": "therefore 是常用“因此”；therefor 是法律用语“为此/就该事”。"
  },
  {
    "g": [
      {
        "w": "thorough",
        "ipa": "/ˈθʌrə/",
        "pos": "adj.",
        "cn": "彻底的；详尽的"
      },
      {
        "w": "through",
        "ipa": "/θruː/",
        "pos": "prep./adv.",
        "cn": "穿过；通过"
      },
      {
        "w": "though",
        "ipa": "/ðəʊ/",
        "pos": "conj./adv.",
        "cn": "虽然；不过"
      },
      {
        "w": "thought",
        "ipa": "/θɔːt/",
        "pos": "n./v.",
        "cn": "思想；think 的过去式"
      }
    ],
    "tip": "thorough 含 o 表“彻底”；through 表“穿过”；though 表“虽然”；thought 表“思想”。"
  },
  {
    "g": [
      {
        "w": "tortuous",
        "ipa": "/ˈtɔːtʃuəs/",
        "pos": "adj.",
        "cn": "蜿蜒的；曲折的"
      },
      {
        "w": "torturous",
        "ipa": "/ˈtɔːtʃərəs/",
        "pos": "adj.",
        "cn": "折磨人的；痛苦的"
      }
    ],
    "tip": "tortuous 表“曲折”（道路、过程）；torturous 与 torture 相关，表“折磨人”。"
  },
  {
    "g": [
      {
        "w": "troop",
        "ipa": "/truːp/",
        "pos": "n.",
        "cn": "军队；一群"
      },
      {
        "w": "troupe",
        "ipa": "/truːp/",
        "pos": "n.",
        "cn": "剧团；歌舞团"
      }
    ],
    "tip": "两者同音。troop 表“部队/一群”；troupe 表“演出团体”。"
  },
  {
    "g": [
      {
        "w": "urban",
        "ipa": "/ˈɜːbən/",
        "pos": "adj.",
        "cn": "城市的"
      },
      {
        "w": "urbane",
        "ipa": "/ɜːˈbeɪn/",
        "pos": "adj.",
        "cn": "彬彬有礼的；老练的"
      }
    ],
    "tip": "urban 表“城市的”；urbane 末尾加 e 且重音在后，表“有教养/世故的”。"
  },
  {
    "g": [
      {
        "w": "verbal",
        "ipa": "/ˈvɜːbl/",
        "pos": "adj.",
        "cn": "口头的；言语的"
      },
      {
        "w": "verbose",
        "ipa": "/vɜːˈbəʊs/",
        "pos": "adj.",
        "cn": "啰嗦的；冗长的"
      }
    ],
    "tip": "verbal 表“口头的/文字的”；verbose 含贬义，表“冗长啰嗦”。"
  },
  {
    "g": [
      {
        "w": "verse",
        "ipa": "/vɜːs/",
        "pos": "n.",
        "cn": "诗；诗句"
      },
      {
        "w": "versus",
        "ipa": "/ˈvɜːsəs/",
        "pos": "prep.",
        "cn": "对；与…相对"
      }
    ],
    "tip": "verse 名词“诗”；versus 介词“对/对比”。"
  },
  {
    "g": [
      {
        "w": "wait",
        "ipa": "/weɪt/",
        "pos": "v./n.",
        "cn": "等待"
      },
      {
        "w": "weight",
        "ipa": "/weɪt/",
        "pos": "n./v.",
        "cn": "重量；重视"
      }
    ],
    "tip": "两者同音。wait 表“等待”；weight 表“重量”。"
  },
  {
    "g": [
      {
        "w": "wander",
        "ipa": "/ˈwɒndə/",
        "pos": "v.",
        "cn": "漫步；走神"
      },
      {
        "w": "wonder",
        "ipa": "/ˈwʌndə/",
        "pos": "v./n.",
        "cn": "想知道；奇迹"
      }
    ],
    "tip": "wander 表“漫游/走神”；wonder 表“惊奇/想知道”。"
  },
  {
    "g": [
      {
        "w": "ware",
        "ipa": "/weə/",
        "pos": "n.",
        "cn": "器皿；制品"
      },
      {
        "w": "wear",
        "ipa": "/weə/",
        "pos": "v.",
        "cn": "穿；磨损"
      },
      {
        "w": "where",
        "ipa": "/weə/",
        "pos": "adv./conj.",
        "cn": "哪里"
      }
    ],
    "tip": "三者同音。ware 表“器皿”（software 软件）；wear 表“穿/磨损”；where 表“哪里”。"
  },
  {
    "g": [
      {
        "w": "wholly",
        "ipa": "/ˈhəʊlli/",
        "pos": "adv.",
        "cn": "完全地；全然地"
      },
      {
        "w": "holy",
        "ipa": "/ˈhəʊli/",
        "pos": "adj.",
        "cn": "神圣的"
      }
    ],
    "tip": "wholly 含 w，表“完全地”；holy 表“神圣的”。"
  },
  {
    "g": [
      {
        "w": "witch",
        "ipa": "/wɪtʃ/",
        "pos": "n.",
        "cn": "女巫"
      },
      {
        "w": "which",
        "ipa": "/wɪtʃ/",
        "pos": "pron./det.",
        "cn": "哪一个"
      }
    ],
    "tip": "两者同音。witch 表“女巫”；which 是疑问/关系代词。"
  },
  {
    "g": [
      {
        "w": "worth",
        "ipa": "/wɜːθ/",
        "pos": "adj./n.",
        "cn": "值得的；价值"
      },
      {
        "w": "worthy",
        "ipa": "/ˈwɜːði/",
        "pos": "adj.",
        "cn": "值得的；配得上的"
      },
      {
        "w": "worthwhile",
        "ipa": "/ˌwɜːθˈwaɪl/",
        "pos": "adj.",
        "cn": "值得花时间的"
      }
    ],
    "tip": "worth 后接名词或动名词（worth doing）；worthy 后接 of（worthy of praise）；worthwhile 多作定语或表语（a worthwhile job）。"
  }
]

export const SYN_GROUPS: SynGroup[] = [
  {
    "s": [
      {
        "w": "affect",
        "pos": "v.",
        "cn": "影响（直接作用于）"
      },
      {
        "w": "influence",
        "pos": "v./n.",
        "cn": "影响（潜移默化）"
      },
      {
        "w": "impact",
        "pos": "n./v.",
        "cn": "冲击；重大影响"
      }
    ],
    "diff": "affect 多指直接、具体的影响；influence 侧重长期、潜移默化的影响；impact 强调强烈冲击或重大影响，常作名词。",
    "ex": "Smoking affects your health. / His teacher influenced him a lot. / The policy had a great impact on the economy."
  },
  {
    "s": [
      {
        "w": "ability",
        "pos": "n.",
        "cn": "能力（已具备）"
      },
      {
        "w": "capacity",
        "pos": "n.",
        "cn": "容量；潜在能力"
      },
      {
        "w": "capability",
        "pos": "n.",
        "cn": "才能，潜能"
      }
    ],
    "diff": "ability 指已具备的实际能力（多与 to do 连用）；capacity 侧重容量或可发展的潜能；capability 常指做某事的才能/性能。",
    "ex": "the ability to learn / the capacity of the hall / nuclear capability"
  },
  {
    "s": [
      {
        "w": "accomplish",
        "pos": "v.",
        "cn": "完成（任务）"
      },
      {
        "w": "achieve",
        "pos": "v.",
        "cn": "达成（目标）"
      },
      {
        "w": "attain",
        "pos": "v.",
        "cn": "达到（水平/成就）"
      }
    ],
    "diff": "accomplish 侧重完成具体任务；achieve 侧重达到预期目标；attain 较正式，指达到某一高度/成就。",
    "ex": "accomplish the task / achieve success / attain a high level"
  },
  {
    "s": [
      {
        "w": "accuse",
        "pos": "v.",
        "cn": "指控（accuse sb of）"
      },
      {
        "w": "charge",
        "pos": "v.",
        "cn": "控告（charge sb with）"
      },
      {
        "w": "blame",
        "pos": "v.",
        "cn": "责备，归咎"
      }
    ],
    "diff": "accuse 与 of 搭配；charge 与 with 搭配，多指正式控告；blame 指责怪，程度最轻。",
    "ex": "accuse him of lying / charge him with theft / blame him for the error"
  },
  {
    "s": [
      {
        "w": "adapt",
        "pos": "v.",
        "cn": "适应；改编"
      },
      {
        "w": "adjust",
        "pos": "v.",
        "cn": "调整，调节"
      },
      {
        "w": "accommodate",
        "pos": "v.",
        "cn": "适应；容纳"
      }
    ],
    "diff": "adapt 强调为适应环境而改变；adjust 指做小调整使之合适；accommodate 侧重迁就、容纳。",
    "ex": "adapt to a new life / adjust the volume / accommodate students"
  },
  {
    "s": [
      {
        "w": "adequate",
        "pos": "adj.",
        "cn": "足够的（勉强够用）"
      },
      {
        "w": "sufficient",
        "pos": "adj.",
        "cn": "充足的"
      },
      {
        "w": "enough",
        "pos": "adj./adv.",
        "cn": "足够的（通用）"
      }
    ],
    "diff": "adequate 强调“刚刚够”；sufficient 较正式，指数量充足；enough 最口语、最通用。",
    "ex": "adequate food / sufficient evidence / enough time"
  },
  {
    "s": [
      {
        "w": "admit",
        "pos": "v.",
        "cn": "承认（不情愿）"
      },
      {
        "w": "acknowledge",
        "pos": "v.",
        "cn": "承认（认可事实）"
      },
      {
        "w": "confess",
        "pos": "v.",
        "cn": "坦白，供认"
      }
    ],
    "diff": "admit 指不情愿地承认；acknowledge 较中性，承认某事实；confess 指坦白罪行或隐私。",
    "ex": "admit a mistake / acknowledge his help / confess to a crime"
  },
  {
    "s": [
      {
        "w": "advantage",
        "pos": "n.",
        "cn": "优势，有利条件"
      },
      {
        "w": "benefit",
        "pos": "n.",
        "cn": "好处，益处"
      },
      {
        "w": "profit",
        "pos": "n.",
        "cn": "利润，收益"
      }
    ],
    "diff": "advantage 指相对的有利条件；benefit 指带来的好处；profit 多指金钱上的利润。",
    "ex": "take advantage of / for your benefit / make a profit"
  },
  {
    "s": [
      {
        "w": "advice",
        "pos": "n.",
        "cn": "建议（不可数）"
      },
      {
        "w": "suggestion",
        "pos": "n.",
        "cn": "建议（可数）"
      },
      {
        "w": "recommendation",
        "pos": "n.",
        "cn": "推荐，建议"
      }
    ],
    "diff": "advice 不可数，偏“忠告”；suggestion 可数，偏“提议”；recommendation 偏“推荐/举荐”。",
    "ex": "a piece of advice / make a suggestion / a letter of recommendation"
  },
  {
    "s": [
      {
        "w": "afraid",
        "pos": "adj.",
        "cn": "害怕的（泛）"
      },
      {
        "w": "scared",
        "pos": "adj.",
        "cn": "害怕的（口语）"
      },
      {
        "w": "frightened",
        "pos": "adj.",
        "cn": "受惊的"
      }
    ],
    "diff": "afraid 最常用，只能作表语；scared 更口语；frightened 强调“被吓到”的一瞬间。",
    "ex": "afraid of dogs / scared to death / frightened by the noise"
  },
  {
    "s": [
      {
        "w": "agree",
        "pos": "v.",
        "cn": "同意"
      },
      {
        "w": "consent",
        "pos": "v./n.",
        "cn": "同意，准许"
      },
      {
        "w": "approve",
        "pos": "v.",
        "cn": "批准，赞成"
      }
    ],
    "diff": "agree 泛指同意；consent 多指上级/长辈的准许；approve 指正式批准或认可。",
    "ex": "agree with you / consent to the plan / approve the budget"
  },
  {
    "s": [
      {
        "w": "allow",
        "pos": "v.",
        "cn": "允许（较正式）"
      },
      {
        "w": "permit",
        "pos": "v.",
        "cn": "准许（正式）"
      },
      {
        "w": "let",
        "pos": "v.",
        "cn": "让（口语）"
      }
    ],
    "diff": "allow 与 permit 较正式、可被动；permit 更强调权威许可；let 最口语，后接不带 to 的不定式。",
    "ex": "allow sb to do / permit smoking / let him go"
  },
  {
    "s": [
      {
        "w": "almost",
        "pos": "adv.",
        "cn": "几乎（接近完成）"
      },
      {
        "w": "nearly",
        "pos": "adv.",
        "cn": "将近（接近数量）"
      },
      {
        "w": "practically",
        "pos": "adv.",
        "cn": "几乎（实际上）"
      }
    ],
    "diff": "almost 与 nearly 常可互换，almost 更接近“差一点”；nearly 多与数量/程度连用；practically 强调“实际上等于”。",
    "ex": "almost finished / nearly 100 / practically impossible"
  },
  {
    "s": [
      {
        "w": "amount",
        "pos": "n.",
        "cn": "数量（不可数/总量）"
      },
      {
        "w": "number",
        "pos": "n.",
        "cn": "数目（可数）"
      },
      {
        "w": "quantity",
        "pos": "n.",
        "cn": "数量（可计量）"
      }
    ],
    "diff": "amount 用于不可数名词；number 用于可数名词；quantity 强调可计量的“量”。",
    "ex": "a large amount of water / a number of books / a quantity of goods"
  },
  {
    "s": [
      {
        "w": "answer",
        "pos": "v./n.",
        "cn": "回答（通用）"
      },
      {
        "w": "reply",
        "pos": "v./n.",
        "cn": "回复，答复"
      },
      {
        "w": "respond",
        "pos": "v.",
        "cn": "回应，反应"
      }
    ],
    "diff": "answer 最通用；reply 多指针对性的回复（较正式）；respond 侧重作出反应/回应。",
    "ex": "answer the question / reply to the email / respond to criticism"
  },
  {
    "s": [
      {
        "w": "appeal",
        "pos": "v./n.",
        "cn": "呼吁；有吸引力"
      },
      {
        "w": "attract",
        "pos": "v.",
        "cn": "吸引"
      },
      {
        "w": "fascinate",
        "pos": "v.",
        "cn": "使着迷"
      }
    ],
    "diff": "appeal 常作不及物，appeal to 表“对……有吸引力/呼吁”；attract 及物，指吸引注意；fascinate 指深深吸引、使着迷。",
    "ex": "appeal to the young / attract visitors / fascinate the audience"
  },
  {
    "s": [
      {
        "w": "appear",
        "pos": "v.",
        "cn": "显得（看似）"
      },
      {
        "w": "seem",
        "pos": "v.",
        "cn": "似乎（判断）"
      },
      {
        "w": "look",
        "pos": "v.",
        "cn": "看起来（视觉）"
      }
    ],
    "diff": "appear 偏客观表象；seem 偏主观判断；look 侧重视觉上给人的印象。",
    "ex": "appear calm / seem tired / look happy"
  },
  {
    "s": [
      {
        "w": "argue",
        "pos": "v.",
        "cn": "争论；主张"
      },
      {
        "w": "debate",
        "pos": "v./n.",
        "cn": "辩论（正式）"
      },
      {
        "w": "dispute",
        "pos": "v./n.",
        "cn": "争执，否认"
      }
    ],
    "diff": "argue 指争论或提出论点；debate 指正式、有组织的辩论；dispute 强调就某事产生分歧、争执。",
    "ex": "argue with him / debate the issue / dispute the claim"
  },
  {
    "s": [
      {
        "w": "attack",
        "pos": "v./n.",
        "cn": "攻击（泛）"
      },
      {
        "w": "assault",
        "pos": "v./n.",
        "cn": "袭击（暴力）"
      },
      {
        "w": "raid",
        "pos": "v./n.",
        "cn": "突袭，搜捕"
      }
    ],
    "diff": "attack 最泛；assault 指人身暴力攻击；raid 指突然的袭击/搜捕。",
    "ex": "attack the enemy / assault a passerby / raid the hideout"
  },
  {
    "s": [
      {
        "w": "attempt",
        "pos": "v./n.",
        "cn": "尝试（较正式）"
      },
      {
        "w": "try",
        "pos": "v.",
        "cn": "尝试（通用）"
      },
      {
        "w": "endeavor",
        "pos": "v./n.",
        "cn": "努力，尽力"
      }
    ],
    "diff": "attempt 较正式，多指一次具体尝试；try 最通用；endeavor 强调付出持续努力。",
    "ex": "attempt to climb / try again / endeavor to improve"
  },
  {
    "s": [
      {
        "w": "aware",
        "pos": "adj.",
        "cn": "意识到的（be aware of）"
      },
      {
        "w": "conscious",
        "pos": "adj.",
        "cn": "有意识的；察觉的"
      },
      {
        "w": "sensible",
        "pos": "adj.",
        "cn": "明智的"
      }
    ],
    "diff": "aware 指意识到某情况；conscious 指有意识/清醒的；sensible 指人办事明智。",
    "ex": "aware of the risk / conscious of his fault / a sensible decision"
  },
  {
    "s": [
      {
        "w": "begin",
        "pos": "v.",
        "cn": "开始（通用）"
      },
      {
        "w": "start",
        "pos": "v.",
        "cn": "开始，启动"
      },
      {
        "w": "commence",
        "pos": "v.",
        "cn": "开始（非常正式）"
      }
    ],
    "diff": "begin 与 start 常互换，start 更强调“启动”；commence 非常正式，多用于公文。",
    "ex": "begin the class / start the engine / commence operations"
  },
  {
    "s": [
      {
        "w": "believe",
        "pos": "v.",
        "cn": "相信（认为真）"
      },
      {
        "w": "trust",
        "pos": "v.",
        "cn": "信任（信赖）"
      },
      {
        "w": "rely",
        "pos": "v.",
        "cn": "依靠（rely on）"
      }
    ],
    "diff": "believe 指相信某事为真；trust 指信任某人/某物；rely 强调依赖、指望（须加 on）。",
    "ex": "believe his words / trust a friend / rely on data"
  },
  {
    "s": [
      {
        "w": "big",
        "pos": "adj.",
        "cn": "大的（通用）"
      },
      {
        "w": "large",
        "pos": "adj.",
        "cn": "大的（尺寸/数量）"
      },
      {
        "w": "huge",
        "pos": "adj.",
        "cn": "巨大的（口语）"
      }
    ],
    "diff": "big 最通用，可指大小/重要；large 多指尺寸或数量；huge 强调“巨大”，语气更强。",
    "ex": "a big problem / a large amount / a huge success"
  },
  {
    "s": [
      {
        "w": "blame",
        "pos": "v./n.",
        "cn": "责备，归咎"
      },
      {
        "w": "criticize",
        "pos": "v.",
        "cn": "批评"
      },
      {
        "w": "condemn",
        "pos": "v.",
        "cn": "谴责（严厉）"
      }
    ],
    "diff": "blame 指把过错归咎于人；criticize 指就事论事地批评；condemn 指严厉谴责，语气最重。",
    "ex": "blame the weather / criticize his work / condemn the violence"
  },
  {
    "s": [
      {
        "w": "borrow",
        "pos": "v.",
        "cn": "借入"
      },
      {
        "w": "lend",
        "pos": "v.",
        "cn": "借出"
      },
      {
        "w": "loan",
        "pos": "v./n.",
        "cn": "借出（贷款）"
      }
    ],
    "diff": "borrow 是“向别人借入”；lend 是“把东西借出”；loan 多用于金钱借贷。",
    "ex": "borrow a book from him / lend me your pen / loan money to a bank"
  },
  {
    "s": [
      {
        "w": "brave",
        "pos": "adj.",
        "cn": "勇敢的（褒义）"
      },
      {
        "w": "bold",
        "pos": "adj.",
        "cn": "大胆的；冒失的"
      },
      {
        "w": "courageous",
        "pos": "adj.",
        "cn": "有勇气的（褒义）"
      }
    ],
    "diff": "brave 指不畏危险；bold 可褒可贬，指大胆或冒失；courageous 较正式，褒义。",
    "ex": "a brave soldier / a bold move / a courageous decision"
  },
  {
    "s": [
      {
        "w": "bring",
        "pos": "v.",
        "cn": "带来（朝说话人）"
      },
      {
        "w": "take",
        "pos": "v.",
        "cn": "带走（远离说话人）"
      },
      {
        "w": "fetch",
        "pos": "v.",
        "cn": "去取来"
      },
      {
        "w": "carry",
        "pos": "v.",
        "cn": "搬运，携带"
      }
    ],
    "diff": "bring 是“带来”；take 是“带走”；fetch 是“去取了再回来”；carry 指携带、搬运。",
    "ex": "bring me water / take it away / fetch the doctor / carry a bag"
  },
  {
    "s": [
      {
        "w": "careful",
        "pos": "adj.",
        "cn": "仔细的，小心的"
      },
      {
        "w": "cautious",
        "pos": "adj.",
        "cn": "谨慎的（防风险）"
      },
      {
        "w": "prudent",
        "pos": "adj.",
        "cn": "审慎的（明智）"
      }
    ],
    "diff": "careful 指做事仔细；cautious 指对风险谨慎；prudent 指行事审慎、有远见。",
    "ex": "careful work / cautious about spending / a prudent investor"
  },
  {
    "s": [
      {
        "w": "cause",
        "pos": "n./v.",
        "cn": "原因；导致"
      },
      {
        "w": "reason",
        "pos": "n.",
        "cn": "原因，理由"
      },
      {
        "w": "motive",
        "pos": "n.",
        "cn": "动机"
      }
    ],
    "diff": "cause 指直接原因；reason 指解释性的理由；motive 指行为背后的动机。",
    "ex": "the cause of the fire / the reason for leaving / a motive for the crime"
  },
  {
    "s": [
      {
        "w": "change",
        "pos": "v./n.",
        "cn": "改变（泛）"
      },
      {
        "w": "alter",
        "pos": "v.",
        "cn": "改动（局部）"
      },
      {
        "w": "modify",
        "pos": "v.",
        "cn": "修改（调整）"
      }
    ],
    "diff": "change 最泛；alter 指在某方面做改动（本质不变）；modify 指为改进而稍作修改。",
    "ex": "change the plan / alter the design / modify the terms"
  },
  {
    "s": [
      {
        "w": "choose",
        "pos": "v.",
        "cn": "选择（泛）"
      },
      {
        "w": "select",
        "pos": "v.",
        "cn": "挑选（择优）"
      },
      {
        "w": "elect",
        "pos": "v.",
        "cn": "选举"
      }
    ],
    "diff": "choose 最通用；select 强调从多者中择优挑选；elect 专指投票选举。",
    "ex": "choose a color / select the best / elect a president"
  },
  {
    "s": [
      {
        "w": "claim",
        "pos": "v./n.",
        "cn": "声称；索取"
      },
      {
        "w": "assert",
        "pos": "v.",
        "cn": "断言，坚称"
      },
      {
        "w": "declare",
        "pos": "v.",
        "cn": "宣布，声明"
      }
    ],
    "diff": "claim 指声称（可能有争议）；assert 指自信地断言；declare 指正式宣布。",
    "ex": "claim to be right / assert his innocence / declare war"
  },
  {
    "s": [
      {
        "w": "complex",
        "pos": "adj.",
        "cn": "复杂的（结构）"
      },
      {
        "w": "complicated",
        "pos": "adj.",
        "cn": "复杂的（难懂）"
      },
      {
        "w": "intricate",
        "pos": "adj.",
        "cn": "错综复杂的"
      }
    ],
    "diff": "complex 指结构上多成分；complicated 指难理解、难处理；intricate 强调精细交错的复杂。",
    "ex": "a complex system / a complicated problem / an intricate pattern"
  },
  {
    "s": [
      {
        "w": "conceal",
        "pos": "v.",
        "cn": "隐藏（有意）"
      },
      {
        "w": "hide",
        "pos": "v.",
        "cn": "躲藏，藏起"
      },
      {
        "w": "cover",
        "pos": "v.",
        "cn": "覆盖，掩盖"
      }
    ],
    "diff": "conceal 较正式，指有意隐藏；hide 最通用；cover 指用东西盖住或掩盖事实。",
    "ex": "conceal the truth / hide behind a tree / cover the mistake"
  },
  {
    "s": [
      {
        "w": "confirm",
        "pos": "v.",
        "cn": "确认，证实"
      },
      {
        "w": "verify",
        "pos": "v.",
        "cn": "核实（查证）"
      },
      {
        "w": "prove",
        "pos": "v.",
        "cn": "证明"
      }
    ],
    "diff": "confirm 指确认某事属实；verify 指通过查证核实；prove 指用证据证明。",
    "ex": "confirm the booking / verify the data / prove his guilt"
  },
  {
    "s": [
      {
        "w": "contain",
        "pos": "v.",
        "cn": "包含（内部装有）"
      },
      {
        "w": "include",
        "pos": "v.",
        "cn": "包括（作为一部分）"
      },
      {
        "w": "involve",
        "pos": "v.",
        "cn": "涉及，牵涉"
      }
    ],
    "diff": "contain 指容器/整体里含有；include 指把某物算作一部分；involve 指牵涉到、需要。",
    "ex": "contains sugar / includes tax / involves risk"
  },
  {
    "s": [
      {
        "w": "crucial",
        "pos": "adj.",
        "cn": "至关重要的"
      },
      {
        "w": "vital",
        "pos": "adj.",
        "cn": "生命攸关的"
      },
      {
        "w": "essential",
        "pos": "adj.",
        "cn": "必不可少的"
      }
    ],
    "diff": "crucial 指决定性的关键；vital 指生死攸关、极其重要；essential 指必不可少的基础要素。",
    "ex": "a crucial moment / vital organs / essential skills"
  },
  {
    "s": [
      {
        "w": "damage",
        "pos": "v./n.",
        "cn": "损坏（可修复）"
      },
      {
        "w": "destroy",
        "pos": "v.",
        "cn": "摧毁（彻底）"
      },
      {
        "w": "ruin",
        "pos": "v./n.",
        "cn": "毁掉（败坏）"
      }
    ],
    "diff": "damage 指部分损坏；destroy 指彻底摧毁；ruin 强调毁掉前途/声誉或使其失去价值。",
    "ex": "damage the car / destroy the city / ruin his career"
  },
  {
    "s": [
      {
        "w": "decrease",
        "pos": "v./n.",
        "cn": "减少（数量）"
      },
      {
        "w": "reduce",
        "pos": "v.",
        "cn": "降低（及物）"
      },
      {
        "w": "diminish",
        "pos": "v.",
        "cn": "逐渐减少"
      }
    ],
    "diff": "decrease 指数量下降（可不及物）；reduce 是及物动词，指使某物降低；diminish 指逐渐变小/减弱。",
    "ex": "sales decreased / reduce costs / diminish over time"
  },
  {
    "s": [
      {
        "w": "demand",
        "pos": "v./n.",
        "cn": "要求，需求"
      },
      {
        "w": "require",
        "pos": "v.",
        "cn": "需要，规定"
      },
      {
        "w": "request",
        "pos": "v./n.",
        "cn": "请求"
      }
    ],
    "diff": "demand 语气强，指坚决要求；require 指客观需要或规章要求；request 较客气，指请求。",
    "ex": "demand an apology / require patience / request a form"
  },
  {
    "s": [
      {
        "w": "difficult",
        "pos": "adj.",
        "cn": "困难的"
      },
      {
        "w": "hard",
        "pos": "adj.",
        "cn": "艰难的（口语）"
      },
      {
        "w": "tough",
        "pos": "adj.",
        "cn": "棘手的；艰难的"
      }
    ],
    "diff": "difficult 较正式；hard 口语常用；tough 强调“棘手、需要毅力”。",
    "ex": "a difficult task / a hard question / a tough job"
  },
  {
    "s": [
      {
        "w": "discover",
        "pos": "v.",
        "cn": "发现（已存在）"
      },
      {
        "w": "invent",
        "pos": "v.",
        "cn": "发明（新造）"
      },
      {
        "w": "find",
        "pos": "v.",
        "cn": "找到"
      }
    ],
    "diff": "discover 指发现原本存在但未知的事物；invent 指创造出前所未有的东西；find 指找到具体对象。",
    "ex": "discover a planet / invent the telephone / find the key"
  },
  {
    "s": [
      {
        "w": "doubt",
        "pos": "v./n.",
        "cn": "怀疑（不信）"
      },
      {
        "w": "suspect",
        "pos": "v./n.",
        "cn": "怀疑（猜想）"
      },
      {
        "w": "question",
        "pos": "v.",
        "cn": "质疑"
      }
    ],
    "diff": "doubt 指不相信、认为不真；suspect 指觉得可能是（揣测）；question 指提出疑问、质疑。",
    "ex": "doubt his word / suspect a lie / question the result"
  },
  {
    "s": [
      {
        "w": "eager",
        "pos": "adj.",
        "cn": "渴望的（积极）"
      },
      {
        "w": "anxious",
        "pos": "adj.",
        "cn": "焦虑的；渴望的"
      },
      {
        "w": "keen",
        "pos": "adj.",
        "cn": "热切的（keen on）"
      }
    ],
    "diff": "eager 指热切盼望；anxious 指焦虑不安，也可指急切；keen 指很有兴趣、热衷。",
    "ex": "eager to help / anxious about exams / keen on sports"
  },
  {
    "s": [
      {
        "w": "effect",
        "pos": "n.",
        "cn": "结果，影响"
      },
      {
        "w": "result",
        "pos": "n.",
        "cn": "结果"
      },
      {
        "w": "consequence",
        "pos": "n.",
        "cn": "后果（常指不良）"
      }
    ],
    "diff": "effect 指某原因产生的效果/影响；result 中性指结果；consequence 常指不良后果。",
    "ex": "the effect of heat / the result of the test / serious consequences"
  },
  {
    "s": [
      {
        "w": "error",
        "pos": "n.",
        "cn": "错误（行为）"
      },
      {
        "w": "mistake",
        "pos": "n.",
        "cn": "错误（判断）"
      },
      {
        "w": "fault",
        "pos": "n.",
        "cn": "过错，缺点"
      }
    ],
    "diff": "error 较正式，多指技术/计算错误；mistake 指判断或理解上的错误；fault 指责任、缺点。",
    "ex": "a spelling error / a costly mistake / it is my fault"
  },
  {
    "s": [
      {
        "w": "famous",
        "pos": "adj.",
        "cn": "著名的（广为人知）"
      },
      {
        "w": "renowned",
        "pos": "adj.",
        "cn": "有名的（因成就）"
      },
      {
        "w": "notorious",
        "pos": "adj.",
        "cn": "臭名昭著的"
      }
    ],
    "diff": "famous 中性偏褒；renowned 褒义，因专长而闻名；notorious 贬义，因坏事而闻名。",
    "ex": "a famous actor / a renowned scholar / a notorious criminal"
  },
  {
    "s": [
      {
        "w": "fear",
        "pos": "v./n.",
        "cn": "害怕（泛）"
      },
      {
        "w": "dread",
        "pos": "v./n.",
        "cn": "惧怕（预期）"
      },
      {
        "w": "horror",
        "pos": "n.",
        "cn": "恐怖，惊恐"
      }
    ],
    "diff": "fear 最通用；dread 指对将要发生之事的强烈恐惧；horror 指强烈的惊骇。",
    "ex": "fear failure / dread the interview / in horror"
  },
  {
    "s": [
      {
        "w": "gather",
        "pos": "v.",
        "cn": "聚集，收集（泛）"
      },
      {
        "w": "collect",
        "pos": "v.",
        "cn": "收集（系统）"
      },
      {
        "w": "assemble",
        "pos": "v.",
        "cn": "集合，装配"
      }
    ],
    "diff": "gather 指聚集到一起；collect 指有目的地收集；assemble 指集合（人）或装配（零件）。",
    "ex": "gather together / collect stamps / assemble a machine"
  },
  {
    "s": [
      {
        "w": "gaze",
        "pos": "v./n.",
        "cn": "凝视（出神）"
      },
      {
        "w": "stare",
        "pos": "v.",
        "cn": "盯着看（无礼）"
      },
      {
        "w": "glance",
        "pos": "v./n.",
        "cn": "瞥一眼"
      }
    ],
    "diff": "gaze 指出神地注视；stare 指长时间盯着（常不礼貌）；glance 指短暂地瞥一眼。",
    "ex": "gaze at the stars / stare at him / glance at the watch"
  },
  {
    "s": [
      {
        "w": "happen",
        "pos": "v.",
        "cn": "发生（偶然）"
      },
      {
        "w": "occur",
        "pos": "v.",
        "cn": "发生（较正式）"
      },
      {
        "w": "take place",
        "pos": "短语",
        "cn": "发生（按计划）"
      }
    ],
    "diff": "happen 指偶然发生；occur 较正式，也可指想法浮现；take place 多指按安排/计划发生。",
    "ex": "happen to meet / occur at night / the meeting took place"
  },
  {
    "s": [
      {
        "w": "hurt",
        "pos": "v./adj.",
        "cn": "使受伤；疼痛"
      },
      {
        "w": "injure",
        "pos": "v.",
        "cn": "使受伤（意外）"
      },
      {
        "w": "wound",
        "pos": "v./n.",
        "cn": "使受(刀枪)伤"
      }
    ],
    "diff": "hurt 可指身体或感情受伤；injure 多指事故造成的伤；wound 专指刀枪等造成的创伤。",
    "ex": "hurt my leg / injured in a crash / wounded in battle"
  },
  {
    "s": [
      {
        "w": "journey",
        "pos": "n.",
        "cn": "旅程（远/抽象）"
      },
      {
        "w": "trip",
        "pos": "n.",
        "cn": "旅行（短程）"
      },
      {
        "w": "voyage",
        "pos": "n.",
        "cn": "航行（海上/太空）"
      }
    ],
    "diff": "journey 多指较长的陆路旅程，也可喻人生；trip 多指短程往返；voyage 专指海上/太空航行。",
    "ex": "a long journey / a business trip / a sea voyage"
  },
  {
    "s": [
      {
        "w": "loud",
        "pos": "adj.",
        "cn": "响亮的"
      },
      {
        "w": "aloud",
        "pos": "adv.",
        "cn": "出声地"
      },
      {
        "w": "loudly",
        "pos": "adv.",
        "cn": "大声地"
      }
    ],
    "diff": "loud 是形容词（也可作副词，口语）；aloud 是副词，表“出声地、朗读”；loudly 是副词，表“吵闹地”。",
    "ex": "a loud voice / read aloud / talk loudly"
  },
  {
    "s": [
      {
        "w": "produce",
        "pos": "v.",
        "cn": "生产（农/工）"
      },
      {
        "w": "manufacture",
        "pos": "v.",
        "cn": "制造（机器大批量）"
      },
      {
        "w": "generate",
        "pos": "v.",
        "cn": "产生（能量/想法）"
      }
    ],
    "diff": "produce 最泛；manufacture 指工厂大规模机器制造；generate 指产生电、热、收益或想法。",
    "ex": "produce crops / manufacture cars / generate electricity"
  },
  {
    "s": [
      {
        "w": "question",
        "pos": "v./n.",
        "cn": "提问；怀疑"
      },
      {
        "w": "inquire",
        "pos": "v.",
        "cn": "询问（正式）"
      },
      {
        "w": "interrogate",
        "pos": "v.",
        "cn": "审问"
      }
    ],
    "diff": "question 指提问或质疑；inquire 较正式，指询问信息；interrogate 指正式审问。",
    "ex": "question him / inquire about the price / interrogate a suspect"
  },
  {
    "s": [
      {
        "w": "remember",
        "pos": "v.",
        "cn": "记得（回想）"
      },
      {
        "w": "recall",
        "pos": "v.",
        "cn": "回忆起（努力）"
      },
      {
        "w": "remind",
        "pos": "v.",
        "cn": "提醒（使想起）"
      }
    ],
    "diff": "remember 指记得；recall 指主动、努力地想起；remind 指提醒别人或使某人想起。",
    "ex": "remember the name / recall the details / remind me later"
  },
  {
    "s": [
      {
        "w": "sad",
        "pos": "adj.",
        "cn": "悲伤的（泛）"
      },
      {
        "w": "sorrowful",
        "pos": "adj.",
        "cn": "悲哀的（深切）"
      },
      {
        "w": "miserable",
        "pos": "adj.",
        "cn": "痛苦的，悲惨的"
      }
    ],
    "diff": "sad 最通用；sorrowful 指深切的悲伤（较书面）；miserable 指极度痛苦、不幸。",
    "ex": "feel sad / a sorrowful song / a miserable life"
  },
  {
    "s": [
      {
        "w": "abandon",
        "pos": "v.",
        "cn": "放弃（彻底）"
      },
      {
        "w": "desert",
        "pos": "v.",
        "cn": "遗弃，抛弃"
      },
      {
        "w": "forsake",
        "pos": "v.",
        "cn": "摒弃（书面）"
      }
    ],
    "diff": "abandon 指彻底放弃；desert 指违背责任地遗弃；forsake 较书面，指摒弃/断绝。",
    "ex": "abandon the plan / desert a friend / forsake his family"
  },
  {
    "s": [
      {
        "w": "abundant",
        "pos": "adj.",
        "cn": "丰富的，充裕的"
      },
      {
        "w": "ample",
        "pos": "adj.",
        "cn": "充足的，宽裕的"
      },
      {
        "w": "plentiful",
        "pos": "adj.",
        "cn": "大量的，丰盛的"
      }
    ],
    "diff": "abundant 强调数量多；ample 指足够且有余；plentiful 侧重供应充足。",
    "ex": "abundant resources / ample time / a plentiful harvest"
  },
  {
    "s": [
      {
        "w": "aggravate",
        "pos": "v.",
        "cn": "使恶化，加重"
      },
      {
        "w": "deteriorate",
        "pos": "v.",
        "cn": "恶化（形势）"
      },
      {
        "w": "worsen",
        "pos": "v.",
        "cn": "变坏，加剧"
      }
    ],
    "diff": "aggravate 指使病情/局势加重；deteriorate 指整体状况逐步恶化；worsen 最通用，指变糟。",
    "ex": "aggravate the injury / conditions deteriorated / the weather worsened"
  },
  {
    "s": [
      {
        "w": "ambiguous",
        "pos": "adj.",
        "cn": "模棱两可的"
      },
      {
        "w": "obscure",
        "pos": "adj.",
        "cn": "晦涩的，模糊的"
      },
      {
        "w": "vague",
        "pos": "adj.",
        "cn": "含糊的，不明确的"
      }
    ],
    "diff": "ambiguous 指有多种解释；obscure 指难懂/不为人知；vague 指表述不具体。",
    "ex": "an ambiguous answer / an obscure meaning / a vague idea"
  },
  {
    "s": [
      {
        "w": "announce",
        "pos": "v.",
        "cn": "宣布（预告）"
      },
      {
        "w": "proclaim",
        "pos": "v.",
        "cn": "宣告（郑重）"
      },
      {
        "w": "declare",
        "pos": "v.",
        "cn": "声明（正式）"
      }
    ],
    "diff": "announce 指公开告知；proclaim 较庄重，指郑重宣告；declare 指正式申明立场。",
    "ex": "announce the result / proclaim independence / declare war"
  },
  {
    "s": [
      {
        "w": "appreciate",
        "pos": "v.",
        "cn": "欣赏；感激"
      },
      {
        "w": "value",
        "pos": "v.",
        "cn": "重视，珍视"
      },
      {
        "w": "cherish",
        "pos": "v.",
        "cn": "珍爱，珍惜"
      }
    ],
    "diff": "appreciate 指欣赏或感激；value 指重视其价值；cherish 指怀着深情珍惜。",
    "ex": "appreciate your help / value his advice / cherish the memory"
  },
  {
    "s": [
      {
        "w": "arrogant",
        "pos": "adj.",
        "cn": "傲慢的"
      },
      {
        "w": "conceited",
        "pos": "adj.",
        "cn": "自负的"
      },
      {
        "w": "haughty",
        "pos": "adj.",
        "cn": "高傲的，目中无人的"
      }
    ],
    "diff": "arrogant 指盛气凌人；conceited 指自视过高；haughty 指对他人不屑一顾。",
    "ex": "an arrogant official / a conceited youth / a haughty manner"
  },
  {
    "s": [
      {
        "w": "beautiful",
        "pos": "adj.",
        "cn": "美丽的（泛）"
      },
      {
        "w": "attractive",
        "pos": "adj.",
        "cn": "有吸引力的"
      },
      {
        "w": "gorgeous",
        "pos": "adj.",
        "cn": "极美的，华丽的"
      }
    ],
    "diff": "beautiful 最通用；attractive 强调吸引目光；gorgeous 语气强，指非常艳丽华美。",
    "ex": "a beautiful scene / an attractive offer / a gorgeous dress"
  },
  {
    "s": [
      {
        "w": "blend",
        "pos": "v.",
        "cn": "混合（协调）"
      },
      {
        "w": "merge",
        "pos": "v.",
        "cn": "合并（融为一体）"
      },
      {
        "w": "integrate",
        "pos": "v.",
        "cn": "整合，使成一体"
      }
    ],
    "diff": "blend 指调和混匀；merge 指两事物合并为一；integrate 指把部分整合成整体。",
    "ex": "blend the colors / merge two firms / integrate the system"
  },
  {
    "s": [
      {
        "w": "cease",
        "pos": "v.",
        "cn": "停止（较正式）"
      },
      {
        "w": "halt",
        "pos": "v./n.",
        "cn": "中止，暂停"
      },
      {
        "w": "stop",
        "pos": "v.",
        "cn": "停止（通用）"
      }
    ],
    "diff": "cease 较正式，指终止；halt 指使行进/活动中断；stop 最通用。",
    "ex": "cease fire / halt the march / stop talking"
  },
  {
    "s": [
      {
        "w": "cheat",
        "pos": "v.",
        "cn": "欺骗（作弊）"
      },
      {
        "w": "deceive",
        "pos": "v.",
        "cn": "欺骗（使人误解）"
      },
      {
        "w": "trick",
        "pos": "v./n.",
        "cn": "哄骗，捉弄"
      }
    ],
    "diff": "cheat 指作弊或占便宜；deceive 指故意使人产生误解；trick 指用诡计哄骗。",
    "ex": "cheat in the exam / deceive the public / trick him into signing"
  },
  {
    "s": [
      {
        "w": "clever",
        "pos": "adj.",
        "cn": "聪明的（机灵）"
      },
      {
        "w": "smart",
        "pos": "adj.",
        "cn": "聪明的；时髦的"
      },
      {
        "w": "wise",
        "pos": "adj.",
        "cn": "明智的（有智慧）"
      }
    ],
    "diff": "clever 指反应快/机灵；smart 指聪明或外表时髦；wise 指有见识、明智。",
    "ex": "a clever boy / a smart choice / a wise decision"
  },
  {
    "s": [
      {
        "w": "comfort",
        "pos": "v./n.",
        "cn": "安慰"
      },
      {
        "w": "console",
        "pos": "v.",
        "cn": "慰藉（正式）"
      },
      {
        "w": "soothe",
        "pos": "v.",
        "cn": "安抚，使平静"
      }
    ],
    "diff": "comfort 最通用；console 较正式，指在悲伤时慰藉；soothe 指使情绪平复。",
    "ex": "comfort a child / console the widow / soothe his nerves"
  },
  {
    "s": [
      {
        "w": "complete",
        "pos": "v.",
        "cn": "完成（使完整）"
      },
      {
        "w": "finish",
        "pos": "v.",
        "cn": "结束，做完"
      },
      {
        "w": "fulfill",
        "pos": "v.",
        "cn": "履行；实现"
      }
    ],
    "diff": "complete 强调使完整/完工；finish 强调结束；fulfill 指履行承诺或实现愿望。",
    "ex": "complete the task / finish the work / fulfill a promise"
  },
  {
    "s": [
      {
        "w": "contempt",
        "pos": "n.",
        "cn": "轻蔑，蔑视"
      },
      {
        "w": "scorn",
        "pos": "n./v.",
        "cn": "鄙视，不屑"
      },
      {
        "w": "disdain",
        "pos": "n./v.",
        "cn": "蔑视（高傲）"
      }
    ],
    "diff": "contempt 指轻视他人；scorn 指强烈的不屑；disdain 指高傲地蔑视。",
    "ex": "show contempt for / treat with scorn / a look of disdain"
  },
  {
    "s": [
      {
        "w": "continue",
        "pos": "v.",
        "cn": "继续（通用）"
      },
      {
        "w": "persist",
        "pos": "v.",
        "cn": "坚持（不顾阻力）"
      },
      {
        "w": "endure",
        "pos": "v.",
        "cn": "持续；忍受"
      }
    ],
    "diff": "continue 最通用；persist 指固执地坚持下去；endure 指长时间持续或忍受。",
    "ex": "continue the work / persist in trying / endure hardship"
  },
  {
    "s": [
      {
        "w": "accurate",
        "pos": "adj.",
        "cn": "准确的（无误）"
      },
      {
        "w": "precise",
        "pos": "adj.",
        "cn": "精确的（细节）"
      },
      {
        "w": "exact",
        "pos": "adj.",
        "cn": "确切的，恰好的"
      }
    ],
    "diff": "accurate 指与事实相符；precise 强调精细、丝毫不差；exact 指完全一致的确切。",
    "ex": "accurate data / precise measurements / the exact time"
  },
  {
    "s": [
      {
        "w": "danger",
        "pos": "n.",
        "cn": "危险（泛）"
      },
      {
        "w": "hazard",
        "pos": "n.",
        "cn": "隐患，危险"
      },
      {
        "w": "peril",
        "pos": "n.",
        "cn": "危难（严重）"
      }
    ],
    "diff": "danger 最通用；hazard 指潜在的风险/隐患；peril 指严重的危险。",
    "ex": "in danger / a fire hazard / at his peril"
  },
  {
    "s": [
      {
        "w": "decline",
        "pos": "v.",
        "cn": "拒绝（婉言）"
      },
      {
        "w": "refuse",
        "pos": "v.",
        "cn": "拒绝（直白）"
      },
      {
        "w": "reject",
        "pos": "v.",
        "cn": "拒绝，驳回"
      }
    ],
    "diff": "decline 较客气，指婉拒；refuse 语气较直接；reject 指坚决驳回。",
    "ex": "decline the invitation / refuse to pay / reject the plan"
  },
  {
    "s": [
      {
        "w": "deny",
        "pos": "v.",
        "cn": "否认；拒绝给予"
      },
      {
        "w": "contradict",
        "pos": "v.",
        "cn": "反驳；与…矛盾"
      },
      {
        "w": "refute",
        "pos": "v.",
        "cn": "驳倒（用证据）"
      }
    ],
    "diff": "deny 指否认某事；contradict 指反驳或相互矛盾；refute 指用证据驳倒。",
    "ex": "deny the charge / contradict his words / refute the theory"
  },
  {
    "s": [
      {
        "w": "disclose",
        "pos": "v.",
        "cn": "披露（主动公开）"
      },
      {
        "w": "reveal",
        "pos": "v.",
        "cn": "揭示，透露"
      },
      {
        "w": "expose",
        "pos": "v.",
        "cn": "揭露，曝光"
      }
    ],
    "diff": "disclose 指正式公开信息；reveal 指使隐藏之事显露；expose 指揭发丑闻或使暴露。",
    "ex": "disclose the accounts / reveal a secret / expose the scandal"
  },
  {
    "s": [
      {
        "w": "dwell",
        "pos": "v.",
        "cn": "居住（书面）"
      },
      {
        "w": "reside",
        "pos": "v.",
        "cn": "定居，居住"
      },
      {
        "w": "inhabit",
        "pos": "v.",
        "cn": "栖居于，占据"
      }
    ],
    "diff": "dwell 较书面；reside 指正式居住；inhabit 指人或动物栖居于某地。",
    "ex": "dwell in the country / reside abroad / inhabit the forest"
  },
  {
    "s": [
      {
        "w": "escape",
        "pos": "v.",
        "cn": "逃脱（泛）"
      },
      {
        "w": "flee",
        "pos": "v.",
        "cn": "逃离（迅速）"
      },
      {
        "w": "evade",
        "pos": "v.",
        "cn": "逃避（规避义务）"
      }
    ],
    "diff": "escape 指逃脱险境；flee 指迅速逃离；evade 指设法避开责任/问题。",
    "ex": "escape the fire / flee the country / evade taxes"
  },
  {
    "s": [
      {
        "w": "examine",
        "pos": "v.",
        "cn": "检查（细看）"
      },
      {
        "w": "inspect",
        "pos": "v.",
        "cn": "视察，检验"
      },
      {
        "w": "investigate",
        "pos": "v.",
        "cn": "调查（查真相）"
      }
    ],
    "diff": "examine 指仔细查看；inspect 指官方或正式的检查；investigate 指调查事件真相。",
    "ex": "examine the sample / inspect the factory / investigate the case"
  },
  {
    "s": [
      {
        "w": "exhausted",
        "pos": "adj.",
        "cn": "筋疲力尽的"
      },
      {
        "w": "tired",
        "pos": "adj.",
        "cn": "疲倦的（泛）"
      },
      {
        "w": "weary",
        "pos": "adj.",
        "cn": "疲惫的（厌倦）"
      }
    ],
    "diff": "exhausted 指极度疲惫；tired 最通用；weary 兼含身心厌倦。",
    "ex": "exhausted after work / tired today / weary of the argument"
  },
  {
    "s": [
      {
        "w": "expand",
        "pos": "v.",
        "cn": "扩大（体积/规模）"
      },
      {
        "w": "extend",
        "pos": "v.",
        "cn": "延伸，延长"
      },
      {
        "w": "enlarge",
        "pos": "v.",
        "cn": "放大，使变大"
      }
    ],
    "diff": "expand 指体积/范围扩大；extend 指在长度/时间上延伸；enlarge 指使尺寸变大。",
    "ex": "expand the business / extend the deadline / enlarge the photo"
  },
  {
    "s": [
      {
        "w": "explain",
        "pos": "v.",
        "cn": "解释（说明）"
      },
      {
        "w": "illustrate",
        "pos": "v.",
        "cn": "说明（用例子/图）"
      },
      {
        "w": "interpret",
        "pos": "v.",
        "cn": "解释，诠释"
      }
    ],
    "diff": "explain 最通用；illustrate 指举例/配图说明；interpret 指理解并诠释含义。",
    "ex": "explain the rule / illustrate with examples / interpret the poem"
  },
  {
    "s": [
      {
        "w": "forbid",
        "pos": "v.",
        "cn": "禁止（泛）"
      },
      {
        "w": "prohibit",
        "pos": "v.",
        "cn": "禁止（依规章）"
      },
      {
        "w": "ban",
        "pos": "v./n.",
        "cn": "明令取缔"
      }
    ],
    "diff": "forbid 指不允许；prohibit 指依法律/规章禁止；ban 指官方明令取缔。",
    "ex": "forbid smoking / prohibit parking / ban the drug"
  },
  {
    "s": [
      {
        "w": "gloomy",
        "pos": "adj.",
        "cn": "阴郁的，忧闷的"
      },
      {
        "w": "dismal",
        "pos": "adj.",
        "cn": "阴沉的，凄凉的"
      },
      {
        "w": "somber",
        "pos": "adj.",
        "cn": "阴沉的，严肃的"
      }
    ],
    "diff": "gloomy 指阴暗或情绪低落；dismal 指令人沮丧/凄凉；somber 指气氛庄重阴沉。",
    "ex": "a gloomy day / a dismal result / a somber mood"
  },
  {
    "s": [
      {
        "w": "diligent",
        "pos": "adj.",
        "cn": "勤奋的（褒义）"
      },
      {
        "w": "industrious",
        "pos": "adj.",
        "cn": "勤劳的"
      },
      {
        "w": "assiduous",
        "pos": "adj.",
        "cn": "刻苦的（书面）"
      }
    ],
    "diff": "diligent 指用心努力；industrious 指勤劳肯干；assiduous 较书面，指坚持不懈地刻苦。",
    "ex": "a diligent student / an industrious worker / assiduous practice"
  },
  {
    "s": [
      {
        "w": "abolish",
        "pos": "v.",
        "cn": "废除（制度/法律）"
      },
      {
        "w": "cancel",
        "pos": "v.",
        "cn": "取消（安排/订单）"
      },
      {
        "w": "repeal",
        "pos": "v.",
        "cn": "废止（法令）"
      }
    ],
    "diff": "abolish 强调彻底废除某种制度；cancel 指取消既定安排；repeal 专指依法废止法令。",
    "ex": "abolish slavery / cancel the meeting / repeal the law"
  },
  {
    "s": [
      {
        "w": "absorb",
        "pos": "v.",
        "cn": "吸收（液体/知识）"
      },
      {
        "w": "assimilate",
        "pos": "v.",
        "cn": "同化；消化吸收"
      },
      {
        "w": "digest",
        "pos": "v.",
        "cn": "消化；理解"
      }
    ],
    "diff": "absorb 侧重“吸收进来”；assimilate 侧重“吸收后融入自身”；digest 侧重“消化吸收信息”。",
    "ex": "absorb water / assimilate knowledge / digest the news"
  },
  {
    "s": [
      {
        "w": "accelerate",
        "pos": "v.",
        "cn": "加速（过程）"
      },
      {
        "w": "hasten",
        "pos": "v.",
        "cn": "赶快；促使"
      },
      {
        "w": "hurry",
        "pos": "v.",
        "cn": "匆忙"
      }
    ],
    "diff": "accelerate 多指“使进程加速”；hasten 指“抓紧/促使发生”；hurry 最口语，指“急忙”。",
    "ex": "accelerate growth / hasten the process / hurry up"
  },
  {
    "s": [
      {
        "w": "acute",
        "pos": "adj.",
        "cn": "严重的；敏锐的"
      },
      {
        "w": "severe",
        "pos": "adj.",
        "cn": "严峻的；严厉的"
      },
      {
        "w": "fierce",
        "pos": "adj.",
        "cn": "激烈的；凶猛的"
      }
    ],
    "diff": "acute 指问题尖锐、突然严重；severe 指程度严重或态度严厉；fierce 指竞争/打斗激烈。",
    "ex": "acute shortage / severe weather / fierce competition"
  },
  {
    "s": [
      {
        "w": "adjust",
        "pos": "v.",
        "cn": "调整；适应"
      },
      {
        "w": "adapt",
        "pos": "v.",
        "cn": "适应；改编"
      },
      {
        "w": "alter",
        "pos": "v.",
        "cn": "改变（局部）"
      }
    ],
    "diff": "adjust 侧重“微调”；adapt 侧重“为适应而改变”；alter 侧重“在某方面改动”。",
    "ex": "adjust the seat / adapt to change / alter the plan"
  },
  {
    "s": [
      {
        "w": "adorn",
        "pos": "v.",
        "cn": "装饰（人/物）"
      },
      {
        "w": "decorate",
        "pos": "v.",
        "cn": "装饰（房间）"
      },
      {
        "w": "ornament",
        "pos": "v.",
        "cn": "点缀；美化"
      }
    ],
    "diff": "adorn 较书面，强调“增添美感”；decorate 多指装饰房间/场所；ornament 侧重“添加装饰品”。",
    "ex": "adorn the hall / decorate the tree / ornament the wall"
  },
  {
    "s": [
      {
        "w": "agreeable",
        "pos": "adj.",
        "cn": "令人愉快的；同意的"
      },
      {
        "w": "pleasant",
        "pos": "adj.",
        "cn": "令人愉快的"
      },
      {
        "w": "delightful",
        "pos": "adj.",
        "cn": "令人高兴的"
      }
    ],
    "diff": "agreeable 兼含“令人愉快”与“愿意同意”；pleasant 最通用；delightful 语气更强。",
    "ex": "agreeable weather / a pleasant evening / a delightful surprise"
  },
  {
    "s": [
      {
        "w": "aid",
        "pos": "v./n.",
        "cn": "援助；帮助"
      },
      {
        "w": "assist",
        "pos": "v.",
        "cn": "协助；帮助"
      },
      {
        "w": "help",
        "pos": "v./n.",
        "cn": "帮助（通用）"
      }
    ],
    "diff": "aid 较正式，常指“提供资源/援助”；assist 表“从旁协助”；help 最通用。",
    "ex": "aid refugees / assist the manager / help a friend"
  },
  {
    "s": [
      {
        "w": "aim",
        "pos": "n./v.",
        "cn": "目标；瞄准"
      },
      {
        "w": "goal",
        "pos": "n.",
        "cn": "目标（长期）"
      },
      {
        "w": "objective",
        "pos": "n./adj.",
        "cn": "目的；客观的"
      }
    ],
    "diff": "aim 侧重“意图”；goal 侧重“长期目标”；objective 侧重“具体、可衡量的目标”。",
    "ex": "the aim of the study / achieve the goal / the main objective"
  },
  {
    "s": [
      {
        "w": "alarm",
        "pos": "n./v.",
        "cn": "警报；使惊恐"
      },
      {
        "w": "frighten",
        "pos": "v.",
        "cn": "使害怕"
      },
      {
        "w": "terrify",
        "pos": "v.",
        "cn": "使极度恐惧"
      }
    ],
    "diff": "alarm 侧重“使惊慌”（程度中等）；frighten 通用；terrify 程度最强。",
    "ex": "be alarmed by / frighten a child / be terrified of"
  },
  {
    "s": [
      {
        "w": "alter",
        "pos": "v.",
        "cn": "改变（部分）"
      },
      {
        "w": "change",
        "pos": "v.",
        "cn": "改变（泛）"
      },
      {
        "w": "transform",
        "pos": "v.",
        "cn": "彻底改变"
      }
    ],
    "diff": "alter 指局部或小的改动；change 最通用；transform 指根本性、彻底的转变。",
    "ex": "alter the design / change my mind / transform the economy"
  },
  {
    "s": [
      {
        "w": "analyze",
        "pos": "v.",
        "cn": "分析（内容）"
      },
      {
        "w": "evaluate",
        "pos": "v.",
        "cn": "评估（价值）"
      },
      {
        "w": "assess",
        "pos": "v.",
        "cn": "评定（程度）"
      }
    ],
    "diff": "analyze 侧重“拆解研究”；evaluate 侧重“判断价值/好坏”；assess 侧重“估计程度或数额”。",
    "ex": "analyze the text / evaluate the results / assess the risk"
  },
  {
    "s": [
      {
        "w": "anger",
        "pos": "n./v.",
        "cn": "愤怒；激怒"
      },
      {
        "w": "fury",
        "pos": "n.",
        "cn": "狂怒"
      },
      {
        "w": "rage",
        "pos": "n./v.",
        "cn": "暴怒；肆虐"
      }
    ],
    "diff": "anger 通用；fury 程度极强；rage 兼含“爆发/肆虐”的动态感。",
    "ex": "in anger / in a fury / road rage"
  },
  {
    "s": [
      {
        "w": "anxiety",
        "pos": "n.",
        "cn": "焦虑（对未知）"
      },
      {
        "w": "worry",
        "pos": "n./v.",
        "cn": "担忧（对具体事）"
      },
      {
        "w": "concern",
        "pos": "n./v.",
        "cn": "关切；涉及"
      }
    ],
    "diff": "anxiety 偏心理层面，常与 health 搭配；worry 多指对具体事的操心；concern 更中性，常指“关注”。",
    "ex": "anxiety about the future / worry about money / concern for safety"
  },
  {
    "s": [
      {
        "w": "apparent",
        "pos": "adj.",
        "cn": "显而易见的"
      },
      {
        "w": "evident",
        "pos": "adj.",
        "cn": "显然的（有据可证）"
      },
      {
        "w": "obvious",
        "pos": "adj.",
        "cn": "显然的（一望便知）"
      }
    ],
    "diff": "apparent 强调“表象上看得出来”；evident 强调“有证据支持”；obvious 强调“一望即知”。",
    "ex": "apparent reason / evident from data / an obvious mistake"
  },
  {
    "s": [
      {
        "w": "appreciate",
        "pos": "v.",
        "cn": "欣赏；感激"
      },
      {
        "w": "admire",
        "pos": "v.",
        "cn": "钦佩；欣赏"
      },
      {
        "w": "cherish",
        "pos": "v.",
        "cn": "珍爱；珍惜"
      }
    ],
    "diff": "appreciate 侧重“认识到价值而感激/欣赏”；admire 侧重“敬佩某人/某物”；cherish 侧重“怀有深厚感情地珍惜”。",
    "ex": "appreciate the help / admire the courage / cherish the memory"
  },
  {
    "s": [
      {
        "w": "argue",
        "pos": "v.",
        "cn": "争论；主张"
      },
      {
        "w": "debate",
        "pos": "v./n.",
        "cn": "（正式）辩论"
      },
      {
        "w": "quarrel",
        "pos": "v./n.",
        "cn": "（私人）争吵"
      }
    ],
    "diff": "argue 可指讲理、也可指争论；debate 多指公开、有规则的辩论；quarrel 多指人际关系中的争吵。",
    "ex": "argue about money / debate the motion / quarrel with a friend"
  },
  {
    "s": [
      {
        "w": "arouse",
        "pos": "v.",
        "cn": "唤起（兴趣/情感）"
      },
      {
        "w": "evoke",
        "pos": "v.",
        "cn": "唤起（记忆/情感）"
      },
      {
        "w": "provoke",
        "pos": "v.",
        "cn": "激起（反应/愤怒）"
      }
    ],
    "diff": "arouse 多指“引发某种情绪”；evoke 侧重“通过刺激让人回忆起/感受到”；provoke 多指“引发强烈反应（常为负面）”。",
    "ex": "arouse interest / evoke memories / provoke anger"
  },
  {
    "s": [
      {
        "w": "astute",
        "pos": "adj.",
        "cn": "精明的；敏锐的"
      },
      {
        "w": "shrewd",
        "pos": "adj.",
        "cn": "精明的；机敏的"
      },
      {
        "w": "savvy",
        "pos": "adj./n.",
        "cn": "（口语）精明的；懂行的"
      }
    ],
    "diff": "astute 侧重“洞察力强”；shrewd 侧重“判断精明、会打算”；savvy 更口语。",
    "ex": "an astute observer / a shrewd businessman / tech-savvy"
  },
  {
    "s": [
      {
        "w": "attach",
        "pos": "v.",
        "cn": "附上；加贴"
      },
      {
        "w": "affix",
        "pos": "v.",
        "cn": "贴上；加盖"
      },
      {
        "w": "append",
        "pos": "v.",
        "cn": "附加（文末）"
      }
    ],
    "diff": "attach 最通用；affix 强调“贴上去”；append 多指在文末添加。",
    "ex": "attach a file / affix a stamp / append a note"
  },
  {
    "s": [
      {
        "w": "authority",
        "pos": "n.",
        "cn": "权威；权力"
      },
      {
        "w": "power",
        "pos": "n.",
        "cn": "力量；权势"
      },
      {
        "w": "influence",
        "pos": "n./v.",
        "cn": "影响力"
      }
    ],
    "diff": "authority 侧重“正式授予的权力”；power 侧重“实际控制能力”；influence 侧重“潜移默化的影响力”。",
    "ex": "the local authority / political power / exert influence"
  },
  {
    "s": [
      {
        "w": "avoid",
        "pos": "v.",
        "cn": "避免（躲避风险）"
      },
      {
        "w": "evade",
        "pos": "v.",
        "cn": "逃避（规避责任）"
      },
      {
        "w": "avert",
        "pos": "v.",
        "cn": "避免（防患未然）"
      }
    ],
    "diff": "avoid 最通用；evade 含贬义，指“设法逃避义务”；avert 指“防止坏事发生”。",
    "ex": "avoid traffic / evade taxes / avert a crisis"
  },
  {
    "s": [
      {
        "w": "awkward",
        "pos": "adj.",
        "cn": "尴尬的；笨拙的"
      },
      {
        "w": "clumsy",
        "pos": "adj.",
        "cn": "笨手笨脚的"
      },
      {
        "w": "embarrassing",
        "pos": "adj.",
        "cn": "令人尴尬的"
      }
    ],
    "diff": "awkward 可修饰人（笨拙）或场合（尴尬）；clumsy 主要指动作不灵巧；embarrassing 修饰“事”。",
    "ex": "an awkward silence / a clumsy movement / an embarrassing mistake"
  },
  {
    "s": [
      {
        "w": "barely",
        "pos": "adv.",
        "cn": "几乎不；仅仅"
      },
      {
        "w": "hardly",
        "pos": "adv.",
        "cn": "几乎不"
      },
      {
        "w": "scarcely",
        "pos": "adv.",
        "cn": "几乎不；刚…就"
      }
    ],
    "diff": "barely 侧重“勉强够”；hardly 侧重“程度不够”；scarcely 侧重“数量极少”，常与 when 连用。",
    "ex": "barely enough / hardly ever / scarcely had I left when…"
  },
  {
    "s": [
      {
        "w": "barrier",
        "pos": "n.",
        "cn": "障碍（抽象/具体）"
      },
      {
        "w": "obstacle",
        "pos": "n.",
        "cn": "障碍（需克服）"
      },
      {
        "w": "hindrance",
        "pos": "n.",
        "cn": "妨碍（多指拖累）"
      }
    ],
    "diff": "barrier 多指“阻隔”（language barrier）；obstacle 多指“需要克服的困难”；hindrance 强调“起阻碍作用的人或物”。",
    "ex": "trade barrier / overcome obstacles / a hindrance to progress"
  },
  {
    "s": [
      {
        "w": "beautiful",
        "pos": "adj.",
        "cn": "美的（泛）"
      },
      {
        "w": "gorgeous",
        "pos": "adj.",
        "cn": "极美的；华丽的"
      },
      {
        "w": "stunning",
        "pos": "adj.",
        "cn": "惊人的；美得惊人的"
      }
    ],
    "diff": "beautiful 最常用；gorgeous 语气强、偏“华丽”；stunning 强调“惊艳到让人震惊”。",
    "ex": "a beautiful scene / a gorgeous dress / a stunning view"
  },
  {
    "s": [
      {
        "w": "begin",
        "pos": "v.",
        "cn": "开始（通用）"
      },
      {
        "w": "commence",
        "pos": "v.",
        "cn": "开始（正式）"
      },
      {
        "w": "initiate",
        "pos": "v.",
        "cn": "发起；启动"
      }
    ],
    "diff": "begin 最通用；commence 极正式，多用于公文/仪式；initiate 侧重“主动发起”。",
    "ex": "begin the meeting / commence the ceremony / initiate a project"
  },
  {
    "s": [
      {
        "w": "belief",
        "pos": "n.",
        "cn": "信念；相信"
      },
      {
        "w": "faith",
        "pos": "n.",
        "cn": "信仰；信任"
      },
      {
        "w": "conviction",
        "pos": "n.",
        "cn": "坚定的信念"
      }
    ],
    "diff": "belief 最通用；faith 侧重“基于信任的信念”；conviction 强调“深信不疑”。",
    "ex": "a strong belief / religious faith / speak with conviction"
  },
  {
    "s": [
      {
        "w": "bend",
        "pos": "v./n.",
        "cn": "弯曲；弯道"
      },
      {
        "w": "curve",
        "pos": "v./n.",
        "cn": "弯曲；曲线"
      },
      {
        "w": "twist",
        "pos": "v./n.",
        "cn": "扭曲；扭动"
      }
    ],
    "diff": "bend 指“弯一下”；curve 指“呈弧形”；twist 强调“螺旋式扭转”。",
    "ex": "bend the rules / a curve in the road / twist the wire"
  },
  {
    "s": [
      {
        "w": "bias",
        "pos": "n./v.",
        "cn": "偏见；使有偏差"
      },
      {
        "w": "prejudice",
        "pos": "n.",
        "cn": "成见（多含贬义）"
      },
      {
        "w": "discrimination",
        "pos": "n.",
        "cn": "歧视（行为）"
      }
    ],
    "diff": "bias 可指无意识偏差；prejudice 指先入为主的成见；discrimination 指基于偏见的差别对待。",
    "ex": "media bias / racial prejudice / gender discrimination"
  },
  {
    "s": [
      {
        "w": "blame",
        "pos": "v./n.",
        "cn": "指责；归咎"
      },
      {
        "w": "condemn",
        "pos": "v.",
        "cn": "谴责（严厉）"
      },
      {
        "w": "reproach",
        "pos": "v.",
        "cn": "责备（带失望）"
      }
    ],
    "diff": "blame 语气一般；condemn 语气最重，含道德评判；reproach 含“失望地责备”。",
    "ex": "blame the driver / condemn the violence / reproach him for lying"
  },
  {
    "s": [
      {
        "w": "bother",
        "pos": "v.",
        "cn": "打扰；使烦恼"
      },
      {
        "w": "annoy",
        "pos": "v.",
        "cn": "使生气；使烦恼"
      },
      {
        "w": "irritate",
        "pos": "v.",
        "cn": "激怒；刺激"
      }
    ],
    "diff": "bother 语气最轻（打扰）；annoy 侧重“令人不快”；irritate 侧重“使人烦躁”。",
    "ex": "sorry to bother you / annoy the neighbors / irritate the skin"
  },
  {
    "s": [
      {
        "w": "brief",
        "pos": "adj./v.",
        "cn": "简短的；简要介绍"
      },
      {
        "w": "concise",
        "pos": "adj.",
        "cn": "简洁的（用词精练）"
      },
      {
        "w": "succinct",
        "pos": "adj.",
        "cn": "简明扼要的"
      }
    ],
    "diff": "brief 侧重“时间短/篇幅短”；concise 侧重“用词精练、无废话”；succinct 更书面，强调“一语中的”。",
    "ex": "a brief note / a concise summary / a succinct reply"
  },
  {
    "s": [
      {
        "w": "bright",
        "pos": "adj.",
        "cn": "明亮的；聪明的"
      },
      {
        "w": "brilliant",
        "pos": "adj.",
        "cn": "闪耀的；卓越的"
      },
      {
        "w": "radiant",
        "pos": "adj.",
        "cn": "容光焕发的；光芒四射的"
      }
    ],
    "diff": "bright 通用；brilliant 兼指“聪明/杰出”；radiant 侧重“发出光辉、容光焕发”。",
    "ex": "a bright room / a brilliant mind / a radiant smile"
  },
  {
    "s": [
      {
        "w": "brutal",
        "pos": "adj.",
        "cn": "残忍的；野蛮的"
      },
      {
        "w": "cruel",
        "pos": "adj.",
        "cn": "残酷的（对他人痛苦无情）"
      },
      {
        "w": "savage",
        "pos": "adj.",
        "cn": "凶猛的；野蛮的"
      }
    ],
    "diff": "brutal 侧重“暴力、无情”；cruel 侧重“故意让人痛苦”；savage 侧重“原始、猛烈”。",
    "ex": "a brutal attack / a cruel joke / a savage animal"
  },
  {
    "s": [
      {
        "w": "candid",
        "pos": "adj.",
        "cn": "坦率的；直言不讳的"
      },
      {
        "w": "frank",
        "pos": "adj.",
        "cn": "坦白的；直率的"
      },
      {
        "w": "outspoken",
        "pos": "adj.",
        "cn": "直言不讳的（性格）"
      }
    ],
    "diff": "candid 侧重“坦诚相告”；frank 侧重“不加掩饰地说”；outspoken 侧重“性格上敢直言”。",
    "ex": "a candid opinion / to be frank / an outspoken critic"
  },
  {
    "s": [
      {
        "w": "capture",
        "pos": "v./n.",
        "cn": "捕获；夺取；吸引"
      },
      {
        "w": "seize",
        "pos": "v.",
        "cn": "抓住（机会/权力）"
      },
      {
        "w": "grab",
        "pos": "v.",
        "cn": "抢；抓取"
      }
    ],
    "diff": "capture 侧重“成功抓住/记录”；seize 侧重“突然有力地抓住”；grab 最口语，动作突然。",
    "ex": "capture the moment / seize the opportunity / grab a seat"
  },
  {
    "s": [
      {
        "w": "cease",
        "pos": "v.",
        "cn": "停止（正式）"
      },
      {
        "w": "halt",
        "pos": "v./n.",
        "cn": "中止；停止"
      },
      {
        "w": "quit",
        "pos": "v.",
        "cn": "退出；放弃"
      }
    ],
    "diff": "cease 较正式，指“完全停止”；halt 多指“使行进/活动中止”；quit 多指“人主动放弃/退出”。",
    "ex": "cease fire / halt the march / quit smoking"
  },
  {
    "s": [
      {
        "w": "celebrate",
        "pos": "v.",
        "cn": "庆祝"
      },
      {
        "w": "commemorate",
        "pos": "v.",
        "cn": "纪念（重大事件）"
      },
      {
        "w": "observe",
        "pos": "v.",
        "cn": "庆祝（节日）；遵守"
      }
    ],
    "diff": "celebrate 最通用；commemorate 侧重“纪念逝者或历史事件”；observe 指“按习俗过（节日）”。",
    "ex": "celebrate a birthday / commemorate the war / observe Christmas"
  },
  {
    "s": [
      {
        "w": "challenge",
        "pos": "n./v.",
        "cn": "挑战；质疑"
      },
      {
        "w": "dispute",
        "pos": "v./n.",
        "cn": "争议；争论"
      },
      {
        "w": "question",
        "pos": "v.",
        "cn": "质疑（正确性）"
      }
    ],
    "diff": "challenge 侧重“挑战/质疑权威”；dispute 侧重“就某事各执一词”；question 侧重“质疑真实性”。",
    "ex": "face a challenge / dispute the claim / question his honesty"
  },
  {
    "s": [
      {
        "w": "change",
        "pos": "v./n.",
        "cn": "改变"
      },
      {
        "w": "convert",
        "pos": "v.",
        "cn": "转换；皈依"
      },
      {
        "w": "transform",
        "pos": "v.",
        "cn": "彻底转变"
      }
    ],
    "diff": "change 最通用；convert 指“形式/用途/信仰的转换”；transform 指“根本性变化”。",
    "ex": "change clothes / convert a barn into a house / transform society"
  },
  {
    "s": [
      {
        "w": "cheap",
        "pos": "adj.",
        "cn": "便宜的（价格低）"
      },
      {
        "w": "inexpensive",
        "pos": "adj.",
        "cn": "不贵的（中性）"
      },
      {
        "w": "economical",
        "pos": "adj.",
        "cn": "实惠的；节约的"
      }
    ],
    "diff": "cheap 有时含“廉价低质”意味；inexpensive 中性；economical 侧重“省钱的/划算的”。",
    "ex": "a cheap hotel / an inexpensive option / an economical car"
  },
  {
    "s": [
      {
        "w": "choose",
        "pos": "v.",
        "cn": "选择（通用）"
      },
      {
        "w": "select",
        "pos": "v.",
        "cn": "挑选（从多中择优选）"
      },
      {
        "w": "opt",
        "pos": "v.",
        "cn": "（较正式）选择；决定"
      }
    ],
    "diff": "choose 最通用；select 侧重“按标准挑选”；opt 多与 for 连用，表“选择某方案”。",
    "ex": "choose a color / select the best / opt for early retirement"
  },
  {
    "s": [
      {
        "w": "cite",
        "pos": "v.",
        "cn": "引用（作为证据）"
      },
      {
        "w": "quote",
        "pos": "v.",
        "cn": "引用（原话）"
      },
      {
        "w": "mention",
        "pos": "v.",
        "cn": "提到"
      }
    ],
    "diff": "cite 多指引用研究/数据作为依据；quote 强调“逐字引用”；mention 只是“提及”。",
    "ex": "cite a study / quote Shakespeare / mention the issue"
  },
  {
    "s": [
      {
        "w": "clarify",
        "pos": "v.",
        "cn": "澄清（意思）"
      },
      {
        "w": "explain",
        "pos": "v.",
        "cn": "解释（原理）"
      },
      {
        "w": "elaborate",
        "pos": "v.",
        "cn": "详述；展开"
      }
    ],
    "diff": "clarify 侧重“把含糊变清楚”；explain 侧重“讲清原因或道理”；elaborate 侧重“进一步展开细节”。",
    "ex": "clarify the rule / explain the reason / elaborate on the plan"
  },
  {
    "s": [
      {
        "w": "clean",
        "pos": "adj./v.",
        "cn": "干净的；清洁"
      },
      {
        "w": "spotless",
        "pos": "adj.",
        "cn": "一尘不染的"
      },
      {
        "w": "hygienic",
        "pos": "adj.",
        "cn": "卫生的"
      }
    ],
    "diff": "clean 最通用；spotless 强调“毫无污迹”；hygienic 侧重“有益健康的卫生”。",
    "ex": "a clean room / a spotless kitchen / hygienic conditions"
  },
  {
    "s": [
      {
        "w": "clever",
        "pos": "adj.",
        "cn": "聪明的（机灵）"
      },
      {
        "w": "smart",
        "pos": "adj.",
        "cn": "聪明的（泛，也可指时髦）"
      },
      {
        "w": "intelligent",
        "pos": "adj.",
        "cn": "智力高的"
      },
      {
        "w": "wise",
        "pos": "adj.",
        "cn": "有智慧的（经验判断）"
      }
    ],
    "diff": "clever 侧重“反应快”；smart 通用；intelligent 侧重“智力水平”；wise 侧重“有远见、判断好”。",
    "ex": "a clever trick / a smart kid / an intelligent design / a wise decision"
  },
  {
    "s": [
      {
        "w": "climb",
        "pos": "v.",
        "cn": "攀登（身体动作）"
      },
      {
        "w": "ascend",
        "pos": "v.",
        "cn": "上升；登高（正式）"
      },
      {
        "w": "mount",
        "pos": "v.",
        "cn": "爬上；增加"
      }
    ],
    "diff": "climb 最通用；ascend 较书面；mount 除“登上”外还可表“增加/加剧”。",
    "ex": "climb the mountain / ascend the throne / mount an attack"
  },
  {
    "s": [
      {
        "w": "collect",
        "pos": "v.",
        "cn": "收集"
      },
      {
        "w": "accumulate",
        "pos": "v.",
        "cn": "积累（逐步增多）"
      },
      {
        "w": "amass",
        "pos": "v.",
        "cn": "积聚（大量财富/资料）"
      }
    ],
    "diff": "collect 侧重“有目的地汇集”；accumulate 侧重“逐步积累成量”；amass 强调“大量积聚”。",
    "ex": "collect data / accumulate wealth / amass a fortune"
  },
  {
    "s": [
      {
        "w": "comfort",
        "pos": "n./v.",
        "cn": "安慰；舒适"
      },
      {
        "w": "console",
        "pos": "v.",
        "cn": "慰藉（正式）"
      },
      {
        "w": "reassure",
        "pos": "v.",
        "cn": "使放心"
      }
    ],
    "diff": "comfort 兼有“安慰”和“舒适”；console 强调在悲伤时给予慰藉；reassure 强调“消除顾虑”。",
    "ex": "comfort a child / console the widow / reassure the public"
  },
  {
    "s": [
      {
        "w": "command",
        "pos": "v./n.",
        "cn": "命令；指挥"
      },
      {
        "w": "order",
        "pos": "v./n.",
        "cn": "命令；订购"
      },
      {
        "w": "direct",
        "pos": "v.",
        "cn": "指示；指导"
      }
    ],
    "diff": "command 多指军事/权威场合；order 最通用；direct 侧重“指导/指路”。",
    "ex": "command the army / order a coffee / direct traffic"
  },
  {
    "s": [
      {
        "w": "common",
        "pos": "adj.",
        "cn": "常见的；普通的"
      },
      {
        "w": "ordinary",
        "pos": "adj.",
        "cn": "平凡的；普通的"
      },
      {
        "w": "usual",
        "pos": "adj.",
        "cn": "通常的；惯常的"
      }
    ],
    "diff": "common 侧重“发生频率高”；ordinary 侧重“无特别之处”；usual 侧重“按惯例”。",
    "ex": "a common mistake / an ordinary day / the usual routine"
  },
  {
    "s": [
      {
        "w": "compare",
        "pos": "v.",
        "cn": "比较（找异同）"
      },
      {
        "w": "contrast",
        "pos": "v./n.",
        "cn": "对比（强调差异）"
      },
      {
        "w": "match",
        "pos": "v.",
        "cn": "匹配；与…相称"
      }
    ],
    "diff": "compare 侧重“找出相似和不同”；contrast 侧重“凸显差异”；match 侧重“相配/相当”。",
    "ex": "compare A with B / contrast A with B / match the color"
  },
  {
    "s": [
      {
        "w": "concentrate",
        "pos": "v.",
        "cn": "集中（注意力）"
      },
      {
        "w": "focus",
        "pos": "v./n.",
        "cn": "聚焦；重点"
      },
      {
        "w": "center",
        "pos": "v.",
        "cn": "以…为中心"
      }
    ],
    "diff": "concentrate 侧重“把注意力聚集”；focus 侧重“对准焦点”；center 侧重“围绕某中心”。",
    "ex": "concentrate on the task / focus on the issue / center on the question"
  },
  {
    "s": [
      {
        "w": "conclude",
        "pos": "v.",
        "cn": "得出结论"
      },
      {
        "w": "infer",
        "pos": "v.",
        "cn": "推断出"
      },
      {
        "w": "deduce",
        "pos": "v.",
        "cn": "演绎推理出"
      }
    ],
    "diff": "conclude 侧重“综合得出判断”；infer 侧重“由证据推断”；deduce 侧重“由一般原理演绎”。",
    "ex": "conclude from evidence / infer from the data / deduce the answer"
  },
  {
    "s": [
      {
        "w": "confirm",
        "pos": "v.",
        "cn": "确认；证实"
      },
      {
        "w": "verify",
        "pos": "v.",
        "cn": "核实；查证"
      },
      {
        "w": "validate",
        "pos": "v.",
        "cn": "使生效；证明有效"
      }
    ],
    "diff": "confirm 侧重“确认属实”；verify 侧重“通过查证核实”；validate 侧重“证明有效/合法”。",
    "ex": "confirm the booking / verify the data / validate the theory"
  },
  {
    "s": [
      {
        "w": "conflict",
        "pos": "n./v.",
        "cn": "冲突；矛盾"
      },
      {
        "w": "dispute",
        "pos": "n./v.",
        "cn": "争端；争论"
      },
      {
        "w": "clash",
        "pos": "n./v.",
        "cn": "抵触；冲突"
      }
    ],
    "diff": "conflict 可指长期对立（利益/观念）；dispute 侧重“各执一词”；clash 侧重“直接碰撞/不合”。",
    "ex": "armed conflict / a legal dispute / a clash of views"
  },
  {
    "s": [
      {
        "w": "confuse",
        "pos": "v.",
        "cn": "使困惑；混淆"
      },
      {
        "w": "bewilder",
        "pos": "v.",
        "cn": "使迷惑（程度强）"
      },
      {
        "w": "puzzle",
        "pos": "v.",
        "cn": "使费解；使伤脑筋"
      }
    ],
    "diff": "confuse 最通用；bewilder 强调“被弄得不知所措”；puzzle 强调“难以理解”。",
    "ex": "confuse A with B / be bewildered by the rules / puzzle the experts"
  },
  {
    "s": [
      {
        "w": "connect",
        "pos": "v.",
        "cn": "连接（具体）"
      },
      {
        "w": "link",
        "pos": "v./n.",
        "cn": "联结；关联"
      },
      {
        "w": "associate",
        "pos": "v.",
        "cn": "联想；与…有关"
      }
    ],
    "diff": "connect 侧重物理/逻辑上的连接；link 侧重“把两者挂钩”；associate 侧重“在头脑中建立联想”。",
    "ex": "connect the wires / link the two events / associate A with B"
  },
  {
    "s": [
      {
        "w": "consider",
        "pos": "v.",
        "cn": "考虑；认为"
      },
      {
        "w": "contemplate",
        "pos": "v.",
        "cn": "沉思；考虑（较正式）"
      },
      {
        "w": "ponder",
        "pos": "v.",
        "cn": "仔细考虑"
      }
    ],
    "diff": "consider 最通用；contemplate 较正式，含“深思熟虑”；ponder 侧重“长时间反复思考”。",
    "ex": "consider the offer / contemplate retirement / ponder the question"
  },
  {
    "s": [
      {
        "w": "consume",
        "pos": "v.",
        "cn": "消耗；消费"
      },
      {
        "w": "devour",
        "pos": "v.",
        "cn": "吞食；贪婪地读"
      },
      {
        "w": "exhaust",
        "pos": "v.",
        "cn": "耗尽；使疲惫"
      }
    ],
    "diff": "consume 最通用；devour 侧重“狼吞虎咽”或“如饥似渴地吸收”；exhaust 强调“用尽/使精疲力竭”。",
    "ex": "consume energy / devour a book / exhaust resources"
  },
  {
    "s": [
      {
        "w": "continual",
        "pos": "adj.",
        "cn": "频繁重复的"
      },
      {
        "w": "continuous",
        "pos": "adj.",
        "cn": "连续不断的"
      },
      {
        "w": "constant",
        "pos": "adj.",
        "cn": "恒定的；不断的"
      }
    ],
    "diff": "continual 有间断地反复；continuous 无间断；constant 强调“始终如一/不间断”。",
    "ex": "continual interruptions / continuous rain / constant temperature"
  },
  {
    "s": [
      {
        "w": "contribute",
        "pos": "v.",
        "cn": "贡献；促成"
      },
      {
        "w": "donate",
        "pos": "v.",
        "cn": "捐赠"
      },
      {
        "w": "devote",
        "pos": "v.",
        "cn": "致力于；奉献"
      }
    ],
    "diff": "contribute 可指“贡献”也可指“促成”；donate 多指捐赠财物；devote 侧重“投入时间/精力”。",
    "ex": "contribute to the project / donate blood / devote oneself to research"
  },
  {
    "s": [
      {
        "w": "control",
        "pos": "v./n.",
        "cn": "控制；管理"
      },
      {
        "w": "regulate",
        "pos": "v.",
        "cn": "调节；管控"
      },
      {
        "w": "restrain",
        "pos": "v.",
        "cn": "抑制；约束"
      }
    ],
    "diff": "control 最通用；regulate 侧重“按规则调节”；restrain 侧重“克制（情绪/行为）”。",
    "ex": "control traffic / regulate prices / restrain one’s anger"
  },
  {
    "s": [
      {
        "w": "convince",
        "pos": "v.",
        "cn": "说服（使信服）"
      },
      {
        "w": "persuade",
        "pos": "v.",
        "cn": "劝服（使行动）"
      },
      {
        "w": "urge",
        "pos": "v.",
        "cn": "敦促；力劝"
      }
    ],
    "diff": "convince 侧重“使人在思想上信服”；persuade 侧重“使对方采取行动”；urge 侧重“强烈建议/敦促”。",
    "ex": "convince him of the truth / persuade him to go / urge caution"
  },
  {
    "s": [
      {
        "w": "cope",
        "pos": "v.",
        "cn": "应对（困难）"
      },
      {
        "w": "handle",
        "pos": "v.",
        "cn": "处理（事务）"
      },
      {
        "w": "tackle",
        "pos": "v.",
        "cn": "着手处理（难题）"
      }
    ],
    "diff": "cope 常与 with 连用，侧重“应付过来”；handle 侧重“处理好”；tackle 侧重“主动着手解决难题”。",
    "ex": "cope with stress / handle complaints / tackle the problem"
  },
  {
    "s": [
      {
        "w": "correct",
        "pos": "adj./v.",
        "cn": "正确的；纠正"
      },
      {
        "w": "accurate",
        "pos": "adj.",
        "cn": "准确的（与事实相符）"
      },
      {
        "w": "precise",
        "pos": "adj.",
        "cn": "精确的（细节精确）"
      }
    ],
    "diff": "correct 侧重“无误”；accurate 侧重“准确反映事实”；precise 侧重“精确到细节”。",
    "ex": "the correct answer / accurate data / precise measurements"
  },
  {
    "s": [
      {
        "w": "courage",
        "pos": "n.",
        "cn": "勇气"
      },
      {
        "w": "bravery",
        "pos": "n.",
        "cn": "英勇（面对危险）"
      },
      {
        "w": "boldness",
        "pos": "n.",
        "cn": "大胆；果敢"
      }
    ],
    "diff": "courage 最通用，可指道德勇气；bravery 侧重“面对危险时的勇敢行为”；boldness 侧重“敢于冒险、打破常规”。",
    "ex": "moral courage / an act of bravery / boldness in decision-making"
  },
  {
    "s": [
      {
        "w": "create",
        "pos": "v.",
        "cn": "创造（新事物）"
      },
      {
        "w": "invent",
        "pos": "v.",
        "cn": "发明（新技术）"
      },
      {
        "w": "produce",
        "pos": "v.",
        "cn": "生产（产品）"
      }
    ],
    "diff": "create 侧重“从无到有”；invent 侧重“发明新装置/方法”；produce 侧重“制造产出”。",
    "ex": "create a masterpiece / invent the telephone / produce steel"
  },
  {
    "s": [
      {
        "w": "crisis",
        "pos": "n.",
        "cn": "危机（关键时刻）"
      },
      {
        "w": "emergency",
        "pos": "n.",
        "cn": "紧急情况（突发事件）"
      },
      {
        "w": "urgency",
        "pos": "n.",
        "cn": "紧迫性"
      }
    ],
    "diff": "crisis 多指政治/经济/社会层面的重大危机；emergency 多指需要立即处理的突发事件；urgency 指“紧迫的程度”。",
    "ex": "financial crisis / a medical emergency / a sense of urgency"
  },
  {
    "s": [
      {
        "w": "crucial",
        "pos": "adj.",
        "cn": "决定性的；关键的"
      },
      {
        "w": "vital",
        "pos": "adj.",
        "cn": "至关重要的（生死攸关）"
      },
      {
        "w": "critical",
        "pos": "adj.",
        "cn": "关键的；批评的"
      }
    ],
    "diff": "crucial 侧重“起决定作用”；vital 侧重“不可或缺”；critical 兼指“关键的”与“批评的”。",
    "ex": "a crucial moment / vital organs / a critical decision"
  },
  {
    "s": [
      {
        "w": "decide",
        "pos": "v.",
        "cn": "决定"
      },
      {
        "w": "determine",
        "pos": "v.",
        "cn": "决心；确定；查明"
      },
      {
        "w": "resolve",
        "pos": "v.",
        "cn": "下定决心（克服困难）"
      }
    ],
    "diff": "decide 最通用；determine 兼含“查明”与“决心”；resolve 侧重“打定主意、克服阻力”。",
    "ex": "decide to leave / determine the cause / resolve to try again"
  },
  {
    "s": [
      {
        "w": "defend",
        "pos": "v.",
        "cn": "保卫；辩护"
      },
      {
        "w": "protect",
        "pos": "v.",
        "cn": "保护（免受伤害）"
      },
      {
        "w": "guard",
        "pos": "v.",
        "cn": "守卫；看守"
      }
    ],
    "diff": "defend 侧重“抵御攻击/为自己辩护”；protect 侧重“使不受伤害”；guard 侧重“站岗看守”。",
    "ex": "defend the country / protect the environment / guard the door"
  },
  {
    "s": [
      {
        "w": "delay",
        "pos": "v./n.",
        "cn": "推迟（暂时）"
      },
      {
        "w": "postpone",
        "pos": "v.",
        "cn": "延期（另定时间）"
      },
      {
        "w": "defer",
        "pos": "v.",
        "cn": "推迟（较正式）"
      }
    ],
    "diff": "delay 多指“因故耽搁”；postpone 多指“改到另一时间”；defer 较正式，多用于决定/付款。",
    "ex": "delay the flight / postpone the meeting / defer payment"
  },
  {
    "s": [
      {
        "w": "deliberate",
        "pos": "adj./v.",
        "cn": "故意的；仔细考虑"
      },
      {
        "w": "intentional",
        "pos": "adj.",
        "cn": "有意的"
      },
      {
        "w": "willful",
        "pos": "adj.",
        "cn": "任性的；故意的"
      }
    ],
    "diff": "deliberate 强调“深思熟虑后有意为之”；intentional 中性；willful 常含贬义，指“固执/任性”。",
    "ex": "a deliberate act / intentional damage / willful disobedience"
  },
  {
    "s": [
      {
        "w": "delicate",
        "pos": "adj.",
        "cn": "精致的；微妙的；易碎的"
      },
      {
        "w": "fragile",
        "pos": "adj.",
        "cn": "脆弱的；易碎的"
      },
      {
        "w": "subtle",
        "pos": "adj.",
        "cn": "微妙的；不易察觉的"
      }
    ],
    "diff": "delicate 兼指“精巧”与“易损/需谨慎对待”；fragile 侧重“易碎”；subtle 侧重“细微难察”。",
    "ex": "a delicate balance / fragile glass / a subtle change"
  },
  {
    "s": [
      {
        "w": "delight",
        "pos": "n./v.",
        "cn": "高兴；使高兴"
      },
      {
        "w": "joy",
        "pos": "n.",
        "cn": "喜悦（强烈）"
      },
      {
        "w": "pleasure",
        "pos": "n.",
        "cn": "愉快（泛）"
      }
    ],
    "diff": "delight 侧重“强烈的愉悦/乐事”；joy 强调“由内而外的喜悦”；pleasure 最通用。",
    "ex": "to my delight / tears of joy / it’s a pleasure"
  },
  {
    "s": [
      {
        "w": "deny",
        "pos": "v.",
        "cn": "否认；拒绝给予"
      },
      {
        "w": "refuse",
        "pos": "v.",
        "cn": "拒绝（请求）"
      },
      {
        "w": "reject",
        "pos": "v.",
        "cn": "拒绝；驳回（较坚决）"
      }
    ],
    "diff": "deny 侧重“否认事实”或“拒绝给予”；refuse 侧重“拒绝请求”；reject 语气最坚决，含“驳回/抛弃”。",
    "ex": "deny the charge / refuse to help / reject the proposal"
  },
  {
    "s": [
      {
        "w": "destroy",
        "pos": "v.",
        "cn": "摧毁（彻底破坏）"
      },
      {
        "w": "ruin",
        "pos": "v.",
        "cn": "毁掉（前途/声誉）"
      },
      {
        "w": "wreck",
        "pos": "v.",
        "cn": "毁坏（船只/计划）"
      }
    ],
    "diff": "destroy 侧重物理上彻底毁坏；ruin 侧重“败坏”（名誉/前途）；wreck 侧重“使（船/计划）毁掉”。",
    "ex": "destroy the building / ruin his career / wreck the plan"
  },
  {
    "s": [
      {
        "w": "develop",
        "pos": "v.",
        "cn": "发展；开发"
      },
      {
        "w": "evolve",
        "pos": "v.",
        "cn": "进化；逐步演变"
      },
      {
        "w": "progress",
        "pos": "v./n.",
        "cn": "进步；推进"
      }
    ],
    "diff": "develop 最通用；evolve 侧重“自然、渐进地变化”；progress 侧重“向前推进/取得进步”。",
    "ex": "develop a product / evolve over time / progress in learning"
  },
  {
    "s": [
      {
        "w": "differ",
        "pos": "v.",
        "cn": "不同；有分歧"
      },
      {
        "w": "diverge",
        "pos": "v.",
        "cn": "分岔；分歧（逐渐分开）"
      },
      {
        "w": "vary",
        "pos": "v.",
        "cn": "变化；不同"
      }
    ],
    "diff": "differ 侧重“彼此不同”；diverge 侧重“从同一点逐渐分开”；vary 侧重“发生变化/因情况而异”。",
    "ex": "differ from each other / opinions diverged / prices vary"
  },
  {
    "s": [
      {
        "w": "difficult",
        "pos": "adj.",
        "cn": "困难的（泛）"
      },
      {
        "w": "arduous",
        "pos": "adj.",
        "cn": "艰巨的；费力的"
      },
      {
        "w": "tough",
        "pos": "adj.",
        "cn": "艰难的；棘手的"
      }
    ],
    "diff": "difficult 最通用；arduous 较书面，强调“需要长期艰苦努力”；tough 口语，含“棘手/难熬”。",
    "ex": "a difficult task / an arduous journey / a tough decision"
  },
  {
    "s": [
      {
        "w": "disappear",
        "pos": "v.",
        "cn": "消失（泛）"
      },
      {
        "w": "vanish",
        "pos": "v.",
        "cn": "突然消失；不复存在"
      },
      {
        "w": "fade",
        "pos": "v.",
        "cn": "逐渐消退；褪色"
      }
    ],
    "diff": "disappear 最通用；vanish 强调“突然、神秘地消失”；fade 强调“逐渐变淡”。",
    "ex": "the sun disappeared / vanish into thin air / colors fade"
  },
  {
    "s": [
      {
        "w": "discover",
        "pos": "v.",
        "cn": "发现（已存在）"
      },
      {
        "w": "detect",
        "pos": "v.",
        "cn": "察觉；探测到"
      },
      {
        "w": "find",
        "pos": "v.",
        "cn": "找到；发现（泛）"
      }
    ],
    "diff": "discover 侧重“首次发现原本存在的事物”；detect 侧重“察觉不易发现的东西”；find 最通用。",
    "ex": "discover a planet / detect a signal / find the key"
  },
  {
    "s": [
      {
        "w": "discuss",
        "pos": "v.",
        "cn": "讨论"
      },
      {
        "w": "debate",
        "pos": "v./n.",
        "cn": "（正式）辩论"
      },
      {
        "w": "argue",
        "pos": "v.",
        "cn": "争论；论证"
      }
    ],
    "diff": "discuss 中性、友好；debate 正式、有正反双方；argue 可指争论也可指“主张”。",
    "ex": "discuss the plan / debate the issue / argue that…"
  },
  {
    "s": [
      {
        "w": "dismiss",
        "pos": "v.",
        "cn": "解雇；驳回；不予考虑"
      },
      {
        "w": "fire",
        "pos": "v.",
        "cn": "解雇（口语）"
      },
      {
        "w": "discharge",
        "pos": "v.",
        "cn": "解雇；释放"
      }
    ],
    "diff": "dismiss 较正式，兼含“驳回/不予理会”；fire 最口语；discharge 兼含“释放/卸货”等义。",
    "ex": "dismiss the idea / fire an employee / discharge a patient"
  },
  {
    "s": [
      {
        "w": "display",
        "pos": "v./n.",
        "cn": "展示（供观看）"
      },
      {
        "w": "exhibit",
        "pos": "v./n.",
        "cn": "展出（艺术品等）"
      },
      {
        "w": "demonstrate",
        "pos": "v.",
        "cn": "演示；证明"
      }
    ],
    "diff": "display 侧重“陈列、展现”；exhibit 多指展览；demonstrate 侧重“通过演示证明/说明”。",
    "ex": "display products / exhibit paintings / demonstrate the method"
  },
  {
    "s": [
      {
        "w": "dissolve",
        "pos": "v.",
        "cn": "溶解；解散"
      },
      {
        "w": "melt",
        "pos": "v.",
        "cn": "融化"
      },
      {
        "w": "disappear",
        "pos": "v.",
        "cn": "消失"
      }
    ],
    "diff": "dissolve 指固体在液体中溶解，或组织解散；melt 指固体因热而融化；disappear 泛“消失”。",
    "ex": "dissolve in water / ice melts / the fog disappeared"
  },
  {
    "s": [
      {
        "w": "distant",
        "pos": "adj.",
        "cn": "遥远的（距离）"
      },
      {
        "w": "remote",
        "pos": "adj.",
        "cn": "偏僻的；疏远的"
      },
      {
        "w": "faraway",
        "pos": "adj.",
        "cn": "遥远的（文学感）"
      }
    ],
    "diff": "distant 可指空间/时间/关系；remote 强调“偏远的”或“关系冷漠”；faraway 多用于文学描写。",
    "ex": "a distant star / a remote village / a faraway land"
  },
  {
    "s": [
      {
        "w": "distinct",
        "pos": "adj.",
        "cn": "截然不同的；清晰的"
      },
      {
        "w": "distinctive",
        "pos": "adj.",
        "cn": "独特的；有特色的"
      },
      {
        "w": "different",
        "pos": "adj.",
        "cn": "不同的（泛）"
      }
    ],
    "diff": "distinct 强调“界限分明、可分辨”；distinctive 强调“独有的特征”；different 最通用。",
    "ex": "two distinct groups / a distinctive style / different views"
  },
  {
    "s": [
      {
        "w": "distress",
        "pos": "n./v.",
        "cn": "痛苦；使苦恼"
      },
      {
        "w": "suffering",
        "pos": "n.",
        "cn": "苦难；痛苦"
      },
      {
        "w": "misery",
        "pos": "n.",
        "cn": "悲惨；不幸"
      }
    ],
    "diff": "distress 侧重“精神上的痛苦/困扰”；suffering 侧重“承受苦难的过程”；misery 语气更强，指“极度悲惨”。",
    "ex": "in distress / human suffering / live in misery"
  },
  {
    "s": [
      {
        "w": "doubt",
        "pos": "v./n.",
        "cn": "怀疑（不信）"
      },
      {
        "w": "suspect",
        "pos": "v./n.",
        "cn": "怀疑（猜想）"
      },
      {
        "w": "distrust",
        "pos": "v./n.",
        "cn": "不信任"
      }
    ],
    "diff": "doubt 侧重“认为不真”；suspect 侧重“觉得可能是”；distrust 侧重“对人不信任”。",
    "ex": "doubt his word / suspect a lie / distrust the media"
  },
  {
    "s": [
      {
        "w": "drag",
        "pos": "v.",
        "cn": "拖（吃力地拉）"
      },
      {
        "w": "pull",
        "pos": "v.",
        "cn": "拉（泛）"
      },
      {
        "w": "haul",
        "pos": "v.",
        "cn": "拖运（重物）"
      }
    ],
    "diff": "drag 侧重“费力地在地面拖”；pull 最通用；haul 侧重“长途拖运沉重货物”。",
    "ex": "drag a suitcase / pull the door / haul goods"
  },
  {
    "s": [
      {
        "w": "ease",
        "pos": "n./v.",
        "cn": "容易；减轻"
      },
      {
        "w": "comfort",
        "pos": "n./v.",
        "cn": "舒适；安慰"
      },
      {
        "w": "relief",
        "pos": "n.",
        "cn": "缓解；宽慰"
      }
    ],
    "diff": "ease 侧重“无困难”或“使减轻”；comfort 侧重“舒适/安慰”；relief 侧重“解脱后的宽慰”。",
    "ex": "with ease / in comfort / a sigh of relief"
  },
  {
    "s": [
      {
        "w": "effect",
        "pos": "n.",
        "cn": "效果；影响"
      },
      {
        "w": "impact",
        "pos": "n./v.",
        "cn": "冲击；重大影响"
      },
      {
        "w": "influence",
        "pos": "n./v.",
        "cn": "潜移默化的影响"
      }
    ],
    "diff": "effect 侧重“某原因产生的效果”；impact 侧重“强烈冲击/重大影响”；influence 侧重“潜移默化的作用”。",
    "ex": "side effect / environmental impact / peer influence"
  },
  {
    "s": [
      {
        "w": "efficient",
        "pos": "adj.",
        "cn": "高效的（省时省力）"
      },
      {
        "w": "effective",
        "pos": "adj.",
        "cn": "有效的（能达到目的）"
      },
      {
        "w": "efficacious",
        "pos": "adj.",
        "cn": "（正式）有效的"
      }
    ],
    "diff": "efficient 侧重“效率高”；effective 侧重“效果好”；efficacious 多用于医学等书面场景。",
    "ex": "an efficient system / an effective method / an efficacious drug"
  },
  {
    "s": [
      {
        "w": "embarrassed",
        "pos": "adj.",
        "cn": "尴尬的（人）"
      },
      {
        "w": "awkward",
        "pos": "adj.",
        "cn": "尴尬的（场合）；笨拙的"
      },
      {
        "w": "ashamed",
        "pos": "adj.",
        "cn": "羞愧的（含内疚）"
      }
    ],
    "diff": "embarrassed 侧重“因窘迫而不自在”；awkward 可修饰人或场合；ashamed 强调“因过错而羞愧”。",
    "ex": "feel embarrassed / an awkward moment / be ashamed of"
  },
  {
    "s": [
      {
        "w": "emphasize",
        "pos": "v.",
        "cn": "强调"
      },
      {
        "w": "highlight",
        "pos": "v.",
        "cn": "突出；使显著"
      },
      {
        "w": "stress",
        "pos": "v.",
        "cn": "着重指出；强调"
      }
    ],
    "diff": "emphasize 最通用；highlight 侧重“把重点凸显出来”；stress 侧重“加重语气强调”。",
    "ex": "emphasize the point / highlight the risk / stress the need"
  },
  {
    "s": [
      {
        "w": "employ",
        "pos": "v.",
        "cn": "雇用；使用"
      },
      {
        "w": "hire",
        "pos": "v.",
        "cn": "雇用；租用"
      },
      {
        "w": "engage",
        "pos": "v.",
        "cn": "聘用（较正式）；从事"
      }
    ],
    "diff": "employ 可指“雇用”也可指“使用（方法）”；hire 更口语，也可指“租”；engage 侧重“正式聘用/委托”。",
    "ex": "employ 100 workers / hire a car / engage a consultant"
  },
  {
    "s": [
      {
        "w": "empty",
        "pos": "adj./v.",
        "cn": "空的；倒空"
      },
      {
        "w": "vacant",
        "pos": "adj.",
        "cn": "空的（未被占用）"
      },
      {
        "w": "hollow",
        "pos": "adj.",
        "cn": "空心的；空洞的"
      }
    ],
    "diff": "empty 最通用；vacant 特指“未被占用/空缺”；hollow 指“中空”或“空洞的（言词）”。",
    "ex": "an empty room / a vacant seat / a hollow promise"
  },
  {
    "s": [
      {
        "w": "encourage",
        "pos": "v.",
        "cn": "鼓励；促进"
      },
      {
        "w": "inspire",
        "pos": "v.",
        "cn": "激励；激发"
      },
      {
        "w": "motivate",
        "pos": "v.",
        "cn": "使有动机；激励"
      }
    ],
    "diff": "encourage 侧重“给予信心/支持”；inspire 侧重“激发灵感或热情”；motivate 侧重“提供行动的理由/动力”。",
    "ex": "encourage a friend / inspire students / motivate employees"
  },
  {
    "s": [
      {
        "w": "enemy",
        "pos": "n.",
        "cn": "敌人（泛）"
      },
      {
        "w": "opponent",
        "pos": "n.",
        "cn": "对手（比赛/辩论）"
      },
      {
        "w": "foe",
        "pos": "n.",
        "cn": "仇敌（文学/正式）"
      }
    ],
    "diff": "enemy 最通用；opponent 侧重“持相反立场/竞争”；foe 较书面，多用于诗歌或正式表达。",
    "ex": "a common enemy / a political opponent / friend or foe"
  },
  {
    "s": [
      {
        "w": "enormous",
        "pos": "adj.",
        "cn": "巨大的（超常尺寸）"
      },
      {
        "w": "huge",
        "pos": "adj.",
        "cn": "巨大的（口语）"
      },
      {
        "w": "immense",
        "pos": "adj.",
        "cn": "巨大的（无法测量）"
      }
    ],
    "diff": "enormous 强调“超出常规的大”；huge 最口语；immense 强调“大到无法估量”。",
    "ex": "an enormous building / a huge success / immense wealth"
  },
  {
    "s": [
      {
        "w": "ensure",
        "pos": "v.",
        "cn": "确保（结果）"
      },
      {
        "w": "assure",
        "pos": "v.",
        "cn": "使确信；保证（对某人）"
      },
      {
        "w": "guarantee",
        "pos": "v./n.",
        "cn": "保证（担保）"
      }
    ],
    "diff": "ensure 侧重“使某事一定发生”；assure 侧重“消除某人的疑虑”；guarantee 侧重“提供担保”。",
    "ex": "ensure safety / assure him of / guarantee quality"
  },
  {
    "s": [
      {
        "w": "entire",
        "pos": "adj.",
        "cn": "整个的（不可分）"
      },
      {
        "w": "whole",
        "pos": "adj./n.",
        "cn": "全部的；整体"
      },
      {
        "w": "total",
        "pos": "adj./n.",
        "cn": "总的；全部的"
      }
    ],
    "diff": "entire 强调“完整无缺”；whole 强调“作为一个整体”；total 强调“数量上合计”。",
    "ex": "the entire city / the whole story / the total cost"
  },
  {
    "s": [
      {
        "w": "envy",
        "pos": "v./n.",
        "cn": "羡慕；嫉妒"
      },
      {
        "w": "jealousy",
        "pos": "n.",
        "cn": "嫉妒（多指感情/地位）"
      },
      {
        "w": "resentment",
        "pos": "n.",
        "cn": "怨恨；不满"
      }
    ],
    "diff": "envy 侧重“羡慕别人拥有的”或“嫉妒”；jealousy 多用于“情感关系/地位上的嫉恨”；resentment 指“因不公而生的怨恨”。",
    "ex": "envy his success / jealousy of a rival / resentment at unfairness"
  },
  {
    "s": [
      {
        "w": "essential",
        "pos": "adj./n.",
        "cn": "必不可少的；本质"
      },
      {
        "w": "vital",
        "pos": "adj.",
        "cn": "至关重要的（生死攸关）"
      },
      {
        "w": "necessary",
        "pos": "adj.",
        "cn": "必要的"
      }
    ],
    "diff": "essential 侧重“不可或缺的基础要素”；vital 侧重“关系生死存亡”；necessary 最通用。",
    "ex": "essential skills / vital organs / necessary steps"
  },
  {
    "s": [
      {
        "w": "establish",
        "pos": "v.",
        "cn": "建立（机构/制度）"
      },
      {
        "w": "found",
        "pos": "v.",
        "cn": "创立（组织/学校）"
      },
      {
        "w": "set up",
        "pos": "v.",
        "cn": "设立；创办（口语）"
      }
    ],
    "diff": "establish 侧重“使稳固、确立”；found 侧重“创立（作为创始人）”；set up 最口语。",
    "ex": "establish a system / found a university / set up a company"
  },
  {
    "s": [
      {
        "w": "estimate",
        "pos": "v./n.",
        "cn": "估计（粗略）"
      },
      {
        "w": "evaluate",
        "pos": "v.",
        "cn": "评估（价值/质量）"
      },
      {
        "w": "assess",
        "pos": "v.",
        "cn": "评定（程度/数额）"
      }
    ],
    "diff": "estimate 侧重“大致的计算/判断”；evaluate 侧重“判断价值/效果”；assess 侧重“估算程度/征税”。",
    "ex": "estimate the cost / evaluate the results / assess the risk"
  },
  {
    "s": [
      {
        "w": "eternal",
        "pos": "adj.",
        "cn": "永恒的（无始无终）"
      },
      {
        "w": "everlasting",
        "pos": "adj.",
        "cn": "永久的（较口语）"
      },
      {
        "w": "permanent",
        "pos": "adj.",
        "cn": "永久的（非临时的）"
      }
    ],
    "diff": "eternal 强调“超越时间的永恒”；everlasting 多用于情感/承诺；permanent 侧重“非临时的、长久的”。",
    "ex": "eternal love / everlasting peace / a permanent job"
  },
  {
    "s": [
      {
        "w": "exceed",
        "pos": "v.",
        "cn": "超过（数量/限度）"
      },
      {
        "w": "surpass",
        "pos": "v.",
        "cn": "胜过；优于"
      },
      {
        "w": "outstrip",
        "pos": "v.",
        "cn": "超过（尤指发展速度）"
      }
    ],
    "diff": "exceed 侧重“数量上超过”；surpass 侧重“质量或能力上胜过”；outstrip 侧重“增长/发展速度超过”。",
    "ex": "exceed the limit / surpass expectations / outstrip demand"
  },
  {
    "s": [
      {
        "w": "exciting",
        "pos": "adj.",
        "cn": "令人兴奋的"
      },
      {
        "w": "thrilling",
        "pos": "adj.",
        "cn": "惊险刺激的"
      },
      {
        "w": "stirring",
        "pos": "adj.",
        "cn": "激动人心的"
      }
    ],
    "diff": "exciting 最通用；thrilling 侧重“惊心动魄”；stirring 侧重“激起情感的（演讲/音乐）”。",
    "ex": "exciting news / a thrilling ride / a stirring speech"
  },
  {
    "s": [
      {
        "w": "expense",
        "pos": "n.",
        "cn": "费用；开支"
      },
      {
        "w": "cost",
        "pos": "n./v.",
        "cn": "成本；代价"
      },
      {
        "w": "expenditure",
        "pos": "n.",
        "cn": "（正式）支出；消耗"
      }
    ],
    "diff": "expense 多指“花费的钱”；cost 可指“成本”也可指“代价”；expenditure 最正式，多用于财务/公共支出。",
    "ex": "living expenses / the cost of living / public expenditure"
  },
  {
    "s": [
      {
        "w": "express",
        "pos": "v./adj.",
        "cn": "表达；明确的"
      },
      {
        "w": "convey",
        "pos": "v.",
        "cn": "传达（意思/情感）"
      },
      {
        "w": "communicate",
        "pos": "v.",
        "cn": "交流；传达"
      }
    ],
    "diff": "express 侧重“说出/表现出”；convey 侧重“传递（信息/情感）”；communicate 侧重“双向交流”。",
    "ex": "express an opinion / convey the message / communicate effectively"
  },
  {
    "s": [
      {
        "w": "extreme",
        "pos": "adj./n.",
        "cn": "极端的；极端"
      },
      {
        "w": "radical",
        "pos": "adj.",
        "cn": "激进的；根本的"
      },
      {
        "w": "drastic",
        "pos": "adj.",
        "cn": "激烈的；极端的（措施）"
      }
    ],
    "diff": "extreme 最通用；radical 侧重“根本性改变”或“政治上激进”；drastic 多修饰“措施/变化”，指“猛烈”。",
    "ex": "extreme weather / radical reform / drastic measures"
  },
  {
    "s": [
      {
        "w": "fabricate",
        "pos": "v.",
        "cn": "捏造；伪造"
      },
      {
        "w": "forge",
        "pos": "v.",
        "cn": "伪造（文件/签名）"
      },
      {
        "w": "counterfeit",
        "pos": "v./adj.",
        "cn": "伪造（货币/商品）"
      }
    ],
    "diff": "fabricate 侧重“编造（谎言/证据）”；forge 侧重“伪造文件/签名”；counterfeit 侧重“伪造货币或商品”。",
    "ex": "fabricate evidence / forge a signature / counterfeit money"
  },
  {
    "s": [
      {
        "w": "fade",
        "pos": "v.",
        "cn": "逐渐消退；褪色"
      },
      {
        "w": "wane",
        "pos": "v.",
        "cn": "（月）亏；逐渐减弱"
      },
      {
        "w": "dwindle",
        "pos": "v.",
        "cn": "（数量）逐渐减少"
      }
    ],
    "diff": "fade 侧重“色彩/声音/记忆变淡”；wane 侧重“力量/影响逐渐减弱”；dwindle 侧重“数量/规模逐步缩小”。",
    "ex": "colors fade / interest waned / supplies dwindled"
  },
  {
    "s": [
      {
        "w": "fair",
        "pos": "adj.",
        "cn": "公平的；相当的"
      },
      {
        "w": "just",
        "pos": "adj.",
        "cn": "公正的（符合道义）"
      },
      {
        "w": "impartial",
        "pos": "adj.",
        "cn": "不偏不倚的"
      }
    ],
    "diff": "fair 最通用；just 侧重“符合正义/法律”；impartial 侧重“不偏袒任何一方”。",
    "ex": "a fair deal / a just cause / an impartial judge"
  },
  {
    "s": [
      {
        "w": "faithful",
        "pos": "adj.",
        "cn": "忠实的（人）"
      },
      {
        "w": "loyal",
        "pos": "adj.",
        "cn": "忠诚的（对组织/国家）"
      },
      {
        "w": "devoted",
        "pos": "adj.",
        "cn": "挚爱的；献身的"
      }
    ],
    "diff": "faithful 侧重“守信/忠于承诺”；loyal 侧重“对团体/事业的忠诚”；devoted 侧重“深情投入”。",
    "ex": "a faithful friend / loyal supporters / a devoted parent"
  },
  {
    "s": [
      {
        "w": "fame",
        "pos": "n.",
        "cn": "名声（褒义或中性）"
      },
      {
        "w": "reputation",
        "pos": "n.",
        "cn": "名声（可好可坏）"
      },
      {
        "w": "renown",
        "pos": "n.",
        "cn": "声望（褒义，正式）"
      }
    ],
    "diff": "fame 侧重“出名”；reputation 侧重“外界对你的评价”；renown 褒义、书面，强调“广受尊敬”。",
    "ex": "rise to fame / damage one’s reputation / a man of renown"
  },
  {
    "s": [
      {
        "w": "fascinating",
        "pos": "adj.",
        "cn": "引人入胜的"
      },
      {
        "w": "captivating",
        "pos": "adj.",
        "cn": "令人着迷的"
      },
      {
        "w": "intriguing",
        "pos": "adj.",
        "cn": "引人好奇的；耐人寻味的"
      }
    ],
    "diff": "fascinating 最通用；captivating 侧重“迷住、吸引全部注意力”；intriguing 侧重“激起好奇心”。",
    "ex": "a fascinating story / a captivating performance / an intriguing question"
  },
  {
    "s": [
      {
        "w": "fast",
        "pos": "adj./adv.",
        "cn": "快的；快速地"
      },
      {
        "w": "rapid",
        "pos": "adj.",
        "cn": "快速的（书面）"
      },
      {
        "w": "swift",
        "pos": "adj.",
        "cn": "迅速的（敏捷）"
      }
    ],
    "diff": "fast 最通用；rapid 较书面，多修饰变化；swift 侧重“敏捷、干脆”。",
    "ex": "a fast car / rapid growth / a swift response"
  },
  {
    "s": [
      {
        "w": "fatigue",
        "pos": "n.",
        "cn": "疲劳（医学/书面）"
      },
      {
        "w": "exhaustion",
        "pos": "n.",
        "cn": "精疲力竭"
      },
      {
        "w": "weariness",
        "pos": "n.",
        "cn": "疲倦（含厌倦）"
      }
    ],
    "diff": "fatigue 偏书面/医学；exhaustion 程度最强；weariness 含“身心厌倦”。",
    "ex": "suffer from fatigue / total exhaustion / weariness of life"
  },
  {
    "s": [
      {
        "w": "feasible",
        "pos": "adj.",
        "cn": "可行的（技术上）"
      },
      {
        "w": "practicable",
        "pos": "adj.",
        "cn": "行得通的（实际）"
      },
      {
        "w": "viable",
        "pos": "adj.",
        "cn": "可行的；能存活的"
      }
    ],
    "diff": "feasible 侧重“理论上可实现”；practicable 侧重“实际操作可行”；viable 侧重“经济上可行/可持续”。",
    "ex": "a feasible plan / a practicable solution / a viable business"
  },
  {
    "s": [
      {
        "w": "ferocious",
        "pos": "adj.",
        "cn": "凶猛的；猛烈的"
      },
      {
        "w": "fierce",
        "pos": "adj.",
        "cn": "激烈的；凶猛的"
      },
      {
        "w": "savage",
        "pos": "adj.",
        "cn": "野蛮的；凶猛的"
      }
    ],
    "diff": "ferocious 侧重“猛烈/凶残”；fierce 侧重“激烈/顽强”；savage 侧重“未开化的野蛮”。",
    "ex": "a ferocious animal / fierce competition / a savage attack"
  },
  {
    "s": [
      {
        "w": "firm",
        "pos": "adj./n.",
        "cn": "坚定的；公司"
      },
      {
        "w": "steady",
        "pos": "adj.",
        "cn": "稳定的；平稳的"
      },
      {
        "w": "stable",
        "pos": "adj.",
        "cn": "稳固的；稳定的"
      }
    ],
    "diff": "firm 侧重“决心坚定/质地坚硬”；steady 侧重“平稳持续”；stable 侧重“不易改变/平衡”。",
    "ex": "a firm decision / a steady pace / a stable economy"
  },
  {
    "s": [
      {
        "w": "flexible",
        "pos": "adj.",
        "cn": "灵活的；可弯曲的"
      },
      {
        "w": "adaptable",
        "pos": "adj.",
        "cn": "适应性强的"
      },
      {
        "w": "elastic",
        "pos": "adj.",
        "cn": "有弹性的；可伸缩的"
      }
    ],
    "diff": "flexible 侧重“可变通/易弯曲”；adaptable 侧重“能适应新环境”；elastic 侧重“有弹力/可伸缩”。",
    "ex": "flexible hours / an adaptable person / elastic material"
  },
  {
    "s": [
      {
        "w": "flourish",
        "pos": "v.",
        "cn": "繁荣；茁壮成长"
      },
      {
        "w": "thrive",
        "pos": "v.",
        "cn": "兴旺；健康成长"
      },
      {
        "w": "prosper",
        "pos": "v.",
        "cn": "繁荣；成功"
      }
    ],
    "diff": "flourish 侧重“生长旺盛/事业顺利”；thrive 侧重“健壮成长/蒸蒸日上”；prosper 侧重“经济上成功/兴旺”。",
    "ex": "business flourished / plants thrive / the company prospered"
  },
  {
    "s": [
      {
        "w": "fluent",
        "pos": "adj.",
        "cn": "（语言）流利的"
      },
      {
        "w": "eloquent",
        "pos": "adj.",
        "cn": "雄辩的；有感染力的"
      },
      {
        "w": "articulate",
        "pos": "adj.",
        "cn": "善于表达的；口齿清楚的"
      }
    ],
    "diff": "fluent 侧重“说得流畅”；eloquent 侧重“有说服力、打动人”；articulate 侧重“表达清晰、有条理”。",
    "ex": "fluent English / an eloquent speech / an articulate speaker"
  },
  {
    "s": [
      {
        "w": "forbid",
        "pos": "v.",
        "cn": "禁止（泛）"
      },
      {
        "w": "prohibit",
        "pos": "v.",
        "cn": "（依规章）禁止"
      },
      {
        "w": "ban",
        "pos": "v./n.",
        "cn": "明令取缔"
      },
      {
        "w": "veto",
        "pos": "v./n.",
        "cn": "（行使）否决权"
      }
    ],
    "diff": "forbid 侧重“不允许”；prohibit 侧重“依法/依规禁止”；ban 侧重“官方取缔”；veto 特指“否决提案”。",
    "ex": "forbid smoking / prohibit parking / ban the drug / veto the bill"
  },
  {
    "s": [
      {
        "w": "forecast",
        "pos": "v./n.",
        "cn": "预报；预测"
      },
      {
        "w": "predict",
        "pos": "v.",
        "cn": "预言；预测"
      },
      {
        "w": "foresee",
        "pos": "v.",
        "cn": "预见；预料"
      }
    ],
    "diff": "forecast 多用于天气/经济预测；predict 最通用；foresee 侧重“事先料到”。",
    "ex": "forecast rain / predict the outcome / foresee the problem"
  },
  {
    "s": [
      {
        "w": "forgive",
        "pos": "v.",
        "cn": "原谅（宽恕过错的）"
      },
      {
        "w": "excuse",
        "pos": "v.",
        "cn": "原谅（宽恕小过失）"
      },
      {
        "w": "pardon",
        "pos": "v./n.",
        "cn": "（正式）赦免；原谅"
      }
    ],
    "diff": "forgive 侧重“消除心中怨恨”；excuse 侧重“不计较小错”；pardon 较正式，多用于法律或“请再说一遍”。",
    "ex": "forgive a betrayal / excuse the delay / pardon the interruption"
  },
  {
    "s": [
      {
        "w": "fragile",
        "pos": "adj.",
        "cn": "易碎的；脆弱的"
      },
      {
        "w": "brittle",
        "pos": "adj.",
        "cn": "易折的；脆的"
      },
      {
        "w": "delicate",
        "pos": "adj.",
        "cn": "精致的；娇弱的"
      }
    ],
    "diff": "fragile 侧重“易损坏”；brittle 侧重“硬而脆、易断”；delicate 侧重“精巧或需细心对待”。",
    "ex": "fragile glass / brittle bones / delicate china"
  },
  {
    "s": [
      {
        "w": "freedom",
        "pos": "n.",
        "cn": "自由（泛）"
      },
      {
        "w": "liberty",
        "pos": "n.",
        "cn": "自由（公民权利）"
      },
      {
        "w": "independence",
        "pos": "n.",
        "cn": "独立；自主"
      }
    ],
    "diff": "freedom 最通用；liberty 更偏政治/法律上的自由；independence 侧重“不依赖他人/他国”。",
    "ex": "freedom of speech / civil liberties / national independence"
  },
  {
    "s": [
      {
        "w": "frequent",
        "pos": "adj.",
        "cn": "频繁的"
      },
      {
        "w": "regular",
        "pos": "adj.",
        "cn": "定期的；规律的"
      },
      {
        "w": "repeated",
        "pos": "adj.",
        "cn": "重复的"
      }
    ],
    "diff": "frequent 侧重“频率高”；regular 侧重“有规律的间隔”；repeated 侧重“反复发生”。",
    "ex": "frequent visits / regular exercise / repeated failures"
  },
  {
    "s": [
      {
        "w": "frighten",
        "pos": "v.",
        "cn": "使害怕"
      },
      {
        "w": "scare",
        "pos": "v.",
        "cn": "吓唬（口语）"
      },
      {
        "w": "terrify",
        "pos": "v.",
        "cn": "使极度恐惧"
      }
    ],
    "diff": "frighten 通用；scare 更口语，也可指“吓得跳起来”；terrify 程度最强。",
    "ex": "frighten the birds / scare the kids / be terrified of heights"
  },
  {
    "s": [
      {
        "w": "frustrate",
        "pos": "v.",
        "cn": "挫败；使沮丧"
      },
      {
        "w": "discourage",
        "pos": "v.",
        "cn": "使泄气"
      },
      {
        "w": "dishearten",
        "pos": "v.",
        "cn": "使灰心"
      }
    ],
    "diff": "frustrate 侧重“使努力受挫”；discourage 侧重“使失去信心/勇气”；dishearten 侧重“使意志消沉”。",
    "ex": "frustrate the plan / discourage him from trying / be disheartened by failure"
  },
  {
    "s": [
      {
        "w": "fundamental",
        "pos": "adj.",
        "cn": "根本的；基础的"
      },
      {
        "w": "essential",
        "pos": "adj.",
        "cn": "必不可少的"
      },
      {
        "w": "basic",
        "pos": "adj.",
        "cn": "基本的（最简）"
      }
    ],
    "diff": "fundamental 侧重“根源/基础性质”；essential 侧重“不可或缺”；basic 侧重“最简单、最低层次”。",
    "ex": "fundamental principles / essential skills / basic needs"
  },
  {
    "s": [
      {
        "w": "gather",
        "pos": "v.",
        "cn": "聚集；收集"
      },
      {
        "w": "accumulate",
        "pos": "v.",
        "cn": "逐渐积累"
      },
      {
        "w": "amass",
        "pos": "v.",
        "cn": "大量积聚"
      }
    ],
    "diff": "gather 侧重“聚拢”；accumulate 侧重“逐步增多”；amass 强调“大量聚积（财富/资料）”。",
    "ex": "gather around / accumulate evidence / amass a fortune"
  },
  {
    "s": [
      {
        "w": "generous",
        "pos": "adj.",
        "cn": "慷慨的（大方）"
      },
      {
        "w": "liberal",
        "pos": "adj.",
        "cn": "慷慨的；（观念）开明的"
      },
      {
        "w": "magnanimous",
        "pos": "adj.",
        "cn": "宽宏大量的"
      }
    ],
    "diff": "generous 最通用；liberal 兼指“大方”与“观念开明”；magnanimous 侧重“对敌人的宽大”。",
    "ex": "a generous donor / a liberal policy / a magnanimous gesture"
  },
  {
    "s": [
      {
        "w": "genuine",
        "pos": "adj.",
        "cn": "真正的；真诚的"
      },
      {
        "w": "authentic",
        "pos": "adj.",
        "cn": "真品的；可靠的"
      },
      {
        "w": "sincere",
        "pos": "adj.",
        "cn": "真心实意的"
      }
    ],
    "diff": "genuine 兼指“非伪造”与“情感真诚”；authentic 侧重“来源可靠、非仿制”；sincere 侧重“态度诚恳”。",
    "ex": "genuine leather / authentic documents / sincere thanks"
  },
  {
    "s": [
      {
        "w": "govern",
        "pos": "v.",
        "cn": "统治；治理"
      },
      {
        "w": "rule",
        "pos": "v./n.",
        "cn": "统治；规则"
      },
      {
        "w": "administer",
        "pos": "v.",
        "cn": "管理；执行"
      }
    ],
    "diff": "govern 侧重“治理国家/地区”；rule 语气更强，可指“专制统治”；administer 侧重“管理事务/执行政策”。",
    "ex": "govern the country / rule with an iron fist / administer the fund"
  },
  {
    "s": [
      {
        "w": "grief",
        "pos": "n.",
        "cn": "（因失去而）悲痛"
      },
      {
        "w": "sorrow",
        "pos": "n.",
        "cn": "悲伤（泛）"
      },
      {
        "w": "misery",
        "pos": "n.",
        "cn": "痛苦；悲惨"
      }
    ],
    "diff": "grief 侧重“因丧失亲人/事物而痛”；sorrow 较书面、泛“悲伤”；misery 侧重“长期痛苦/贫困”。",
    "ex": "overcome with grief / express sorrow / live in misery"
  },
  {
    "s": [
      {
        "w": "grip",
        "pos": "v./n.",
        "cn": "紧握；抓牢"
      },
      {
        "w": "grasp",
        "pos": "v./n.",
        "cn": "抓牢；理解"
      },
      {
        "w": "seize",
        "pos": "v.",
        "cn": "抓住；夺取"
      }
    ],
    "diff": "grip 侧重“紧握不放”；grasp 兼含“理解”；seize 侧重“突然有力地抓住”。",
    "ex": "grip the rope / grasp the concept / seize the chance"
  },
  {
    "s": [
      {
        "w": "grow",
        "pos": "v.",
        "cn": "生长；增长"
      },
      {
        "w": "expand",
        "pos": "v.",
        "cn": "扩大（规模）"
      },
      {
        "w": "increase",
        "pos": "v./n.",
        "cn": "增加（数量）"
      }
    ],
    "diff": "grow 侧重“自然生长/逐渐变大”；expand 侧重“范围或体积扩张”；increase 侧重“数量上升”。",
    "ex": "children grow / expand the market / increase sales"
  },
  {
    "s": [
      {
        "w": "guarantee",
        "pos": "v./n.",
        "cn": "保证；担保"
      },
      {
        "w": "ensure",
        "pos": "v.",
        "cn": "确保"
      },
      {
        "w": "pledge",
        "pos": "v./n.",
        "cn": "承诺；誓言"
      }
    ],
    "diff": "guarantee 侧重“承担担保责任”；ensure 侧重“使一定发生”；pledge 侧重“正式承诺”。",
    "ex": "guarantee the quality / ensure safety / pledge support"
  },
  {
    "s": [
      {
        "w": "happy",
        "pos": "adj.",
        "cn": "快乐的（泛）"
      },
      {
        "w": "cheerful",
        "pos": "adj.",
        "cn": "开朗的；愉快的"
      },
      {
        "w": "delighted",
        "pos": "adj.",
        "cn": "（非常）高兴的"
      }
    ],
    "diff": "happy 最通用；cheerful 侧重“性格开朗/情绪高涨”；delighted 侧重“非常高兴”（常作客套话）。",
    "ex": "a happy child / a cheerful mood / delighted to hear"
  },
  {
    "s": [
      {
        "w": "harsh",
        "pos": "adj.",
        "cn": "严厉的；严酷的"
      },
      {
        "w": "severe",
        "pos": "adj.",
        "cn": "严峻的；严厉的"
      },
      {
        "w": "stern",
        "pos": "adj.",
        "cn": "严厉的（神色/态度）"
      }
    ],
    "diff": "harsh 侧重“残酷/刺耳/难以忍受”；severe 侧重“程度严重或态度严厉”；stern 侧重“表情/态度严肃不容妥协”。",
    "ex": "harsh criticism / severe punishment / a stern look"
  },
  {
    "s": [
      {
        "w": "hate",
        "pos": "v./n.",
        "cn": "憎恨（泛）"
      },
      {
        "w": "detest",
        "pos": "v.",
        "cn": "厌恶（程度强）"
      },
      {
        "w": "loathe",
        "pos": "v.",
        "cn": "极厌恶（书面）"
      }
    ],
    "diff": "hate 最通用；detest 程度更强；loathe 语气最强、最书面。",
    "ex": "hate doing chores / detest lies / loathe injustice"
  },
  {
    "s": [
      {
        "w": "heal",
        "pos": "v.",
        "cn": "治愈（伤口/疾病）"
      },
      {
        "w": "cure",
        "pos": "v./n.",
        "cn": "治愈（疾病/病人）"
      },
      {
        "w": "recover",
        "pos": "v.",
        "cn": "康复；恢复"
      }
    ],
    "diff": "heal 侧重“伤口/创伤愈合”；cure 侧重“医疗上治好疾病”；recover 侧重“病人恢复健康”或“事物恢复原状”。",
    "ex": "the wound healed / cure the disease / recover from illness"
  },
  {
    "s": [
      {
        "w": "height",
        "pos": "n.",
        "cn": "高度；身高"
      },
      {
        "w": "altitude",
        "pos": "n.",
        "cn": "海拔；高度"
      },
      {
        "w": "elevation",
        "pos": "n.",
        "cn": "海拔；高地"
      }
    ],
    "diff": "height 最通用；altitude 多用于飞行/地理；elevation 侧重“高出海平面的高度”。",
    "ex": "the height of the wall / flying at altitude / high elevation"
  },
  {
    "s": [
      {
        "w": "hesitate",
        "pos": "v.",
        "cn": "犹豫（行为上）"
      },
      {
        "w": "waver",
        "pos": "v.",
        "cn": "摇摆不定（决心上）"
      },
      {
        "w": "falter",
        "pos": "v.",
        "cn": "动摇；蹒跚"
      }
    ],
    "diff": "hesitate 侧重“在行动前迟疑”；waver 侧重“决心/立场摇摆”；falter 侧重“信心动摇、步伐踉跄”。",
    "ex": "hesitate to answer / waver in resolve / falter under pressure"
  },
  {
    "s": [
      {
        "w": "honest",
        "pos": "adj.",
        "cn": "诚实的（不撒谎）"
      },
      {
        "w": "sincere",
        "pos": "adj.",
        "cn": "真诚的（情感真实）"
      },
      {
        "w": "candid",
        "pos": "adj.",
        "cn": "坦率的（直言）"
      }
    ],
    "diff": "honest 侧重“不欺骗”；sincere 侧重“发自真心”；candid 侧重“不隐瞒、直接说”。",
    "ex": "an honest answer / sincere apology / a candid interview"
  },
  {
    "s": [
      {
        "w": "huge",
        "pos": "adj.",
        "cn": "巨大的（口语）"
      },
      {
        "w": "enormous",
        "pos": "adj.",
        "cn": "巨大的（超常）"
      },
      {
        "w": "colossal",
        "pos": "adj.",
        "cn": "庞大的（惊人）"
      }
    ],
    "diff": "huge 最口语；enormous 强调“超出常规”；colossal 语气最强，含“惊人、如巨像般”。",
    "ex": "a huge crowd / an enormous impact / a colossal statue"
  },
  {
    "s": [
      {
        "w": "identical",
        "pos": "adj.",
        "cn": "完全相同的"
      },
      {
        "w": "similar",
        "pos": "adj.",
        "cn": "相似的"
      },
      {
        "w": "equivalent",
        "pos": "adj.",
        "cn": "等同的（价值/意义）"
      }
    ],
    "diff": "identical 强调“完全相同”；similar 强调“相似但有差异”；equivalent 强调“在价值/作用上等同”。",
    "ex": "identical twins / similar tastes / equivalent to"
  },
  {
    "s": [
      {
        "w": "ignore",
        "pos": "v.",
        "cn": "无视；不理会"
      },
      {
        "w": "neglect",
        "pos": "v./n.",
        "cn": "疏忽（未尽责任）"
      },
      {
        "w": "overlook",
        "pos": "v.",
        "cn": "忽略；俯瞰"
      }
    ],
    "diff": "ignore 侧重“故意不理会”；neglect 侧重“疏于照顾/失职”；overlook 侧重“未注意到”或“不予追究”。",
    "ex": "ignore the warning / neglect duties / overlook a mistake"
  },
  {
    "s": [
      {
        "w": "illustrate",
        "pos": "v.",
        "cn": "说明；举例"
      },
      {
        "w": "demonstrate",
        "pos": "v.",
        "cn": "演示；证明"
      },
      {
        "w": "show",
        "pos": "v.",
        "cn": "展示（泛）"
      }
    ],
    "diff": "illustrate 侧重“通过例子/图说明”；demonstrate 侧重“演示过程/证明”；show 最通用。",
    "ex": "illustrate the point / demonstrate the method / show the way"
  },
  {
    "s": [
      {
        "w": "imagine",
        "pos": "v.",
        "cn": "想象（构建画面）"
      },
      {
        "w": "fancy",
        "pos": "v.",
        "cn": "（口语）想象；幻想"
      },
      {
        "w": "envisage",
        "pos": "v.",
        "cn": "（正式）设想；展望"
      }
    ],
    "diff": "imagine 最通用；fancy 更口语，也可指“喜欢”；envisage 较正式，多指“对未来的设想”。",
    "ex": "imagine the scene / fancy that! / envisage a future"
  },
  {
    "s": [
      {
        "w": "imitate",
        "pos": "v.",
        "cn": "模仿（行为）"
      },
      {
        "w": "mimic",
        "pos": "v.",
        "cn": "模仿（尤指声音/神态）"
      },
      {
        "w": "emulate",
        "pos": "v.",
        "cn": "效仿（以之为榜样）"
      }
    ],
    "diff": "imitate 最通用；mimic 侧重“逼真模仿（常含滑稽）”；emulate 侧重“努力赶上/效法”。",
    "ex": "imitate his style / mimic the accent / emulate the master"
  },
  {
    "s": [
      {
        "w": "immediately",
        "pos": "adv.",
        "cn": "立即（泛）"
      },
      {
        "w": "instantly",
        "pos": "adv.",
        "cn": "瞬间；立刻"
      },
      {
        "w": "promptly",
        "pos": "adv.",
        "cn": "迅速且及时地"
      }
    ],
    "diff": "immediately 最通用；instantly 强调“几乎无时间差”；promptly 强调“及时、不拖延”。",
    "ex": "immediately after / instantly recognizable / reply promptly"
  },
  {
    "s": [
      {
        "w": "impartial",
        "pos": "adj.",
        "cn": "公正的（不偏袒）"
      },
      {
        "w": "objective",
        "pos": "adj.",
        "cn": "客观的（不受情绪影响）"
      },
      {
        "w": "unbiased",
        "pos": "adj.",
        "cn": "无偏见的"
      }
    ],
    "diff": "impartial 侧重“不偏袒任何一方”；objective 侧重“基于事实、不带主观”；unbiased 侧重“没有先入为主的偏见”。",
    "ex": "an impartial judge / objective analysis / an unbiased sample"
  },
  {
    "s": [
      {
        "w": "imply",
        "pos": "v.",
        "cn": "暗示（说话人）"
      },
      {
        "w": "infer",
        "pos": "v.",
        "cn": "推断（听话人）"
      },
      {
        "w": "suggest",
        "pos": "v.",
        "cn": "表明；暗示（较委婉）"
      }
    ],
    "diff": "imply 是说话方“暗示”；infer 是听话方“推断”；suggest 兼有“委婉建议”与“表明”的用法。",
    "ex": "imply a doubt / infer from the text / suggest a link"
  },
  {
    "s": [
      {
        "w": "impressive",
        "pos": "adj.",
        "cn": "给人深刻印象的"
      },
      {
        "w": "striking",
        "pos": "adj.",
        "cn": "引人注目的；显著的"
      },
      {
        "w": "remarkable",
        "pos": "adj.",
        "cn": "非凡的；值得注意的"
      }
    ],
    "diff": "impressive 侧重“令人赞叹”；striking 侧重“一眼就注意到”；remarkable 侧重“与众不同、值得称道”。",
    "ex": "an impressive performance / a striking contrast / a remarkable achievement"
  },
  {
    "s": [
      {
        "w": "improve",
        "pos": "v.",
        "cn": "改善（泛）"
      },
      {
        "w": "enhance",
        "pos": "v.",
        "cn": "提高（价值/品质）"
      },
      {
        "w": "refine",
        "pos": "v.",
        "cn": "改进（精益求精）"
      }
    ],
    "diff": "improve 最通用；enhance 侧重“使更好、提升价值”；refine 侧重“精细打磨、去除瑕疵”。",
    "ex": "improve skills / enhance reputation / refine the method"
  },
  {
    "s": [
      {
        "w": "indicate",
        "pos": "v.",
        "cn": "表明；指示"
      },
      {
        "w": "signify",
        "pos": "v.",
        "cn": "表示；意味着"
      },
      {
        "w": "denote",
        "pos": "v.",
        "cn": "（正式）表示；指示"
      }
    ],
    "diff": "indicate 最通用；signify 侧重“意味着/象征”；denote 较正式，多指“字面或符号上的表示”。",
    "ex": "indicate a trend / signify approval / denote a change"
  },
  {
    "s": [
      {
        "w": "indifferent",
        "pos": "adj.",
        "cn": "漠不关心的"
      },
      {
        "w": "apathetic",
        "pos": "adj.",
        "cn": "无动于衷的（缺乏感情）"
      },
      {
        "w": "unconcerned",
        "pos": "adj.",
        "cn": "不担心的；不在意的"
      }
    ],
    "diff": "indifferent 侧重“不关心/无所谓”；apathetic 侧重“情感麻木”；unconcerned 侧重“不担忧”。",
    "ex": "indifferent to praise / an apathetic voter / unconcerned about risk"
  },
  {
    "s": [
      {
        "w": "inform",
        "pos": "v.",
        "cn": "告知（正式）"
      },
      {
        "w": "notify",
        "pos": "v.",
        "cn": "通知（书面/官方）"
      },
      {
        "w": "tell",
        "pos": "v.",
        "cn": "告诉（口语）"
      }
    ],
    "diff": "inform 较正式；notify 更书面，多指“正式通知”；tell 最口语。",
    "ex": "inform the police / notify the bank / tell a friend"
  },
  {
    "s": [
      {
        "w": "injure",
        "pos": "v.",
        "cn": "使受伤（事故）"
      },
      {
        "w": "wound",
        "pos": "v./n.",
        "cn": "使受（刀枪）伤"
      },
      {
        "w": "harm",
        "pos": "v./n.",
        "cn": "损害（身心/利益）"
      }
    ],
    "diff": "injure 侧重事故造成的伤；wound 侧重武器造成的创伤；harm 泛“伤害（包括无形伤害）”。",
    "ex": "injured in a crash / wounded in battle / harm the environment"
  },
  {
    "s": [
      {
        "w": "innocent",
        "pos": "adj.",
        "cn": "无罪的；天真的"
      },
      {
        "w": "naive",
        "pos": "adj.",
        "cn": "天真幼稚的（易受骗）"
      },
      {
        "w": "childlike",
        "pos": "adj.",
        "cn": "（褒）孩子般纯真的"
      }
    ],
    "diff": "innocent 兼有“无罪”与“天真”；naive 含贬义，指“缺乏经验/易受骗”；childlike 褒义，指“纯真”。",
    "ex": "innocent of the crime / a naive question / childlike wonder"
  },
  {
    "s": [
      {
        "w": "insist",
        "pos": "v.",
        "cn": "坚持（主张/要求）"
      },
      {
        "w": "persist",
        "pos": "v.",
        "cn": "坚持（不放弃）"
      },
      {
        "w": "persevere",
        "pos": "v.",
        "cn": "坚持不懈（面对困难）"
      }
    ],
    "diff": "insist 侧重“坚持自己的意见/要求”；persist 侧重“不顾阻力继续”；persevere 侧重“在困难中坚持到底”。",
    "ex": "insist on going / persist in asking / persevere in research"
  },
  {
    "s": [
      {
        "w": "intelligent",
        "pos": "adj.",
        "cn": "智力高的"
      },
      {
        "w": "smart",
        "pos": "adj.",
        "cn": "聪明的（口语）"
      },
      {
        "w": "wise",
        "pos": "adj.",
        "cn": "明智的（经验判断）"
      }
    ],
    "diff": "intelligent 侧重智力水平；smart 更口语；wise 侧重“因经验而明智”。",
    "ex": "an intelligent student / a smart move / a wise decision"
  },
  {
    "s": [
      {
        "w": "intend",
        "pos": "v.",
        "cn": "打算（主观）"
      },
      {
        "w": "mean",
        "pos": "v.",
        "cn": "意欲；意味着"
      },
      {
        "w": "aim",
        "pos": "v./n.",
        "cn": "旨在；目标"
      }
    ],
    "diff": "intend 侧重“主观打算”；mean 侧重“本意/意味着”；aim 侧重“目标指向”。",
    "ex": "intend to leave / mean no harm / aim to improve"
  },
  {
    "s": [
      {
        "w": "interesting",
        "pos": "adj.",
        "cn": "有趣的（泛）"
      },
      {
        "w": "fascinating",
        "pos": "adj.",
        "cn": "引人入胜的"
      },
      {
        "w": "engaging",
        "pos": "adj.",
        "cn": "迷人的；吸引人的"
      }
    ],
    "diff": "interesting 最通用；fascinating 语气更强；engaging 侧重“能吸引住注意力”。",
    "ex": "an interesting book / a fascinating story / an engaging speaker"
  },
  {
    "s": [
      {
        "w": "interfere",
        "pos": "v.",
        "cn": "干涉（不该插手）"
      },
      {
        "w": "intervene",
        "pos": "v.",
        "cn": "介入（为改变局面）"
      },
      {
        "w": "interrupt",
        "pos": "v.",
        "cn": "打断（话/进程）"
      }
    ],
    "diff": "interfere 含贬义，指“干涉/妨碍”；intervene 中性，指“介入干预”；interrupt 侧重“打断”。",
    "ex": "interfere in my affairs / intervene in the dispute / interrupt the speech"
  },
  {
    "s": [
      {
        "w": "irritate",
        "pos": "v.",
        "cn": "激怒；使烦躁"
      },
      {
        "w": "annoy",
        "pos": "v.",
        "cn": "使生气"
      },
      {
        "w": "provoke",
        "pos": "v.",
        "cn": "激起（强烈反应）"
      }
    ],
    "diff": "irritate 侧重“使人烦躁”；annoy 侧重“使不快”；provoke 侧重“激起（愤怒/反应）”。",
    "ex": "irritate the skin / annoy the neighbors / provoke a reaction"
  },
  {
    "s": [
      {
        "w": "jealous",
        "pos": "adj.",
        "cn": "嫉妒的（情感/地位）"
      },
      {
        "w": "envious",
        "pos": "adj.",
        "cn": "羡慕的；嫉妒的"
      },
      {
        "w": "resentful",
        "pos": "adj.",
        "cn": "怨恨的"
      }
    ],
    "diff": "jealous 多用于“情感关系/地位”上的嫉恨；envious 侧重“羡慕别人拥有的”；resentful 侧重“因不公而怨恨”。",
    "ex": "a jealous husband / envious of her success / resentful of the unfairness"
  },
  {
    "s": [
      {
        "w": "joke",
        "pos": "n./v.",
        "cn": "玩笑"
      },
      {
        "w": "jest",
        "pos": "n./v.",
        "cn": "（书面）玩笑"
      },
      {
        "w": "banter",
        "pos": "n./v.",
        "cn": "打趣；玩笑话"
      }
    ],
    "diff": "joke 最通用；jest 较书面、多用于否定句；banter 侧重“友好的互相调侃”。",
    "ex": "tell a joke / in jest / friendly banter"
  },
  {
    "s": [
      {
        "w": "judge",
        "pos": "v./n.",
        "cn": "判断；法官"
      },
      {
        "w": "assess",
        "pos": "v.",
        "cn": "评估（程度/价值）"
      },
      {
        "w": "evaluate",
        "pos": "v.",
        "cn": "评价（好坏/价值）"
      }
    ],
    "diff": "judge 最通用，也可指“评判人”；assess 侧重“估算程度”；evaluate 侧重“判断价值/效果”。",
    "ex": "judge by appearance / assess the risk / evaluate the results"
  },
  {
    "s": [
      {
        "w": "keep",
        "pos": "v.",
        "cn": "保持；保管"
      },
      {
        "w": "retain",
        "pos": "v.",
        "cn": "保留；记住"
      },
      {
        "w": "preserve",
        "pos": "v.",
        "cn": "保存（原样）；保护"
      }
    ],
    "diff": "keep 最通用；retain 侧重“继续持有/记住”；preserve 侧重“维护原状、防止损坏”。",
    "ex": "keep a secret / retain information / preserve traditions"
  },
  {
    "s": [
      {
        "w": "kind",
        "pos": "adj./n.",
        "cn": "善良的；种类"
      },
      {
        "w": "benevolent",
        "pos": "adj.",
        "cn": "仁慈的；行善的"
      },
      {
        "w": "compassionate",
        "pos": "adj.",
        "cn": "富有同情心的"
      }
    ],
    "diff": "kind 最通用；benevolent 较正式，指“有善心/行善”；compassionate 侧重“对他人痛苦有同情”。",
    "ex": "a kind gesture / a benevolent donor / compassionate care"
  },
  {
    "s": [
      {
        "w": "knowledge",
        "pos": "n.",
        "cn": "知识（泛）"
      },
      {
        "w": "wisdom",
        "pos": "n.",
        "cn": "智慧（运用知识）"
      },
      {
        "w": "insight",
        "pos": "n.",
        "cn": "洞察力；深刻见解"
      }
    ],
    "diff": "knowledge 侧重“掌握的信息”；wisdom 侧重“判断与处事能力”；insight 侧重“洞察本质的能力”。",
    "ex": "acquire knowledge / a man of wisdom / offer insights"
  },
  {
    "s": [
      {
        "w": "lament",
        "pos": "v./n.",
        "cn": "哀叹；悲悼"
      },
      {
        "w": "mourn",
        "pos": "v.",
        "cn": "哀悼（失去亲人）"
      },
      {
        "w": "grieve",
        "pos": "v.",
        "cn": "（内心）悲伤"
      }
    ],
    "diff": "lament 侧重“公开表达哀叹/不满”；mourn 侧重“因丧失而悼念”；grieve 侧重“内心悲痛的过程”。",
    "ex": "lament the loss / mourn the dead / grieve for a friend"
  },
  {
    "s": [
      {
        "w": "large",
        "pos": "adj.",
        "cn": "大的（尺寸/数量）"
      },
      {
        "w": "big",
        "pos": "adj.",
        "cn": "大的（口语；也可指重要）"
      },
      {
        "w": "substantial",
        "pos": "adj.",
        "cn": "大量的；实质的"
      }
    ],
    "diff": "large 多修饰尺寸或数量；big 更口语，也可指“重要”；substantial 侧重“数量可观/有实质内容”。",
    "ex": "a large room / a big decision / substantial evidence"
  },
  {
    "s": [
      {
        "w": "last",
        "pos": "v./adj.",
        "cn": "持续；最后的"
      },
      {
        "w": "endure",
        "pos": "v.",
        "cn": "持久；忍受"
      },
      {
        "w": "persist",
        "pos": "v.",
        "cn": "持续存在；坚持"
      }
    ],
    "diff": "last 侧重“持续一段时间”；endure 侧重“在困难中持续/承受”；persist 侧重“顽固地持续”。",
    "ex": "the meeting lasted / endure hardship / the problem persists"
  },
  {
    "s": [
      {
        "w": "laugh",
        "pos": "v./n.",
        "cn": "（出声地）笑"
      },
      {
        "w": "smile",
        "pos": "v./n.",
        "cn": "微笑"
      },
      {
        "w": "giggle",
        "pos": "v./n.",
        "cn": "咯咯地笑"
      },
      {
        "w": "chuckle",
        "pos": "v./n.",
        "cn": "低声轻笑"
      }
    ],
    "diff": "laugh 指出声大笑；smile 指微笑无声；giggle 指（尤指女孩）咯咯笑；chuckle 指低声轻笑。",
    "ex": "laugh out loud / smile at me / giggle nervously / chuckle to himself"
  },
  {
    "s": [
      {
        "w": "lead",
        "pos": "v./n.",
        "cn": "领导；领先"
      },
      {
        "w": "guide",
        "pos": "v./n.",
        "cn": "引导；向导"
      },
      {
        "w": "direct",
        "pos": "v.",
        "cn": "指导；指路"
      }
    ],
    "diff": "lead 侧重“带头/领先”；guide 侧重“引路/给建议”；direct 侧重“指方向/指导”。",
    "ex": "lead the team / guide tourists / direct traffic"
  },
  {
    "s": [
      {
        "w": "lean",
        "pos": "v./adj.",
        "cn": "倾斜；倚靠；瘦的"
      },
      {
        "w": "bend",
        "pos": "v./n.",
        "cn": "弯曲"
      },
      {
        "w": "tilt",
        "pos": "v./n.",
        "cn": "倾斜"
      },
      {
        "w": "slope",
        "pos": "v./n.",
        "cn": "倾斜；斜坡"
      }
    ],
    "diff": "lean 侧重“斜靠（身体/物体）”；bend 强调“弯折”；tilt 强调“倾斜一定角度”；slope 多作名词“斜坡”。",
    "ex": "lean against the wall / bend the wire / tilt the camera / a steep slope"
  },
  {
    "s": [
      {
        "w": "learn",
        "pos": "v.",
        "cn": "学习；得知"
      },
      {
        "w": "study",
        "pos": "v./n.",
        "cn": "学习；研究（系统）"
      },
      {
        "w": "acquire",
        "pos": "v.",
        "cn": "（逐步）获得（技能/知识）"
      }
    ],
    "diff": "learn 侧重“学到手”；study 侧重“系统的学习/研究”；acquire 侧重“逐步取得”。",
    "ex": "learn English / study history / acquire skills"
  },
  {
    "s": [
      {
        "w": "legal",
        "pos": "adj.",
        "cn": "合法的；法律的"
      },
      {
        "w": "lawful",
        "pos": "adj.",
        "cn": "合法的"
      },
      {
        "w": "legitimate",
        "pos": "adj.",
        "cn": "正当的；合法的"
      }
    ],
    "diff": "legal 兼指“与法律有关”或“合法”；lawful 侧重“符合法律”；legitimate 侧重“合理/正当”。",
    "ex": "a legal adviser / a lawful act / a legitimate concern"
  },
  {
    "s": [
      {
        "w": "like",
        "pos": "v./prep.",
        "cn": "喜欢；像"
      },
      {
        "w": "love",
        "pos": "v./n.",
        "cn": "爱（情感强烈）"
      },
      {
        "w": "enjoy",
        "pos": "v.",
        "cn": "享受（活动）"
      },
      {
        "w": "fancy",
        "pos": "v.",
        "cn": "（英）喜欢；（口语）想象"
      }
    ],
    "diff": "like 最通用；love 情感最深；enjoy 后接动名词，指“享受过程”；fancy 更口语。",
    "ex": "like tea / love music / enjoy reading / fancy a coffee"
  },
  {
    "s": [
      {
        "w": "likely",
        "pos": "adj./adv.",
        "cn": "可能的；很可能"
      },
      {
        "w": "probable",
        "pos": "adj.",
        "cn": "很可能的（基于推断）"
      },
      {
        "w": "possible",
        "pos": "adj.",
        "cn": "可能的（仅表存在可能）"
      }
    ],
    "diff": "likely 主语可为人或物；probable 侧重“有较大可能”；possible 仅表示“理论上存在可能”。",
    "ex": "likely to rain / the probable cause / a possible solution"
  },
  {
    "s": [
      {
        "w": "limit",
        "pos": "v./n.",
        "cn": "限制；界限"
      },
      {
        "w": "restrict",
        "pos": "v.",
        "cn": "限定（范围/自由）"
      },
      {
        "w": "confine",
        "pos": "v.",
        "cn": "限制在某范围内"
      },
      {
        "w": "constrain",
        "pos": "v.",
        "cn": "约束（常指被迫）"
      }
    ],
    "diff": "limit 最通用；restrict 侧重“加以限制/约束”；confine 侧重“限定在范围内”；constrain 侧重“受外力约束”。",
    "ex": "limit speed / restrict access / confine to bed / be constrained by rules"
  },
  {
    "s": [
      {
        "w": "lonely",
        "pos": "adj.",
        "cn": "孤独的（主观感受）"
      },
      {
        "w": "alone",
        "pos": "adj./adv.",
        "cn": "独自的（客观状态）"
      },
      {
        "w": "solitary",
        "pos": "adj.",
        "cn": "孤独的；单独的（书面）"
      }
    ],
    "diff": "lonely 侧重心理上的孤独；alone 侧重客观“独自一人”；solitary 较书面，指“离群索居的”。",
    "ex": "feel lonely / live alone / a solitary life"
  },
  {
    "s": [
      {
        "w": "look",
        "pos": "v./n.",
        "cn": "看；看起来"
      },
      {
        "w": "see",
        "pos": "v.",
        "cn": "看见（结果）"
      },
      {
        "w": "watch",
        "pos": "v.",
        "cn": "观看（持续）"
      },
      {
        "w": "observe",
        "pos": "v.",
        "cn": "观察（细致）"
      }
    ],
    "diff": "look 强调“有意地看”；see 强调“视觉上看到”；watch 强调“持续观看动态”；observe 强调“细致观察/遵守”。",
    "ex": "look at me / see a bird / watch TV / observe the behavior"
  },
  {
    "s": [
      {
        "w": "luxury",
        "pos": "n./adj.",
        "cn": "奢侈；奢华的"
      },
      {
        "w": "elegance",
        "pos": "n.",
        "cn": "优雅；高雅"
      },
      {
        "w": "extravagance",
        "pos": "n.",
        "cn": "奢华；挥霍"
      }
    ],
    "diff": "luxury 侧重“昂贵享受”；elegance 侧重“品位优雅”；extravagance 含贬义，指“过度花费”。",
    "ex": "a luxury hotel / the elegance of design / the extravagance of the party"
  },
  {
    "s": [
      {
        "w": "mad",
        "pos": "adj.",
        "cn": "发疯的；恼火的"
      },
      {
        "w": "insane",
        "pos": "adj.",
        "cn": "精神失常的；极愚蠢的"
      },
      {
        "w": "crazy",
        "pos": "adj.",
        "cn": "疯狂的（口语）"
      }
    ],
    "diff": "mad 可指“疯”或（口语）“生气”；insane 侧重“医学意义上的精神失常”或“荒唐”；crazy 最口语。",
    "ex": "go mad / an insane idea / crazy about football"
  },
  {
    "s": [
      {
        "w": "magnificent",
        "pos": "adj.",
        "cn": "壮丽的；宏伟的"
      },
      {
        "w": "splendid",
        "pos": "adj.",
        "cn": "壮观的；极好的"
      },
      {
        "w": "grand",
        "pos": "adj.",
        "cn": "宏大的；盛大的"
      }
    ],
    "diff": "magnificent 侧重“令人赞叹的壮丽”；splendid 兼指“壮丽”与口语“极好”；grand 侧重“规模宏大/气派”。",
    "ex": "a magnificent view / a splendid performance / a grand ceremony"
  },
  {
    "s": [
      {
        "w": "maintain",
        "pos": "v.",
        "cn": "维持（状态）"
      },
      {
        "w": "preserve",
        "pos": "v.",
        "cn": "保存（原样）"
      },
      {
        "w": "sustain",
        "pos": "v.",
        "cn": "支撑；维系"
      }
    ],
    "diff": "maintain 侧重“保持某种状态”；preserve 侧重“防止损坏/变质”；sustain 侧重“在压力下支撑下去”。",
    "ex": "maintain order / preserve food / sustain growth"
  },
  {
    "s": [
      {
        "w": "manage",
        "pos": "v.",
        "cn": "管理；设法做到"
      },
      {
        "w": "administer",
        "pos": "v.",
        "cn": "管理（事务）"
      },
      {
        "w": "run",
        "pos": "v.",
        "cn": "经营（生意/机构）"
      }
    ],
    "diff": "manage 最通用，也可指“设法完成”；administer 侧重“执行/管理行政事务”；run 侧重“经营/操持”。",
    "ex": "manage a team / administer a fund / run a business"
  },
  {
    "s": [
      {
        "w": "manner",
        "pos": "n.",
        "cn": "方式；举止"
      },
      {
        "w": "way",
        "pos": "n.",
        "cn": "方式（泛）"
      },
      {
        "w": "method",
        "pos": "n.",
        "cn": "方法（系统）"
      },
      {
        "w": "approach",
        "pos": "n.",
        "cn": "途径；方法（整体思路）"
      }
    ],
    "diff": "manner 侧重“方式/举止”；way 最通用；method 侧重“系统的具体方法”；approach 侧重“整体处理思路”。",
    "ex": "in a polite manner / in this way / a scientific method / a new approach"
  },
  {
    "s": [
      {
        "w": "mark",
        "pos": "n./v.",
        "cn": "标记；分数；打分"
      },
      {
        "w": "sign",
        "pos": "n./v.",
        "cn": "迹象；标志；签名"
      },
      {
        "w": "signal",
        "pos": "n./v.",
        "cn": "信号；示意"
      }
    ],
    "diff": "mark 侧重“痕迹/分数”；sign 侧重“迹象/符号/招牌”；signal 侧重“传递信息的信号”。",
    "ex": "a question mark / a warning sign / a traffic signal"
  },
  {
    "s": [
      {
        "w": "match",
        "pos": "v./n.",
        "cn": "相配；比赛"
      },
      {
        "w": "suit",
        "pos": "v./n.",
        "cn": "适合；套装"
      },
      {
        "w": "fit",
        "pos": "v./adj.",
        "cn": "合身；适合"
      }
    ],
    "diff": "match 侧重“相匹配”；suit 侧重“适合（风格/场合）”；fit 侧重“尺寸合适”。",
    "ex": "the color matches / the dress suits you / the shoes fit"
  },
  {
    "s": [
      {
        "w": "mature",
        "pos": "adj./v.",
        "cn": "成熟的；成熟"
      },
      {
        "w": "ripe",
        "pos": "adj.",
        "cn": "（果实）成熟的；（时机）成熟的"
      },
      {
        "w": "seasoned",
        "pos": "adj.",
        "cn": "经验丰富的"
      }
    ],
    "diff": "mature 指人或事物发育成熟；ripe 多指果实成熟或时机成熟；seasoned 指经验老到。",
    "ex": "a mature adult / ripe apples / a seasoned veteran"
  },
  {
    "s": [
      {
        "w": "mean",
        "pos": "v./adj.",
        "cn": "意思是；吝啬的；卑鄙的"
      },
      {
        "w": "imply",
        "pos": "v.",
        "cn": "暗示"
      },
      {
        "w": "signify",
        "pos": "v.",
        "cn": "意味着"
      }
    ],
    "diff": "mean 最通用（本意/含义）；imply 侧重“暗示”；signify 侧重“表示/象征”。",
    "ex": "what do you mean / imply a threat / signify a change"
  },
  {
    "s": [
      {
        "w": "meaningful",
        "pos": "adj.",
        "cn": "有意义的"
      },
      {
        "w": "significant",
        "pos": "adj.",
        "cn": "重要的；显著的"
      },
      {
        "w": "momentous",
        "pos": "adj.",
        "cn": "重大的"
      }
    ],
    "diff": "meaningful 侧重“有意义/值得回味”；significant 侧重“重要/显著”；momentous 侧重“具有历史性意义”。",
    "ex": "a meaningful look / a significant change / a momentous decision"
  },
  {
    "s": [
      {
        "w": "measure",
        "pos": "v./n.",
        "cn": "测量；措施"
      },
      {
        "w": "gauge",
        "pos": "v./n.",
        "cn": "估计；量规"
      },
      {
        "w": "assess",
        "pos": "v.",
        "cn": "评估（程度）"
      }
    ],
    "diff": "measure 最通用（也可指“措施”）；gauge 侧重“估计/判断（尤凭直觉）”；assess 侧重“评定/估算”。",
    "ex": "measure the distance / gauge the mood / assess the impact"
  },
  {
    "s": [
      {
        "w": "meddle",
        "pos": "v.",
        "cn": "干涉（不该插手）"
      },
      {
        "w": "interfere",
        "pos": "v.",
        "cn": "妨碍；干涉（含贬义）"
      },
      {
        "w": "tamper",
        "pos": "v.",
        "cn": "篡改；擅自乱动"
      }
    ],
    "diff": "meddle 侧重“多管闲事”；interfere 侧重“妨碍/插手”；tamper 侧重“擅自改动（文件/机器）”。",
    "ex": "meddle in politics / interfere with the plan / tamper with evidence"
  },
  {
    "s": [
      {
        "w": "melancholy",
        "pos": "n./adj.",
        "cn": "忧郁；忧郁的"
      },
      {
        "w": "sadness",
        "pos": "n.",
        "cn": "悲伤（泛）"
      },
      {
        "w": "sorrow",
        "pos": "n.",
        "cn": "悲伤（较书面）"
      }
    ],
    "diff": "melancholy 侧重“深沉的、难以名状的忧郁”；sadness 最通用；sorrow 更书面，多指“深切的悲伤”。",
    "ex": "a melancholy mood / a feeling of sadness / deep sorrow"
  },
  {
    "s": [
      {
        "w": "mention",
        "pos": "v./n.",
        "cn": "提及"
      },
      {
        "w": "refer",
        "pos": "v.",
        "cn": "提到；参考（refer to）"
      },
      {
        "w": "cite",
        "pos": "v.",
        "cn": "引用（作为依据）"
      }
    ],
    "diff": "mention 只是“顺带说起”；refer to 侧重“指向/参考”；cite 侧重“引用（作为证据/示例）”。",
    "ex": "mention the name / refer to the book / cite a study"
  },
  {
    "s": [
      {
        "w": "mercy",
        "pos": "n.",
        "cn": "仁慈；宽恕"
      },
      {
        "w": "pity",
        "pos": "n./v.",
        "cn": "怜悯"
      },
      {
        "w": "compassion",
        "pos": "n.",
        "cn": "同情心"
      }
    ],
    "diff": "mercy 侧重“宽恕/手下留情”；pity 侧重“对不幸的怜悯”；compassion 侧重“主动关心并想帮助”。",
    "ex": "show mercy / take pity on / deep compassion"
  },
  {
    "s": [
      {
        "w": "migrate",
        "pos": "v.",
        "cn": "迁移（人/动物）"
      },
      {
        "w": "emigrate",
        "pos": "v.",
        "cn": "（自本国）移出"
      },
      {
        "w": "immigrate",
        "pos": "v.",
        "cn": "（自外国）移入"
      }
    ],
    "diff": "migrate 中性，可指人或鸟群迁移；emigrate 侧重“离开本国”；immigrate 侧重“移入他国”。",
    "ex": "birds migrate / emigrate to Canada / immigrate into the US"
  },
  {
    "s": [
      {
        "w": "mind",
        "pos": "n./v.",
        "cn": "头脑；介意"
      },
      {
        "w": "brain",
        "pos": "n.",
        "cn": "大脑（生理）"
      },
      {
        "w": "intellect",
        "pos": "n.",
        "cn": "智力；才智"
      },
      {
        "w": "wit",
        "pos": "n.",
        "cn": "机智；才智"
      }
    ],
    "diff": "mind 侧重“思维/意识”；brain 侧重生理器官；intellect 侧重“理性的智力”；wit 侧重“机敏/幽默的才智”。",
    "ex": "a sharp mind / brain damage / a man of intellect / quick wit"
  },
  {
    "s": [
      {
        "w": "minute",
        "pos": "adj./n.",
        "cn": "微小的；分钟"
      },
      {
        "w": "tiny",
        "pos": "adj.",
        "cn": "极小的"
      },
      {
        "w": "minute",
        "pos": "adj.",
        "cn": "细致的；微小的"
      }
    ],
    "diff": "minute 作形容词时读 /maɪˈnjuːt/，表“极小的/细致的”；tiny 表“非常小”（口语通用）。",
    "ex": "minute details / a tiny insect"
  },
  {
    "s": [
      {
        "w": "mistake",
        "pos": "n.",
        "cn": "错误（判断/理解）"
      },
      {
        "w": "error",
        "pos": "n.",
        "cn": "错误（技术/计算）"
      },
      {
        "w": "blunder",
        "pos": "n./v.",
        "cn": "（大）错；失误"
      }
    ],
    "diff": "mistake 侧重“理解/判断错误”；error 较正式，多指技术性错误；blunder 侧重“因愚蠢犯的大错”。",
    "ex": "a common mistake / a measurement error / a diplomatic blunder"
  },
  {
    "s": [
      {
        "w": "mix",
        "pos": "v./n.",
        "cn": "混合（泛）"
      },
      {
        "w": "blend",
        "pos": "v./n.",
        "cn": "调和；融合"
      },
      {
        "w": "merge",
        "pos": "v.",
        "cn": "合并（成一）"
      }
    ],
    "diff": "mix 最通用；blend 侧重“和谐地混在一起”；merge 侧重“两事物合为一体”。",
    "ex": "mix the flour / blend the colors / merge two companies"
  },
  {
    "s": [
      {
        "w": "modest",
        "pos": "adj.",
        "cn": "谦虚的；适度的"
      },
      {
        "w": "humble",
        "pos": "adj.",
        "cn": "谦逊的；卑微的"
      },
      {
        "w": "moderate",
        "pos": "adj.",
        "cn": "适度的；温和的"
      }
    ],
    "diff": "modest 兼指“谦虚”与“程度适中”；humble 侧重“社会地位低/谦恭”；moderate 侧重“程度中等、不过分”。",
    "ex": "a modest man / of humble origin / moderate views"
  },
  {
    "s": [
      {
        "w": "money",
        "pos": "n.",
        "cn": "钱（泛）"
      },
      {
        "w": "cash",
        "pos": "n.",
        "cn": "现金"
      },
      {
        "w": "currency",
        "pos": "n.",
        "cn": "货币；流通"
      },
      {
        "w": "fund",
        "pos": "n./v.",
        "cn": "基金；资助"
      }
    ],
    "diff": "money 最通用；cash 特指“现金”；currency 指“货币（种类）”；fund 指“专项资金/基金”。",
    "ex": "save money / pay in cash / foreign currency / a research fund"
  },
  {
    "s": [
      {
        "w": "mood",
        "pos": "n.",
        "cn": "情绪（一时的）"
      },
      {
        "w": "temper",
        "pos": "n.",
        "cn": "脾气（易怒）"
      },
      {
        "w": "humor",
        "pos": "n.",
        "cn": "幽默；心情（较书面）"
      }
    ],
    "diff": "mood 侧重“暂时的情绪状态”；temper 侧重“脾气/易怒”；humor 兼指“幽默”与（书面）“心情”。",
    "ex": "in a good mood / lose one’s temper / in a good humor"
  },
  {
    "s": [
      {
        "w": "moral",
        "pos": "adj./n.",
        "cn": "道德的；寓意"
      },
      {
        "w": "ethical",
        "pos": "adj.",
        "cn": "伦理的；合乎道德的"
      },
      {
        "w": "virtuous",
        "pos": "adj.",
        "cn": "有德行的"
      }
    ],
    "diff": "moral 侧重“是非善恶”；ethical 侧重“职业/行业伦理”；virtuous 侧重“品行高尚”。",
    "ex": "moral standards / ethical issues / a virtuous life"
  },
  {
    "s": [
      {
        "w": "motive",
        "pos": "n.",
        "cn": "动机（背后原因）"
      },
      {
        "w": "intention",
        "pos": "n.",
        "cn": "意图（想做）"
      },
      {
        "w": "purpose",
        "pos": "n.",
        "cn": "目的（目标）"
      }
    ],
    "diff": "motive 侧重“驱使行动的内因”；intention 侧重“打算做什么”；purpose 侧重“行动的目标”。",
    "ex": "the motive for the crime / state one’s intention / the purpose of the study"
  },
  {
    "s": [
      {
        "w": "move",
        "pos": "v./n.",
        "cn": "移动；行动"
      },
      {
        "w": "shift",
        "pos": "v./n.",
        "cn": "转移；转换"
      },
      {
        "w": "transfer",
        "pos": "v./n.",
        "cn": "调动；转移（较正式）"
      }
    ],
    "diff": "move 最通用；shift 侧重“位置/方向/重点的转变”；transfer 侧重“从一处到另一处（较正式）”。",
    "ex": "move the table / shift the focus / transfer the money"
  },
  {
    "s": [
      {
        "w": "mysterious",
        "pos": "adj.",
        "cn": "神秘的"
      },
      {
        "w": "secretive",
        "pos": "adj.",
        "cn": "（人）遮遮掩掩的"
      },
      {
        "w": "obscure",
        "pos": "adj.",
        "cn": "晦涩难懂的；无名的"
      }
    ],
    "diff": "mysterious 侧重“难以解释”；secretive 侧重“行为上保密”；obscure 侧重“晦涩/不为人知”。",
    "ex": "a mysterious sound / a secretive person / an obscure writer"
  },
  {
    "s": [
      {
        "w": "near",
        "pos": "adj./adv./prep.",
        "cn": "近的；接近"
      },
      {
        "w": "close",
        "pos": "adj./adv.",
        "cn": "近的；亲密的"
      },
      {
        "w": "adjacent",
        "pos": "adj.",
        "cn": "毗连的；邻近的"
      }
    ],
    "diff": "near 侧重“距离不远”；close 兼指“距离近”与“关系亲密”；adjacent 较正式，指“紧挨着的”。",
    "ex": "near the station / a close friend / adjacent rooms"
  },
  {
    "s": [
      {
        "w": "necessary",
        "pos": "adj.",
        "cn": "必要的（泛）"
      },
      {
        "w": "essential",
        "pos": "adj.",
        "cn": "必不可少的"
      },
      {
        "w": "indispensable",
        "pos": "adj.",
        "cn": "不可或缺的"
      }
    ],
    "diff": "necessary 最通用；essential 侧重“构成基础、缺之不可”；indispensable 语气最强，含“无法替代”。",
    "ex": "necessary steps / essential skills / an indispensable tool"
  },
  {
    "s": [
      {
        "w": "neglect",
        "pos": "v./n.",
        "cn": "疏忽（未尽责任）"
      },
      {
        "w": "ignore",
        "pos": "v.",
        "cn": "无视（故意不理会）"
      },
      {
        "w": "omit",
        "pos": "v.",
        "cn": "遗漏；省略"
      }
    ],
    "diff": "neglect 侧重“疏于照顾/未尽责”；ignore 侧重“故意不去理会”；omit 侧重“遗漏/省略（未做/未写）”。",
    "ex": "neglect duties / ignore the warning / omit a detail"
  },
  {
    "s": [
      {
        "w": "nervous",
        "pos": "adj.",
        "cn": "紧张的（不安）"
      },
      {
        "w": "anxious",
        "pos": "adj.",
        "cn": "焦虑的（担心）"
      },
      {
        "w": "tense",
        "pos": "adj.",
        "cn": "紧张的（气氛/肌肉）"
      }
    ],
    "diff": "nervous 侧重“临场紧张不安”；anxious 侧重“担心未来”；tense 可修饰人（紧张）或场合（气氛紧张）。",
    "ex": "nervous about the exam / anxious about the future / a tense atmosphere"
  },
  {
    "s": [
      {
        "w": "nevertheless",
        "pos": "adv.",
        "cn": "然而；不过"
      },
      {
        "w": "nonetheless",
        "pos": "adv.",
        "cn": "尽管如此"
      },
      {
        "w": "however",
        "pos": "adv.",
        "cn": "然而"
      }
    ],
    "diff": "nevertheless/nonetheless 多用于正式书面，表“尽管如此”；however 位置灵活（可置于句首/句中）。",
    "ex": "nevertheless, we tried / nonetheless, it failed / however, I agree"
  },
  {
    "s": [
      {
        "w": "new",
        "pos": "adj.",
        "cn": "新的（泛）"
      },
      {
        "w": "novel",
        "pos": "adj./n.",
        "cn": "新颖的；小说"
      },
      {
        "w": "fresh",
        "pos": "adj.",
        "cn": "新鲜的；新的"
      },
      {
        "w": "innovative",
        "pos": "adj.",
        "cn": "创新的"
      }
    ],
    "diff": "new 最通用；novel 侧重“新颖独特”；fresh 侧重“新鲜/焕然一新”；innovative 侧重“有创新的方法/设计”。",
    "ex": "a new phone / a novel idea / fresh air / an innovative approach"
  },
  {
    "s": [
      {
        "w": "notice",
        "pos": "v./n.",
        "cn": "注意到；通知"
      },
      {
        "w": "observe",
        "pos": "v.",
        "cn": "观察；注意到（较正式）"
      },
      {
        "w": "perceive",
        "pos": "v.",
        "cn": "察觉；理解"
      }
    ],
    "diff": "notice 最通用；observe 较正式，侧重“有意观察”；perceive 侧重“感知/认识到”。",
    "ex": "notice a change / observe behavior / perceive a threat"
  },
  {
    "s": [
      {
        "w": "obvious",
        "pos": "adj.",
        "cn": "明显的（一望即知）"
      },
      {
        "w": "apparent",
        "pos": "adj.",
        "cn": "显而易见的（表面）"
      },
      {
        "w": "evident",
        "pos": "adj.",
        "cn": "显然的（有据）"
      },
      {
        "w": "manifest",
        "pos": "adj./v.",
        "cn": "明显的；显示"
      }
    ],
    "diff": "obvious 最通用；apparent 侧重“从表象上看”；evident 侧重“有证据”；manifest 较书面，指“明显表露”。",
    "ex": "an obvious mistake / the apparent cause / evident from data / manifest anger"
  },
  {
    "s": [
      {
        "w": "occupy",
        "pos": "v.",
        "cn": "占据（空间/时间）"
      },
      {
        "w": "capture",
        "pos": "v.",
        "cn": "占领；夺取"
      },
      {
        "w": "seize",
        "pos": "v.",
        "cn": "夺取（突然）"
      }
    ],
    "diff": "occupy 侧重“占据并控制”；capture 侧重“俘获/成功拿下”；seize 侧重“突然有力地夺下”。",
    "ex": "occupy the city / capture the enemy / seize power"
  },
  {
    "s": [
      {
        "w": "occur",
        "pos": "v.",
        "cn": "发生（正式）"
      },
      {
        "w": "happen",
        "pos": "v.",
        "cn": "发生（口语/偶然）"
      },
      {
        "w": "transpire",
        "pos": "v.",
        "cn": "发生（书面）；泄露"
      }
    ],
    "diff": "occur 较正式，也可指“想到”；happen 最通用；transpire 极书面。",
    "ex": "the accident occurred / what happened / it transpired that…"
  },
  {
    "s": [
      {
        "w": "offer",
        "pos": "v./n.",
        "cn": "提供；出价"
      },
      {
        "w": "provide",
        "pos": "v.",
        "cn": "提供（所需）"
      },
      {
        "w": "supply",
        "pos": "v./n.",
        "cn": "供应（数量）"
      }
    ],
    "diff": "offer 侧重“主动提出给”；provide 侧重“提供所需之物”；supply 侧重“按需求量供应”。",
    "ex": "offer help / provide food / supply goods"
  },
  {
    "s": [
      {
        "w": "old",
        "pos": "adj.",
        "cn": "老的（泛）"
      },
      {
        "w": "ancient",
        "pos": "adj.",
        "cn": "古代的；古老的"
      },
      {
        "w": "antique",
        "pos": "adj./n.",
        "cn": "古董的；古董"
      }
    ],
    "diff": "old 最通用；ancient 指“古代/历史悠久”；antique 多指“古董（物品）”。",
    "ex": "an old friend / ancient ruins / an antique vase"
  },
  {
    "s": [
      {
        "w": "opinion",
        "pos": "n.",
        "cn": "意见（个人看法）"
      },
      {
        "w": "view",
        "pos": "n.",
        "cn": "观点；见解"
      },
      {
        "w": "belief",
        "pos": "n.",
        "cn": "信念；相信"
      }
    ],
    "diff": "opinion 最通用；view 侧重“较系统的看法”；belief 侧重“内心相信为真的东西”。",
    "ex": "in my opinion / a point of view / a strong belief"
  },
  {
    "s": [
      {
        "w": "opposite",
        "pos": "adj./n./prep.",
        "cn": "相反的；对面"
      },
      {
        "w": "contrary",
        "pos": "adj./n.",
        "cn": "相反的；相反（on the contrary）"
      },
      {
        "w": "reverse",
        "pos": "adj./n.",
        "cn": "相反的；反面"
      }
    ],
    "diff": "opposite 最通用；contrary 多用于“与…相反”（contrary to）；reverse 侧重“顺序/方向相反”。",
    "ex": "the opposite side / contrary to expectations / in reverse order"
  },
  {
    "s": [
      {
        "w": "organize",
        "pos": "v.",
        "cn": "组织（活动）"
      },
      {
        "w": "arrange",
        "pos": "v.",
        "cn": "安排；整理"
      },
      {
        "w": "coordinate",
        "pos": "v.",
        "cn": "协调（多方）"
      }
    ],
    "diff": "organize 侧重“筹办/组织”；arrange 侧重“安排细节”；coordinate 侧重“协调各方”。",
    "ex": "organize a meeting / arrange the schedule / coordinate efforts"
  },
  {
    "s": [
      {
        "w": "origin",
        "pos": "n.",
        "cn": "起源；出身"
      },
      {
        "w": "source",
        "pos": "n.",
        "cn": "来源；出处"
      },
      {
        "w": "root",
        "pos": "n.",
        "cn": "根源；根"
      }
    ],
    "diff": "origin 侧重“事物开始的时间/地点/血统”；source 侧重“信息的来源/事物的出处”；root 侧重“根本原因”。",
    "ex": "the origin of life / a reliable source / the root of the problem"
  },
  {
    "s": [
      {
        "w": "outstanding",
        "pos": "adj.",
        "cn": "杰出的"
      },
      {
        "w": "excellent",
        "pos": "adj.",
        "cn": "优秀的（泛）"
      },
      {
        "w": "remarkable",
        "pos": "adj.",
        "cn": "非凡的"
      },
      {
        "w": "prominent",
        "pos": "adj.",
        "cn": "杰出的；显著的"
      }
    ],
    "diff": "outstanding 侧重“明显超出一般”；excellent 最通用；remarkable 侧重“值得注意/非凡”；prominent 侧重“地位显赫/引人注目”。",
    "ex": "an outstanding student / excellent work / a remarkable achievement / a prominent figure"
  },
  {
    "s": [
      {
        "w": "overlook",
        "pos": "v.",
        "cn": "忽略；俯瞰"
      },
      {
        "w": "ignore",
        "pos": "v.",
        "cn": "无视"
      },
      {
        "w": "neglect",
        "pos": "v.",
        "cn": "疏忽"
      },
      {
        "w": "disregard",
        "pos": "v./n.",
        "cn": "漠视；无视"
      }
    ],
    "diff": "overlook 侧重“未注意到/不予追究”；ignore 侧重“故意不理会”；neglect 侧重“疏于照顾”；disregard 侧重“不把…当回事”。",
    "ex": "overlook a detail / ignore the warning / neglect duties / disregard the rules"
  },
  {
    "s": [
      {
        "w": "pain",
        "pos": "n./v.",
        "cn": "疼痛（身体/精神）"
      },
      {
        "w": "ache",
        "pos": "n./v.",
        "cn": "（持续）疼痛"
      },
      {
        "w": "sore",
        "pos": "adj./n.",
        "cn": "疼痛的；痛处"
      },
      {
        "w": "hurt",
        "pos": "v.",
        "cn": "使疼痛"
      },
      {
        "w": "agony",
        "pos": "n.",
        "cn": "剧痛；极度痛苦"
      }
    ],
    "diff": "pain 最通用；ache 多指持续性的钝痛；sore 多指“发炎/触痛”；agony 指“极度痛苦”。",
    "ex": "back pain / a headache / a sore throat / in agony"
  },
  {
    "s": [
      {
        "w": "particular",
        "pos": "adj.",
        "cn": "特定的；特别的"
      },
      {
        "w": "specific",
        "pos": "adj.",
        "cn": "具体的；明确的"
      },
      {
        "w": "special",
        "pos": "adj.",
        "cn": "特别的（与众不同）"
      }
    ],
    "diff": "particular 侧重“某一个特定的”；specific 侧重“明确具体的”；special 侧重“与众不同的”。",
    "ex": "a particular day / specific instructions / a special occasion"
  },
  {
    "s": [
      {
        "w": "patient",
        "pos": "adj./n.",
        "cn": "耐心的；病人"
      },
      {
        "w": "persistent",
        "pos": "adj.",
        "cn": "坚持不懈的"
      },
      {
        "w": "tolerant",
        "pos": "adj.",
        "cn": "宽容的"
      }
    ],
    "diff": "patient 侧重“能等待、不急躁”；persistent 侧重“持之以恒”；tolerant 侧重“能容忍不同意见/行为”。",
    "ex": "be patient with kids / a persistent effort / tolerant of differences"
  },
  {
    "s": [
      {
        "w": "pay",
        "pos": "v./n.",
        "cn": "支付；报酬"
      },
      {
        "w": "compensate",
        "pos": "v.",
        "cn": "补偿；报酬"
      },
      {
        "w": "remunerate",
        "pos": "v.",
        "cn": "（正式）酬劳"
      }
    ],
    "diff": "pay 最通用；compensate 侧重“弥补损失/给予补偿”；remunerate 极正式，指“付酬”。",
    "ex": "pay the bill / compensate for damage / remunerate workers"
  },
  {
    "s": [
      {
        "w": "persuade",
        "pos": "v.",
        "cn": "说服（使行动）"
      },
      {
        "w": "convince",
        "pos": "v.",
        "cn": "使信服（思想上）"
      },
      {
        "w": "coax",
        "pos": "v.",
        "cn": "哄劝"
      },
      {
        "w": "urge",
        "pos": "v.",
        "cn": "敦促"
      }
    ],
    "diff": "persuade 侧重“说服对方去做”；convince 侧重“使对方在思想上相信”；coax 侧重“好言相劝”；urge 侧重“强烈建议”。",
    "ex": "persuade him to go / convince him of the truth / coax a child / urge caution"
  },
  {
    "s": [
      {
        "w": "place",
        "pos": "n./v.",
        "cn": "地方；放置"
      },
      {
        "w": "location",
        "pos": "n.",
        "cn": "位置；地点"
      },
      {
        "w": "site",
        "pos": "n.",
        "cn": "场地；地点"
      }
    ],
    "diff": "place 最通用；location 侧重“具体的位置”；site 侧重“（活动/建筑的）场地”。",
    "ex": "a nice place / the location of the hotel / a construction site"
  },
  {
    "s": [
      {
        "w": "plan",
        "pos": "n./v.",
        "cn": "计划（泛）"
      },
      {
        "w": "scheme",
        "pos": "n./v.",
        "cn": "方案；阴谋"
      },
      {
        "w": "strategy",
        "pos": "n.",
        "cn": "战略；策略"
      },
      {
        "w": "blueprint",
        "pos": "n.",
        "cn": "蓝图；规划"
      }
    ],
    "diff": "plan 最通用；scheme 有时含贬义（阴谋），也可指“方案”；strategy 侧重“长期策略”；blueprint 侧重“详细规划”。",
    "ex": "make a plan / a clever scheme / business strategy / a blueprint for reform"
  },
  {
    "s": [
      {
        "w": "please",
        "pos": "v.",
        "cn": "使高兴；取悦"
      },
      {
        "w": "satisfy",
        "pos": "v.",
        "cn": "使满意"
      },
      {
        "w": "gratify",
        "pos": "v.",
        "cn": "使满足（欲望）"
      }
    ],
    "diff": "please 最通用；satisfy 侧重“满足需求/达到要求”；gratify 侧重“满足欲望/使愉悦”。",
    "ex": "please the boss / satisfy customers / gratify desires"
  },
  {
    "s": [
      {
        "w": "praise",
        "pos": "v./n.",
        "cn": "表扬；赞美"
      },
      {
        "w": "compliment",
        "pos": "v./n.",
        "cn": "恭维；称赞"
      },
      {
        "w": "applaud",
        "pos": "v.",
        "cn": "（公开）赞扬；鼓掌"
      }
    ],
    "diff": "praise 最通用；compliment 侧重“称赞外貌/能力”；applaud 侧重“公开赞扬”。",
    "ex": "praise the effort / pay a compliment / applaud the decision"
  },
  {
    "s": [
      {
        "w": "prevent",
        "pos": "v.",
        "cn": "阻止（发生）"
      },
      {
        "w": "avoid",
        "pos": "v.",
        "cn": "避免（躲避）"
      },
      {
        "w": "avert",
        "pos": "v.",
        "cn": "防止（坏事）"
      }
    ],
    "diff": "prevent 侧重“阻止发生”；avoid 侧重“主动躲开”；avert 侧重“防患于未然”。",
    "ex": "prevent accidents / avoid the crowds / avert a crisis"
  },
  {
    "s": [
      {
        "w": "pride",
        "pos": "n./v.",
        "cn": "自豪；骄傲"
      },
      {
        "w": "vanity",
        "pos": "n.",
        "cn": "虚荣（含贬义）"
      },
      {
        "w": "arrogance",
        "pos": "n.",
        "cn": "傲慢"
      }
    ],
    "diff": "pride 中性偏褒，指“自豪”；vanity 含贬义，指“对外表/成就的过度自恋”；arrogance 指“傲慢自大”。",
    "ex": "take pride in / vanity of youth / arrogance of power"
  },
  {
    "s": [
      {
        "w": "principal",
        "pos": "adj./n.",
        "cn": "主要的；校长；本金"
      },
      {
        "w": "chief",
        "pos": "adj./n.",
        "cn": "主要的；首领"
      },
      {
        "w": "primary",
        "pos": "adj.",
        "cn": "首要的；最初的"
      },
      {
        "w": "foremost",
        "pos": "adj.",
        "cn": "最重要的；首要的"
      }
    ],
    "diff": "principal 侧重“最重要（可修饰人或物）”；chief 侧重“地位最高”；primary 侧重“在次序/重要性上居首”；foremost 侧重“首屈一指”。",
    "ex": "the principal reason / the chief engineer / primary concern / the foremost expert"
  },
  {
    "s": [
      {
        "w": "procedure",
        "pos": "n.",
        "cn": "程序；步骤"
      },
      {
        "w": "process",
        "pos": "n./v.",
        "cn": "过程；加工"
      },
      {
        "w": "proceeding",
        "pos": "n.",
        "cn": "（正式）诉讼；记录"
      }
    ],
    "diff": "procedure 侧重“按部就班的步骤”；process 侧重“随时间展开的过程”；proceeding 多指“（法律）程序/会议记录”。",
    "ex": "follow the procedure / a gradual process / legal proceedings"
  },
  {
    "s": [
      {
        "w": "promise",
        "pos": "v./n.",
        "cn": "承诺（自己）"
      },
      {
        "w": "pledge",
        "pos": "v./n.",
        "cn": "郑重承诺；誓言"
      },
      {
        "w": "vow",
        "pos": "v./n.",
        "cn": "发誓；立誓"
      }
    ],
    "diff": "promise 最通用；pledge 较正式，含“担保/抵押”；vow 侧重“郑重发誓”。",
    "ex": "promise to help / pledge support / vow revenge"
  },
  {
    "s": [
      {
        "w": "proof",
        "pos": "n.",
        "cn": "证据；证明"
      },
      {
        "w": "evidence",
        "pos": "n.",
        "cn": "证据（泛）"
      },
      {
        "w": "testimony",
        "pos": "n.",
        "cn": "（法庭）证词"
      }
    ],
    "diff": "proof 侧重“能证明为真的材料”；evidence 最通用；testimony 专指“法庭上的证言”。",
    "ex": "proof of identity / a piece of evidence / court testimony"
  },
  {
    "s": [
      {
        "w": "propose",
        "pos": "v.",
        "cn": "提议；求婚"
      },
      {
        "w": "suggest",
        "pos": "v.",
        "cn": "建议（委婉）"
      },
      {
        "w": "recommend",
        "pos": "v.",
        "cn": "推荐；建议"
      }
    ],
    "diff": "propose 较正式，含“正式提出方案”；suggest 侧重“委婉建议”；recommend 侧重“基于经验的推荐”。",
    "ex": "propose a plan / suggest a break / recommend a book"
  },
  {
    "s": [
      {
        "w": "protect",
        "pos": "v.",
        "cn": "保护（免受伤害）"
      },
      {
        "w": "defend",
        "pos": "v.",
        "cn": "保卫；辩护"
      },
      {
        "w": "guard",
        "pos": "v.",
        "cn": "守卫"
      },
      {
        "w": "shield",
        "pos": "v./n.",
        "cn": "保护；庇护；盾"
      }
    ],
    "diff": "protect 最通用；defend 侧重“抵御攻击”；guard 侧重“值守/警戒”；shield 侧重“像盾牌一样掩护”。",
    "ex": "protect the environment / defend the country / guard the door / shield from harm"
  },
  {
    "s": [
      {
        "w": "proud",
        "pos": "adj.",
        "cn": "自豪的（褒义）"
      },
      {
        "w": "arrogant",
        "pos": "adj.",
        "cn": "傲慢的（贬义）"
      },
      {
        "w": "haughty",
        "pos": "adj.",
        "cn": "傲慢的；目中无人的"
      }
    ],
    "diff": "proud 中性偏褒；arrogant 含贬义，指“自视过高”；haughty 侧重“高人一等的轻蔑”。",
    "ex": "proud of you / an arrogant official / a haughty manner"
  },
  {
    "s": [
      {
        "w": "provide",
        "pos": "v.",
        "cn": "提供（所需）"
      },
      {
        "w": "supply",
        "pos": "v./n.",
        "cn": "供应（数量）"
      },
      {
        "w": "furnish",
        "pos": "v.",
        "cn": "提供；布置"
      }
    ],
    "diff": "provide 最通用；supply 侧重“按需求量供应”；furnish 兼指“提供（信息/装备）”与“布置家具”。",
    "ex": "provide support / supply goods / furnish details"
  },
  {
    "s": [
      {
        "w": "punish",
        "pos": "v.",
        "cn": "惩罚"
      },
      {
        "w": "penalize",
        "pos": "v.",
        "cn": "（依规）处罚"
      },
      {
        "w": "discipline",
        "pos": "v./n.",
        "cn": "惩戒；纪律"
      }
    ],
    "diff": "punish 最通用；penalize 侧重“依规定处以惩罚/不利后果”；discipline 侧重“为纠正行为而惩戒”。",
    "ex": "punish the crime / penalize the team / discipline the child"
  },
  {
    "s": [
      {
        "w": "purpose",
        "pos": "n.",
        "cn": "目的（目标）"
      },
      {
        "w": "aim",
        "pos": "n./v.",
        "cn": "目标；意图"
      },
      {
        "w": "goal",
        "pos": "n.",
        "cn": "目标（长期）"
      },
      {
        "w": "objective",
        "pos": "n./adj.",
        "cn": "目标；客观的"
      }
    ],
    "diff": "purpose 侧重“做某事的目的”；aim 侧重“意图”；goal 侧重“长期目标”；objective 侧重“具体可衡量目标”。",
    "ex": "on purpose / the aim of the study / achieve the goal / the main objective"
  },
  {
    "s": [
      {
        "w": "put",
        "pos": "v.",
        "cn": "放（泛）"
      },
      {
        "w": "place",
        "pos": "v.",
        "cn": "放置（小心/郑重）"
      },
      {
        "w": "set",
        "pos": "v.",
        "cn": "放置（使处于某状态）"
      },
      {
        "w": "lay",
        "pos": "v.",
        "cn": "平放；铺设"
      }
    ],
    "diff": "put 最通用；place 侧重“小心放下”；set 侧重“使处于某状态”；lay 侧重“平放/铺设”。",
    "ex": "put it down / place the vase / set the table / lay the carpet"
  },
  {
    "s": [
      {
        "w": "puzzle",
        "pos": "v./n.",
        "cn": "使困惑；谜题"
      },
      {
        "w": "confuse",
        "pos": "v.",
        "cn": "使混淆"
      },
      {
        "w": "baffle",
        "pos": "v.",
        "cn": "使大惑不解"
      },
      {
        "w": "perplex",
        "pos": "v.",
        "cn": "使困惑（正式）"
      }
    ],
    "diff": "puzzle 侧重“使费解”；confuse 侧重“使弄不清楚”；baffle 语气较强，指“完全想不通”；perplex 较正式。",
    "ex": "puzzle the experts / confuse A with B / baffle the audience / perplex the reader"
  },
  {
    "s": [
      {
        "w": "quality",
        "pos": "n.",
        "cn": "质量；品质"
      },
      {
        "w": "property",
        "pos": "n.",
        "cn": "性质；财产"
      },
      {
        "w": "feature",
        "pos": "n./v.",
        "cn": "特征；以…为特色"
      },
      {
        "w": "characteristic",
        "pos": "n./adj.",
        "cn": "特征；典型的"
      }
    ],
    "diff": "quality 侧重“优劣程度/品质”；property 侧重“内在属性”；feature 侧重“显著特征”；characteristic 侧重“典型特征”。",
    "ex": "high quality / chemical properties / a key feature / a characteristic style"
  },
  {
    "s": [
      {
        "w": "quiet",
        "pos": "adj.",
        "cn": "安静的（不吵）"
      },
      {
        "w": "silent",
        "pos": "adj.",
        "cn": "沉默的（不出声）"
      },
      {
        "w": "calm",
        "pos": "adj./v.",
        "cn": "平静的；使平静"
      }
    ],
    "diff": "quiet 侧重“不吵闹”；silent 侧重“完全无声/不说话”；calm 侧重“情绪平静/风平浪静”。",
    "ex": "a quiet room / a silent night / stay calm"
  },
  {
    "s": [
      {
        "w": "raise",
        "pos": "v.",
        "cn": "举起；提高；抚养"
      },
      {
        "w": "rise",
        "pos": "v.",
        "cn": "上升（不及物）"
      },
      {
        "w": "arise",
        "pos": "v.",
        "cn": "（问题）出现；起因于"
      }
    ],
    "diff": "raise 及物动词；rise 不及物，指“自己上升”；arise 多指“问题产生”。",
    "ex": "raise your hand / the sun rises / a problem arises"
  },
  {
    "s": [
      {
        "w": "rare",
        "pos": "adj.",
        "cn": "稀有的"
      },
      {
        "w": "scarce",
        "pos": "adj.",
        "cn": "（因缺乏而）稀少的"
      },
      {
        "w": "uncommon",
        "pos": "adj.",
        "cn": "不常见的"
      }
    ],
    "diff": "rare 侧重“珍稀、不常有”；scarce 侧重“供应不足”；uncommon 侧重“不常发生”。",
    "ex": "a rare bird / scarce resources / an uncommon name"
  },
  {
    "s": [
      {
        "w": "reach",
        "pos": "v./n.",
        "cn": "到达；达成"
      },
      {
        "w": "arrive",
        "pos": "v.",
        "cn": "（到达目的地）"
      },
      {
        "w": "attain",
        "pos": "v.",
        "cn": "达到（目标/水平）"
      }
    ],
    "diff": "reach 侧重“抵达/触到/达成”；arrive 侧重“到达某地”；attain 侧重“经过努力达到”。",
    "ex": "reach the station / arrive at the airport / attain success"
  },
  {
    "s": [
      {
        "w": "recognize",
        "pos": "v.",
        "cn": "认出；承认"
      },
      {
        "w": "identify",
        "pos": "v.",
        "cn": "识别；确认身份"
      },
      {
        "w": "acknowledge",
        "pos": "v.",
        "cn": "承认（事实）"
      }
    ],
    "diff": "recognize 侧重“因熟悉而认出”；identify 侧重“辨认并确认”；acknowledge 侧重“承认属实”。",
    "ex": "recognize a face / identify the body / acknowledge the mistake"
  },
  {
    "s": [
      {
        "w": "recommend",
        "pos": "v.",
        "cn": "推荐；建议"
      },
      {
        "w": "suggest",
        "pos": "v.",
        "cn": "建议（委婉）"
      },
      {
        "w": "advise",
        "pos": "v.",
        "cn": "劝告；建议"
      }
    ],
    "diff": "recommend 侧重“基于经验推荐”；suggest 侧重“委婉建议”；advise 侧重“给出专业/经验性劝告”。",
    "ex": "recommend a book / suggest a break / advise caution"
  },
  {
    "s": [
      {
        "w": "regret",
        "pos": "v./n.",
        "cn": "后悔；遗憾"
      },
      {
        "w": "remorse",
        "pos": "n.",
        "cn": "悔恨（道德层面）"
      },
      {
        "w": "repent",
        "pos": "v.",
        "cn": "忏悔；悔改"
      }
    ],
    "diff": "regret 最通用；remorse 侧重“因过错而深深自责”；repent 侧重“宗教/道德上的悔改”。",
    "ex": "regret the decision / show remorse / repent of one’s sins"
  },
  {
    "s": [
      {
        "w": "regular",
        "pos": "adj.",
        "cn": "定期的；规律的"
      },
      {
        "w": "routine",
        "pos": "adj./n.",
        "cn": "例行的；常规"
      },
      {
        "w": "habitual",
        "pos": "adj.",
        "cn": "习惯性的"
      }
    ],
    "diff": "regular 侧重“有规律的间隔”；routine 侧重“日常的、例行的”；habitual 侧重“出于习惯”。",
    "ex": "regular checkups / a routine task / a habitual liar"
  },
  {
    "s": [
      {
        "w": "relax",
        "pos": "v.",
        "cn": "放松；缓和"
      },
      {
        "w": "loosen",
        "pos": "v.",
        "cn": "放松（使变松）"
      },
      {
        "w": "ease",
        "pos": "v./n.",
        "cn": "缓解；减轻"
      }
    ],
    "diff": "relax 侧重“身心放松”；loosen 侧重“使物理上松开”；ease 侧重“减轻（痛苦/紧张）”。",
    "ex": "relax at home / loosen the tie / ease the pain"
  },
  {
    "s": [
      {
        "w": "release",
        "pos": "v./n.",
        "cn": "释放；发布"
      },
      {
        "w": "issue",
        "pos": "v./n.",
        "cn": "发布；发行"
      },
      {
        "w": "publish",
        "pos": "v.",
        "cn": "出版；公布"
      }
    ],
    "diff": "release 侧重“放出/公布（消息、影片）”；issue 侧重“正式发行/颁布”；publish 侧重“出版书籍/发布文章”。",
    "ex": "release the prisoner / issue a statement / publish a book"
  },
  {
    "s": [
      {
        "w": "reliable",
        "pos": "adj.",
        "cn": "可靠的（可信赖）"
      },
      {
        "w": "dependable",
        "pos": "adj.",
        "cn": "可靠的（能依赖）"
      },
      {
        "w": "trustworthy",
        "pos": "adj.",
        "cn": "值得信任的"
      }
    ],
    "diff": "reliable 侧重“结果可信赖”；dependable 侧重“稳定、靠得住”；trustworthy 侧重“人品可信”。",
    "ex": "a reliable source / a dependable car / a trustworthy friend"
  },
  {
    "s": [
      {
        "w": "remain",
        "pos": "v.",
        "cn": "仍然是；留下"
      },
      {
        "w": "stay",
        "pos": "v.",
        "cn": "停留；保持"
      },
      {
        "w": "linger",
        "pos": "v.",
        "cn": "逗留；徘徊"
      }
    ],
    "diff": "remain 较正式，指“仍然是/剩留”；stay 最通用；linger 侧重“不愿离开/久久不散”。",
    "ex": "remain silent / stay at home / the smell lingered"
  },
  {
    "s": [
      {
        "w": "remember",
        "pos": "v.",
        "cn": "记得（泛）"
      },
      {
        "w": "recall",
        "pos": "v.",
        "cn": "回忆起（努力）"
      },
      {
        "w": "recollect",
        "pos": "v.",
        "cn": "（书面）回想"
      },
      {
        "w": "remind",
        "pos": "v.",
        "cn": "提醒（使想起）"
      }
    ],
    "diff": "remember 最通用；recall 侧重“主动想起”；recollect 书面，指“努力回想”；remind 是“使别人想起”。",
    "ex": "remember the name / recall the details / recollect the past / remind me"
  },
  {
    "s": [
      {
        "w": "remove",
        "pos": "v.",
        "cn": "移除；去掉"
      },
      {
        "w": "eliminate",
        "pos": "v.",
        "cn": "消除；淘汰"
      },
      {
        "w": "dispose",
        "pos": "v.",
        "cn": "处理掉；解决"
      }
    ],
    "diff": "remove 最通用；eliminate 侧重“彻底消除”；dispose 侧重“处理掉/解决（常与 of 连用）”。",
    "ex": "remove the stain / eliminate the risk / dispose of waste"
  },
  {
    "s": [
      {
        "w": "repair",
        "pos": "v./n.",
        "cn": "修理（损坏的）"
      },
      {
        "w": "mend",
        "pos": "v.",
        "cn": "修补（破损的）"
      },
      {
        "w": "fix",
        "pos": "v.",
        "cn": "修理（口语）"
      },
      {
        "w": "restore",
        "pos": "v.",
        "cn": "修复（恢复原样）"
      }
    ],
    "diff": "repair 最通用；mend 侧重“缝补/修补”；fix 最口语；restore 侧重“恢复原状（尤文物/建筑）”。",
    "ex": "repair the car / mend the socks / fix the sink / restore the painting"
  },
  {
    "s": [
      {
        "w": "repeat",
        "pos": "v./n.",
        "cn": "重复"
      },
      {
        "w": "reiterate",
        "pos": "v.",
        "cn": "（正式）重申"
      },
      {
        "w": "replicate",
        "pos": "v.",
        "cn": "复制；重复（实验）"
      }
    ],
    "diff": "repeat 最通用；reiterate 侧重“再次强调”；replicate 侧重“再现/复制（实验/结果）”。",
    "ex": "repeat the word / reiterate the point / replicate the study"
  },
  {
    "s": [
      {
        "w": "report",
        "pos": "n./v.",
        "cn": "报告（正式）"
      },
      {
        "w": "account",
        "pos": "n./v.",
        "cn": "叙述；账户；解释"
      },
      {
        "w": "narrative",
        "pos": "n./adj.",
        "cn": "叙述；叙事的"
      }
    ],
    "diff": "report 侧重“正式报告”；account 侧重“叙述/说明”（give an account of）；narrative 侧重“故事性叙述”。",
    "ex": "a news report / an eyewitness account / a personal narrative"
  },
  {
    "s": [
      {
        "w": "represent",
        "pos": "v.",
        "cn": "代表；象征"
      },
      {
        "w": "depict",
        "pos": "v.",
        "cn": "描绘；描述"
      },
      {
        "w": "portray",
        "pos": "v.",
        "cn": "刻画；扮演"
      }
    ],
    "diff": "represent 侧重“代表/象征”；depict 侧重“用文字或图画描绘”；portray 侧重“刻画形象/扮演”。",
    "ex": "represent the company / depict the scene / portray a hero"
  },
  {
    "s": [
      {
        "w": "rescue",
        "pos": "v./n.",
        "cn": "营救（脱离危险）"
      },
      {
        "w": "save",
        "pos": "v.",
        "cn": "拯救；节省"
      },
      {
        "w": "salvage",
        "pos": "v./n.",
        "cn": "抢救（财物/局面）"
      }
    ],
    "diff": "rescue 侧重“从危险中救出（人）”；save 最通用，也可指“节省”；salvage 侧重“挽救残局/抢救财物”。",
    "ex": "rescue the child / save a life / salvage the deal"
  },
  {
    "s": [
      {
        "w": "resemble",
        "pos": "v.",
        "cn": "像；与…相似"
      },
      {
        "w": "look like",
        "pos": "v.",
        "cn": "看起来像"
      },
      {
        "w": "take after",
        "pos": "v.",
        "cn": "（在外貌/性格上）像（长辈）"
      }
    ],
    "diff": "resemble 较正式，可指人/物相似；look like 侧重“外貌像”；take after 专指“像长辈”。",
    "ex": "resemble his father / look like a star / take after her mother"
  },
  {
    "s": [
      {
        "w": "resist",
        "pos": "v.",
        "cn": "抵抗；抵制"
      },
      {
        "w": "withstand",
        "pos": "v.",
        "cn": "承受（压力）"
      },
      {
        "w": "oppose",
        "pos": "v.",
        "cn": "反对"
      }
    ],
    "diff": "resist 侧重“抵抗/抵制（诱惑/改变）”；withstand 侧重“经得住（压力/攻击）”；oppose 侧重“持反对立场”。",
    "ex": "resist temptation / withstand pressure / oppose the plan"
  },
  {
    "s": [
      {
        "w": "resolve",
        "pos": "v./n.",
        "cn": "决心；解决"
      },
      {
        "w": "solve",
        "pos": "v.",
        "cn": "解决（问题）"
      },
      {
        "w": "settle",
        "pos": "v.",
        "cn": "解决（争端）；定居"
      }
    ],
    "diff": "resolve 兼指“下决心”与“解决”；solve 侧重“找出答案/方法”；settle 侧重“平息争端/达成协议”。",
    "ex": "resolve the conflict / solve the puzzle / settle the dispute"
  },
  {
    "s": [
      {
        "w": "respect",
        "pos": "v./n.",
        "cn": "尊敬；尊重"
      },
      {
        "w": "admire",
        "pos": "v.",
        "cn": "钦佩；欣赏"
      },
      {
        "w": "esteem",
        "pos": "v./n.",
        "cn": "（正式）尊重；敬重"
      },
      {
        "w": "revere",
        "pos": "v.",
        "cn": "崇敬"
      }
    ],
    "diff": "respect 最通用；admire 侧重“钦佩（才能/品格）”；esteem 较正式，含“高度评价”；revere 程度最深，含“敬畏”。",
    "ex": "respect the rules / admire the courage / hold in esteem / revere the master"
  },
  {
    "s": [
      {
        "w": "restore",
        "pos": "v.",
        "cn": "恢复；修复"
      },
      {
        "w": "recover",
        "pos": "v.",
        "cn": "恢复（健康/状态）"
      },
      {
        "w": "revive",
        "pos": "v.",
        "cn": "复苏；复兴"
      }
    ],
    "diff": "restore 侧重“使恢复原状（及物）”；recover 侧重“自身恢复”；revive 侧重“重振/复兴（经济/文化）”。",
    "ex": "restore order / recover from illness / revive the economy"
  },
  {
    "s": [
      {
        "w": "restrain",
        "pos": "v.",
        "cn": "抑制；约束"
      },
      {
        "w": "restrict",
        "pos": "v.",
        "cn": "限制（范围）"
      },
      {
        "w": "constrain",
        "pos": "v.",
        "cn": "约束（迫使）"
      }
    ],
    "diff": "restrain 侧重“克制（情绪/行为）”；restrict 侧重“限定范围”；constrain 侧重“受外力约束”。",
    "ex": "restrain anger / restrict access / be constrained by rules"
  },
  {
    "s": [
      {
        "w": "result",
        "pos": "n./v.",
        "cn": "结果；导致"
      },
      {
        "w": "consequence",
        "pos": "n.",
        "cn": "（不良）后果"
      },
      {
        "w": "outcome",
        "pos": "n.",
        "cn": "结果（中性）"
      },
      {
        "w": "effect",
        "pos": "n.",
        "cn": "效果；影响"
      }
    ],
    "diff": "result 最通用；consequence 多指“负面后果”；outcome 中性，多指“事情最终结果”；effect 侧重“效果/影响”。",
    "ex": "the result of the test / serious consequences / the outcome of the talks / side effect"
  },
  {
    "s": [
      {
        "w": "retire",
        "pos": "v.",
        "cn": "退休；撤退"
      },
      {
        "w": "withdraw",
        "pos": "v.",
        "cn": "撤回；退出"
      },
      {
        "w": "retreat",
        "pos": "v./n.",
        "cn": "撤退；隐退"
      }
    ],
    "diff": "retire 侧重“因年龄/原因退休”；withdraw 侧重“撤回（军队/资金/言论）”；retreat 侧重“从危险或困境中撤退”。",
    "ex": "retire early / withdraw troops / retreat from the market"
  },
  {
    "s": [
      {
        "w": "reward",
        "pos": "n./v.",
        "cn": "奖赏；报答"
      },
      {
        "w": "award",
        "pos": "n./v.",
        "cn": "奖项；授予"
      },
      {
        "w": "prize",
        "pos": "n./v.",
        "cn": "奖金；奖品"
      }
    ],
    "diff": "reward 侧重“因付出而得的回报”；award 侧重“正式授予的奖项/决定”；prize 侧重“竞赛获胜的奖品”。",
    "ex": "a reward for effort / win an award / the first prize"
  },
  {
    "s": [
      {
        "w": "rich",
        "pos": "adj.",
        "cn": "富有的；丰富的"
      },
      {
        "w": "wealthy",
        "pos": "adj.",
        "cn": "富裕的（较正式）"
      },
      {
        "w": "affluent",
        "pos": "adj.",
        "cn": "富裕的（社会层面）"
      }
    ],
    "diff": "rich 最通用；wealthy 较正式；affluent 多形容“社会/群体富裕”。",
    "ex": "a rich man / a wealthy family / an affluent society"
  },
  {
    "s": [
      {
        "w": "right",
        "pos": "adj./n.",
        "cn": "正确的；权利"
      },
      {
        "w": "correct",
        "pos": "adj.",
        "cn": "正确的（无错误）"
      },
      {
        "w": "accurate",
        "pos": "adj.",
        "cn": "准确的（相符）"
      },
      {
        "w": "proper",
        "pos": "adj.",
        "cn": "适当的；正确的"
      }
    ],
    "diff": "right 最通用，也可指“权利”；correct 侧重“没有错误”；accurate 侧重“与事实相符”；proper 侧重“合乎规范/得体”。",
    "ex": "the right answer / the correct spelling / accurate data / proper behavior"
  },
  {
    "s": [
      {
        "w": "risky",
        "pos": "adj.",
        "cn": "有风险的"
      },
      {
        "w": "dangerous",
        "pos": "adj.",
        "cn": "危险的（可能受伤）"
      },
      {
        "w": "hazardous",
        "pos": "adj.",
        "cn": "危险的（对健康/环境）"
      }
    ],
    "diff": "risky 侧重“可能失败/损失”；dangerous 侧重“可能造成伤害”；hazardous 多用于“对健康或环境有危害”。",
    "ex": "a risky investment / a dangerous road / hazardous waste"
  },
  {
    "s": [
      {
        "w": "robust",
        "pos": "adj.",
        "cn": "强健的；结实耐用的"
      },
      {
        "w": "sturdy",
        "pos": "adj.",
        "cn": "结实的；坚定的"
      },
      {
        "w": "strong",
        "pos": "adj.",
        "cn": "强壮的（泛）"
      }
    ],
    "diff": "robust 兼指“强健”与“体系稳固”；sturdy 侧重“结构结实”；strong 最通用。",
    "ex": "a robust economy / a sturdy table / strong muscles"
  },
  {
    "s": [
      {
        "w": "routine",
        "pos": "n./adj.",
        "cn": "常规；例行的"
      },
      {
        "w": "ritual",
        "pos": "n./adj.",
        "cn": "仪式；例行公事"
      },
      {
        "w": "habit",
        "pos": "n.",
        "cn": "习惯"
      }
    ],
    "diff": "routine 侧重“日常固定程序”；ritual 侧重“有仪式感的固定行为”；habit 侧重“个人习惯”。",
    "ex": "daily routine / religious rituals / a bad habit"
  },
  {
    "s": [
      {
        "w": "sad",
        "pos": "adj.",
        "cn": "悲伤的（泛）"
      },
      {
        "w": "sorrowful",
        "pos": "adj.",
        "cn": "（书面）悲伤的"
      },
      {
        "w": "miserable",
        "pos": "adj.",
        "cn": "痛苦的；悲惨的"
      },
      {
        "w": "depressed",
        "pos": "adj.",
        "cn": "抑郁的"
      }
    ],
    "diff": "sad 最通用；sorrowful 较书面；miserable 侧重“极度痛苦/不幸”；depressed 侧重“临床抑郁/情绪低落”。",
    "ex": "feel sad / a sorrowful song / a miserable life / clinically depressed"
  },
  {
    "s": [
      {
        "w": "safe",
        "pos": "adj.",
        "cn": "安全的"
      },
      {
        "w": "secure",
        "pos": "adj.",
        "cn": "安全的；可靠的"
      },
      {
        "w": "harmless",
        "pos": "adj.",
        "cn": "无害的"
      }
    ],
    "diff": "safe 侧重“无危险”；secure 兼指“安全（免受威胁）”与“稳固”；harmless 侧重“不会造成伤害”。",
    "ex": "a safe place / a secure job / a harmless joke"
  },
  {
    "s": [
      {
        "w": "satisfy",
        "pos": "v.",
        "cn": "使满意；满足"
      },
      {
        "w": "content",
        "pos": "v./adj.",
        "cn": "使满足；满足的"
      },
      {
        "w": "gratify",
        "pos": "v.",
        "cn": "使满意（欲望）"
      }
    ],
    "diff": "satisfy 侧重“达到要求”；content 侧重“使安于现状”；gratify 侧重“满足欲望”。",
    "ex": "satisfy customers / be content with / gratify desires"
  },
  {
    "s": [
      {
        "w": "save",
        "pos": "v.",
        "cn": "拯救；节省"
      },
      {
        "w": "rescue",
        "pos": "v./n.",
        "cn": "营救"
      },
      {
        "w": "preserve",
        "pos": "v.",
        "cn": "保存（原样）"
      }
    ],
    "diff": "save 最通用；rescue 侧重“从危险中救出”；preserve 侧重“保护原状”。",
    "ex": "save a life / rescue the child / preserve traditions"
  },
  {
    "s": [
      {
        "w": "scarce",
        "pos": "adj.",
        "cn": "缺乏的；稀少的"
      },
      {
        "w": "rare",
        "pos": "adj.",
        "cn": "稀有的"
      },
      {
        "w": "sparse",
        "pos": "adj.",
        "cn": "稀疏的；稀少的"
      }
    ],
    "diff": "scarce 侧重“供应不足”；rare 侧重“珍稀、不常有”；sparse 侧重“分布稀疏”。",
    "ex": "scarce resources / a rare bird / sparse population"
  },
  {
    "s": [
      {
        "w": "scream",
        "pos": "v./n.",
        "cn": "尖叫"
      },
      {
        "w": "shout",
        "pos": "v./n.",
        "cn": "喊叫（为了被听见）"
      },
      {
        "w": "yell",
        "pos": "v./n.",
        "cn": "（愤怒/兴奋地）大叫"
      },
      {
        "w": "shriek",
        "pos": "v./n.",
        "cn": "（因恐惧/疼痛）尖叫"
      }
    ],
    "diff": "scream 多因恐惧/疼痛；shout 侧重“提高音量说话”；yell 多因情绪激动；shriek 更尖锐刺耳。",
    "ex": "scream in terror / shout for help / yell at kids / shriek with laughter"
  },
  {
    "s": [
      {
        "w": "search",
        "pos": "v./n.",
        "cn": "搜寻（泛）"
      },
      {
        "w": "seek",
        "pos": "v.",
        "cn": "寻求（较正式）"
      },
      {
        "w": "hunt",
        "pos": "v./n.",
        "cn": "搜寻；狩猎"
      }
    ],
    "diff": "search 侧重“在特定范围内查找”；seek 较正式，多指“寻求（帮助/答案）”；hunt 侧重“积极搜寻/追捕”。",
    "ex": "search the room / seek advice / hunt for a job"
  },
  {
    "s": [
      {
        "w": "secret",
        "pos": "adj./n.",
        "cn": "秘密的；秘密"
      },
      {
        "w": "confidential",
        "pos": "adj.",
        "cn": "机密的"
      },
      {
        "w": "private",
        "pos": "adj.",
        "cn": "私人的；隐私的"
      }
    ],
    "diff": "secret 最通用；confidential 侧重“需要保密的（信息）”；private 侧重“私人的、不公开的”。",
    "ex": "a secret plan / confidential files / private life"
  },
  {
    "s": [
      {
        "w": "see",
        "pos": "v.",
        "cn": "看见"
      },
      {
        "w": "notice",
        "pos": "v.",
        "cn": "注意到"
      },
      {
        "w": "perceive",
        "pos": "v.",
        "cn": "察觉；理解"
      },
      {
        "w": "observe",
        "pos": "v.",
        "cn": "观察"
      },
      {
        "w": "spot",
        "pos": "v.",
        "cn": "发现；认出"
      }
    ],
    "diff": "see 强调“看到（无意）”；notice 强调“注意到”；perceive 侧重“感知/认识”；observe 强调“仔细观察”；spot 强调“一眼发现”。",
    "ex": "see a bird / notice a change / perceive a threat / observe behavior / spot the difference"
  },
  {
    "s": [
      {
        "w": "send",
        "pos": "v.",
        "cn": "发送（泛）"
      },
      {
        "w": "deliver",
        "pos": "v.",
        "cn": "递送；发表"
      },
      {
        "w": "dispatch",
        "pos": "v./n.",
        "cn": "（正式）派遣；发送"
      }
    ],
    "diff": "send 最通用；deliver 侧重“投递/发表（演讲）”；dispatch 较正式，指“迅速派遣/发出”。",
    "ex": "send an email / deliver a package / dispatch troops"
  },
  {
    "s": [
      {
        "w": "serious",
        "pos": "adj.",
        "cn": "严肃的；严重的"
      },
      {
        "w": "grave",
        "pos": "adj.",
        "cn": "严重的；严肃的"
      },
      {
        "w": "solemn",
        "pos": "adj.",
        "cn": "庄严的"
      },
      {
        "w": "severe",
        "pos": "adj.",
        "cn": "严峻的；严厉的"
      }
    ],
    "diff": "serious 最通用；grave 侧重“严重/后果堪忧”；solemn 侧重“氛围庄重”；severe 侧重“程度严重/态度严厉”。",
    "ex": "a serious problem / a grave risk / a solemn ceremony / severe weather"
  },
  {
    "s": [
      {
        "w": "several",
        "pos": "det./pron.",
        "cn": "几个（3 以上）"
      },
      {
        "w": "various",
        "pos": "adj.",
        "cn": "各种各样的"
      },
      {
        "w": "numerous",
        "pos": "adj.",
        "cn": "许多的"
      },
      {
        "w": "multiple",
        "pos": "adj.",
        "cn": "多重的；多个的"
      }
    ],
    "diff": "several 表“几个”；various 侧重“种类多”；numerous 侧重“数量多”；multiple 侧重“多重/多个”。",
    "ex": "several books / various reasons / numerous studies / multiple choice"
  },
  {
    "s": [
      {
        "w": "shade",
        "pos": "n./v.",
        "cn": "阴凉处；遮蔽"
      },
      {
        "w": "shadow",
        "pos": "n./v.",
        "cn": "影子；阴影"
      },
      {
        "w": "shelter",
        "pos": "n./v.",
        "cn": "庇护；避难所"
      }
    ],
    "diff": "shade 侧重“避开阳光的阴凉”；shadow 侧重“物体投下的影子/阴影”；shelter 侧重“提供保护避免危险”。",
    "ex": "sit in the shade / follow the shadow / take shelter from the rain"
  },
  {
    "s": [
      {
        "w": "shake",
        "pos": "v./n.",
        "cn": "摇动（泛）"
      },
      {
        "w": "tremble",
        "pos": "v.",
        "cn": "（因恐惧/寒冷）颤抖"
      },
      {
        "w": "shiver",
        "pos": "v./n.",
        "cn": "（因寒冷/恐惧）哆嗦"
      },
      {
        "w": "quake",
        "pos": "v.",
        "cn": "（大地）震动；（人）发抖"
      }
    ],
    "diff": "shake 最通用；tremble 侧重“抖动（情绪/虚弱）”；shiver 多因寒冷；quake 多用于“地震/强震”。",
    "ex": "shake hands / tremble with fear / shiver in the cold / the earth quaked"
  },
  {
    "s": [
      {
        "w": "shame",
        "pos": "n./v.",
        "cn": "羞耻；使羞愧"
      },
      {
        "w": "guilt",
        "pos": "n.",
        "cn": "内疚（因过错）"
      },
      {
        "w": "embarrassment",
        "pos": "n.",
        "cn": "尴尬"
      },
      {
        "w": "humiliation",
        "pos": "n.",
        "cn": "羞辱"
      }
    ],
    "diff": "shame 侧重“羞耻感/丢脸”；guilt 侧重“因做过错事而内疚”；embarrassment 侧重“因窘境而不自在”；humiliation 侧重“被公开羞辱”。",
    "ex": "a sense of shame / guilt over the mistake / embarrassment at the party / public humiliation"
  },
  {
    "s": [
      {
        "w": "sharp",
        "pos": "adj.",
        "cn": "锋利的；急剧的"
      },
      {
        "w": "keen",
        "pos": "adj.",
        "cn": "敏锐的；热衷的"
      },
      {
        "w": "acute",
        "pos": "adj.",
        "cn": "敏锐的；严重的"
      }
    ],
    "diff": "sharp 兼指“锋利”与“急剧”；keen 侧重“感觉敏锐/兴趣浓厚”；acute 侧重“（感官）敏锐/问题严重”。",
    "ex": "a sharp knife / a keen mind / acute hearing"
  },
  {
    "s": [
      {
        "w": "shine",
        "pos": "v./n.",
        "cn": "发光；照耀"
      },
      {
        "w": "glow",
        "pos": "v./n.",
        "cn": "（柔和地）发光；容光焕发"
      },
      {
        "w": "glitter",
        "pos": "v./n.",
        "cn": "闪闪发光"
      },
      {
        "w": "sparkle",
        "pos": "v./n.",
        "cn": "闪耀；闪烁"
      }
    ],
    "diff": "shine 最通用；glow 侧重“柔和/持续发光”；glitter 侧重“反射性闪光（金属/珠宝）”；sparkle 侧重“跳动闪烁”。",
    "ex": "the sun shines / a warm glow / glittering diamonds / sparkling water"
  },
  {
    "s": [
      {
        "w": "shortage",
        "pos": "n.",
        "cn": "短缺（供应不足）"
      },
      {
        "w": "scarcity",
        "pos": "n.",
        "cn": "稀缺（数量少）"
      },
      {
        "w": "lack",
        "pos": "n./v.",
        "cn": "缺乏（泛）"
      }
    ],
    "diff": "shortage 侧重“供不应求”；scarcity 侧重“稀少/匮乏（可用于资源）”；lack 最通用，指“缺乏”。",
    "ex": "a water shortage / resource scarcity / a lack of evidence"
  },
  {
    "s": [
      {
        "w": "show",
        "pos": "v./n.",
        "cn": "展示（泛）"
      },
      {
        "w": "display",
        "pos": "v./n.",
        "cn": "陈列；展现"
      },
      {
        "w": "exhibit",
        "pos": "v./n.",
        "cn": "展出（艺术品/展品）"
      },
      {
        "w": "demonstrate",
        "pos": "v.",
        "cn": "演示；证明"
      }
    ],
    "diff": "show 最通用；display 侧重“公开展示”；exhibit 多指“展览”；demonstrate 侧重“通过演示说明”。",
    "ex": "show the way / display products / exhibit paintings / demonstrate the method"
  },
  {
    "s": [
      {
        "w": "shy",
        "pos": "adj.",
        "cn": "害羞的（人际）"
      },
      {
        "w": "timid",
        "pos": "adj.",
        "cn": "胆怯的（缺乏勇气）"
      },
      {
        "w": "reserved",
        "pos": "adj.",
        "cn": "（性格）内敛的"
      }
    ],
    "diff": "shy 侧重“在他人面前不自在”；timid 侧重“缺乏勇气/易受惊”；reserved 侧重“性格内敛、不轻易表露”。",
    "ex": "a shy girl / a timid animal / a reserved manner"
  },
  {
    "s": [
      {
        "w": "significant",
        "pos": "adj.",
        "cn": "重要的；显著的"
      },
      {
        "w": "important",
        "pos": "adj.",
        "cn": "重要的（泛）"
      },
      {
        "w": "substantial",
        "pos": "adj.",
        "cn": "大量的；实质的"
      },
      {
        "w": "considerable",
        "pos": "adj.",
        "cn": "相当大的"
      }
    ],
    "diff": "significant 侧重“有重要意义/统计显著”；important 最通用；substantial 侧重“数量可观”；considerable 侧重“相当大的量”。",
    "ex": "a significant change / an important role / substantial evidence / considerable effort"
  },
  {
    "s": [
      {
        "w": "simple",
        "pos": "adj.",
        "cn": "简单的；朴素的"
      },
      {
        "w": "plain",
        "pos": "adj.",
        "cn": "朴素的；清楚的"
      },
      {
        "w": "basic",
        "pos": "adj.",
        "cn": "基本的"
      },
      {
        "w": "straightforward",
        "pos": "adj.",
        "cn": "直截了当的；容易的"
      }
    ],
    "diff": "simple 侧重“不复杂”；plain 侧重“朴素/不加修饰”；basic 侧重“基础的”；straightforward 侧重“直截了当/不难”。",
    "ex": "a simple task / plain clothes / basic skills / a straightforward answer"
  },
  {
    "s": [
      {
        "w": "sit",
        "pos": "v.",
        "cn": "坐"
      },
      {
        "w": "seat",
        "pos": "v./n.",
        "cn": "使坐下；座位"
      },
      {
        "w": "settle",
        "pos": "v.",
        "cn": "安顿；安定下来"
      }
    ],
    "diff": "sit 强调“自己坐”的动作；seat 是及物动词，指“安排某人坐下”；settle 侧重“安顿/定居”。",
    "ex": "sit down / seat the guests / settle in a new city"
  },
  {
    "s": [
      {
        "w": "skill",
        "pos": "n.",
        "cn": "技能（可训练）"
      },
      {
        "w": "talent",
        "pos": "n.",
        "cn": "天赋（天生）"
      },
      {
        "w": "ability",
        "pos": "n.",
        "cn": "能力（泛）"
      },
      {
        "w": "competence",
        "pos": "n.",
        "cn": "胜任力"
      }
    ],
    "diff": "skill 侧重“通过训练获得的技术”；talent 侧重“天赋”；ability 最通用；competence 侧重“胜任某职的能力”。",
    "ex": "communication skills / a talent for music / the ability to lead / professional competence"
  },
  {
    "s": [
      {
        "w": "small",
        "pos": "adj.",
        "cn": "小的（尺寸）"
      },
      {
        "w": "little",
        "pos": "adj.",
        "cn": "小的（情感/数量少）"
      },
      {
        "w": "tiny",
        "pos": "adj.",
        "cn": "极小的"
      },
      {
        "w": "minute",
        "pos": "adj.",
        "cn": "微小的（书面）"
      }
    ],
    "diff": "small 最通用；little 带感情色彩（a little girl），也可指“很少”；tiny 强调“非常小”；minute 极书面。",
    "ex": "a small room / a little boy / a tiny insect / minute details"
  },
  {
    "s": [
      {
        "w": "smell",
        "pos": "v./n.",
        "cn": "闻；气味"
      },
      {
        "w": "scent",
        "pos": "n./v.",
        "cn": "香味；察觉"
      },
      {
        "w": "odor",
        "pos": "n.",
        "cn": "气味（较正式）"
      },
      {
        "w": "aroma",
        "pos": "n.",
        "cn": "（食物）香气"
      }
    ],
    "diff": "smell 最通用，可褒可贬；scent 多指“香味/气息”，也指“踪迹”；odor 较正式，常指不好闻的气味；aroma 专指食物香。",
    "ex": "smell the flowers / a faint scent / a strange odor / the aroma of coffee"
  },
  {
    "s": [
      {
        "w": "so",
        "pos": "adv./conj.",
        "cn": "如此；因此"
      },
      {
        "w": "therefore",
        "pos": "adv.",
        "cn": "因此（正式）"
      },
      {
        "w": "thus",
        "pos": "adv.",
        "cn": "因此；这样"
      },
      {
        "w": "hence",
        "pos": "adv.",
        "cn": "因此（书面）"
      }
    ],
    "diff": "so 最口语；therefore 较正式；thus 兼指“因此/如此”；hence 最书面。",
    "ex": "so I left / therefore, we conclude / thus, the result / hence the name"
  },
  {
    "s": [
      {
        "w": "solve",
        "pos": "v.",
        "cn": "解决（问题）"
      },
      {
        "w": "resolve",
        "pos": "v.",
        "cn": "解决；决心"
      },
      {
        "w": "settle",
        "pos": "v.",
        "cn": "解决（争端）"
      },
      {
        "w": "tackle",
        "pos": "v.",
        "cn": "着手处理"
      }
    ],
    "diff": "solve 侧重“找出答案/办法”；resolve 侧重“解决问题/下定决心”；settle 侧重“平息争端”；tackle 侧重“主动着手处理难题”。",
    "ex": "solve the puzzle / resolve the issue / settle the dispute / tackle the problem"
  },
  {
    "s": [
      {
        "w": "sound",
        "pos": "n./v.",
        "cn": "声音；听起来"
      },
      {
        "w": "noise",
        "pos": "n.",
        "cn": "噪音（含贬义）"
      },
      {
        "w": "voice",
        "pos": "n.",
        "cn": "嗓音（人的）"
      },
      {
        "w": "tone",
        "pos": "n.",
        "cn": "音调；语气"
      }
    ],
    "diff": "sound 最通用；noise 多指“不悦耳的声音”；voice 特指“人的嗓音”；tone 侧重“音调/语气”。",
    "ex": "the sound of music / loud noise / a soft voice / in a friendly tone"
  },
  {
    "s": [
      {
        "w": "spare",
        "pos": "adj./v.",
        "cn": "空闲的；抽出（时间）"
      },
      {
        "w": "extra",
        "pos": "adj./n.",
        "cn": "额外的；额外之物"
      },
      {
        "w": "additional",
        "pos": "adj.",
        "cn": "附加的；额外的"
      },
      {
        "w": "surplus",
        "pos": "n./adj.",
        "cn": "过剩（的）"
      }
    ],
    "diff": "spare 侧重“备用的/空闲的”；extra 侧重“超出原有的”；additional 侧重“额外增加的”；surplus 侧重“过剩/盈余”。",
    "ex": "spare time / an extra bed / additional cost / a trade surplus"
  },
  {
    "s": [
      {
        "w": "speak",
        "pos": "v.",
        "cn": "说话（泛）"
      },
      {
        "w": "talk",
        "pos": "v./n.",
        "cn": "交谈"
      },
      {
        "w": "say",
        "pos": "v.",
        "cn": "说（内容）"
      },
      {
        "w": "tell",
        "pos": "v.",
        "cn": "告诉（某人）"
      },
      {
        "w": "utter",
        "pos": "v.",
        "cn": "（正式）说出"
      }
    ],
    "diff": "speak 侧重“开口说话/会某种语言”；talk 侧重“交谈”；say 后接内容；tell 后接人；utter 较正式，指“说出（话语/声音）”。",
    "ex": "speak English / talk with a friend / say hello / tell me the truth / utter a word"
  },
  {
    "s": [
      {
        "w": "speech",
        "pos": "n.",
        "cn": "演讲（正式）"
      },
      {
        "w": "address",
        "pos": "n./v.",
        "cn": "演说（正式）；称呼"
      },
      {
        "w": "lecture",
        "pos": "n./v.",
        "cn": "讲座；训斥"
      },
      {
        "w": "talk",
        "pos": "n./v.",
        "cn": "谈话；演讲（非正式）"
      }
    ],
    "diff": "speech 侧重“公开发言”；address 更正式，指“正式演说”；lecture 侧重“学术讲座”；talk 非正式，指“讲话/座谈”。",
    "ex": "give a speech / deliver an address / attend a lecture / give a talk"
  },
  {
    "s": [
      {
        "w": "spend",
        "pos": "v.",
        "cn": "花费（时间/金钱）"
      },
      {
        "w": "cost",
        "pos": "v./n.",
        "cn": "花费（主语是物）；代价"
      },
      {
        "w": "take",
        "pos": "v.",
        "cn": "花费（时间，主语是事）"
      },
      {
        "w": "expend",
        "pos": "v.",
        "cn": "（正式）花费"
      }
    ],
    "diff": "spend 主语是人；cost 主语是物；take 主语是事/活动；expend 较正式，多指“耗费（资源/精力）”。",
    "ex": "spend money / it cost me $10 / it takes time / expend energy"
  },
  {
    "s": [
      {
        "w": "split",
        "pos": "v./n.",
        "cn": "分开；劈开"
      },
      {
        "w": "divide",
        "pos": "v./n.",
        "cn": "划分；分开"
      },
      {
        "w": "separate",
        "pos": "v./adj.",
        "cn": "分离；单独的"
      }
    ],
    "diff": "split 侧重“裂开/分割成几部分”；divide 侧重“按标准划分”；separate 侧重“把两者分开”。",
    "ex": "split the bill / divide into groups / separate the two"
  },
  {
    "s": [
      {
        "w": "spread",
        "pos": "v./n.",
        "cn": "传播；铺开"
      },
      {
        "w": "extend",
        "pos": "v.",
        "cn": "延伸；延长"
      },
      {
        "w": "expand",
        "pos": "v.",
        "cn": "扩大"
      },
      {
        "w": "stretch",
        "pos": "v./n.",
        "cn": "伸展；拉长"
      }
    ],
    "diff": "spread 侧重“向四周扩散/铺开”；extend 侧重“向某一方向延伸”；expand 侧重“体积/范围扩大”；stretch 侧重“拉长/伸展”。",
    "ex": "spread the news / extend the road / expand the business / stretch your arms"
  },
  {
    "s": [
      {
        "w": "stable",
        "pos": "adj.",
        "cn": "稳定的"
      },
      {
        "w": "steady",
        "pos": "adj.",
        "cn": "平稳的；持续的"
      },
      {
        "w": "firm",
        "pos": "adj.",
        "cn": "坚定的；结实的"
      },
      {
        "w": "consistent",
        "pos": "adj.",
        "cn": "一致的；一贯的"
      }
    ],
    "diff": "stable 侧重“不易改变”；steady 侧重“平稳持续”；firm 侧重“坚固/态度坚定”；consistent 侧重“前后一致”。",
    "ex": "a stable economy / a steady pace / a firm belief / consistent results"
  },
  {
    "s": [
      {
        "w": "start",
        "pos": "v./n.",
        "cn": "开始；启动"
      },
      {
        "w": "begin",
        "pos": "v.",
        "cn": "开始（泛）"
      },
      {
        "w": "launch",
        "pos": "v./n.",
        "cn": "发起；推出（产品/活动）"
      },
      {
        "w": "initiate",
        "pos": "v.",
        "cn": "发起；创始"
      }
    ],
    "diff": "start 最通用，含“启动”；begin 侧重“开始”；launch 侧重“推出（产品/运动）”；initiate 较正式，指“发起/创始”。",
    "ex": "start the engine / begin the class / launch a product / initiate a project"
  },
  {
    "s": [
      {
        "w": "stay",
        "pos": "v./n.",
        "cn": "停留；保持"
      },
      {
        "w": "remain",
        "pos": "v.",
        "cn": "仍然；剩下"
      },
      {
        "w": "last",
        "pos": "v.",
        "cn": "持续"
      },
      {
        "w": "persist",
        "pos": "v.",
        "cn": "持续；坚持"
      }
    ],
    "diff": "stay 侧重“停留某处/保持某状态”；remain 较正式，指“仍然是/剩下”；last 侧重“持续一段时间”；persist 侧重“顽固地持续”。",
    "ex": "stay at home / remain silent / the meeting lasted / the problem persists"
  },
  {
    "s": [
      {
        "w": "stop",
        "pos": "v./n.",
        "cn": "停止（泛）"
      },
      {
        "w": "cease",
        "pos": "v.",
        "cn": "停止（正式）"
      },
      {
        "w": "halt",
        "pos": "v./n.",
        "cn": "中止；暂停"
      },
      {
        "w": "quit",
        "pos": "v.",
        "cn": "放弃；退出"
      }
    ],
    "diff": "stop 最通用；cease 较正式；halt 侧重“使行进/活动中止”；quit 侧重“主动放弃/退出”。",
    "ex": "stop talking / cease fire / halt the march / quit smoking"
  },
  {
    "s": [
      {
        "w": "strange",
        "pos": "adj.",
        "cn": "奇怪的（泛）"
      },
      {
        "w": "odd",
        "pos": "adj.",
        "cn": "古怪的；奇数的"
      },
      {
        "w": "peculiar",
        "pos": "adj.",
        "cn": "奇特的；独有的"
      },
      {
        "w": "weird",
        "pos": "adj.",
        "cn": "（口语）怪异的"
      }
    ],
    "diff": "strange 最通用；odd 兼指“古怪”与“奇数”；peculiar 兼指“奇特”与“特有的”；weird 更口语，含“诡异”意味。",
    "ex": "a strange noise / an odd habit / a peculiar smell / a weird dream"
  },
  {
    "s": [
      {
        "w": "strong",
        "pos": "adj.",
        "cn": "强壮的（泛）"
      },
      {
        "w": "powerful",
        "pos": "adj.",
        "cn": "强有力的（影响力）"
      },
      {
        "w": "sturdy",
        "pos": "adj.",
        "cn": "结实的（结构）"
      },
      {
        "w": "robust",
        "pos": "adj.",
        "cn": "强健的；稳固的"
      }
    ],
    "diff": "strong 最通用；powerful 侧重“有力量/影响力”；sturdy 侧重“结构结实”；robust 兼指“身体强健”与“体系稳固”。",
    "ex": "strong muscles / a powerful speech / a sturdy table / a robust economy"
  },
  {
    "s": [
      {
        "w": "struggle",
        "pos": "v./n.",
        "cn": "挣扎；奋斗"
      },
      {
        "w": "fight",
        "pos": "v./n.",
        "cn": "战斗；争斗"
      },
      {
        "w": "strive",
        "pos": "v.",
        "cn": "努力；奋斗（正式）"
      },
      {
        "w": "endeavor",
        "pos": "v./n.",
        "cn": "（正式）努力"
      }
    ],
    "diff": "struggle 侧重“艰难挣扎”；fight 侧重“战斗/对抗”；strive 较正式，指“为达到目标而努力”；endeavor 极正式。",
    "ex": "struggle with debt / fight for freedom / strive for excellence / endeavor to improve"
  },
  {
    "s": [
      {
        "w": "study",
        "pos": "v./n.",
        "cn": "学习；研究"
      },
      {
        "w": "learn",
        "pos": "v.",
        "cn": "学会；得知"
      },
      {
        "w": "research",
        "pos": "v./n.",
        "cn": "研究（学术）"
      },
      {
        "w": "investigate",
        "pos": "v.",
        "cn": "调查"
      }
    ],
    "diff": "study 侧重“系统学习/研究”；learn 侧重“学到手/得知”；research 侧重“学术研究”；investigate 侧重“调查真相”。",
    "ex": "study history / learn English / research the topic / investigate the case"
  },
  {
    "s": [
      {
        "w": "submit",
        "pos": "v.",
        "cn": "提交；屈服"
      },
      {
        "w": "yield",
        "pos": "v./n.",
        "cn": "屈服；产生（收益）"
      },
      {
        "w": "surrender",
        "pos": "v./n.",
        "cn": "投降；放弃"
      },
      {
        "w": "concede",
        "pos": "v.",
        "cn": "承认；让步"
      }
    ],
    "diff": "submit 兼指“提交（文件）”与“屈服”；yield 兼指“屈服”与“产出”；surrender 侧重“投降/放弃”；concede 侧重“（被迫）承认/让出”。",
    "ex": "submit a report / yield to pressure / surrender to the enemy / concede defeat"
  },
  {
    "s": [
      {
        "w": "succeed",
        "pos": "v.",
        "cn": "成功；继任"
      },
      {
        "w": "prosper",
        "pos": "v.",
        "cn": "兴旺；发达"
      },
      {
        "w": "thrive",
        "pos": "v.",
        "cn": "茁壮成长；兴旺"
      },
      {
        "w": "flourish",
        "pos": "v.",
        "cn": "繁荣；茂盛"
      }
    ],
    "diff": "succeed 最通用；prosper 侧重“经济上成功”；thrive 侧重“健壮成长”；flourish 侧重“生长旺盛/事业顺利”。",
    "ex": "succeed in business / the business prospered / plants thrive / the arts flourished"
  },
  {
    "s": [
      {
        "w": "sudden",
        "pos": "adj.",
        "cn": "突然的"
      },
      {
        "w": "abrupt",
        "pos": "adj.",
        "cn": "突然的；唐突的"
      },
      {
        "w": "unexpected",
        "pos": "adj.",
        "cn": "出乎意料的"
      },
      {
        "w": "hasty",
        "pos": "adj.",
        "cn": "仓促的"
      }
    ],
    "diff": "sudden 最通用；abrupt 兼指“突然”与“态度生硬”；unexpected 侧重“预料之外”；hasty 侧重“匆忙草率”。",
    "ex": "a sudden change / an abrupt end / an unexpected guest / a hasty decision"
  },
  {
    "s": [
      {
        "w": "suffer",
        "pos": "v.",
        "cn": "遭受（痛苦/损失）"
      },
      {
        "w": "endure",
        "pos": "v.",
        "cn": "忍受；持久"
      },
      {
        "w": "tolerate",
        "pos": "v.",
        "cn": "容忍"
      },
      {
        "w": "bear",
        "pos": "v.",
        "cn": "承受；忍受"
      }
    ],
    "diff": "suffer 侧重“受苦（被动）”；endure 侧重“在困难中长时间忍受”；tolerate 侧重“容忍（不同意见/行为）”；bear 兼指“承受/忍受”。",
    "ex": "suffer from illness / endure hardship / tolerate differences / bear the pain"
  },
  {
    "s": [
      {
        "w": "sufficient",
        "pos": "adj.",
        "cn": "充足的"
      },
      {
        "w": "adequate",
        "pos": "adj.",
        "cn": "足够的（勉强够）"
      },
      {
        "w": "enough",
        "pos": "det./adv.",
        "cn": "足够的（口语）"
      },
      {
        "w": "ample",
        "pos": "adj.",
        "cn": "充足的；有余的"
      }
    ],
    "diff": "sufficient 较正式；adequate 侧重“刚好够用”；enough 最口语；ample 侧重“足够且有余”。",
    "ex": "sufficient evidence / adequate food / enough time / ample space"
  },
  {
    "s": [
      {
        "w": "suggest",
        "pos": "v.",
        "cn": "建议（委婉）"
      },
      {
        "w": "propose",
        "pos": "v.",
        "cn": "提议（正式）"
      },
      {
        "w": "recommend",
        "pos": "v.",
        "cn": "推荐；建议"
      },
      {
        "w": "advise",
        "pos": "v.",
        "cn": "劝告；建议"
      }
    ],
    "diff": "suggest 最委婉；propose 较正式，多指“提出方案”；recommend 侧重“基于经验的推荐”；advise 侧重“给出专业劝告”。",
    "ex": "suggest a break / propose a plan / recommend a book / advise caution"
  },
  {
    "s": [
      {
        "w": "supply",
        "pos": "v./n.",
        "cn": "供应（数量）"
      },
      {
        "w": "provide",
        "pos": "v.",
        "cn": "提供（所需）"
      },
      {
        "w": "offer",
        "pos": "v./n.",
        "cn": "主动提出"
      },
      {
        "w": "furnish",
        "pos": "v.",
        "cn": "提供；布置"
      }
    ],
    "diff": "supply 侧重“按需求量供应”；provide 最通用；offer 侧重“主动提供”；furnish 兼指“提供（信息/装备）”与“布置家具”。",
    "ex": "supply goods / provide support / offer help / furnish details"
  },
  {
    "s": [
      {
        "w": "suppose",
        "pos": "v.",
        "cn": "假定；认为"
      },
      {
        "w": "assume",
        "pos": "v.",
        "cn": "假定；承担"
      },
      {
        "w": "presume",
        "pos": "v.",
        "cn": "推测；擅自"
      },
      {
        "w": "guess",
        "pos": "v./n.",
        "cn": "猜测"
      }
    ],
    "diff": "suppose 最通用；assume 侧重“未经证实地假定”；presume 兼指“推测”与“擅自（做）”；guess 侧重“猜”。",
    "ex": "suppose it rains / assume the worst / presume his guilt / guess the answer"
  },
  {
    "s": [
      {
        "w": "sure",
        "pos": "adj.",
        "cn": "确信的；肯定的"
      },
      {
        "w": "certain",
        "pos": "adj.",
        "cn": "确定的"
      },
      {
        "w": "confident",
        "pos": "adj.",
        "cn": "自信的；有把握的"
      },
      {
        "w": "positive",
        "pos": "adj.",
        "cn": "确定的；积极的"
      }
    ],
    "diff": "sure 最口语；certain 较正式；confident 侧重“自信”；positive 侧重“明确肯定”。",
    "ex": "sure of success / certain about the time / confident of victory / positive that…"
  },
  {
    "s": [
      {
        "w": "surprise",
        "pos": "n./v.",
        "cn": "使惊讶；惊讶"
      },
      {
        "w": "astonish",
        "pos": "v.",
        "cn": "使大为惊讶"
      },
      {
        "w": "astound",
        "pos": "v.",
        "cn": "使极度震惊"
      },
      {
        "w": "amaze",
        "pos": "v.",
        "cn": "使惊奇"
      }
    ],
    "diff": "surprise 最通用；astonish 程度更强；astound 语气最强，指“极度震惊”；amaze 侧重“令人惊叹”。",
    "ex": "surprise me / astonish the audience / astound the world / amaze the crowd"
  },
  {
    "s": [
      {
        "w": "surround",
        "pos": "v.",
        "cn": "包围；围绕"
      },
      {
        "w": "enclose",
        "pos": "v.",
        "cn": "围住；（信中）附上"
      },
      {
        "w": "encircle",
        "pos": "v.",
        "cn": "环绕；包围"
      },
      {
        "w": "envelop",
        "pos": "v.",
        "cn": "包住；笼罩"
      }
    ],
    "diff": "surround 最通用；enclose 兼指“围住”与“附上”；encircle 侧重“环绕一周”；envelop 侧重“完全包住/笼罩”。",
    "ex": "surround the house / enclose the garden / encircle the lake / envelop in fog"
  },
  {
    "s": [
      {
        "w": "survive",
        "pos": "v.",
        "cn": "幸存；比…活得长"
      },
      {
        "w": "outlive",
        "pos": "v.",
        "cn": "比…活得长"
      },
      {
        "w": "endure",
        "pos": "v.",
        "cn": "持续；忍受"
      },
      {
        "w": "last",
        "pos": "v.",
        "cn": "持续"
      }
    ],
    "diff": "survive 兼指“幸存”与“比…活得长”；outlive 专指“比…活得长”；endure 侧重“持久/忍受”；last 侧重“持续一段时间”。",
    "ex": "survive the crash / outlive his wife / endure for centuries / the meeting lasted"
  },
  {
    "s": [
      {
        "w": "suspect",
        "pos": "v./n.",
        "cn": "怀疑（猜想）"
      },
      {
        "w": "doubt",
        "pos": "v./n.",
        "cn": "怀疑（不信）"
      },
      {
        "w": "distrust",
        "pos": "v./n.",
        "cn": "不信任"
      },
      {
        "w": "question",
        "pos": "v.",
        "cn": "质疑"
      }
    ],
    "diff": "suspect 侧重“觉得可能是”；doubt 侧重“认为不真”；distrust 侧重“不信任”；question 侧重“质疑正确性”。",
    "ex": "suspect a lie / doubt his word / distrust the media / question the result"
  },
  {
    "s": [
      {
        "w": "take",
        "pos": "v.",
        "cn": "拿；取；花费"
      },
      {
        "w": "bring",
        "pos": "v.",
        "cn": "带来"
      },
      {
        "w": "fetch",
        "pos": "v.",
        "cn": "去取来"
      },
      {
        "w": "carry",
        "pos": "v.",
        "cn": "搬运；携带"
      },
      {
        "w": "seize",
        "pos": "v.",
        "cn": "抓住；夺取"
      }
    ],
    "diff": "take 侧重“拿走”；bring 侧重“带来（朝向说话人）”；fetch 侧重“去取了再回来”；carry 侧重“携带/搬运”；seize 侧重“突然抓住”。",
    "ex": "take it away / bring me water / fetch the doctor / carry a bag / seize the chance"
  },
  {
    "s": [
      {
        "w": "talk",
        "pos": "v./n.",
        "cn": "谈话"
      },
      {
        "w": "converse",
        "pos": "v.",
        "cn": "（正式）交谈"
      },
      {
        "w": "chat",
        "pos": "v./n.",
        "cn": "闲聊"
      },
      {
        "w": "negotiate",
        "pos": "v.",
        "cn": "谈判"
      },
      {
        "w": "discuss",
        "pos": "v.",
        "cn": "讨论"
      },
      {
        "w": "debate",
        "pos": "v./n.",
        "cn": "辩论"
      },
      {
        "w": "argue",
        "pos": "v.",
        "cn": "争论；主张"
      },
      {
        "w": "quarrel",
        "pos": "v./n.",
        "cn": "争吵"
      },
      {
        "w": "whisper",
        "pos": "v./n.",
        "cn": "低语"
      }
    ],
    "diff": "talk 最通用；converse 书面；chat 最随意；negotiate 侧重“谈条件”；discuss 中性、友好；debate 正式、有正反双方；argue 可指争论也可指“主张”；quarrel 多指人际关系中的争吵；whisper 指“小声说”。",
    "ex": "talk with a friend / converse politely / chat online / negotiate a deal / discuss the plan / debate the issue / argue with him / quarrel about money / whisper to her"
  },
  {
    "s": [
      {
        "w": "taste",
        "pos": "n./v.",
        "cn": "味道；品尝"
      },
      {
        "w": "flavor",
        "pos": "n./v.",
        "cn": "风味；给…调味"
      },
      {
        "w": "savor",
        "pos": "v.",
        "cn": "细细品味；欣赏"
      }
    ],
    "diff": "taste 最通用；flavor 侧重“（食物）特有的风味”；savor 侧重“慢慢享受（味道/经历）”。",
    "ex": "a sweet taste / a spicy flavor / savor the moment"
  },
  {
    "s": [
      {
        "w": "teach",
        "pos": "v.",
        "cn": "教授（泛）"
      },
      {
        "w": "educate",
        "pos": "v.",
        "cn": "教育（较正式）"
      },
      {
        "w": "train",
        "pos": "v./n.",
        "cn": "训练（技能）"
      },
      {
        "w": "instruct",
        "pos": "v.",
        "cn": "（正式）指导；教授"
      }
    ],
    "diff": "teach 最通用；educate 侧重“全面教育”；train 侧重“技能训练”；instruct 较正式，指“教授/指示”。",
    "ex": "teach English / educate children / train workers / instruct the students"
  },
  {
    "s": [
      {
        "w": "tend",
        "pos": "v.",
        "cn": "倾向；照料"
      },
      {
        "w": "incline",
        "pos": "v./n.",
        "cn": "倾向；倾斜"
      },
      {
        "w": "lean",
        "pos": "v.",
        "cn": "倾向；倚靠"
      },
      {
        "w": "incline",
        "pos": "v.",
        "cn": "倾向"
      }
    ],
    "diff": "tend to 侧重“有…的倾向”；incline to 较正式，指“倾向于（意见）”；lean toward 侧重“倾向（立场/选择）”。",
    "ex": "tend to forget / incline to agree / lean toward the plan"
  },
  {
    "s": [
      {
        "w": "think",
        "pos": "v.",
        "cn": "认为；思考"
      },
      {
        "w": "consider",
        "pos": "v.",
        "cn": "考虑；认为"
      },
      {
        "w": "believe",
        "pos": "v.",
        "cn": "相信；认为"
      },
      {
        "w": "suppose",
        "pos": "v.",
        "cn": "猜想；认为"
      },
      {
        "w": "reckon",
        "pos": "v.",
        "cn": "（口语）估计；认为"
      }
    ],
    "diff": "think 最通用；consider 侧重“经过思考后认为”；believe 侧重“相信为真”；suppose 侧重“假定/猜想”；reckon 更口语。",
    "ex": "I think so / consider it done / believe in you / I suppose so / I reckon"
  },
  {
    "s": [
      {
        "w": "throw",
        "pos": "v.",
        "cn": "扔（泛）"
      },
      {
        "w": "toss",
        "pos": "v./n.",
        "cn": "轻抛；辗转"
      },
      {
        "w": "hurl",
        "pos": "v.",
        "cn": "猛投"
      },
      {
        "w": "fling",
        "pos": "v./n.",
        "cn": "用力扔"
      },
      {
        "w": "pitch",
        "pos": "v./n.",
        "cn": "投掷（棒球）"
      }
    ],
    "diff": "throw 最通用；toss 侧重“轻抛/随手扔”；hurl 侧重“猛力投掷”；fling 侧重“情绪激动地扔”；pitch 多用于棒球。",
    "ex": "throw the ball / toss a coin / hurl a stone / fling the door open / pitch a ball"
  },
  {
    "s": [
      {
        "w": "tidy",
        "pos": "adj./v.",
        "cn": "整洁的；整理"
      },
      {
        "w": "neat",
        "pos": "adj.",
        "cn": "整洁的；有条理的"
      },
      {
        "w": "orderly",
        "pos": "adj.",
        "cn": "整齐的；有秩序的"
      },
      {
        "w": "trim",
        "pos": "adj./v.",
        "cn": "整洁的；修剪"
      }
    ],
    "diff": "tidy 最通用；neat 侧重“干净整齐且有条理”；orderly 侧重“秩序井然”；trim 侧重“（外形）整洁”。",
    "ex": "a tidy room / a neat desk / an orderly queue / a trim figure"
  },
  {
    "s": [
      {
        "w": "tired",
        "pos": "adj.",
        "cn": "疲倦的（泛）"
      },
      {
        "w": "exhausted",
        "pos": "adj.",
        "cn": "精疲力竭的"
      },
      {
        "w": "weary",
        "pos": "adj.",
        "cn": "疲惫的（含厌倦）"
      },
      {
        "w": "fatigued",
        "pos": "adj.",
        "cn": "（正式）疲劳的"
      }
    ],
    "diff": "tired 最通用；exhausted 程度最强；weary 兼含“厌倦”；fatigued 较正式/医学用语。",
    "ex": "tired today / exhausted after work / weary of arguing / fatigued muscles"
  },
  {
    "s": [
      {
        "w": "tolerate",
        "pos": "v.",
        "cn": "容忍（不同意见/行为）"
      },
      {
        "w": "endure",
        "pos": "v.",
        "cn": "忍受（痛苦）"
      },
      {
        "w": "bear",
        "pos": "v.",
        "cn": "承受；忍受"
      },
      {
        "w": "stand",
        "pos": "v.",
        "cn": "忍受（口语，多用于否定）"
      }
    ],
    "diff": "tolerate 侧重“容忍（不干涉）”；endure 侧重“长时间忍耐”；bear 兼指“承受/忍受”；stand 多用于否定句（can’t stand）。",
    "ex": "tolerate differences / endure hardship / bear the pain / can’t stand it"
  },
  {
    "s": [
      {
        "w": "too",
        "pos": "adv.",
        "cn": "也；太"
      },
      {
        "w": "also",
        "pos": "adv.",
        "cn": "也（较正式）"
      },
      {
        "w": "either",
        "pos": "adv.",
        "cn": "也（否定句）"
      },
      {
        "w": "as well",
        "pos": "adv.",
        "cn": "也（口语）"
      }
    ],
    "diff": "too 多用于肯定句末；also 多用于句中；either 用于否定句末；as well 更口语。",
    "ex": "me too / I also think so / I don’t either / come as well"
  },
  {
    "s": [
      {
        "w": "treat",
        "pos": "v./n.",
        "cn": "对待；治疗；款待"
      },
      {
        "w": "cure",
        "pos": "v./n.",
        "cn": "治愈"
      },
      {
        "w": "heal",
        "pos": "v.",
        "cn": "使愈合"
      },
      {
        "w": "remedy",
        "pos": "v./n.",
        "cn": "补救；治疗"
      }
    ],
    "diff": "treat 侧重“治疗过程/对待”；cure 侧重“治好”；heal 侧重“使（伤口）愈合”；remedy 兼指“补救（问题）”与“治疗”。",
    "ex": "treat a patient / cure the disease / heal the wound / remedy the situation"
  },
  {
    "s": [
      {
        "w": "tremble",
        "pos": "v.",
        "cn": "（因恐惧/寒冷）颤抖"
      },
      {
        "w": "shiver",
        "pos": "v./n.",
        "cn": "（因寒冷）哆嗦"
      },
      {
        "w": "shudder",
        "pos": "v./n.",
        "cn": "（因恐惧/厌恶）战栗"
      },
      {
        "w": "quake",
        "pos": "v.",
        "cn": "（大地）震动；（人）发抖"
      }
    ],
    "diff": "tremble 侧重“抖动（情绪/虚弱）”；shiver 多因寒冷；shudder 多因恐惧/厌恶；quake 多用于“地震/强震”。",
    "ex": "tremble with fear / shiver in the cold / shudder at the thought / the earth quaked"
  },
  {
    "s": [
      {
        "w": "trip",
        "pos": "n./v.",
        "cn": "旅行；绊倒"
      },
      {
        "w": "journey",
        "pos": "n.",
        "cn": "旅程（较长）"
      },
      {
        "w": "voyage",
        "pos": "n.",
        "cn": "航行"
      },
      {
        "w": "tour",
        "pos": "n./v.",
        "cn": "巡回；游览"
      }
    ],
    "diff": "trip 多指短程往返；journey 多指较长路程；voyage 专指海上/太空航行；tour 侧重“周游/巡回”。",
    "ex": "a business trip / a long journey / a sea voyage / a city tour"
  },
  {
    "s": [
      {
        "w": "true",
        "pos": "adj.",
        "cn": "真实的（泛）"
      },
      {
        "w": "real",
        "pos": "adj.",
        "cn": "真实的（非虚构）"
      },
      {
        "w": "genuine",
        "pos": "adj.",
        "cn": "真正的（非伪造）；真诚的"
      },
      {
        "w": "authentic",
        "pos": "adj.",
        "cn": "真品的；可靠的"
      }
    ],
    "diff": "true 最通用，也可指“忠实的”；real 侧重“真实存在（非想象）”；genuine 兼指“非伪造”与“情感真诚”；authentic 侧重“来源可靠、非仿制”。",
    "ex": "a true story / real life / genuine leather / authentic documents"
  },
  {
    "s": [
      {
        "w": "try",
        "pos": "v./n.",
        "cn": "尝试（泛）"
      },
      {
        "w": "attempt",
        "pos": "v./n.",
        "cn": "尝试（较正式）"
      },
      {
        "w": "endeavor",
        "pos": "v./n.",
        "cn": "（正式）努力"
      },
      {
        "w": "strive",
        "pos": "v.",
        "cn": "努力；奋斗"
      }
    ],
    "diff": "try 最通用；attempt 较正式，多指“一次具体尝试”；endeavor 极正式，指“作出努力”；strive 侧重“为目标奋斗”。",
    "ex": "try again / attempt to climb / endeavor to improve / strive for success"
  },
  {
    "s": [
      {
        "w": "understand",
        "pos": "v.",
        "cn": "理解（泛）"
      },
      {
        "w": "comprehend",
        "pos": "v.",
        "cn": "（正式）理解；领悟"
      },
      {
        "w": "grasp",
        "pos": "v./n.",
        "cn": "掌握；理解（要点）"
      },
      {
        "w": "perceive",
        "pos": "v.",
        "cn": "察觉；理解"
      }
    ],
    "diff": "understand 最通用；comprehend 较正式，指“完全理解”；grasp 侧重“抓住要点”；perceive 侧重“感知/认识”。",
    "ex": "understand the rule / comprehend the theory / grasp the concept / perceive the meaning"
  },
  {
    "s": [
      {
        "w": "unusual",
        "pos": "adj.",
        "cn": "不寻常的"
      },
      {
        "w": "rare",
        "pos": "adj.",
        "cn": "稀有的"
      },
      {
        "w": "extraordinary",
        "pos": "adj.",
        "cn": "非凡的；异常的"
      },
      {
        "w": "exceptional",
        "pos": "adj.",
        "cn": "例外的；杰出的"
      }
    ],
    "diff": "unusual 最通用；rare 侧重“不常出现”；extraordinary 侧重“超出常规/非凡”；exceptional 兼指“例外”与“杰出”。",
    "ex": "an unusual name / a rare bird / extraordinary talent / exceptional circumstances"
  },
  {
    "s": [
      {
        "w": "urge",
        "pos": "v./n.",
        "cn": "敦促；强烈愿望"
      },
      {
        "w": "persuade",
        "pos": "v.",
        "cn": "说服"
      },
      {
        "w": "advise",
        "pos": "v.",
        "cn": "劝告"
      },
      {
        "w": "prompt",
        "pos": "v./adj.",
        "cn": "促使；迅速的"
      }
    ],
    "diff": "urge 侧重“强烈建议/敦促”；persuade 侧重“说服对方去做”；advise 侧重“给出建议”；prompt 侧重“促使（某事发生）”。",
    "ex": "urge caution / persuade him to go / advise rest / prompt a response"
  },
  {
    "s": [
      {
        "w": "use",
        "pos": "v./n.",
        "cn": "使用（泛）"
      },
      {
        "w": "employ",
        "pos": "v.",
        "cn": "采用（方法）；雇用"
      },
      {
        "w": "utilize",
        "pos": "v.",
        "cn": "（正式）利用"
      },
      {
        "w": "apply",
        "pos": "v.",
        "cn": "应用；申请"
      }
    ],
    "diff": "use 最通用；employ 兼指“采用（方法）”与“雇用”；utilize 极正式，指“有效利用”；apply 侧重“应用（理论）/申请”。",
    "ex": "use a tool / employ a method / utilize resources / apply the theory"
  },
  {
    "s": [
      {
        "w": "usual",
        "pos": "adj.",
        "cn": "通常的；惯常的"
      },
      {
        "w": "ordinary",
        "pos": "adj.",
        "cn": "平凡的；普通的"
      },
      {
        "w": "common",
        "pos": "adj.",
        "cn": "常见的；普通的"
      },
      {
        "w": "normal",
        "pos": "adj.",
        "cn": "正常的"
      },
      {
        "w": "regular",
        "pos": "adj.",
        "cn": "定期的；普通的"
      }
    ],
    "diff": "usual 侧重“按惯例的”；ordinary 侧重“无特别之处”；common 侧重“发生频率高”；normal 侧重“符合标准/正常”；regular 侧重“有规律/常规”。",
    "ex": "as usual / an ordinary day / a common mistake / normal behavior / a regular customer"
  },
  {
    "s": [
      {
        "w": "vague",
        "pos": "adj.",
        "cn": "含糊的"
      },
      {
        "w": "ambiguous",
        "pos": "adj.",
        "cn": "模棱两可的"
      },
      {
        "w": "obscure",
        "pos": "adj.",
        "cn": "晦涩难懂的"
      },
      {
        "w": "unclear",
        "pos": "adj.",
        "cn": "不清楚的"
      }
    ],
    "diff": "vague 侧重“表述笼统”；ambiguous 侧重“有多种解释”；obscure 侧重“生僻/难懂”；unclear 最通用，指“不清楚”。",
    "ex": "a vague idea / an ambiguous answer / an obscure term / an unclear reason"
  },
  {
    "s": [
      {
        "w": "vanish",
        "pos": "v.",
        "cn": "突然消失"
      },
      {
        "w": "disappear",
        "pos": "v.",
        "cn": "消失（泛）"
      },
      {
        "w": "fade",
        "pos": "v.",
        "cn": "逐渐消退"
      },
      {
        "w": "evaporate",
        "pos": "v.",
        "cn": "蒸发；消失"
      }
    ],
    "diff": "vanish 强调“突然消失”；disappear 最通用；fade 强调“逐渐变淡”；evaporate 侧重“像水一样蒸发消失”。",
    "ex": "vanish into thin air / disappear from view / colors fade / hope evaporated"
  },
  {
    "s": [
      {
        "w": "very",
        "pos": "adv./adj.",
        "cn": "非常；恰好的"
      },
      {
        "w": "quite",
        "pos": "adv.",
        "cn": "相当；完全"
      },
      {
        "w": "rather",
        "pos": "adv.",
        "cn": "相当；（英）有点儿"
      },
      {
        "w": "fairly",
        "pos": "adv.",
        "cn": "相当；还算"
      }
    ],
    "diff": "very 修饰形容词/副词；quite 语气略强于 fairly，可指“完全”；rather 含“出乎意料/有点”的意味；fairly 语气最弱。",
    "ex": "very good / quite nice / rather odd / fairly easy"
  },
  {
    "s": [
      {
        "w": "view",
        "pos": "n./v.",
        "cn": "观点；观看"
      },
      {
        "w": "opinion",
        "pos": "n.",
        "cn": "意见"
      },
      {
        "w": "belief",
        "pos": "n.",
        "cn": "信念"
      },
      {
        "w": "perspective",
        "pos": "n.",
        "cn": "视角；观点（较系统）"
      }
    ],
    "diff": "view 侧重“较系统的看法”；opinion 最通用；belief 侧重“内心相信为真的东西”；perspective 侧重“看待问题的角度”。",
    "ex": "in my view / in my opinion / a strong belief / from a new perspective"
  },
  {
    "s": [
      {
        "w": "wake",
        "pos": "v./n.",
        "cn": "醒来；唤醒"
      },
      {
        "w": "awake",
        "pos": "adj./v.",
        "cn": "醒着的；醒来"
      },
      {
        "w": "waken",
        "pos": "v.",
        "cn": "（书面）唤醒"
      },
      {
        "w": "awaken",
        "pos": "v.",
        "cn": "（正式）唤醒；使觉悟"
      }
    ],
    "diff": "wake 最通用，常与 up 连用；awake 多作形容词“醒着的”；waken 较书面；awaken 侧重“唤起/使觉悟”。",
    "ex": "wake up / stay awake / waken the child / awaken interest"
  },
  {
    "s": [
      {
        "w": "want",
        "pos": "v./n.",
        "cn": "想要；缺乏"
      },
      {
        "w": "wish",
        "pos": "v./n.",
        "cn": "希望（难实现）"
      },
      {
        "w": "desire",
        "pos": "v./n.",
        "cn": "渴望（较强烈/正式）"
      },
      {
        "w": "long",
        "pos": "v.",
        "cn": "渴望（long for）"
      }
    ],
    "diff": "want 最通用；wish 多指“愿望（未必能实现）”；desire 较正式，指“强烈渴望”；long for 侧重“深切期盼”。",
    "ex": "want a coffee / wish you were here / desire success / long for home"
  },
  {
    "s": [
      {
        "w": "warn",
        "pos": "v.",
        "cn": "警告（提醒危险）"
      },
      {
        "w": "caution",
        "pos": "v./n.",
        "cn": "告诫；谨慎"
      },
      {
        "w": "alert",
        "pos": "v./n.",
        "cn": "使警觉；警报"
      },
      {
        "w": "remind",
        "pos": "v.",
        "cn": "提醒（想起）"
      }
    ],
    "diff": "warn 侧重“警告危险”；caution 兼指“告诫”与“谨慎”；alert 侧重“使警觉/预警”；remind 侧重“使想起”。",
    "ex": "warn of danger / caution against risk / alert the police / remind me later"
  },
  {
    "s": [
      {
        "w": "waste",
        "pos": "v./n./adj.",
        "cn": "浪费；废物"
      },
      {
        "w": "squander",
        "pos": "v.",
        "cn": "挥霍（金钱/机会）"
      },
      {
        "w": "misuse",
        "pos": "v./n.",
        "cn": "滥用；误用"
      }
    ],
    "diff": "waste 最通用；squander 侧重“挥霍（机会/金钱）”；misuse 侧重“不当使用”。",
    "ex": "waste time / squander an opportunity / misuse public funds"
  },
  {
    "s": [
      {
        "w": "watch",
        "pos": "v./n.",
        "cn": "观看（持续）"
      },
      {
        "w": "observe",
        "pos": "v.",
        "cn": "观察（细致）"
      },
      {
        "w": "gaze",
        "pos": "v./n.",
        "cn": "凝视（出神）"
      },
      {
        "w": "stare",
        "pos": "v./n.",
        "cn": "盯着看（无礼）"
      },
      {
        "w": "glance",
        "pos": "v./n.",
        "cn": "瞥一眼"
      },
      {
        "w": "glimpse",
        "pos": "v./n.",
        "cn": "一瞥（被动看到）"
      }
    ],
    "diff": "watch 侧重“持续观看动态”；observe 侧重“细致观察/遵守”；gaze 指出神地注视；stare 指长时间盯着（常不礼貌）；glance 指主动快速看一眼；glimpse 指被动看到一眼。",
    "ex": "watch TV / observe the birds / gaze at the stars / stare at him / glance at the watch / catch a glimpse"
  },
  {
    "s": [
      {
        "w": "weak",
        "pos": "adj.",
        "cn": "虚弱的（泛）"
      },
      {
        "w": "feeble",
        "pos": "adj.",
        "cn": "虚弱的（年老/生病）"
      },
      {
        "w": "frail",
        "pos": "adj.",
        "cn": "虚弱的（身体）"
      },
      {
        "w": "fragile",
        "pos": "adj.",
        "cn": "脆弱的（易碎）"
      }
    ],
    "diff": "weak 最通用；feeble 多指“年老/生病而虚弱”；frail 侧重“身体单薄”；fragile 侧重“易损坏”。",
    "ex": "a weak voice / a feeble old man / a frail body / fragile glass"
  },
  {
    "s": [
      {
        "w": "wealthy",
        "pos": "adj.",
        "cn": "富裕的"
      },
      {
        "w": "rich",
        "pos": "adj.",
        "cn": "富有的（泛）"
      },
      {
        "w": "affluent",
        "pos": "adj.",
        "cn": "（社会层面）富裕的"
      },
      {
        "w": "prosperous",
        "pos": "adj.",
        "cn": "繁荣的"
      }
    ],
    "diff": "wealthy 较正式；rich 最通用；affluent 多形容“社会/群体富裕”；prosperous 侧重“兴旺发达”。",
    "ex": "a wealthy family / a rich man / an affluent society / a prosperous country"
  },
  {
    "s": [
      {
        "w": "wear",
        "pos": "v./n.",
        "cn": "穿着；磨损"
      },
      {
        "w": "put on",
        "pos": "v.",
        "cn": "穿上（动作）"
      },
      {
        "w": "dress",
        "pos": "v./n.",
        "cn": "给…穿衣；穿着"
      },
      {
        "w": "have on",
        "pos": "v.",
        "cn": "穿着（状态）"
      }
    ],
    "diff": "wear 侧重“穿着（状态）”；put on 侧重“穿上（动作）”；dress 侧重“给…穿衣/打扮”；have on 与 wear 相近。",
    "ex": "wear a coat / put on your shoes / dress the child / have a hat on"
  },
  {
    "s": [
      {
        "w": "weird",
        "pos": "adj.",
        "cn": "（口语）怪异的"
      },
      {
        "w": "strange",
        "pos": "adj.",
        "cn": "奇怪的（泛）"
      },
      {
        "w": "odd",
        "pos": "adj.",
        "cn": "古怪的；奇数的"
      },
      {
        "w": "peculiar",
        "pos": "adj.",
        "cn": "奇特的；独有的"
      },
      {
        "w": "queer",
        "pos": "adj.",
        "cn": "奇怪的（较旧用法）"
      }
    ],
    "diff": "weird 更口语，含“诡异”；strange 最通用；odd 兼指“古怪”与“奇数”；peculiar 兼指“奇特”与“特有的”；queer 现多用于特定含义，作“奇怪”时较旧。",
    "ex": "a weird dream / a strange noise / an odd habit / a peculiar smell / a queer feeling"
  },
  {
    "s": [
      {
        "w": "wide",
        "pos": "adj./adv.",
        "cn": "宽的"
      },
      {
        "w": "broad",
        "pos": "adj.",
        "cn": "宽阔的（泛）"
      },
      {
        "w": "vast",
        "pos": "adj.",
        "cn": "广阔的；巨大的"
      },
      {
        "w": "spacious",
        "pos": "adj.",
        "cn": "宽敞的"
      }
    ],
    "diff": "wide 侧重“宽度”；broad 侧重“幅面宽阔”；vast 侧重“面积/范围极大”；spacious 侧重“（室内）宽敞”。",
    "ex": "a wide road / a broad river / a vast desert / a spacious room"
  },
  {
    "s": [
      {
        "w": "win",
        "pos": "v./n.",
        "cn": "赢（比赛/战争）"
      },
      {
        "w": "beat",
        "pos": "v.",
        "cn": "打败（对手）"
      },
      {
        "w": "defeat",
        "pos": "v./n.",
        "cn": "击败"
      },
      {
        "w": "conquer",
        "pos": "v.",
        "cn": "征服；克服"
      },
      {
        "w": "overcome",
        "pos": "v.",
        "cn": "克服（困难/障碍）"
      }
    ],
    "diff": "win 侧重“赢得（比赛/奖品）”；beat 侧重“打败对手”；defeat 较正式，指“击败”；conquer 侧重“征服（领土/民族）”；overcome 侧重“克服（困难/情感）”。",
    "ex": "win the game / beat the rival / defeat the enemy / conquer a country / overcome difficulties"
  },
  {
    "s": [
      {
        "w": "wise",
        "pos": "adj.",
        "cn": "明智的（有智慧）"
      },
      {
        "w": "clever",
        "pos": "adj.",
        "cn": "聪明的（机灵）"
      },
      {
        "w": "smart",
        "pos": "adj.",
        "cn": "聪明的（口语）"
      },
      {
        "w": "intelligent",
        "pos": "adj.",
        "cn": "智力高的"
      },
      {
        "w": "brilliant",
        "pos": "adj.",
        "cn": "卓越的；才华横溢的"
      }
    ],
    "diff": "wise 侧重“因经验而明智”；clever 侧重“反应快”；smart 口语；intelligent 侧重“智力水平”；brilliant 侧重“非凡才智”。",
    "ex": "a wise decision / a clever idea / a smart kid / an intelligent design / a brilliant mind"
  },
  {
    "s": [
      {
        "w": "wish",
        "pos": "v./n.",
        "cn": "希望（难实现）"
      },
      {
        "w": "hope",
        "pos": "v./n.",
        "cn": "希望（可能实现）"
      },
      {
        "w": "expect",
        "pos": "v.",
        "cn": "预期"
      },
      {
        "w": "long",
        "pos": "v.",
        "cn": "渴望"
      }
    ],
    "diff": "wish 多指“愿望（未必实现）”，也可指“祝愿”；hope 侧重“期待可能实现的事”；expect 侧重“预期会发生”；long for 侧重“深切渴望”。",
    "ex": "wish you luck / hope to see you / expect rain / long for peace"
  },
  {
    "s": [
      {
        "w": "wonder",
        "pos": "v./n.",
        "cn": "想知道；惊奇"
      },
      {
        "w": "marvel",
        "pos": "v./n.",
        "cn": "惊叹；奇迹"
      },
      {
        "w": "question",
        "pos": "v.",
        "cn": "质疑"
      }
    ],
    "diff": "wonder 侧重“想知道/感到惊奇”；marvel 侧重“惊叹/称奇”；question 侧重“质疑”。",
    "ex": "I wonder why / marvel at the view / question the claim"
  },
  {
    "s": [
      {
        "w": "work",
        "pos": "v./n.",
        "cn": "工作；运作；作品"
      },
      {
        "w": "labor",
        "pos": "n./v.",
        "cn": "劳动（体力）"
      },
      {
        "w": "toil",
        "pos": "v./n.",
        "cn": "（书面）辛苦劳作"
      },
      {
        "w": "function",
        "pos": "v./n.",
        "cn": "运作；功能"
      }
    ],
    "diff": "work 最通用；labor 侧重“体力劳动”；toil 较书面，强调“辛苦/吃力”；function 侧重“（机器/器官）运转”。",
    "ex": "work hard / manual labor / toil in the fields / the machine functions well"
  },
  {
    "s": [
      {
        "w": "worry",
        "pos": "v./n.",
        "cn": "担心（具体事）"
      },
      {
        "w": "concern",
        "pos": "v./n.",
        "cn": "关切；涉及"
      },
      {
        "w": "anxiety",
        "pos": "n.",
        "cn": "焦虑（心理）"
      },
      {
        "w": "fret",
        "pos": "v.",
        "cn": "（书面）烦恼；焦躁"
      }
    ],
    "diff": "worry 最通用；concern 中性，可指“关注”；anxiety 偏心理层面“焦虑感”；fret 较书面，指“为小事烦恼”。",
    "ex": "worry about money / concern for safety / anxiety disorders / fret over trifles"
  },
  {
    "s": [
      {
        "w": "worth",
        "pos": "adj./n.",
        "cn": "值得的；价值"
      },
      {
        "w": "worthy",
        "pos": "adj.",
        "cn": "值得的；配得上的"
      },
      {
        "w": "worthwhile",
        "pos": "adj.",
        "cn": "值得花时间的"
      },
      {
        "w": "valuable",
        "pos": "adj.",
        "cn": "有价值的；贵重的"
      }
    ],
    "diff": "worth 后接名词或动名词（worth doing）；worthy 后接 of（worthy of praise）；worthwhile 多作定语或表语（a worthwhile job）；valuable 侧重“有价值/贵重”。",
    "ex": "worth trying / worthy of respect / a worthwhile cause / valuable advice"
  },
  {
    "s": [
      {
        "w": "wound",
        "pos": "v./n.",
        "cn": "使受（刀枪）伤"
      },
      {
        "w": "injure",
        "pos": "v.",
        "cn": "使受伤（事故）"
      },
      {
        "w": "hurt",
        "pos": "v.",
        "cn": "使疼痛；伤害"
      },
      {
        "w": "harm",
        "pos": "v./n.",
        "cn": "损害"
      },
      {
        "w": "damage",
        "pos": "v./n.",
        "cn": "损坏（物）"
      }
    ],
    "diff": "wound 专指“刀枪/战争造成创伤”；injure 多指事故造成的伤；hurt 可指身体或情感受伤；harm 泛“损害（身心/利益）”；damage 多用于“损坏物品”。",
    "ex": "wounded in battle / injured in a crash / hurt my leg / harm the environment / damage the car"
  },
  {
    "s": [
      {
        "w": "wrong",
        "pos": "adj./n.",
        "cn": "错误的；错误"
      },
      {
        "w": "incorrect",
        "pos": "adj.",
        "cn": "不正确的"
      },
      {
        "w": "mistaken",
        "pos": "adj.",
        "cn": "弄错的；判断错的"
      },
      {
        "w": "erroneous",
        "pos": "adj.",
        "cn": "（正式）错误的"
      }
    ],
    "diff": "wrong 最通用；incorrect 侧重“不符合事实/规则”；mistaken 侧重“人判断有误”；erroneous 较正式，多修饰“观念/结论”。",
    "ex": "the wrong answer / an incorrect spelling / you are mistaken / an erroneous belief"
  },
  {
    "s": [
      {
        "w": "zeal",
        "pos": "n.",
        "cn": "热情（为理想/事业）"
      },
      {
        "w": "enthusiasm",
        "pos": "n.",
        "cn": "热情（泛）"
      },
      {
        "w": "passion",
        "pos": "n.",
        "cn": "激情；酷爱"
      },
      {
        "w": "fervor",
        "pos": "n.",
        "cn": "（正式）热情；炽热"
      }
    ],
    "diff": "zeal 侧重“为理想/事业的热忱”；enthusiasm 最通用；passion 侧重“强烈的感情/酷爱”；fervor 极书面，含“炽热”。",
    "ex": "religious zeal / enthusiasm for work / a passion for music / patriotic fervor"
  }
]
