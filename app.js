'use strict';

// Website sharing stays separate from each founder's LinkedIn QR code.
const PROFILE_URL = new URL('./', window.location.href).href;
const COMPANY_PHONE = '+7 701 524 2844';
const PEOPLE = {
  shynar: {
    firstName: 'Shynar', lastName: 'Jetpissova', role: 'Strategy & Advisory',
    email: 'shynarj@gmail.com',
    linkedin: 'https://www.linkedin.com/in/shynar-jetpissova-23b4831a/',
    qr: 'assets/shynar-linkedin-qr.svg'
  },
  maxut: {
    firstName: 'Maxut', lastName: 'Molynbay', role: 'Digital & Creative Production',
    email: 'Maxmolynbay@gmail.com',
    linkedin: 'https://www.linkedin.com/in/maxut-molynbay-814316208/',
    qr: 'assets/maxut-linkedin-qr.svg'
  }
};
let activePersonKey = 'shynar';

document.documentElement.classList.add('js');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const header = document.querySelector('.site-header');
const hero = document.querySelector('.hero-shell');
const heroStage = document.querySelector('.hero-stage');
const card = document.querySelector('.business-card');
const cardScene = document.querySelector('.card-scene');
const front = document.querySelector('.card-front');
const back = document.querySelector('.card-back');
const flipButton = document.querySelector('#flip-card');
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
let heroStart = 0;
let heroTravel = 1;
let progress = 0;
let turn = motionPreference.matches ? 0 : -17;
let pitch = motionPreference.matches ? 0 : 12;
let roll = motionPreference.matches ? 0 : -8;
let pointerX = 0;
let pointerY = 0;
let manualFace = null;
let manualScroll = 0;
let frame = 0;
let cardVisible = true;

function measureHero() {
  heroStart = hero.offsetTop - header.offsetHeight;
  heroTravel = Math.max(1, hero.offsetHeight - heroStage.offsetHeight);
  requestFrame();
}

function requestFrame() {
  if (!frame) frame = window.requestAnimationFrame(renderFrame);
}

function renderFrame() {
  frame = 0;
  const reduced = motionPreference.matches;
  const desiredProgress = reduced ? 0 : clamp((window.scrollY - heroStart) / heroTravel);
  progress += (desiredProgress - progress) * .14;
  const eased = progress * progress * (3 - 2 * progress);
  const targetTurn = manualFace !== null ? manualFace * 180 : reduced ? 0 : -17 + 197 * eased;
  const targetPitch = manualFace !== null || reduced ? 0 : 12 * (1 - eased) + pointerY;
  const targetRoll = manualFace !== null || reduced ? 0 : -8 * (1 - eased);
  const targetYaw = manualFace !== null || reduced ? targetTurn : targetTurn + pointerX;
  const amount = reduced ? 1 : .15;
  turn += (targetYaw - turn) * amount;
  pitch += (targetPitch - pitch) * amount;
  roll += (targetRoll - roll) * amount;
  card.style.setProperty('--card-turn', `${turn.toFixed(3)}deg`);
  card.style.setProperty('--card-x', `${pitch.toFixed(3)}deg`);
  card.style.setProperty('--card-roll', `${roll.toFixed(3)}deg`);
  heroStage.style.setProperty('--hero-progress', progress.toFixed(4));
  header.classList.toggle('scrolled', window.scrollY > 16);

  const angle = ((turn % 360) + 360) % 360;
  const showFront = angle < 90 || angle > 270;
  if (showFront !== cardVisible) {
    cardVisible = showFront;
    front.setAttribute('aria-hidden', String(!showFront));
    back.setAttribute('aria-hidden', String(showFront));
    front.inert = !showFront;
    back.inert = showFront;
    flipButton.setAttribute('aria-pressed', String(!showFront));
    flipButton.querySelector('span').textContent = showFront ? 'Turn the card' : 'Show the front';
  }
  if (Math.abs(desiredProgress - progress) > .0002 || Math.abs(turn - targetYaw) > .02 || Math.abs(pitch - targetPitch) > .02 || Math.abs(roll - targetRoll) > .02) requestFrame();
}

flipButton.addEventListener('click', () => {
  manualFace = manualFace === null ? (cardVisible ? 1 : 0) : 1 - manualFace;
  manualScroll = window.scrollY;
  requestFrame();
});

window.addEventListener('scroll', () => {
  if (manualFace !== null && !motionPreference.matches && Math.abs(window.scrollY - manualScroll) > 75) manualFace = null;
  requestFrame();
}, { passive: true });
window.addEventListener('resize', measureHero, { passive: true });
motionPreference.addEventListener('change', () => { manualFace = null; measureHero(); });
cardScene.addEventListener('pointermove', event => {
  if (!finePointer.matches || motionPreference.matches || manualFace !== null) return;
  const box = cardScene.getBoundingClientRect();
  pointerX = ((event.clientX - box.left) / box.width - .5) * 9;
  pointerY = -((event.clientY - box.top) / box.height - .5) * 6;
  requestFrame();
});
cardScene.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; requestFrame(); });

const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        if (entry.target.matches('.practice[open]')) playPracticeEntrance(entry.target);
        revealObserver.unobserve(entry.target);
      }
    }
  }, { threshold: .08, rootMargin: '0px 0px -18px 0px' });
  reveals.forEach(element => revealObserver.observe(element));
} else reveals.forEach(element => element.classList.add('is-visible'));

// Animate semantic details elements without making their content JS-dependent.
const detailAnimations = new Map();
const practiceEntrances = new WeakMap();

function cancelPracticeEntrance(details) {
  (practiceEntrances.get(details) || []).forEach(animation => animation.cancel());
  practiceEntrances.delete(details);
}

function playPracticeEntrance(details) {
  cancelPracticeEntrance(details);
  if (motionPreference.matches || !details.animate) return;
  const animations = [];
  const ease = 'cubic-bezier(.22,1,.36,1)';
  const animate = (element, keyframes, options) => {
    if (element) animations.push(element.animate(keyframes, options));
  };
  const copy = details.querySelectorAll('.practice-content>p, .practice-detail, .deliverable-tags>span');
  copy.forEach((element, index) => animate(element, [
    { opacity: 0, transform: 'translate3d(0,14px,0)' },
    { opacity: 1, transform: 'translate3d(0,0,0)' }
  ], { duration: 620, delay: 80 + index * 65, easing: ease, fill: 'backwards' }));

  const outlines = details.querySelectorAll('.practice-art svg path:not(.art-fill), .practice-art svg circle:not(.art-dot), .practice-art svg ellipse, .practice-art svg rect');
  outlines.forEach((shape, index) => {
    if (getComputedStyle(shape).stroke === 'none') return;
    const length = shape.getTotalLength();
    animate(shape, [
      { strokeDasharray: `${length}px`, strokeDashoffset: `${length}px`, opacity: .15 },
      { strokeDasharray: `${length}px`, strokeDashoffset: '0px', opacity: 1 }
    ], { duration: 1050, delay: 160 + index * 55, easing: ease, fill: 'backwards' });
  });
  details.querySelectorAll('.practice-art .art-dot, .practice-art .art-fill').forEach((shape, index) => {
    shape.style.transformBox = 'fill-box';
    shape.style.transformOrigin = 'center';
    animate(shape, [
      { opacity: 0, transform: 'scale(.25)' },
      { opacity: 1, transform: 'scale(1.18)', offset: .7 },
      { opacity: 1, transform: 'scale(1)' }
    ], { duration: 700, delay: 260 + index * 90, easing: ease, fill: 'backwards' });
  });
  animate(details.querySelector('.mini-publication'), [
    { opacity: 0, transform: 'translate3d(0,24px,0) rotate(-24deg)' },
    { opacity: 1, transform: 'translate3d(0,0,0) rotate(-12deg)' }
  ], { duration: 850, delay: 180, easing: ease, fill: 'backwards' });
  animate(details.querySelector('.mini-publication-shadow'), [
    { opacity: 0, transform: 'translate3d(0,12px,0) rotate(-8deg)' },
    { opacity: 1, transform: 'translate3d(0,0,0) rotate(9deg)' }
  ], { duration: 900, delay: 100, easing: ease, fill: 'backwards' });
  animate(details.querySelector('.practice-art>span'), [
    { opacity: 0, transform: 'translateY(6px)' },
    { opacity: 1, transform: 'translateY(0)' }
  ], { duration: 500, delay: 430, easing: ease, fill: 'backwards' });
  practiceEntrances.set(details, animations);
}

function setDetailState(details, opening) {
  const previous = detailAnimations.get(details);
  const start = details.getBoundingClientRect().height;
  if (previous) previous.animation.cancel();
  if (details.classList.contains('practice')) cancelPracticeEntrance(details);
  if (motionPreference.matches || !details.animate) {
    details.open = opening;
    details.style.overflow = '';
    detailAnimations.delete(details);
    return;
  }
  details.open = true;
  const end = opening ? details.getBoundingClientRect().height : details.querySelector('summary').getBoundingClientRect().height + 1;
  details.style.overflow = 'hidden';
  const animation = details.animate({ height: [`${start}px`, `${end}px`] }, { duration: opening ? 580 : 380, easing: 'cubic-bezier(.22,1,.36,1)' });
  detailAnimations.set(details, { animation, opening });
  if (opening && details.classList.contains('practice')) playPracticeEntrance(details);
  animation.onfinish = () => {
    details.open = opening;
    details.style.overflow = '';
    detailAnimations.delete(details);
  };
}
document.querySelectorAll('.practice, .programme-details').forEach(details => {
  details.querySelector('summary').addEventListener('click', event => {
    event.preventDefault();
    const current = detailAnimations.get(details)?.opening ?? details.open;
    const opening = !current;
    if (opening && details.classList.contains('practice')) {
      document.querySelectorAll('.practice[open]').forEach(other => {
        if (other !== details) setDetailState(other, false);
      });
    }
    setDetailState(details, opening);
  });
});

const tabs = Array.from(document.querySelectorAll('.programme-tabs [role="tab"]'));
function selectProgramme(tab, focus = false) {
  tabs.forEach(item => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  });
  if (focus) tab.focus({ preventScroll: true });
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectProgramme(tab));
  tab.addEventListener('keydown', event => {
    let next = null;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== null) { event.preventDefault(); selectProgramme(tabs[next], true); }
  });
});

const mobileMenu = document.querySelector('#mobile-menu');
const menuToggle = document.querySelector('.menu-toggle');
const qrDialog = document.querySelector('#qr-dialog');
function openDialog(dialog) {
  dialog.showModal();
  document.body.classList.add('dialog-open');
  if (dialog === mobileMenu) menuToggle.setAttribute('aria-expanded', 'true');
}
function closeDialog(dialog) { dialog.close(); }
[mobileMenu, qrDialog].forEach(dialog => {
  dialog.querySelector('.dialog-close').addEventListener('click', () => closeDialog(dialog));
  dialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    if (dialog === mobileMenu) menuToggle.setAttribute('aria-expanded', 'false');
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeDialog(dialog);
  });
});
menuToggle.addEventListener('click', () => openDialog(mobileMenu));
mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    closeDialog(mobileMenu);
    target.scrollIntoView({ behavior: motionPreference.matches ? 'instant' : 'smooth', block: 'start' });
  });
});
document.addEventListener('click', event => {
  const trigger = event.target.closest('.qr-trigger');
  if (!trigger) return;
  setActivePerson(trigger.dataset.qrPerson || activePersonKey);
  openDialog(qrDialog);
});
document.querySelectorAll('[data-person-choice]').forEach(button => {
  button.addEventListener('click', () => setActivePerson(button.dataset.personChoice));
});

let toastTimeout;
function showToast(message) {
  const toast = document.querySelector('.toast');
  clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.add('is-visible');
  toastTimeout = window.setTimeout(() => toast.classList.remove('is-visible'), 3500);
}
async function copyProfile() {
  try {
    await navigator.clipboard.writeText(PROFILE_URL);
    showToast('Profile link copied.');
  } catch {
    showToast('You can share this profile using your browser’s share menu.');
  }
}
async function shareProfile() {
  if (navigator.share) {
    try {
      await navigator.share({ title: 'LEVERAGE Central Asia', text: 'Lifting what matters: ideas, teams, results.', url: PROFILE_URL });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  await copyProfile();
}
document.querySelectorAll('.share-trigger').forEach(button => button.addEventListener('click', shareProfile));
document.querySelector('.copy-linkedin').addEventListener('click', async event => {
  const button = event.currentTarget;
  const person = PEOPLE[activePersonKey];
  try {
    await navigator.clipboard.writeText(person.linkedin);
    if (person === PEOPLE[activePersonKey]) {
      button.textContent = 'Copied';
      window.setTimeout(() => { button.textContent = 'Copy link'; }, 2000);
    }
    showToast(`${person.firstName}’s LinkedIn link copied.`);
  } catch {
    showToast('Use Open LinkedIn to view and share this profile.');
  }
});

function createEmailLink(person) {
  const email = document.createElement('a');
  email.href = `mailto:${person.email}`;
  email.textContent = person.email;
  email.className = 'email-link';
  return email;
}

function setActivePerson(key) {
  const person = PEOPLE[key];
  if (!person) return;
  activePersonKey = key;
  document.querySelector('.copy-linkedin').textContent = 'Copy link';
  const fullName = `${person.firstName} ${person.lastName}`;
  document.querySelectorAll('[data-active-qr]').forEach(image => {
    image.src = person.qr;
    image.alt = `QR code for ${fullName}’s LinkedIn profile`;
  });
  document.querySelectorAll('[data-active-person-label]').forEach(label => {
    label.textContent = `${person.firstName} · LinkedIn`;
  });
  document.querySelectorAll('[data-active-qr-button]').forEach(button => {
    button.setAttribute('aria-label', `Show ${fullName}’s LinkedIn QR code`);
  });
  const surname = document.createElement('em');
  surname.textContent = person.lastName;
  document.querySelector('#card-person-name').replaceChildren(
    document.createTextNode(person.firstName), document.createElement('br'), surname
  );
  document.querySelector('#card-person-role').textContent = person.role;
  document.querySelector('#card-contacts').replaceChildren(createEmailLink(person));
  document.querySelector('#qr-person-name').textContent = `${person.firstName}.`;
  const profileLink = document.querySelector('#qr-profile-link');
  profileLink.href = person.linkedin;
  profileLink.setAttribute('aria-label', `Open ${fullName}’s LinkedIn profile`);
  const email = document.querySelector('#qr-email-link');
  email.href = `mailto:${person.email}`;
  email.textContent = person.email;
  document.querySelectorAll('[data-person-choice]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.personChoice === key));
  });
}

document.querySelectorAll('[data-founder]').forEach(container => {
  const key = container.dataset.founder;
  const person = PEOPLE[key];
  const fullName = `${person.firstName} ${person.lastName}`;
  const links = document.createElement('div');
  links.className = 'founder-contact-links';
  const linkedin = document.createElement('a');
  linkedin.href = person.linkedin;
  linkedin.textContent = 'LinkedIn profile';
  linkedin.target = '_blank';
  linkedin.rel = 'noopener noreferrer';
  links.append(createEmailLink(person), linkedin);
  const qrButton = document.createElement('button');
  qrButton.type = 'button';
  qrButton.className = 'qr-trigger founder-qr';
  qrButton.dataset.qrPerson = key;
  qrButton.setAttribute('aria-label', `Show ${fullName}’s LinkedIn QR code`);
  const qrImage = document.createElement('img');
  qrImage.src = person.qr;
  qrImage.alt = `QR code for ${fullName}’s LinkedIn profile`;
  qrImage.width = 88;
  qrImage.height = 88;
  qrImage.loading = 'lazy';
  const qrLabel = document.createElement('span');
  qrLabel.textContent = 'LinkedIn QR';
  qrButton.append(qrImage, qrLabel);
  container.replaceChildren(links, qrButton);
});

const agencyContacts = document.querySelector('#agency-contacts');
Object.values(PEOPLE).forEach(person => {
  const contact = document.createElement('div');
  const name = document.createElement('span');
  name.className = 'agency-contact-name';
  name.textContent = `${person.firstName} ${person.lastName}`;
  contact.append(name, createEmailLink(person));
  agencyContacts.append(contact);
});
const companyContact = document.createElement('div');
companyContact.className = 'company-contact';
const companyLabel = document.createElement('span');
companyLabel.className = 'agency-contact-name';
companyLabel.textContent = 'General company contact';
const companyPhone = document.createElement('a');
companyPhone.className = 'phone-link';
companyPhone.dataset.companyPhone = '';
companyContact.append(companyLabel, companyPhone);
agencyContacts.prepend(companyContact);
document.querySelectorAll('[data-company-phone]').forEach(link => {
  link.href = `tel:${COMPANY_PHONE.replace(/[^+\d]/g, '')}`;
  link.textContent = COMPANY_PHONE;
});
setActivePerson(activePersonKey);

if ('IntersectionObserver' in window) {
  const navLinks = Array.from(document.querySelectorAll('.desktop-nav a'));
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-15% 0px -55% 0px', threshold: 0 });
  document.querySelectorAll('#top, #intro, #expertise, #programmes, #people, #connect').forEach(section => navObserver.observe(section));
}

measureHero();
document.fonts.ready.then(measureHero);
