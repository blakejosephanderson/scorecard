/**
 * Revenue Readiness Scorecard: sign-ups and results email
 *
 * Saves each sign-up (date, first name, last name, email) to the
 * "Revenue Readiness Scorecard Sign-ups" Google Sheet, then emails the
 * person their results from your Gmail. Answers and scores are never
 * stored; they're only used to write the email.
 *
 * Deploy: Deploy > New deployment > Web app, Execute as: Me,
 * Who has access: Anyone. Paste the Web app URL into SIGNUP_URL in index.html.
 */

const SHEET_ID = '1jBuDYqTJ2K6BssjU8AgcrAuwPiqpXtt5aDPQzZ8H8lI';
const BOOK_URL = 'https://stan.store/blakeanderson/p/projectbased-consulting';
const PACKAGE_URL = 'https://increase-community.circle.so/clarity-to-scale-package';
const FROM_NAME = 'Blake Anderson';
const COMMUNITY_URL = 'https://increase-community.circle.so/join?invitation_token=c5eeb6d8df7ba2e8ee9053c1efa9597c81182801-32813486-6f77-48a5-ab26-92a2076a0e8f';

/* Which stage each of the 12 questions belongs to: Goal 2, Product-market fit 3, Marketing 2, Sales 2, Fulfillment 1, Follow-up 2 */
const QUESTION_STAGE = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4, 5, 5];

const STAGES = [
{k:'goal',n:'Goal',s:'Where you\'re going',
 h:'You\'re working hard without a clear target.',
 c:['Without a specific revenue number and a date, every opportunity looks equally urgent, and your time, team and spending drift toward whatever is loudest this week. Every stage after this one inherits that fog.'],
 f:'Write down one revenue number for the next 12 months. Divide it by your average sale to see how many sales you need each month, and put that number where you\'ll see it every day.',
 r:'You\'re working hard without a clear target. Without a specific revenue number and a date, every opportunity feels urgent and you can\'t tell whether your effort is paying off.',
 a:'You have a goal, but it isn\'t steering your week yet. A number written down somewhere won\'t change decisions until it\'s broken into monthly sales and checked regularly.',
 g:'You know where you\'re going and how you\'ll measure it. Your revenue goal is specific, dated, and shaping how you spend your time.'},
{k:'pmf',n:'Product-market fit',s:'Offer and buyer',
 h:'Your offer isn\'t yet something buyers urgently want.',
 c:['When an offer isn\'t tied to a specific, painful problem for a specific buyer, every sale takes twice the effort and you end up discounting to close. More marketing won\'t fix this. It only spreads the same message further.'],
 f:'Call five of your best recent customers. Find out what problem made them buy and what almost stopped them, then rewrite your offer in their words.',
 r:'Buyers don\'t yet see why they need what you sell. When an offer isn\'t tied to a specific, painful problem for a specific buyer, every sale takes twice the effort and price becomes the only conversation.',
 a:'Some buyers get it, but your offer still takes explaining. You\'ve proven people will pay. Now say what you solve in your buyer\'s own words, so the right people recognize themselves right away.',
 g:'The right buyers understand your offer and want it. You know who you serve, what problem you solve, and why they choose you over the alternatives.'},
{k:'mkt',n:'Marketing',s:'Getting attention',
 h:'Your message isn\'t reaching the right buyers.',
 c:['If new leads come mostly from referrals and luck, revenue rises and falls with your own energy. The wrong leads take up your sales time, and the right buyers never hear from you.'],
 f:'Find the one channel that brought you your three best customers. Commit to showing up there every week for the next 90 days with one clear message and one call to action.',
 r:'Your message isn\'t reaching the right buyers. If new leads come mostly from referrals and luck, your revenue rises and falls with your own energy.',
 a:'Leads come in, but not on a schedule you can count on. Some channels work some of the time. What\'s missing is consistency and a clear message that brings in the right people, not just more people.',
 g:'Good-fit buyers find you on a steady schedule. You know which channels bring your best customers, and you show up there consistently.'},
{k:'sales',n:'Sales',s:'Turning interest into sales',
 h:'Interest isn\'t turning into sales.',
 c:['Every lead that stalls is attention you paid for and got nothing back. Without a written sales process, good buyers go quiet because nobody led them to a clear next step.'],
 f:'Write out every step from first conversation to signed agreement. Then look at your last ten lost deals and mark the step where each one stopped.',
 r:'Interest isn\'t turning into sales. Every lead that stalls is attention you paid for and lost, and without a clear sales process your results depend on your mood and your memory.',
 a:'Sales happen, but the process lives in your head. You close deals, but you couldn\'t hand the process to someone else, and good buyers still go quiet without a clear next step.',
 g:'Your sales process follows the buyer all the way to a decision. Every prospect knows the next step, and your results don\'t depend on having a good week.'},
{k:'ful',n:'Fulfillment',s:'What the customer experiences',
 h:'The experience after the sale isn\'t earning trust.',
 c:['From your customer\'s side, the sale isn\'t over when they pay. That\'s when they decide whether they chose well, and a buyer who feels forgotten won\'t buy again or send anyone your way.'],
 f:'Map the first 30 days after a purchase from your customer\'s point of view. Add one planned touchpoint each week so they always know what happens next.',
 r:'After the sale, your customers feel on their own. A buyer who feels forgotten after paying won\'t buy again or refer, and may start to regret the decision.',
 a:'Customers are served well, but the experience depends on who handles them. Some feel looked after and some feel forgotten, and a planned experience closes that gap.',
 g:'Customers feel looked after from the contract onward. They know what happens next at every step, and that trust is what leads to repeat business and referrals.'},
{k:'fu',n:'Follow-up',s:'Repeat and referral',
 h:'You\'re leaving repeat and referral revenue on the table.',
 c:['Your happiest customers are your least expensive source of new sales. Without a repeatable follow-up process they drift away, and every new buyer costs full price to find.'],
 f:'List every customer from the last 12 months. Schedule a personal check-in with each one, and invite the happy ones to leave a review or introduce you to someone who needs what you do.',
 r:'You\'re leaving repeat and referral revenue on the table. Your happiest customers are your least expensive source of new sales, and without follow-up they drift away.',
 a:'Some repeat and referral business comes in, but nothing you can plan around. It happens when customers happen to think of you, not because a process brings them back.',
 g:'Past customers come back and send others your way. Your follow-up process is repeatable, and it generates new leads on its own.'}
];

const VERDICTS = [
  [50, 'Ready to scale.', 'Your revenue engine is in place. Now it\'s about tightening the weakest link and growing on purpose.'],
  [40, 'A solid foundation, with a leak.', 'Most of your customer journey is working. One or two stages are costing you sales you\'ve already worked hard to earn.'],
  [25, 'Revenue is leaking in several places.', 'You\'re working hard, but your system isn\'t carrying its share of the load. Fix the earliest stage first and everything after it gets easier.'],
  [0, 'The foundation comes first.', 'Pushing harder won\'t fix this yet. Getting clear on your goal and your offer will make every hour you put in count for more.']
];

function doGet() {
  return ContentService.createTextOutput('The Scorecard sign-up script is running.');
}

function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.website) return json_({ ok: true }); // spam trap: real visitors leave this blank

    const first = clean_(d.first, 80);
    const last = clean_(d.last, 80);
    const email = String(d.email || '').trim().toLowerCase().slice(0, 200);
    if (!first || !last || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json_({ ok: false, error: 'missing details' });

    const a = d.answers;
    if (!Array.isArray(a) || a.length !== QUESTION_STAGE.length || a.some(function (x) { return !(Number.isInteger(x) && x >= 0 && x <= 5); })) {
      return json_({ ok: false, error: 'bad answers' });
    }

    // One email per address every 10 minutes, so a double click doesn't send twice.
    const cache = CacheService.getScriptCache();
    const key = 'sent_' + Utilities.base64EncodeWebSafe(email).slice(0, 200);
    if (cache.get(key)) return json_({ ok: true });

    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      SpreadsheetApp.openById(SHEET_ID).getSheets()[0].appendRow([new Date(), cell_(first), cell_(last), cell_(email)]);
    } finally {
      lock.releaseLock();
    }

    if (MailApp.getRemainingDailyQuota() < 1) return json_({ ok: false, error: 'daily email limit reached' });
    const r = score_(a);
    const mail = buildEmail_(first, r);
    MailApp.sendEmail({ to: email, subject: mail.subject, body: mail.text, htmlBody: mail.html, name: FROM_NAME });
    cache.put(key, '1', 600);
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server error' });
  }
}

function score_(a) {
  const band = function (v) { return v <= 2 ? 'r' : v < 3.5 ? 'a' : 'g'; };
  const st = STAGES.map(function (s, k) {
    const mine = a.filter(function (_, j) { return QUESTION_STAGE[j] === k; });
    const avg = mine.reduce(function (x, y) { return x + y; }, 0) / mine.length;
    return Object.assign({}, s, { avg: avg, b: band(avg) });
  });
  const total = a.reduce(function (x, y) { return x + y; }, 0);
  const max = a.length * 5;
  let start = st.find(function (s) { return s.b === 'r'; });
  const reds = st.filter(function (s) { return s.b === 'r'; }).length;
  if (!start) start = st.reduce(function (m, s) { return s.avg < m.avg ? s : m; }, st[0]);
  const t = total * 60 / max;
  const verdict = VERDICTS.find(function (v) { return t >= v[0]; });
  return { st: st, total: total, max: max, start: start, reds: reds, verdict: verdict };
}

function buildEmail_(first, r) {
  const word = { g: 'Strong', a: 'Watch', r: 'Problem' };
  const colour = { g: '#4b7a3f', a: '#b8790f', r: '#A0442A' };
  const s = r.start;
  let head = s.h, body = s.c.join(' ');
  if (s.b !== 'r') {
    const m = s[s.b].match(/^(.+?[.!?])\s+(.*)$/);
    head = m ? m[1] : s[s.b];
    body = m ? m[2] : '';
  }
  const label = r.reds ? 'Start here' : 'Your next gain';
  const subject = 'Your Revenue Readiness results: ' + r.total + ' out of ' + r.max;

  const serif = "'Cormorant Garamond',Georgia,'Times New Roman',serif";
  const sans = "Montserrat,Arial,Helvetica,sans-serif";
  const rows = r.st.map(function (x) {
    return '<tr><td style="padding:8px 0;border-bottom:1px solid #E4D9BC;font:700 15px ' + sans + ';color:#2E2A25">' + h_(x.n) +
      '</td><td style="padding:8px 0;border-bottom:1px solid #E4D9BC;font:600 15px ' + sans + ';color:#2E2A25;text-align:right;white-space:nowrap">' + x.avg.toFixed(1) +
      ' <span style="color:' + colour[x.b] + '">&#9679; ' + word[x.b] + '</span></td></tr>';
  }).join('');

  const html =
    '<div style="background:#F2EBD9;padding:24px 12px">' +
    '<div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:4px;padding:28px 26px;font:15px/1.6 ' + sans + ';color:#2E2A25">' +
    '<div style="font:700 11px ' + sans + ';letter-spacing:.08em;text-transform:uppercase;color:#5A544B">Revenue Readiness Scorecard</div>' +
    '<div style="font:500 26px/1.1 ' + serif + ';margin-top:4px">Blake Anderson</div>' +
    '<div style="font:500 13px ' + sans + ';color:#A0442A">Clarity. Order. Scale.</div>' +
    '<p style="margin:24px 0 0">Hi ' + h_(first) + ',</p>' +
    '<p style="margin:10px 0 0">Here are your Revenue Readiness Scorecard results.</p>' +
    '<div style="text-align:center;margin:24px 0 6px;font:500 56px/1 ' + serif + '">' + r.total + '<span style="font:500 16px ' + sans + ';color:#5A544B"> out of ' + r.max + '</span></div>' +
    '<div style="text-align:center;font:italic 500 22px/1.3 ' + serif + '">' + h_(r.verdict[1]) + '</div>' +
    '<p style="text-align:center;color:#5A544B;margin:6px 0 0">' + h_(r.verdict[2]) + '</p>' +
    '<div style="font:700 11px ' + sans + ';letter-spacing:.08em;text-transform:uppercase;color:#5A544B;margin:28px 0 6px">Your six stages, out of 5</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">' + rows + '</table>' +
    '<div style="background:#F2EBD9;border-left:6px solid ' + colour[s.b] + ';border-radius:4px;padding:18px 18px;margin-top:26px">' +
    '<div style="font:700 11px ' + sans + ';letter-spacing:.08em;text-transform:uppercase;color:#A0442A">' + label + ': ' + h_(s.n) + '</div>' +
    '<div style="font:500 24px/1.15 ' + serif + ';margin:8px 0 8px">' + h_(head) + '</div>' +
    (body ? '<p style="margin:0 0 12px">' + h_(body) + '</p>' : '') +
    '<p style="margin:0"><b>Your first step this week:</b> ' + h_(s.f) + '</p>' +
    '</div>' +
    '<div style="background:#2E2A25;color:#F2EBD9;border-radius:4px;padding:22px 20px;margin-top:26px">' +
    '<div style="font:500 28px/1.1 ' + serif + '">Want help fixing this?</div>' +
    '<p style="margin:10px 0 0;color:#d8cfbb">Book a Strategy Session with Blake. In one working session you\'ll walk through your scores, find exactly where your revenue is leaking, and leave with a proven system to turn interest into sales, and sales into profit.</p>' +
    '<p style="margin:16px 0 0"><a href="' + BOOK_URL + '" style="display:inline-block;background:#C8A84B;color:#2E2A25;font:700 13px ' + sans + ';letter-spacing:.06em;text-transform:uppercase;text-decoration:none;padding:14px 22px;border-radius:2px">Book a Strategy Session</a></p>' +
    '<p style="margin:14px 0 0;font-size:13px;color:#d8cfbb">Your $500 session fee is credited toward a consulting engagement or a group coaching package if you move forward.</p>' +
    '<p style="margin:8px 0 0;font-size:13px;color:#d8cfbb">Rather work through it alongside other owners? Explore the <a href="' + PACKAGE_URL + '" style="color:#C8A84B">Package</a>.</p>' +
    '</div>' +
    '<div style="border:1px solid #E4D9BC;border-radius:4px;padding:20px 20px;margin-top:18px">' +
    '<div style="font:500 24px/1.15 ' + serif + '">Not ready for a session yet?</div>' +
    '<p style="margin:8px 0 0">Join my free community. Inside you\'ll find free courses and resources to help you take your business to the next level, alongside other business owners doing the same work.</p>' +
    '<p style="margin:14px 0 0"><a href="' + COMMUNITY_URL + '" style="display:inline-block;border:2px solid #C8A84B;color:#2E2A25;font:700 13px ' + sans + ';letter-spacing:.06em;text-transform:uppercase;text-decoration:none;padding:12px 20px;border-radius:2px">Join the free community</a></p>' +
    '</div>' +
    '<p style="margin:24px 0 0">Blake</p>' +
    '<p style="margin:22px 0 0;font-size:12px;color:#5A544B">You\'re getting this email because you took the Revenue Readiness Scorecard. Blake Anderson Consulting.</p>' +
    '</div></div>';

  const text = [
    'Hi ' + first + ',', '',
    'Here are your Revenue Readiness Scorecard results.', '',
    'Score: ' + r.total + ' out of ' + r.max,
    r.verdict[1] + ' ' + r.verdict[2], '',
    'Your six stages, out of 5:'
  ].concat(r.st.map(function (x) { return '- ' + x.n + ': ' + x.avg.toFixed(1) + ' (' + word[x.b] + ')'; }))
   .concat(['', label + ': ' + s.n, head + (body ? ' ' + body : ''), 'Your first step this week: ' + s.f, '',
    'Want help fixing this? Book a Strategy Session with Blake: ' + BOOK_URL,
    'Your $500 session fee is credited toward a consulting engagement or a group coaching package if you move forward.',
    'Rather work through it alongside other owners? Explore the Package: ' + PACKAGE_URL, '',
    'Not ready for a session yet? Join my free community. Inside you\'ll find free courses and resources to help you take your business to the next level, alongside other business owners doing the same work: ' + COMMUNITY_URL, '',
    'Blake', '',
    'You\'re getting this email because you took the Revenue Readiness Scorecard. Blake Anderson Consulting.']).join('\n');

  return { subject: subject, html: html, text: text };
}

function clean_(v, n) { return String(v || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, n); }
function cell_(v) { return /^[=+\-@]/.test(v) ? "'" + v : v; }
function h_(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
