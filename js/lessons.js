// Short explanations used by the Stock Exchange. They explain ideas and never recommend a trade.
export const LESSONS = {
  stock: ['What is a stock?', "A share is a small piece of a company. If the company grows and earns more, other people may pay more for your piece. If it does badly, your piece can lose some or all of its value."],
  market: ["What's a market order?", 'It means "trade now at the going price". You are nearly sure to get the trade, but not an exact price. In real markets a fast-moving stock can fill a little higher or lower than the price you saw.'],
  limit: ["What's a limit order?", 'It means "only trade at this price or better". A buy limit at $50 never pays more than $50. The catch: if the price never gets there, you never get the trade.'],
  spread: ["What are bid and ask?", 'The bid is the most a buyer is offering right now. The ask is the least a seller will take. The gap between them is the spread, and it is a hidden cost of every real trade. We only have closing prices, so this simulator has no spread.'],
  fills: ['How are orders filled here?', "A market order fills at the latest official closing price, shown with its date. A limit order placed before a trading day opens is checked against that day's high and low. If you place it during the day, only that day's close counts, because we can't tell what happened after you pressed the button. There are no fees."],
  cap: ["What's market cap?", 'Share price times the number of shares. It is what the whole company costs at today\'s price. A $20 stock can belong to a bigger company than a $500 stock if it has more shares.'],
  earnings: ['What are earnings?', "Profit: what's left of a company's sales after its costs and taxes. US companies report it every three months. Prices often move a lot on that day, because what matters is how results compare with what people expected."],
  pe: ["What's the P/E ratio?", 'The share price divided by yearly earnings per share. A P/E of 20 means people pay $20 for each $1 of yearly profit. A high one usually means people expect growth. It only makes sense next to similar companies.'],
  dividend: ["What's a dividend?", 'Cash a company pays its shareholders, often every three months. It is never guaranteed, and a company can cut it. The share price usually drops by about the dividend on the day it is set aside.'],
  etf: ["What's an ETF?", 'A fund you buy like a stock. One share holds small pieces of many investments. Some follow a whole index such as the S&P 500. Others follow one narrow idea or use borrowed money, and those can be very risky.'],
  index: ["What's an index?", 'A list of stocks used to measure a market. The S&P 500 follows about 500 large US companies, the Nasdaq Composite leans toward technology, the Dow follows 30 big names, and the Russell 2000 follows smaller companies.'],
  diversify: ["What's diversification?", "Spreading money across different companies and industries, so one bad result can't sink everything. It lowers the risk of one company failing. It doesn't protect you when the whole market falls."],
  volatility: ["What's volatility?", 'How much a price jumps around. A stock that moves 4% a day is more volatile than one that moves 0.5%. High volatility means bigger swings both ways.'],
  risk: ['How do risk and return fit together?', 'Investments that could grow more can usually fall more too. Taking more risk gives you a wider range of outcomes, not a promise of a better one. Any stock can lose money.'],
  paper: ['Is paper trading like the real thing?', "Partly. The prices are real, and so is the arithmetic. But it leaves out taxes, spreads and the feeling of losing your own money, which changes how people decide. Doing well here doesn't mean you would do well with real money."]
};
export const STRATEGY = {
  none: ['No strategy', 'Trades you made without picking a strategy.'],
  long: ['Long-term', 'Buy companies you understand and hold them for years. You accept bumps along the way and trade rarely.'],
  dividend: ['Dividend', "Look for companies that pay shareholders cash regularly. They are often older and steadier. This simulator doesn't pay dividends in, so results here will look lower than real ones."],
  growth: ['Growth', 'Look for companies growing their sales quickly. People often pay a high price for that growth, so the falls can be sharp if it slows.'],
  etf: ['Index funds and ETFs', 'Buy a fund that holds many companies at once. You get close to the average result, without picking single winners.']
};
