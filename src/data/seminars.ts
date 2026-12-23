export const seminars = [
  {
    date: '2026-05-09', session: '',
    zh: {
      title: '投资理财入门研讨会',
      question: '一笔投资跌了 50%，要涨多少才能回本？',
      recap: [
        '第一场从“为什么投资”聊到“如何开始”。我们分享了成立 ACFC 的初衷，希望普通人能互相帮忙，缩小理财信息差。随后，我们从工资和储蓄出发，讨论信用货币、通胀和利率怎样影响日常生活。',
        '从 100 跌到 50，再回到 100，需要上涨 100%。借这道题，我们讨论了亏损与复利，也比较了现金、黄金、房产、股票和指数投资在资产配置中各自的作用。',
      ],
    },
    en: {
      title: 'Introduction to Investing and Personal Finance',
      question: 'If an investment falls 50%, how much must it gain to break even?',
      recap: [
        'We opened with why we started ACFC and how sharing what we learn can make investing more accessible. Starting with paychecks and savings, we explored how money, credit, inflation and interest rates shape everyday decisions.',
        'Going from 100 to 50 and back to 100 takes a 100% gain after the loss. That example led us to compounding and the different roles cash, gold, real estate, stocks and index investing can play in a portfolio.',
      ],
    },
  },
  {
    date: '2026-09-19', session: 'WS26 S0',
    zh: {
      title: '金钱、投资与生活',
      question: '如果每月定投 300 欧元，时间会带来什么变化？',
      recap: [
        '新学期的开场，我们介绍了 ACFC 的研讨会、圆桌会和学期计划。围绕“时代与财富”，大家回顾了四个产业周期，聊了身处不同时代的人对财富机会的感受。',
        '我们从企业盈利、分红与再投资谈起，梳理股票长期回报的来源。随后做了两组演示，一组看每年 2% 的通胀如何改变 20 年后的购买力，另一组看每月定投 300 欧元时复利如何累积。',
      ],
    },
    en: {
      title: 'Money, Investing and Life',
      question: 'What might happen if you invested €300 every month?',
      recap: [
        'We opened the semester with an introduction to ACFC seminars, roundtables and the programme ahead. Looking back at four industrial cycles, we discussed how the era we live in shapes the opportunities we see.',
        'We traced long-term stock returns to company earnings, dividends and reinvestment. Two examples illustrated changes in purchasing power over 20 years at 2% annual inflation and the effects of compounding with monthly investments of €300.',
      ],
    },
  },
  {
    date: '2026-10-31', session: 'WS26 S1',
    zh: {
      title: '货币和经济规则',
      question: '钱为什么值钱？把钱存进银行后，我们持有的是什么？',
      recap: [
        '从存款人与银行之间的债权关系出发，我们追踪一笔支出如何成为另一个人的收入，讨论生产力增长、央行准备金与银行信贷，并比较个人贷款和政府发债这两种借款方式。',
        '我们讨论了通胀的成因、2% 通胀目标，以及通胀对不同人群购买力的影响。布雷顿森林体系帮助我们理解美元的国际地位，日本企业倒闭的案例则让我们看到利率变化如何传导到企业。',
      ],
    },
    en: {
      title: 'Money and the Rules of the Economy',
      question: 'Why does money have value, and what do we own when we make a bank deposit?',
      recap: [
        'Starting with a depositor’s claim on a bank, we followed how one person’s spending becomes someone else’s income. We discussed productivity, central bank reserves and bank credit, then compared personal loans with government borrowing through bonds.',
        'We explored the causes of inflation, the 2% target and how purchasing power changes for different groups. Bretton Woods gave us context for the dollar’s international role, while business failures in Japan illustrated how interest rate changes reach companies.',
      ],
    },
  },
  {
    date: '2026-12-20', session: 'WS26 S2', capacity: 30,
    zh: {
      title: '理财入门与资产配置',
      question: '应急资金、长期投资和保险，怎样放进同一份财务计划？',
      recap: [
        '我们以预留 3 至 6 个月生活费为例，讨论投资期限、风险承受能力和常见的投资心理。接着梳理股票、基金与指数的关系，练习分散配置和再平衡，并对照 10 年、15 年和 20 年的复利测算。',
        '讨论还涉及买卖点差、费用、德国资本收益税（Abgeltungsteuer）与免税额、汇率风险，以及保险背后的大数定律。最后，我们从 AI 时代的职业变化谈到人力资本，比较一个人和两个人共同应对收入中断的能力。',
      ],
    },
    en: {
      title: 'Personal Finance and Asset Allocation',
      question: 'How do emergency savings, long-term investments and insurance fit into one plan?',
      recap: [
        'Using three to six months of living expenses as an example of an emergency fund, we discussed time horizons, risk tolerance and common investing biases. We explored how stocks, funds and indices relate, practised diversification and rebalancing, and compared compounding over 10, 15 and 20 years.',
        'We covered spreads, fees, German capital gains tax (Abgeltungsteuer) and allowances, currency risk and the law of large numbers in insurance. We closed by discussing careers and human capital in the age of AI and comparing how individuals and couples cope with a loss of income.',
      ],
    },
  },
].sort((a, b) => b.date.localeCompare(a.date));

export function seminarUrl(date: string, en: boolean) {
  return `${en ? '/en' : ''}/seminars/${date}/`;
}

export function formatDate(date: string, en: boolean) {
  return new Intl.DateTimeFormat(en ? 'en-GB' : 'zh-CN', {
    dateStyle: 'long', timeZone: 'UTC',
  }).format(new Date(date));
}
