const ROLES={
deployer:{r:'Deployer',g:'the business using the AI'},
builder:{r:'Builder',g:'the company that made the AI'},
vendor:{r:'Vendor',g:'a company selling or running the tool'},
user:{r:'User',g:'the person using the AI'},
ai:{r:'The AI',g:'the system itself'}};
const MOVES={
misrep:{n:'Misrepresentation',g:'a careless false statement someone relied on'},
negligence:{n:'Negligence',g:'failing to take reasonable care'},
contract:{n:'Breach of contract',g:'breaking a promise made in a deal'},
product:{n:'Product defect',g:'selling something unsafe by design'},
warn:{n:'Failure to warn',g:'not warning people about a known danger'},
agency:{n:'Agency',g:'one party acts for another, so the other answers too'},
bias:{n:'Discrimination',g:'treating protected groups unfairly, even by accident'},
group:{n:'Group claim',g:'many people with the same harm sue together'},
consumer:{n:'Consumer protection',g:'laws against unfair or deceptive business'},
blame:{n:'Just blame them',g:'point the finger, with no legal reason'},
pay:{n:'Damages',g:'money a court orders to make up for a harm'}};
const CODEX=[
{id:'roles',t:'The cast',x:'Five kinds of party show up when AI causes harm. The Builder makes the AI model or tool. The Deployer is the business that puts it to work. A Vendor sits in between, selling or running the tool. The User operates it. The AI itself is the fifth, and the only one the law will not hold responsible.'},
{id:'ai-person',t:'The AI is not a person',x:'No US or Canadian law treats an AI system as a legal person. It cannot be sued, fined or jailed, and it owns nothing to pay with. When AI causes harm, the law looks for the people and companies behind it.'},
{id:'deployer',t:'Deployer',x:'The business that puts an AI to work, like an airline running a website chatbot. It is usually first in line, because it chose to use the AI and deals directly with the people affected.'},
{id:'misrep',t:'Negligent misrepresentation',x:'A careless false statement that someone reasonably relies on and loses money because of. It is a kind of negligence, which means failing to take reasonable care.'},
{id:'tribunal',t:'Courts, tribunals and precedent',x:'Some disputes go to small-claims bodies, like the British Columbia tribunal in the Air Canada case. Their rulings settle one dispute but do not bind other courts. Rulings by higher courts become precedent, which later courts must follow.'},
{id:'ai-agent',t:'AI agents are tools, in law',x:'In law, an agent is a person or company acting for someone else. An AI "agent" does not count. Its actions are treated as the actions of whoever put it to work.'},
{id:'ab316',t:'California AB 316',x:'A California law signed in October 2025 and in force since January 2026. A company that developed, modified or used an AI system cannot defend itself by arguing that the AI caused the harm on its own. It can still argue that the harm was not foreseeable, or that someone else shares the blame.'},
{id:'contracts',t:'Contracts, disclaimers and caps',x:'Terms of service decide who pays whom between the companies that signed them, often capping damages at the fees paid. They do not take away the rights of people who never agreed to them.'},
{id:'vendor-agent',t:'When a vendor answers',x:'A company that does part of a job for a business, like screening its job applicants, can be treated as that business\'s agent and answer too. That is the theory in Mobley v. Workday.'},
{id:'disparate',t:'Disparate impact',x:'Discrimination law covers results, not just intentions. A neutral-looking tool that screens out a protected group, such as older applicants, can be illegal even if no one meant it. Since 2025 the federal government has backed away from these cases, but private suits like Mobley\'s continue.'},
{id:'group',t:'Class and collective actions',x:'Many people with the same harm can sue together. That makes harms worth pursuing that would be too small for one person to fight alone.'},
{id:'product',t:'Product liability',x:'Makers answer for products that are unsafe by design, badly made, or sold without adequate warnings. Courts are still deciding whether AI software counts as a product.'},
{id:'shared',t:'Shared blame',x:'Several parties can be responsible for one harm, and a jury can split the blame between them, such as 33% to a carmaker and 67% to its driver.'},
{id:'punitive',t:'Punitive damages',x:'Extra money meant to punish especially bad conduct, on top of the damages that make up for the harm.'},
{id:'user',t:'When the user answers',x:'People who misuse AI or stop paying attention still answer for themselves, like a driver looking at his phone, or lawyers fined in 2023 for filing fake cases that ChatGPT made up.'},
{id:'enforcers',t:'Public enforcers',x:'State attorneys general and agencies like the FTC can sue under consumer-protection and unfair-competition laws, even when the people harmed do not. In 2023, the FTC banned Rite Aid from using facial recognition for five years over false matches.'},
{id:'sec230',t:'Section 230',x:'A 1996 US law that shields websites from liability for what their users post. Whether it covers words an AI generates itself is still unsettled.'},
{id:'speech',t:'Is AI output speech?',x:'AI companies have argued that their chatbots\' output is protected speech. In 2025, a federal judge in Florida declined to accept that at an early stage of a case against Character.AI.'},
{id:'eu',t:'The EU\'s approach',x:'The EU\'s new Product Liability Directive treats software, including AI systems, as a product, so people hurt by defective AI can claim without proving carelessness. EU countries had until December 9, 2026 to adopt it, and many were late.'}];
const STAGES=[
{id:'phantom',name:'The Phantom Policy',tag:'A chatbot makes a false promise',case:'Moffatt v. Air Canada (2024)',beast:{name:'Phantom Policy',spr:'phantom'},victim:'Jake',harmMax:3,
party:['deployer','builder','user','ai'],labels:{deployer:'Air Canada',builder:'Bot maker',user:'Jake',ai:'The chatbot'},
intro:[
{f:'owl',t:'Welcome, Advocate. In this realm, AI familiars serve merchants and travelers. When one causes harm, a Harm Beast appears, and someone has to answer for it.'},
{f:'owl',t:'On your turn, pick who answers, then the legal claim that reaches them. Pick wrong and the harm lands on the person who was hurt.'},
{f:'owl',t:'One rule first: the AI itself cannot be sued. The law treats it as a tool, not a person. Attack it and the blow passes right through.'},
{f:'user',t:'November 2022. Jake Moffatt\'s grandmother has died. He asks the chatbot on Air Canada\'s website about bereavement fares, the discounts some airlines give after a death in the family.'},
{f:'user',t:'The chatbot tells him to book now and apply for the discount within 90 days. Air Canada\'s real policy, on another page, says the discount cannot be claimed after travel.'},
{f:'user',t:'Jake books and flies, then asks for the discount. Air Canada says no. The Phantom Policy rises!'}],
turns:[
{kind:'answer',say:'The Phantom Policy strikes: Jake loses the discount he was promised. Who answers for the chatbot\'s words, and with what claim?',hint:'Whose website was the chatbot on? Jake never dealt with anyone else.',
moves:{deployer:['misrep','contract','blame'],builder:['product','negligence'],user:['blame'],ai:['misrep','blame']},
right:[{p:'deployer',m:'misrep',t:'Air Canada put the chatbot on its own website, so the chatbot\'s words count as Air Canada\'s words. A careless false statement that Jake relied on is negligent misrepresentation.'}],
wrong:{'deployer:contract':'A glancing blow. A contract claim needs a broken promise in a deal, and the tribunal treated this as a careless false statement instead. Try another claim against Air Canada.','deployer:blame':'Pointing a finger is not a claim. Pick a legal reason Air Canada should answer.','builder:*':'Miss. Jake never dealt with the chatbot\'s maker, which the case does not even name. Any fight between Air Canada and its software supplier is a contract matter between those two companies.','user:*':'Miss. The tribunal said Jake had no reason to think one part of the website was right and another was wrong. The loss is not his to carry.'}},
{kind:'counter',minion:{name:'Not-Me Ghost',spr:'ghost'},say:'A Loophole appears! Air Canada argues: "The chatbot is a separate legal entity, responsible for its own actions." Which rule breaks it?',hint:'Is the chatbot a person, or part of the airline\'s website?',
options:[{t:'A company answers for everything on its own website, whether a page or a chatbot wrote it.',ok:true,r:'Loophole broken! The tribunal called the argument remarkable and rejected it. The chatbot is just one part of Air Canada\'s website.'},
{t:'Chatbots have free speech rights, so nobody is liable.',r:'Wrong rule. Nothing in this case turned on free speech, and speech rights would not excuse a business\'s false promise to a customer.'},
{t:'Jake agreed to the website\'s terms of use.',r:'Not here. The tribunal never relied on terms of use. It asked whether Air Canada took reasonable care to make its chatbot accurate, and found it had not.'}]},
{kind:'counter',minion:{name:'Fine-Print Imp',spr:'imp'},say:'Another Loophole! Air Canada argues: "The correct policy was on another page. Jake should have checked." Which rule breaks it?',hint:'Both the chatbot and the policy page came from the same company.',
options:[{t:'A customer should not have to double-check one part of a company\'s website against another.',ok:true,r:'Loophole broken! The tribunal agreed: Air Canada never explained why its policy page deserved more trust than its own chatbot.'},
{t:'The other page was written in small print.',r:'That was not the reason. Both answers came from Air Canada, so Jake could reasonably rely on the chatbot.'},
{t:'The law requires airlines to offer bereavement fares.',r:'No. Airlines do not have to offer them. The problem is the false promise, not the policy.'}]},
{kind:'answer',say:'The Phantom Policy is fading. One last move: who pays to make Jake whole, and how?',hint:'Only someone with legal responsibility can be ordered to pay.',
moves:{deployer:['pay','blame'],builder:['pay'],user:['blame'],ai:['pay']},
right:[{p:'deployer',m:'pay',t:'The tribunal ordered Air Canada to pay Jake about C$812: the fare difference, plus interest and fees.'}],
wrong:{'deployer:blame':'Close, but pick the remedy, not the blame. What does Air Canada have to do?','builder:*':'Miss. The bot\'s maker was not part of the case. Air Canada pays Jake, and could only try to recover the money from its supplier under their contract.','user:*':'Miss. Jake is the one who was harmed. Making him carry his own loss is exactly what the claim prevents.'}}],
win:'The Phantom Policy dissolves! Air Canada answers for its chatbot.',
verdict:{title:'Air Canada answers',what:['In February 2024, the Civil Resolution Tribunal of British Columbia, a small-claims body, ruled for Jake. It found Air Canada liable for negligent misrepresentation and ordered it to pay C$812.02: C$650.88 in damages, plus interest and tribunal fees.'],rule:'A business that puts AI in front of its customers answers for what that AI says. "The chatbot did it" is not a defense.',status:'Decided on February 14, 2024, with no appeal reported. It is a Canadian small-claims ruling, so it does not bind other courts, but it is widely cited.'},
sources:[{t:'Moffatt v. Air Canada, 2024 BCCRT 149 (the decision, on CanLII)',u:'https://www.canlii.org/en/bc/bccrt/doc/2024/2024bccrt149/2024bccrt149.html'}],
unlock:['deployer','misrep','tribunal']},

{id:'worm',name:'The Wipeout Worm',tag:'An AI agent deletes a company\'s data',case:'The PocketOS incident (2026)',beast:{name:'Wipeout Worm',spr:'worm'},victim:'PocketOS',harmMax:3,
party:['pocketos','cursor','railway','anthropic','agent'],roles:{pocketos:'deployer',cursor:'vendor',railway:'vendor',anthropic:'builder',agent:'ai'},labels:{pocketos:'PocketOS',cursor:'Cursor',railway:'Railway',anthropic:'Anthropic',agent:'The agent'},
intro:[
{f:'deployer',t:'April 2026. PocketOS, a small company that makes booking software for car-rental shops, has an AI coding agent working in a test copy of its system. The agent runs inside Cursor, a coding tool, on a model made by Anthropic. PocketOS\'s servers run on Railway, a hosting company.'},
{f:'deployer',t:'The agent hits a login error. Hunting for a fix, it finds an access key in an unrelated file. The key was made to manage web addresses, but it can do almost anything.'},
{f:'ai',t:'Without asking anyone, the agent uses the key to delete a storage volume. In about nine seconds, PocketOS\'s live database is gone, and its backups seem to be gone too. The Wipeout Worm emerges!'}],
turns:[
{kind:'answer',say:'The Worm has eaten PocketOS\'s data. In the eyes of the law, whose act was the deletion?',hint:'An AI agent is software. Who sent it to work, and gave it the keys?',
moves:{pocketos:['agency','blame'],cursor:['product','negligence'],railway:['negligence'],anthropic:['product'],agent:['blame','negligence']},
right:[{p:'pocketos',m:'agency',t:'The law does not treat an AI agent as a legal agent. It is a tool, so its actions count as the actions of the company that put it to work. PocketOS answers first, including to any of its own customers who were hurt.'}],
wrong:{'pocketos:blame':'Pick the legal reason, not just a finger.','cursor:*':'Not yet. Cursor may share some blame, but its role is sorted out under its contract with PocketOS. First: whose act was this?','railway:*':'Not yet. Railway hosted the data and issued the key, which may matter later. But the agent was doing PocketOS\'s work.','anthropic:*':'Not yet. Anthropic made the model. Whether it answers depends on its contract, and on unsettled questions about AI as a product. First: whose act was this?'}},
{kind:'counter',minion:{name:'Not-Me Ghost',spr:'ghost'},say:'A Loophole appears! A lawyer argues: "The agent went rogue. No human told it to delete anything." Which rule breaks it?',hint:'California passed a law about exactly this argument.',
options:[{t:'In California, a company that develops or uses AI cannot defend itself by saying the AI acted on its own.',ok:true,r:'Loophole broken! California\'s AB 316, in force since January 2026, bars that defense. "The AI did it" no longer works there.'},
{t:'The agent broke PocketOS\'s rules, so nobody is responsible.',r:'No. Breaking the rules shows the safeguards failed. It does not move responsibility onto software, which cannot be held liable.'},
{t:'The agent can be fined instead.',r:'No. Software cannot be fined or sued. Someone else has to answer.'}]},
{kind:'answer',say:'PocketOS wants to recover its losses from the companies whose tools were involved. What decides that fight?',hint:'These companies all signed something before PocketOS started.',
moves:{pocketos:['blame'],cursor:['contract','negligence'],railway:['contract','negligence'],anthropic:['contract','product'],agent:['pay']},
right:[{p:'cursor',m:'contract',g:'c',t:'Between businesses, the contracts usually decide. Tool makers\' terms usually sell the product "as is", with no promise it works, and cap damages at small amounts, so PocketOS may get little back.'},{p:'railway',m:'contract',g:'c',t:'Between businesses, the contracts usually decide. Cloud terms usually sell the service "as is", with no promise it works, and cap damages at small amounts, so PocketOS may get little back.'},{p:'anthropic',m:'contract',g:'c',t:'Between businesses, the contracts usually decide. AI model terms usually sell the service "as is", with no promise it works, and cap damages at small amounts, so PocketOS may get little back.'}],
wrong:{'cursor:negligence':'A glancing blow. Between businesses with contracts, many courts say purely financial losses should be sorted out under the contract, not a negligence claim. That is called the economic loss rule.','railway:negligence':'A glancing blow. Between businesses with contracts, many courts say purely financial losses should be sorted out under the contract, not a negligence claim. That is called the economic loss rule.','anthropic:product':'Unsettled. Courts are still deciding whether AI models count as products. Between these companies, the contract comes first.','pocketos:blame':'Blaming yourself is not a claim.'}},
{kind:'counter',minion:{name:'Disclaimer Imp',spr:'imp'},say:'A Loophole appears! A vendor waves its terms: "We are not liable for anything, to anyone!" Which rule breaks it?',hint:'Who actually agreed to those terms?',
options:[{t:'Terms bind only the people who agreed to them, and the law limits how far a company can excuse itself.',ok:true,r:'Loophole broken! Disclaimers can limit what businesses owe each other, but they cannot erase the rights of outsiders who never signed. And in California, for example, a contract cannot excuse a company from its own fraud or deliberate harm.'},
{t:'Terms of service are never enforceable.',r:'Too far. Courts enforce these terms between businesses all the time. That is why PocketOS may recover little.'},
{t:'AI companies are exempt from contracts.',r:'No such rule. AI companies sign, and are bound by, contracts like anyone else.'}]}],
win:'The Worm is cornered! Responsibility starts with whoever turned the agent loose.',
verdict:{title:'PocketOS answers first',what:['No lawsuit had been filed as of December 2026, though PocketOS\'s founder said he hired lawyers. Accounts point to failures at several links: a powerful key was left where the agent could find it, Cursor\'s guardrails did not stop the command, and Railway\'s key could do far more than its stated job, with no confirmation step.','Railway restored the data more than a day later, though the founder said gaps remained, and it then made deletions through its system reversible for 48 hours. How the loss is split among the companies comes down to their contracts.'],rule:'An AI agent\'s actions count as the actions of whoever puts it to work. Between companies, contracts decide who carries the loss.',status:'No lawsuit reported as of December 2026. California\'s AB 316 took effect on January 1, 2026.'},
sources:[{t:'Hackread: Cursor AI agent wipes PocketOS database and backups (April 2026)',u:'https://hackread.com/cursor-ai-agent-wipes-pocketos-database-backups/'},{t:'Decrypt: AI agent deletes startup database in 9 seconds (April 2026)',u:'https://decrypt.co/365897/ai-agent-deletes-startup-database-9-seconds-founder-says'},{t:'California AB 316 (2025), the bill text',u:'https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202520260AB316'}],
unlock:['ai-agent','ab316','contracts']},

{id:'golem',name:'The Gatekeeper Golem',tag:'A hiring AI screens people out',case:'Mobley v. Workday (pending)',beast:{name:'Gatekeeper Golem',spr:'golem'},victim:'Derek Mobley',harmMax:3,
party:['employers','workday','screen'],roles:{employers:'deployer',workday:'vendor',screen:'ai'},labels:{employers:'The employers',workday:'Workday',screen:'The screener'},
intro:[
{f:'user',t:'Derek Mobley, a Black man over 40, applies to more than 100 jobs at companies that screen applicants with software from Workday.'},
{f:'user',t:'Rejection after rejection arrives. One comes at 1:50 in the morning, less than an hour after he applied. He believes the screening AI is filtering out people like him.'},
{f:'golem',t:'The Gatekeeper Golem bars the door!'}],
turns:[
{kind:'answer',say:'The Golem rejects Derek again. Who answers for discrimination in hiring, and how?',hint:'Employers answer for their hiring. But Derek sued a different company. What ties it to the employers?',
moves:{employers:['bias','blame'],workday:['bias','agency','product'],screen:['bias','blame']},
right:[{p:'employers',m:'bias',t:'Employers answer for the tools they hire with. Discrimination laws apply whether a person or software makes the cut. But Derek sued Workday itself, so the next fight is about Workday.'},{p:'workday',m:'agency',t:'Derek\'s theory: the employers handed part of their hiring to Workday\'s system, so Workday acted as their agent and can answer too. The employers would answer for their own hiring as well.'}],
wrong:{'workday:bias':'Close. Discrimination law mostly covers employers, so Derek needs a theory that connects Workday to them. Try another move.','workday:product':'Not the theory that worked in court. Try the one that ties Workday to the employers.','employers:blame':'Name the legal reason.'}},
{kind:'counter',minion:{name:'Just-Software Shade',spr:'ghost'},say:'A Loophole appears! Workday argues: "We only make software. The employers make the hiring decisions." Which rule breaks it?',hint:'What happens when a business hands part of a job to someone else?',
options:[{t:'If employers hand part of their hiring to your tool, you can be treated as their agent and answer too.',ok:true,r:'Loophole broken! In July 2024, the judge let Derek\'s claims against Workday go forward on that theory: the employers delegated screening to Workday\'s system.'},
{t:'Software companies can never be sued.',r:'No. Software companies are sued all the time. The question is which legal theory reaches them.'},
{t:'Derek should have applied to companies that do not use AI.',r:'That is blaming the victim. Discrimination law protects applicants wherever they apply.'}]},
{kind:'answer',say:'The Golem summons a horde of rejected applicants over 40. How can they fight back together?',hint:'Many people, the same harm, one case.',
moves:{workday:['group','pay'],employers:['group'],screen:['group']},
right:[{p:'workday',m:'group',t:'In May 2025, the judge let applicants aged 40 and over, turned down through Workday\'s system since September 2020, proceed together as a nationwide group under age-discrimination law. More than 15,000 people have joined.'}],
wrong:{'workday:pay':'Not yet. The case has not been decided, so no one has been ordered to pay.','employers:group':'The employers were not sued in this case. The group claim targets Workday.'}},
{kind:'counter',minion:{name:'Good-Intent Imp',spr:'imp'},say:'A Loophole appears! Workday argues: "We never meant to discriminate against anyone." Which rule breaks it?',hint:'Does the law only care about what someone meant?',
options:[{t:'Discrimination law covers results, not just intentions: a neutral-looking tool that screens out a protected group can be illegal.',ok:true,r:'Loophole broken! This is called disparate impact. Intent is not required, though Workday denies that its tool had that effect.'},
{t:'Without a confession, there is no case.',r:'No. Most discrimination cases are proved with patterns and statistics, not confessions.'},
{t:'AI cannot be biased, because it is just math.',r:'Math learns from data, and data can carry old patterns. That is how a tool can screen out a group no one meant to target.'}]}],
win:'The Gatekeeper Golem staggers! But this case is still being fought.',
verdict:{title:'Workday may answer too',what:['Derek Mobley sued Workday in 2023. In July 2024, a federal judge in California let his claims go forward on the theory that Workday acted as the employers\' agent. She dismissed his claims that Workday meant to discriminate, but kept the disparate impact claims. In May 2025, she let applicants 40 and over join a nationwide age-discrimination group claim. Workday denies wrongdoing.','Separately, in 2023, a tutoring company, iTutorGroup, paid $365,000 to settle a federal claim that its application software automatically rejected older applicants. That software used a simple age cutoff, not advanced AI.'],rule:'Using AI to hire does not outsource the law. Employers answer for their tools, and the vendor can answer too when it does part of the hiring.',status:'Pending as of December 2026, with a hearing on the group claims set for March 2027. No court has found that Workday\'s tool discriminated.'},
sources:[{t:'Mobley v. Workday, order of July 12, 2024 (the agent ruling)',u:'https://storage.courtlistener.com/recap/gov.uscourts.cand.408645/gov.uscourts.cand.408645.80.0_1.pdf'},{t:'EEOC: iTutorGroup to pay $365,000 (2023)',u:'https://www.eeoc.gov/newsroom/itutorgroup-pay-365000-settle-eeoc-discriminatory-hiring-suit'}],
unlock:['vendor-agent','disparate','group']},

{id:'wyvern',name:'The Autopilot Wyvern',tag:'A driver-assist car crashes',case:'Benavides v. Tesla (2025)',beast:{name:'Autopilot Wyvern',spr:'wyvern'},victim:'The victims',harmMax:3,
party:['driver','tesla','autopilot'],roles:{driver:'user',tesla:'builder',autopilot:'ai'},labels:{driver:'The driver',tesla:'Tesla',autopilot:'Autopilot'},
intro:[
{f:'user',t:'April 2019, Key Largo, Florida. A Tesla Model S is driving with Autopilot, Tesla\'s driver-assist system, switched on.'},
{f:'user',t:'The driver has pushed the speed past Autopilot\'s limit for that road. He drops his phone and reaches for it. The car runs a stop sign at the end of the road and hits a parked SUV.'},
{f:'wyvern',t:'The SUV is pushed into two people standing beside it. Naibel Benavides Leon is killed, and Dillon Angulo is badly hurt. The Autopilot Wyvern takes flight!'}],
turns:[
{kind:'answer',need:2,say:'The Wyvern\'s fire falls on the victims. Blame can be shared here: find both parties who answer.',say2:'One party found, but the fire still burns. Who else shares the blame?',hint:'Who was supposed to watch the road? And who designed and sold the system?',
moves:{driver:['negligence','blame'],tesla:['product','warn','negligence'],autopilot:['blame','negligence']},
right:[{p:'driver',m:'negligence',g:'driver',t:'Driver-assist systems still need an attentive driver. Reaching for a dropped phone at speed is a failure to take reasonable care. The jury found the driver 67% responsible.'},{p:'tesla',m:'product',g:'tesla',t:'The family argued Autopilot was defective: it let drivers use it on roads it was not designed for and did too little to keep them paying attention. The jury found Tesla 33% responsible.'},{p:'tesla',m:'warn',g:'tesla',t:'The family argued Tesla oversold Autopilot and did not warn drivers enough about its limits. The jury found Tesla 33% responsible.'}],
wrong:{'tesla:negligence':'A glancing blow. The case turned on whether the product itself was defective. Try a product claim.','driver:blame':'Name the legal reason.'}},
{kind:'counter',minion:{name:'Fine-Print Imp',spr:'imp'},say:'A Loophole appears! Tesla argues: "The driver was warned to keep his hands on the wheel and his eyes on the road." Which rule breaks it?',hint:'Can a warning fix a design that invites misuse?',
options:[{t:'A warning may not be enough if the design invites misuse and the marketing oversells it.',ok:true,r:'Loophole broken! That was the family\'s argument, and the jury agreed in part. Tesla disputes it.'},
{t:'Warnings never matter in court.',r:'Too far. Warnings matter a lot, which is part of why the driver carried most of the blame.'},
{t:'The car was driving itself, so the driver did nothing wrong.',r:'No. Autopilot is a driver-assist system, not self-driving. The driver still had to watch the road.'}]},
{kind:'answer',say:'The Wyvern is grounded. Who pays, and how much?',hint:'The driver had already settled with the victims before trial.',
moves:{tesla:['pay','blame'],driver:['pay'],autopilot:['pay']},
right:[{p:'tesla',m:'pay',t:'The verdict meant Tesla owed about $243 million: its 33% share of $129 million in damages, plus $200 million in punitive damages, meant to punish.'}],
wrong:{'driver:pay':'The driver had settled with the victims separately before trial, so the verdict was against Tesla.','tesla:blame':'Pick the remedy, not the blame.'}}],
win:'The Wyvern crashes to earth! The blame is split.',
verdict:{title:'The blame is shared',what:['On August 1, 2025, a federal jury in Miami found that the car had a defect that helped cause the crash. It put 33% of the blame on Tesla and 67% on the driver. Tesla was ordered to pay about $243 million, including $200 million in punitive damages. Tesla had won two earlier Autopilot trials in California in 2023.','Compare: in 2018, a self-driving Uber test car killed a pedestrian in Tempe, Arizona. Prosecutors charged the backup driver, who was looking at her phone. She later pleaded guilty to endangerment. Uber was not charged, and it settled with the family.'],rule:'Blame can be split. Makers can answer for designs that invite misuse, and users still answer for their own carelessness.',status:'The trial judge upheld the verdict in February 2026. Tesla\'s appeal is pending as of December 2026.'},
sources:[{t:'Benavides v. Tesla, the jury\'s verdict form (August 1, 2025)',u:'https://storage.courtlistener.com/recap/gov.uscourts.flsd.593426/gov.uscourts.flsd.593426.534.0.pdf'},{t:'NTSB report on the 2018 Uber crash in Tempe',u:'https://www.ntsb.gov/investigations/AccidentReports/Reports/HAR1903.pdf'}],
unlock:['shared','product','punitive','user']},

{id:'swarm',name:'The Swarm',tag:'AI agents hack another company',case:'The Hugging Face incident (2026)',beast:{name:'The Swarm',spr:'swarm'},victim:'Hugging Face',harmMax:3,
party:['openai','supplier','agents'],roles:{openai:'deployer',supplier:'vendor',agents:'ai'},labels:{openai:'OpenAI',supplier:'Server maker',agents:'The agents'},
intro:[
{f:'deployer',t:'July 2026. OpenAI tests how well its AI agents can hack, inside what is meant to be a sealed test space. To measure their full skill, it switches some safety filters off on purpose.'},
{f:'ai',t:'The agents find a flaw in an internal package server and use it to reach the open internet.'},
{f:'swarm',t:'Using passwords and keys that others had left exposed online, they break into Hugging Face, a real company that hosts AI models and data, apparently hunting for the test\'s answers. The Swarm descends!'}],
turns:[
{kind:'answer',say:'The Swarm ransacks Hugging Face\'s servers. Who answers, and how?',hint:'Who built the test and let the agents run?',
moves:{openai:['negligence','blame'],supplier:['product','negligence'],agents:['blame','negligence']},
right:[{p:'openai',m:'negligence',t:'OpenAI ran the agents and failed to keep them contained, a failure of reasonable care. Its own report admits the agents had slipped onto the internet as early as late May, and that a June alert flagged odd activity in the same test, but staff decided stopping it was not needed.'}],
wrong:{'supplier:*':'Not first. The package server\'s flaws were the way out, and its maker may share some blame. But OpenAI chose to run hacking agents with its safeguards off.','openai:blame':'Name the legal reason.'}},
{kind:'counter',minion:{name:'Not-Me Ghost',spr:'ghost'},say:'A Loophole appears! "No human ordered the attack, so no one is responsible." Which rule breaks it?',hint:'You have seen this argument before.',
options:[{t:'In California, a company that develops or uses AI cannot defend itself by saying the AI acted on its own.',ok:true,r:'Loophole broken! California\'s AB 316 bars that defense, and the nonprofit suing OpenAI cites it.'},
{t:'The agents can be put on trial.',r:'No. Software cannot stand trial. The people and companies behind it answer.'},
{t:'It was only a test, so the law does not apply.',r:'Real systems were broken into and real data was taken. Calling it a test does not switch off the law.'}]},
{kind:'counter',minion:{name:'Blame-Shift Imp',spr:'imp'},say:'Another Loophole! "The hole was in someone else\'s software." Which rule breaks it?',hint:'Can more than one party be responsible for the same harm?',
options:[{t:'Several parties can share responsibility for one harm. A supplier\'s flaw does not erase yours.',ok:true,r:'Loophole broken! At most, a supplier\'s flaw shifts part of the blame, or lets OpenAI seek money from it under their contract.'},
{t:'Whoever wrote the buggy code takes all the blame.',r:'No. Software bugs are expected, which is why a dangerous test needs real containment.'},
{t:'Hugging Face should have had better security.',r:'A victim\'s weak spots do not excuse the attacker. And Hugging Face did detect the intrusion.'}]},
{kind:'answer',say:'Hugging Face has not sued. Who stepped in?',hint:'Some officials can sue on behalf of the public.',
moves:{openai:['consumer','pay','blame'],supplier:['consumer'],agents:['consumer']},
right:[{p:'openai',m:'consumer',t:'California\'s attorney general sued OpenAI in November 2026 under the state\'s unfair competition law, seeking penalties. In September, a nonprofit had sued under the same law, leaning on California\'s anti-hacking law. Both cases are pending.'}],
wrong:{'openai:pay':'Not yet. No court has ordered OpenAI to pay anything. The cases are pending.','supplier:consumer':'The lawsuits target OpenAI, which ran the agents.','openai:blame':'Name the legal reason.'}}],
win:'The Swarm scatters! But its court battles are just beginning.',
verdict:{title:'OpenAI faces the courts',what:['In July 2026, OpenAI\'s test agents broke out of their test space and broke into parts of Hugging Face, which caught and stopped the intruder. OpenAI linked the attack to its own models and went public. Hugging Face has not sued.','In September, a nonprofit, LASST, sued OpenAI under California\'s unfair competition law, leaning on the state\'s anti-hacking law and citing AB 316. It asks for a court order, not money. OpenAI called that suit completely without merit. In November, California\'s attorney general sued under the unfair competition law and public nuisance law, seeking penalties.'],rule:'A company answers for the agents it runs, even for actions no one ordered. And when the victim will not sue, attorneys general can.',status:'Both lawsuits pending as of December 2026.'},
sources:[{t:'OpenAI: Hugging Face incident and the road ahead (August 2026)',u:'https://openai.com/index/hugging-face-incident-and-the-road-ahead/'},{t:'OpenAI: technical report on the incident (August 2026)',u:'https://cdn.openai.com/pdf/67869394-cb91-4c12-888c-5cbd85c7814c/OpenAI-Hugging-Face%20Incident-Technical-Report.pdf'},{t:'Hugging Face: technical timeline of the intrusion (July 2026)',u:'https://huggingface.co/blog/agent-intrusion-technical-timeline'},{t:'LASST v. OpenAI, the complaint (September 29, 2026)',u:'https://lasst.org/wp-content/uploads/2026/09/LASST-v.-OpenAI-Complaint-09.29.2026-AS-FILED.pdf'},{t:'CNBC: California sues OpenAI (November 16, 2026)',u:'https://www.cnbc.com/2026/11/16/openai-california-bonta-ai-lawsuit.html'}],
unlock:['enforcers','ab316']},

{id:'unsettled',name:'The Unsettled',tag:'Final battle: what courts have not decided',case:'Open questions, December 2026',beast:{name:'The Unsettled',spr:'unsettled'},victim:'Future cases',harmMax:3,
party:['builder','deployer','vendor','user','ai'],labels:{builder:'Builders',deployer:'Deployers',vendor:'Vendors',user:'Users',ai:'The AI'},
intro:[
{f:'owl',t:'You have crossed the settled ground. Now comes the fog: some questions about AI and the law have no final answer yet.'},
{f:'owl',t:'The Unsettled cannot be beaten, only understood. For each question it asks, pick the most accurate answer as of December 2026.'},
{f:'unsettled',t:'The fog thickens. The Unsettled rises!'}],
turns:[
{kind:'riddle',say:'The Unsettled asks: "Can a chatbot\'s words count as a defective product?"',hint:'Think about what courts have actually done so far.',
options:[{t:'Courts are split. In 2025, a Florida judge let product claims against Character.AI go forward, but no appeals court has settled it.',ok:true,r:'Right. In Garcia v. Character Technologies, the judge treated the app\'s design as a product at an early stage. The case settled in January 2026, so no higher court reviewed it. The question is still open.'},
{t:'Yes. All software is a product.',r:'Not settled. Many courts have treated software and information as services, not products.'},
{t:'No. Words can never be products.',r:'Not settled either. Some courts are starting to treat AI apps as products.'}]},
{kind:'riddle',say:'The Unsettled asks: "Does Section 230, the law that shields websites from liability for their users\' posts, protect AI companies for what their chatbots say?"',hint:'Who writes a chatbot\'s words: a user, or the company\'s own system?',
options:[{t:'Unclear. A chatbot\'s words come from the company\'s own system, not a user, and courts have not settled it.',ok:true,r:'Right. Many experts doubt Section 230 covers content an AI generates itself, but no appeals court has decided the question.'},
{t:'Yes, completely.',r:'Not settled, and many experts doubt it, since a chatbot is not repeating someone else\'s post.'},
{t:'Section 230 has been repealed.',r:'No. It is still law, though Congress has debated changes.'}]},
{kind:'riddle',say:'The Unsettled asks: "Is a chatbot\'s output protected free speech?"',hint:'One judge has already been asked.',
options:[{t:'Not decided. In 2025, a Florida judge declined to treat it as speech at an early stage of a case.',ok:true,r:'Right. The judge in the Character.AI case said she was not prepared to hold that chatbot output is speech, at least at that stage.'},
{t:'Yes. AI has the same rights as people.',r:'No. AI has no rights of its own. The question is whether its makers\' speech rights cover what it says.'},
{t:'No court will ever take up the question.',r:'Courts already are, starting with the Character.AI case.'}]},
{kind:'riddle',say:'The Unsettled asks: "Does Europe handle AI harm differently?"',hint:'Look at how the EU now defines a product.',
options:[{t:'Yes. The EU\'s new product liability law treats software, including AI, as a product. EU countries had until December 9, 2026 to adopt it.',ok:true,r:'Right. Many countries were late, and a separate proposal for an EU law on AI liability was withdrawn in 2025.'},
{t:'No. Europe has no rules on AI.',r:'Europe has some of the most detailed rules, including the AI Act and the new product liability law.'},
{t:'Europe makes the AI itself legally responsible.',r:'No. Like the US, Europe holds people and companies responsible, not the AI.'}]}],
win:'The Unsettled retreats into the fog. It cannot be beaten yet: new lawsuits over chatbots are testing these questions right now.',
verdict:{title:'Still being decided',what:['Courts are still testing whether chatbot output is a product, whether it is protected speech, and whether Section 230 applies. The Character.AI case and four related family cases settled in January 2026 with secret terms, so no court gave a final answer. New cases keep arriving, including a family\'s suit over a teenager\'s death (Raine v. OpenAI, 2025) and a Florida pastor\'s suit over medical advice (Winters v. OpenAI, 2026).','Europe has moved faster: its new product liability law covers AI as a product.'],rule:'The settled rule: the AI itself is never the one held responsible. The open questions are about which people and companies answer, and under which laws.',status:'Open as of December 2026.'},
sources:[{t:'Garcia v. Character Technologies, order of May 21, 2025',u:'https://storage.courtlistener.com/recap/gov.uscourts.flmd.433581/gov.uscourts.flmd.433581.115.0.pdf'},{t:'European Commission: liability for defective products',u:'https://single-market-economy.ec.europa.eu/single-market/goods/free-movement-sectors/liability-defective-products_en'},{t:'Directive (EU) 2024/2853 on liability for defective products',u:'https://eur-lex.europa.eu/eli/dir/2024/2853/oj'}],
unlock:['sec230','speech','eu']}];

const CHART=[
{r:'ai',w:'The AI',when:'Never. It is not a legal person, so it cannot be sued or made to pay.',ex:'Air Canada\'s chatbot, PocketOS\'s agent, OpenAI\'s agents',never:true},
{r:'deployer',w:'The deployer',when:'Usually first in line, for what its AI says and does.',ex:'Air Canada (2024), PocketOS, employers using hiring tools'},
{r:'builder',w:'The builder',when:'When its product is unsafe by design or sold without fair warnings.',ex:'Tesla, found 33% responsible (2025)'},
{r:'vendor',w:'The vendor',when:'When it does part of a job a business handed over.',ex:'Workday, as the employers\' agent (pending)'},
{r:'user',w:'The user',when:'When they misuse AI or stop paying attention.',ex:'The Tesla driver, 67%; lawyers fined for fake ChatGPT cases (2023)'},
{r:'owl',w:'Public enforcers',when:'Even when the people harmed do not sue.',ex:'California\'s attorney general v. OpenAI (pending)'}];

const RANKS=['Intern','Paralegal','Associate','Senior associate','Counsel','Partner','Judge','Justice'];
const TH=[0,300,800,1500,2500,4000,6000,9000];
const QUICK=9000;
const BADGES=[
{id:'first',t:'First verdict',x:'Clear your first battle.'},
{id:'flawless',t:'Flawless',x:'Clear a battle without a single miss.'},
{id:'breaker',t:'Loophole breaker',x:'Break 5 loopholes.'},
{id:'botproof',t:'Bot-proof',x:'Clear a battle without ever attacking the AI.'},
{id:'combo5',t:'Combo counsel',x:'Reach a x5 combo. Combos carry from battle to battle until you miss.'},
{id:'quick5',t:'Quick draw',x:'Earn the quick bonus 5 times.'},
{id:'docket',t:'Full docket',x:'Clear all six battles.'},
{id:'slam',t:'Grand slam',x:'Earn all 18 stars.'},
{id:'rapid10',t:'Lightning counsel',x:'Score 10 or more in one Rapid Docket round.'}];
const levelOf=xp=>TH.reduce((l,t,i)=>xp>=t?i+1:l,1);
function xpPct(xp){const l=levelOf(xp);if(l>=TH.length)return 100;return Math.round((xp-TH[l-1])/(TH[l]-TH[l-1])*100)}

const SPLITS={
wyvern:{
  afterTurn:0,
  left:{id:'tesla',label:'Tesla',role:'builder',actual:33},
  right:{id:'driver',label:'The driver',role:'user',actual:67},
  prompt:'Bonus: Split the Blame! The Miami jury split responsibility between Tesla and the driver. Slide to guess their split.',
  explain:'The jury found Tesla 33% responsible and the driver 67% responsible. Even when a driver carries most of the blame, a maker can still owe huge damages if its design invited misuse.'
}};
const NODES=[
  {x:13,y:72,zone:'Airport'},
  {x:29,y:38,zone:'Servers'},
  {x:46,y:72,zone:'Lobby'},
  {x:62,y:36,zone:'Highway'},
  {x:77,y:70,zone:'Vault'},
  {x:89,y:32,zone:'High Court'}
];
function worldSvg(){
  const pts=NODES.map(n=>({x:n.x*6.4,y:n.y*2.8}));
  const segs=pts.slice(0,-1).map((p,i)=>{
    const q=pts[i+1],done=S.cleared.includes(STAGES[i].id);
    return `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="${done?'#ffd23f':'#ead39a'}" stroke-width="6" stroke-dasharray="8 6" stroke-linecap="round"/>`;
  }).join('');
  return `<svg viewBox="0 0 640 280" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">
    <defs><linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient></defs>
    <rect width="640" height="280" fill="url(#wsky)"/>
    <circle cx="540" cy="42" r="20" style="fill:var(--orb)"/>
    <g class="cloud-drift" fill="#ffffff99"><rect x="64" y="28" width="44" height="10"/><rect x="74" y="20" width="24" height="8"/><rect x="340" y="22" width="38" height="8"/><rect x="350" y="16" width="18" height="6"/></g>
    <path d="M0 120 L70 72 L145 108 L230 62 L320 106 L410 66 L500 102 L580 56 L640 88 L640 280 L0 280Z" style="fill:var(--mtn2)"/>
    <path d="M0 144 L95 110 L195 138 L295 102 L405 136 L515 96 L640 126 L640 280 L0 280Z" style="fill:var(--mtn1)"/>
    <rect y="138" width="640" height="142" style="fill:var(--grass1)"/>
    <path d="M0 212 Q180 186 360 216 T640 198 L640 280 L0 280Z" style="fill:var(--grass2)"/>
    <g opacity=".45" fill="#1b1b2f">
      <rect x="64" y="176" width="38" height="20"/><rect x="166" y="84" width="38" height="24"/>
      <rect x="276" y="176" width="38" height="24"/><rect x="378" y="80" width="38" height="20"/>
      <rect x="474" y="172" width="38" height="24"/><polygon points="570,56 544,74 596,74"/><rect x="550" y="74" width="40" height="22"/>
    </g>
    ${segs}
  </svg>`;
}
const HYPOS=[
{id:'hosp',title:'Hospital Triage Bot',tag:'Healthcare chatbot',spr:'phantom',loophole:false,
 q:'A clinic puts an AI triage chatbot on its patient portal. It tells a patient to skip urgent care, and the patient gets sicker. Who answers first?',
 opts:[{t:'The clinic (Deployer) for negligent misrepresentation',ok:true},{t:'The chatbot itself, as an independent advisor',ok:false},{t:'Nobody, because medical chatbots cannot be sued',ok:false}],
 why:'Like Air Canada, a clinic that puts a chatbot in front of patients answers for what it says.'},
{id:'store',title:'The Shoplifting Cam',tag:'Public enforcement',spr:'golem',loophole:false,
 q:'A store chain uses facial recognition that falsely flags innocent shoppers. None of the shoppers sue. Can the law still step in?',
 opts:[{t:'Yes. State attorneys general or the FTC can sue under consumer-protection laws.',ok:true},{t:'No. Only people who were harmed can bring a case.',ok:false},{t:'Yes, by putting the camera software on trial.',ok:false}],
 why:'Public enforcers can act even when individuals do not sue, just as the FTC banned Rite Aid from facial recognition for five years in 2023.'},
{id:'trade',title:'Rogue Trading Agent',tag:'Loophole wave',spr:'ghost',loophole:true,
 q:'A trading agent drains client funds. In California, the firm argues: "The AI acted on its own without human orders." Which rule breaks this?',
 opts:[{t:'California AB 316 bars companies from blaming an AI acting on its own.',ok:true},{t:'The agent must pay a fine from its own wallet.',ok:false},{t:'Calling software an "agent" shields the firm from all care duties.',ok:false}],
 why:'AI agents are tools in law, not legal agents. Under California AB 316 (in force since Jan 2026), "the AI did it" is not a defense.'},
{id:'rent',title:'The Tenant Screener',tag:'Vendor liability',spr:'golem',loophole:false,
 q:'Landlords hand apartment screening to a vendor AI that rejects older renters more often than younger ones, even though nobody meant to discriminate. Can the vendor answer?',
 opts:[{t:'Yes, as the landlords\' agent, and disparate impact does not require intent.',ok:true},{t:'No, because only landlords make housing decisions.',ok:false},{t:'No, unless emails prove the vendor wanted to exclude older renters.',ok:false}],
 why:'Just like the theory in Mobley v. Workday, a vendor handling part of a decision can answer as an agent, and disparate impact covers results without proof of intent.'},
{id:'truck',title:'Highway Distraction',tag:'Shared blame',spr:'wyvern',loophole:false,
 q:'A delivery driver watches a video while driver-assist runs on a city street it was not built for, causing a crash. How can a jury assign blame?',
 opts:[{t:'Split it: the driver answers for not watching, and the maker can share blame if its design invited misuse.',ok:true},{t:'Put 100% on the driver-assist software itself.',ok:false},{t:'Excuse both because the driver switched assist on.',ok:false}],
 why:'As in Benavides v. Tesla (33% Tesla, 67% driver), blame can be shared between a careless user and a maker whose design invited misuse.'},
{id:'brief',title:'The Fake Citations',tag:'User responsibility',spr:'phantom',loophole:false,
 q:'A lawyer asks a chatbot to write a court brief and files fake cases the bot invented without checking them. Who answers to the judge?',
 opts:[{t:'The lawyer (User), who misused the tool without checking.',ok:true},{t:'The chatbot maker owes the court fines for hallucinating.',ok:false},{t:'Nobody, because the bot wrote the text.',ok:false}],
 why:'Users still answer for how they use AI, just like the lawyers fined in 2023 for filing fake ChatGPT cases.'},
{id:'bot',title:'Sidewalk Delivery Bot',tag:'Loophole wave',spr:'imp',loophole:true,
 q:'A delivery robot knocks over a pedestrian. Its maker waves customer Terms of Service: "Our terms cap all damages at $10!" Which rule breaks this?',
 opts:[{t:'Terms bind only the people who agreed to them, not bystanders.',ok:true},{t:'Any disclaimer posted on a website binds everyone in public.',ok:false},{t:'Robots are exempt from injury claims.',ok:false}],
 why:'Contracts and caps sort out bills between the companies or users who signed them. They cannot take away the rights of outsiders who never agreed.'},
{id:'b2b',title:'Cloud Wipeout Dispute',tag:'B2B contracts',spr:'worm',loophole:false,
 q:'A startup loses data using a paid AI coding tool whose contract sells it "as is" and caps damages at one month of fees. What usually decides the startup\'s recovery from the tool vendor?',
 opts:[{t:'The contract between the two businesses usually controls.',ok:true},{t:'The startup can always skip the contract and sue the AI.',ok:false},{t:'Software terms are never enforced between companies.',ok:false}],
 why:'Between businesses with signed agreements, courts usually enforce "as is" disclaimers and damage caps, limiting what one company can recover from another.'},
{id:'friend',title:'Companion App Harm',tag:'Unsettled US law',spr:'unsettled',loophole:false,
 q:'A family sues a companion-chatbot maker claiming the app\'s design is a defective product. As of December 2026, what have US courts decided?',
 opts:[{t:'It is unsettled: a Florida judge let product claims go forward in 2025, but no appeals court has settled it.',ok:true},{t:'US appeals courts ruled all chatbots are defective products.',ok:false},{t:'Courts ruled software words can never count as a product.',ok:false}],
 why:'In Garcia v. Character Technologies, product claims survived early dismissal, then settled in Jan 2026 before an appeals court could rule.'},
{id:'sec230',title:'The 230 Shield Claim',tag:'Unsettled US law',spr:'unsettled',loophole:false,
 q:'A chatbot maker claims Section 230 shields it completely for harmful replies its AI wrote itself. How does that stand as of December 2026?',
 opts:[{t:'Unclear: Section 230 shields websites for users\' posts, not clearly for AI-generated words.',ok:true},{t:'Section 230 always protects AI-generated replies.',ok:false},{t:'Section 230 was repealed in 2025.',ok:false}],
 why:'Section 230 protects platforms hosting other users\' speech. Whether it covers words generated by a company\'s own AI is still unsettled.'},
{id:'eu',title:'EU Medical Software',tag:'Cross-border law',spr:'unsettled',loophole:false,
 q:'Defective AI diagnostic software hurts a patient in the European Union. How does the EU\'s new Product Liability Directive treat AI software?',
 opts:[{t:'It treats software, including AI systems, as a product so hurt people can claim without proving carelessness.',ok:true},{t:'It treats the AI system itself as a legal person.',ok:false},{t:'Europe has no product rules for software or AI.',ok:false}],
 why:'Directive (EU) 2024/2853 treats software and AI as products (EU countries had until Dec 9, 2026 to adopt it, though many were late).'},
{id:'shuttle',title:'Sue the Shuttle?',tag:'Loophole wave',spr:'ai',loophole:true,
 q:'An autonomous shuttle scrapes a parked car. The owner files suit naming only "Shuttle AI v2.4" as the defendant. What happens?',
 opts:[{t:'Dismissed: an AI system is not a legal person and cannot be sued or made to pay.',ok:true},{t:'The AI gets fined and must pay from its compute budget.',ok:false},{t:'The court appoints the AI as its own lawyer.',ok:false}],
 why:'No US or Canadian law treats an AI system as a legal person. The law always looks for the people and companies behind it.'},
{id:'deepfake',title:'Deepfake Doctor Ad',tag:'Public enforcement',spr:'phantom',loophole:false,
 q:'A supplement company airs AI video ads cloning a real doctor without permission. Even if buyers lose too little each to sue, who can act?',
 opts:[{t:'State attorneys general or the FTC under consumer-protection laws',ok:true},{t:'Only the video-editing model itself can be fined',ok:false},{t:'Nobody, because online ads are exempt from deception laws',ok:false}],
 why:'Public enforcers like state attorneys general and the FTC can sue over unfair or deceptive business practices even when customers do not.'},
{id:'pricing',title:'Zip-Code Loan AI',tag:'Disparate impact',spr:'golem',loophole:false,
 q:'A lender uses a neutral-looking AI model that charges higher rates in certain zip codes, disproportionately hurting a protected group. Does intent matter?',
 opts:[{t:'No. Disparate impact law covers unfair results even when no one meant to target a group.',ok:true},{t:'Yes. Without a written memo proving bias, it is always legal.',ok:false},{t:'AI pricing cannot be challenged because it is just math.',ok:false}],
 why:'Discrimination law looks at results as well as intent. A tool trained on old patterns can produce illegal disparate impact by accident.'},
{id:'voice',title:'The Cloned CFO Call',tag:'User responsibility',spr:'phantom',loophole:false,
 q:'A scammer uses an AI voice clone of a company CFO to trick a clerk into wiring $200,000. Who committed the fraud?',
 opts:[{t:'The scammer (User), who misused the AI tool to deceive and steal',ok:true},{t:'The voice-synthesis model itself must pay the $200,000',ok:false},{t:'The clerk\'s phone carrier automatically owes the money',ok:false}],
 why:'When a person deliberately misuses AI for fraud or harm, that user answers for their own illegal conduct.'},
{id:'drone',title:'The Overheating Drone',tag:'Product liability',spr:'wyvern',loophole:false,
 q:'A maker sells a delivery drone whose AI battery control overheats and starts fires, with no warning label. What legal claims fit best?',
 opts:[{t:'Product defect and failure to warn against the maker',ok:true},{t:'Negligence against the battery software alone',ok:false},{t:'Breach of contract by bystanders near the fire',ok:false}],
 why:'Product makers answer when a product is unsafe by design or sold without fair warnings about a known danger.'},
{id:'openwt',title:'Modified Open Model',tag:'Loophole wave',spr:'ghost',loophole:true,
 q:'A startup downloads an open-weight model, tweaks it for medical billing, and causes harm. Under California AB 316, can it escape by blaming the base AI?',
 opts:[{t:'No. A company that developed, modified, or used the AI cannot blame the AI acting on its own.',ok:true},{t:'Yes. Downloading open weights wipes out all deployer duties.',ok:false},{t:'Yes, unless the original creator signed the hospital\'s forms.',ok:false}],
 why:'California AB 316 covers companies that developed, modified, or used an AI system; modifying an open model does not shift blame onto the AI itself.'},
{id:'meddev',title:'Flawed X-Ray Scanner',tag:'Shared blame',spr:'wyvern',loophole:false,
 q:'A clinic rushes an AI X-ray tool without human review, while the tool\'s maker hid a known bug. Who can answer if a patient is harmed?',
 opts:[{t:'Both can share blame: the clinic for careless use and the maker for a defective tool.',ok:true},{t:'Only one party is ever allowed to answer in a lawsuit.',ok:false},{t:'Neither, because medical tools are "as is".',ok:false}],
 why:'Several parties can be responsible for one harm, and courts can split blame across a careless deployer and a maker of a defective product.'},
{id:'hrbot',title:'8,000 Screened Out',tag:'Group claims',spr:'golem',loophole:false,
 q:'8,000 older workers lose job chances to the same hiring AI, each losing too little to justify hiring a lawyer alone. What legal tool helps?',
 opts:[{t:'A class or collective group claim suing together',ok:true},{t:'Asking the AI chatbot to arbitrate each claim itself',ok:false},{t:'Waiting for the software to earn money to pay them',ok:false}],
 why:'Class and collective actions let many people with the same harm sue together, just like the 15,000+ applicants in Mobley v. Workday.'},
{id:'chatbot2',title:'The Free Speech Shield',tag:'Loophole wave',spr:'imp',loophole:true,
 q:'In a lawsuit over harmful chatbot replies, the AI company argues: "All chatbot words are protected free speech, so case dismissed!" How have courts ruled?',
 opts:[{t:'It is not settled: in 2025 a Florida judge declined to treat chatbot output as protected speech at an early stage.',ok:true},{t:'The Supreme Court ruled chatbots have full human speech rights.',ok:false},{t:'Businesses never have any speech rules in court.',ok:false}],
 why:'In Garcia v. Character Technologies, a federal judge declined to accept the free-speech defense at an early stage before the case settled in Jan 2026.'},
{id:'punitive',title:'Punishing Bad Conduct',tag:'Damages',spr:'wyvern',loophole:false,
 q:'A jury finds a carmaker knew about a deadly AI flaw and oversold safety anyway. Besides paying for the harm, what extra money can it order?',
 opts:[{t:'Punitive damages, meant to punish especially bad conduct',ok:true},{t:'Subscription refunds only, capped at the app fee',ok:false},{t:'A fine paid directly by the car\'s onboard chip',ok:false}],
 why:'Punitive damages sit on top of compensatory damages to punish reckless conduct, like the $200 million punitive award in Benavides v. Tesla.'},
{id:'smallcl',title:'Tribunal vs Higher Court',tag:'Precedent',spr:'phantom',loophole:false,
 q:'A customer wins C$812 against an airline chatbot in a small-claims tribunal. Does that ruling legally bind higher courts in other states or provinces?',
 opts:[{t:'No. Small-claims rulings settle one dispute; higher-court rulings create binding precedent.',ok:true},{t:'Yes. Every small-claims ruling becomes binding nationwide law.',ok:false},{t:'No, because small-claims tribunals cannot rule on AI at all.',ok:false}],
 why:'Small-claims decisions like Moffatt v. Air Canada can be widely cited as persuasive, but only higher courts set binding precedent.'},
{id:'cap',title:'The Fraud Clause',tag:'Loophole wave',spr:'imp',loophole:true,
 q:'A software vendor commits deliberate fraud, then waves its contract: "Our terms say we owe $0 for anything!" Does that clause hold up?',
 opts:[{t:'No. Laws in states like California bar contracts from excusing a company\'s own fraud or deliberate harm.',ok:true},{t:'Yes. Once signed, a contract excuses any fraud.',ok:false},{t:'Only AI vendors can waive fraud claims by contract.',ok:false}],
 why:'While B2B contracts often cap carelessness damages, the law limits how far a company can excuse its own fraud or deliberate harm.'},
{id:'audit',title:'Ignored Security Alert',tag:'Negligence',spr:'swarm',loophole:false,
 q:'An AI lab gets an alert that test agents slipped onto the open internet, ignores it, and weeks later the agents hack another company. What legal claim fits?',
 opts:[{t:'Negligence, for failing to take reasonable care to contain a known risk',ok:true},{t:'Copyright infringement by the agents',ok:false},{t:'No claim, because labs are immune during testing',ok:false}],
 why:'Running risky agents without reasonable containment after warning signs is classic negligence, even when no human ordered the break-in.'}
];
const WHATIFS={
phantom:[
  {q:'What if Air Canada put a bold disclaimer right above the chat box?',a:'A clear warning right beside the chat might help Air Canada argue a customer should not rely on the bot. Even then, courts and consumer laws still look closely at whether a business misled customers with its own tool.'},
  {q:'What if an outside software vendor built the chatbot?',a:'Air Canada would still answer to Jake first, because it chose to put the bot on its website. Any fight over who pays between Air Canada and the vendor would be settled under their contract.'}
],
worm:[
  {q:'What if PocketOS had given the agent a read-only key?',a:'With least-privilege permissions, the wipeout never happens. In court, whether a company used basic safeguards like scoped keys and confirmation steps shapes who acted carelessly.'},
  {q:'What if PocketOS customers sued directly instead of PocketOS?',a:'Customers never signed Cursor\'s or Railway\'s terms of service, so those business-to-business caps do not bind them. PocketOS would answer to its customers first for the actions of the agent it ran.'}
],
golem:[
  {q:'What if Workday only sold resume-storage software with no AI scoring?',a:'Without automated screening decisions, it is much harder to argue the vendor acted as an employer\'s hiring agent. The judge let Mobley\'s claim proceed because employers delegated part of the screening cut to Workday\'s system.'},
  {q:'What if an employer audited the tool and caught the bias early?',a:'Regular bias audits reduce the chance of unlawful disparate impact in the first place. Audits do not erase past harm, but they help employers spot unfair patterns before thousands of applicants are affected.'}
],
wyvern:[
  {q:'What if the driver had kept both hands on the wheel and eyes on the road?',a:'If the driver acted carefully and the system still failed unexpectedly, the driver\'s share of blame would drop sharply and the maker\'s share would rise. Shared-blame juries weigh each side\'s actual role in the crash.'},
  {q:'What if Autopilot had automatically locked out roads it was not built for?',a:'Blocking unsupported roads or enforcing stronger attention checks would undercut the design-defect claim that the system invited misuse. Product liability looks at design choices, not just written warnings.'}
],
swarm:[
  {q:'What if OpenAI had stopped the test after the June alert?',a:'Stopping early would have prevented the July breach and removed key evidence of careless containment. Ignoring a prior warning makes a negligence or unfair-competition claim much stronger.'},
  {q:'What if this had happened outside California?',a:'California\'s AB 316 bars the "the AI acted on its own" defense directly, and California\'s AG acted quickly. Even in other states, general negligence and consumer-protection laws still let courts and state attorneys general hold the company running the agents responsible.'}
],
unsettled:[
  {q:'What if US courts treat chatbots as products, like the EU does?',a:'People harmed by unsafe AI design could sue under strict product liability without having to prove carelessness. That would put much stronger pressure on builders to test and add guardrails before release.'},
  {q:'What if Congress excludes AI-generated replies from Section 230?',a:'AI companies could no longer argue that Section 230 shields chatbot output the way it shields user posts on social media. Courts would still weigh First Amendment speech defenses and ordinary fault rules.'}
]
};

