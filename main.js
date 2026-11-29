import '../style.css';
import { getVariant, trackStartLearning, overrideAllowed } from './flags.js';

const app = document.getElementById('app');
const STEPS = [
  ['What are you studying for?', ['Exams', 'A new skill', 'Homework', 'Just curious']],
  ['How much time per day?', ['15 min', '30 min', '1 hour', '2+ hours']],
  ['How do you learn best?', ['Quizzes', 'Videos', 'Reading', 'Practice']],
];
const LABELS = ['Goal', 'Daily time', 'Style'];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function header(variant, source) {
  const preview = source === 'override' && overrideAllowed
    ? `<div class="preview" role="group" aria-label="Preview variant"><span>Preview mode</span>
       <div class="seg"><a href="?variant=quiz" ${variant === 'quiz' ? 'aria-current="true"' : ''}>A · Quiz</a>
       <a href="?variant=dashboard" ${variant === 'dashboard' ? 'aria-current="true"' : ''}>B · Dashboard</a></div></div>` : '';
  return `<header class="top"><h1>Smart Study Assistant</h1>
    <nav aria-label="Main"><a href="#" aria-current="page">Home</a><a href="#">Plan</a><a href="#">Notes</a></nav></header>${preview}`;
}

function dashboard(started) {
  return `<section class="card welcome"><h2>${started ? 'Let’s go!' : 'Welcome back!'}</h2>
    <p>${started ? 'Your first session is ready below.' : 'Here’s your plan for today. Ready when you are.'}</p>
    ${started ? '' : '<button class="btn btn-primary" data-start>Start learning</button>'}</section>
    <h3>Today’s plan</h3><ul class="plan">
      <li class="card"><time>09:00</time><span>C pointers review</span><b>25 min</b></li>
      <li class="card"><time>11:30</time><span>Bayes theorem practice</span><b>40 min</b></li>
      <li class="card"><time>16:00</time><span>Flashcards</span><b>15 min</b></li></ul>
    <h3>Quick notes</h3><div class="notes">
      <article class="card note"><span class="tag">C</span><p>Arrays decay to pointers in most expressions.</p></article>
      <article class="card note"><span class="tag">Stats</span><p>Posterior ∝ likelihood × prior.</p></article>
      <article class="card note"><span class="tag">Tip</span><p>Short sessions beat long cramming.</p></article></div>`;
}

function quiz(state, onDone) {
  const { step, answers } = state;
  if (step >= STEPS.length) {
    return `<main class="card quiz"><div class="progress">All set<span class="bar"><i style="width:100%"></i></span></div>
      <h2>Your study profile</h2><dl class="summary">${LABELS.map((l, i) => `<div><dt>${l}</dt><dd>${esc(answers[i])}</dd></div>`).join('')}</dl>
      <button class="btn btn-primary" data-start>Start learning</button></main>`;
  }
  const [q, opts] = STEPS[step];
  return `<main class="card quiz"><div class="progress">Question ${step + 1} of ${STEPS.length}
    <span class="bar"><i style="width:${((step + 1) / STEPS.length) * 100}%"></i></span></div>
    <h2>${q}</h2><div class="chips">${opts.map((o) => `<button class="chip" data-answer="${esc(o)}">${esc(o)}</button>`).join('')}</div>
    <button class="btn btn-ghost" data-skip>Skip for now</button></main>`;
}

async function start() {
  app.innerHTML = '<div class="loading"><span class="spinner"></span>Loading…</div>';
  const { variant, source } = await getVariant();
  const state = { step: 0, answers: [], started: false };

  const render = () => {
    const body = variant === 'quiz' && !state.started ? quiz(state) : `<main>${dashboard(state.started)}</main>`;
    app.innerHTML = header(variant, source) + body;
    app.querySelectorAll('[data-answer]').forEach((b) => b.addEventListener('click', () => { state.answers.push(b.dataset.answer); state.step++; render(); }));
    app.querySelector('[data-skip]')?.addEventListener('click', () => { state.answers.push('—'); state.step++; render(); });
    app.querySelector('[data-start]')?.addEventListener('click', () => { trackStartLearning(variant); state.started = true; render(); });
  };
  render();
}

start();
