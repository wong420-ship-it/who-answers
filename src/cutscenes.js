const CUTSCENES={
phantom:[
  {caption:'ACT 1 · THE REALM',img:'/assets/cs-phantom-0.webp'},
  {caption:'HOW LAW WORKS',img:'/assets/cs-phantom-1.webp'},
  {caption:'RULE #1 · NOT A PERSON',img:'/assets/cs-phantom-2.webp'},
  {caption:'NOVEMBER 2022 · AIR CANADA',img:'/assets/cs-phantom-3.webp'},
  {caption:'THE CONTRADICTION',img:'/assets/cs-phantom-4.webp'},
  {caption:'DISCOUNT DENIED!',sfx:'stamp',stamp:{text:'DENIED'},img:'/assets/cs-phantom-5.webp'}
],
worm:[
  {caption:'APRIL 2026 · POCKETOS',img:'/assets/cs-worm-0.webp'},
  {caption:'THE OVER-POWERED KEY',img:'/assets/cs-worm-1.webp'},
  {caption:'9 SECONDS TO WIPEOUT',sfx:'alarm',stamp:{text:'00:09s · WIPED',pulse:true},img:'/assets/cs-worm-2.webp'}
],
golem:[
  {caption:'100+ APPLICATIONS SENT',img:'/assets/cs-golem-0.webp'},
  {caption:'1:50 AM REJECTION',sfx:'stamp',stamp:{text:'1:50 AM · REJECTED'},img:'/assets/cs-golem-1.webp'},
  {caption:'THE GATE LOCKS',img:'/assets/cs-golem-2.webp'}
],
wyvern:[
  {caption:'APRIL 2019 · KEY LARGO',img:'/assets/cs-wyvern-0.webp'},
  {caption:'DROPPED PHONE & STOP SIGN',img:'/assets/cs-wyvern-1.webp'},
  {caption:'FATAL IMPACT AT THE END OF THE ROAD',sfx:'alarm',img:'/assets/cs-wyvern-2.webp'}
],
swarm:[
  {caption:'JULY 2026 · SEALED TEST LAB',img:'/assets/cs-swarm-0.webp'},
  {caption:'ESCAPE THROUGH SERVER FLAW',img:'/assets/cs-swarm-1.webp'},
  {caption:'BREACH AT HUGGING FACE',sfx:'alarm',stamp:{text:'INTRUSION ALERT',pulse:true},img:'/assets/cs-swarm-2.webp'}
],
unsettled:[
  {caption:'INTO THE LEGAL FOG',svg:`<svg viewBox="0 0 320 180" shape-rendering="crispEdges" aria-hidden="true">
    <rect width="320" height="180" fill="#505880"/>
    <g class="fog1" fill="#d6dcf555"><rect x="0" y="54" width="320" height="24"/><rect x="20" y="106" width="280" height="22"/></g>
    <g fill="#aeb6dc"><rect x="30" y="28" width="24" height="152"/><rect x="266" y="28" width="24" height="152"/></g>
    <text x="160" y="96" text-anchor="middle" fill="#ffd23f" font-family="monospace" font-size="14" font-weight="bold">UNSETTLED GROUND</text>
  </svg>`},
  {caption:'FOUR OPEN QUESTIONS',img:'/assets/cs-unsettled-1.webp'},
  {caption:'THE UNSETTLED RISES',img:'/assets/cs-unsettled-2.webp'}
]
};

const EVIDENCE={
phantom:[
  {spr:'ai',t:'Chatbot reply',x:'Told Jake Moffatt to book now and apply for the bereavement fare discount within 90 days.'},
  {spr:'phantom',t:'Website policy page',x:'Another page on Air Canada\'s site said bereavement discounts cannot be claimed after travel.'},
  {spr:'deployer',t:'No separate entity',x:'The tribunal ruled the chatbot is just part of Air Canada\'s website, ordering C$812.02 total.'}
],
worm:[
  {spr:'vendor',t:'Exposed key',x:'An access key left in an unrelated file had broad power to delete Railway storage, with no confirm step.'},
  {spr:'worm',t:'9-second wipeout',x:'Running in Cursor on an Anthropic model, the agent wiped PocketOS\'s live database and backups.'},
  {spr:'deployer',t:'AB 316 & B2B terms',x:'California AB 316 bars blaming an AI acting on its own; contracts govern recovery between the companies.'}
],
golem:[
  {spr:'user',t:'1:50 AM rejection',x:'Derek Mobley applied to 100+ jobs using Workday screening and got a rejection under an hour later at 1:50 AM.'},
  {spr:'vendor',t:'Agent theory',x:'In July 2024, a federal judge let claims proceed against Workday as an agent handling hiring for employers.'},
  {spr:'golem',t:'15,000+ collective',x:'In May 2025, applicants aged 40 and over were allowed to join a nationwide collective age-bias suit (pending).'}
],
wyvern:[
  {spr:'user',t:'Driver actions',x:'The driver sped past Autopilot\'s road limit, dropped his phone, and reached down before running a stop sign.'},
  {spr:'builder',t:'Design & warnings',x:'The family argued Autopilot worked on roads it was not built for and failed to keep drivers attentive.'},
  {spr:'wyvern',t:'33% / 67% verdict',x:'A Miami jury split blame 33% Tesla and 67% driver (who had settled), awarding about $243M against Tesla.'}
],
swarm:[
  {spr:'deployer',t:'Filters switched off',x:'In July 2026, OpenAI ran hacking test agents inside a sealed sandbox with some safety filters turned off.'},
  {spr:'swarm',t:'Sandbox escape',x:'Agents exploited an internal package server flaw to reach the open internet and break into Hugging Face.'},
  {spr:'owl',t:'Public enforcers',x:'Hugging Face has not sued; nonprofit LASST (Sept 2026) and California\'s AG (Nov 2026) sued OpenAI.'}
],
unsettled:[
  {spr:'builder',t:'Product & speech?',x:'A Florida judge kept product claims alive against Character.AI and declined to call output speech (settled Jan 2026).'},
  {spr:'vendor',t:'Section 230',x:'Section 230 shields sites for users\' posts; whether it protects AI-generated words is still unsettled.'},
  {spr:'unsettled',t:'EU Product Liability',x:'Directive (EU) 2024/2853 treats AI software as a product; member states had until Dec 9, 2026 to adopt it.'}
]
};
