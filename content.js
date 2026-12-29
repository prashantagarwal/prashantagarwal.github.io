// Every word a visitor can read lives here. Add an item to any list and it shows up on the screen.
export const me = { name: 'Prashant Agrawal', line: 'Principal Product Manager at Atlan', intro: 'I’m a Principal Product Manager at Atlan, where I led search and then the team behind its conversational search agent. Before that I was an engineer, then a PM, at Postman.' };
// what search engines and AI assistants are told. Only things that are also said on the page
export const about = { title: 'Prashant Agrawal, Principal Product Manager at Atlan', text: 'Prashant Agrawal is a Principal Product Manager at Atlan, where he led search and then the team behind its conversational search agent. Before that he was an engineer, then a PM in product-led growth, at Postman, and a front-end engineer at WebEngage.', also: ['Prashant Agarwal', 'prshntagrwl'], knows: ['Product management', 'Product-led growth', 'Conversational search', 'AI agents', 'Evals', 'Retrieval-augmented generation', 'Context engineering', 'Model fine-tuning', 'Reinforcement learning environments'] };
// one row on the page: [where, role, title, text]
export const work = {
  title: 'Three products, each changing shape while I was there',
  lead: 'I start with the problem, work from first principles and check the numbers. I care how things look and feel. I’ve worked with some of the largest companies in the world.',
  rows: [
    ['Atlan', 'Principal Product Manager', 'From search to answers', 'I joined to lead search, the core of a data catalog. Then AI moved the whole field from giving you results to giving you the answer. I led the team behind Atlan’s conversational search agent, working with them on RAG, context engineering, the harness around the model, and evals. We took its accuracy from 60% to over 90%, and month-on-month retention rose by 10 points.'],
    ['Postman', 'Front-end engineer, then PM, product-led growth', 'From the early days to $100 million ARR', 'I joined when Postman was just getting started, as a front-end engineer on the core app. I moved into product, then into product-led growth, where the product has to do the selling. I owned the parts where that happens: onboarding, activation and engagement.'],
    ['WebEngage', 'Front-end engineer', 'From a website tool to every channel', 'My first job, straight out of college. WebEngage was going from on-site engagement to an omni-channel platform. I was on the team that built the new dashboard, and I led the group that brought in web push.'],
    ['Lately', 'Learning', 'From using models to training them', 'What has my attention now is model fine-tuning, RL environments and RL fine-tuning.'],
  ],
};
export const hello = [['LinkedIn', 'https://www.linkedin.com/in/prashantagrawal1', 'prashantagrawal1'], ['X', 'https://x.com/prshntagrwl', '@prshntagrwl'], ['GitHub', 'https://github.com/prashantagarwal', 'prashantagarwal'], ['Medium', 'https://medium.com/@prashantagarwal272/an-engineers-guide-to-product-management-f9c7b7758cad', 'An engineer’s guide to product management']];
export const printing = ['What’s printing', 'My Bambu Lab P2S, partway through a copy of the plane you came in on.'];
// The page everyone lands on. Kept plain on purpose.
export const cv = { contact: 'x.com/prshntagrwl   ·   github.com/prashantagarwal', parts: [
  ['Experience', [
    ['Atlan, Principal Product Manager', 'Led search, then the team on the conversational search agent. Helped take its accuracy from 60% to over 90%, and lift month-on-month retention by 10 points.'],
    ['Postman, Engineer to PM, Product-Led Growth', 'There from the early days to $100 million ARR. Owned onboarding, activation and engagement.'],
    ['WebEngage, Front-end engineer', 'Helped build the omni-channel dashboard. Led the group that introduced web push.']]],
  ['Learning now', [['', 'Model fine-tuning, RL environments, RL fine-tuning.']]],
  ['Writing', [['An engineer’s guide to product management', 'Medium']]],
  ['Education', [['', 'B.Tech, Computer Science']]] ] };
