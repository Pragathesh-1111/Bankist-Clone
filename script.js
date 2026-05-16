'use strict';

///////////////////////////////////////
// Modal window

const $ = selector => document.querySelector(selector);
const $All = selector => document.querySelectorAll(selector);

const dom = {
  modal: $('.modal'),
  overlay: $('.overlay'),
  btnCloseModal: $('.btn--close-modal'),
  btnsOpenModal: $All('.btn--show-modal'),
  entireNav: $('.nav'),
  navLinksContainer: $('.nav__links'),
  header: $('.header'),
  section1: $('#section--1'),

  // ALl Sections
  allSection: $All('section'),

  // All lazy img
  imgTargets: $All('img[data-src]'),

  //tabs
  operationTabs: $All('.operations__tab'),
  operationContainer: $('.operations__tab-container'),
  operationContent: $All('.operations__content'),

  //slides
  slides: $All('.slide'),
  dotsContainer: $('.dots'),

  //Contents in Operatons
  allContents: $All('.operations__content'),

  //Btns
  learnMoreBTN: $('.btn--scroll-to'),
  navBTNS: $All('.nav__link'),
  leftBTN: $('.slider__btn--left'),
  rightBTN: $('.slider__btn--right'),
};

const openModal = function () {
  dom.modal.classList.remove('hidden');
  dom.overlay.classList.remove('hidden');
};

const closeModal = function () {
  dom.modal.classList.add('hidden');
  dom.overlay.classList.add('hidden');
};

for (let i = 0; i < dom.btnsOpenModal.length; i++) {
  dom.btnsOpenModal[i].addEventListener('click', openModal);
}
dom.btnCloseModal.addEventListener('click', closeModal);
dom.overlay.addEventListener('click', closeModal);

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && !dom.modal.classList.contains('hidden')) {
    closeModal();
  }
});

//--------- Scrolling effect ---------//
dom.learnMoreBTN.addEventListener('click', e => {
  e.preventDefault();
  dom.section1.scrollIntoView({ behavior: 'smooth' });
});

dom.navLinksContainer.addEventListener('click', e => {
  e.preventDefault();

  if (e.target.classList.contains('nav__link')) {
    const id = e.target.getAttribute('href');
    document.querySelector(id).scrollIntoView({
      behavior: 'smooth',
    });
  }
});

//--------- Tabs rendering ---------//

dom.operationContainer.addEventListener('click', function (e) {
  const clicked = e.target.closest('.operations__tab');

  //<----- Guard Clause ----->///
  if (!clicked) return;

  // Remove Active Classes
  dom.operationTabs.forEach((tab, i) => {
    tab.classList.remove('operations__tab--active');
  });
  dom.allContents.forEach(content =>
    content.classList.remove('operations__content--active'),
  );

  // Add Active tab
  clicked.classList.add('operations__tab--active');
  // Add Active content
  $(`.operations__content--${clicked.dataset.tab}`).classList.add(
    'operations__content--active',
  );
});

//---------- Menu fade animation ----------//
const handleHover = function (e) {
  const hoveredLink = e.target; // the hovered link
  if (hoveredLink.classList.contains('nav__link')) {
    const siblings = hoveredLink.closest('.nav').querySelectorAll('.nav__link'); // all links siblings including the hovered one
    const logo = hoveredLink.closest('.nav').querySelector('img'); // logo

    siblings.forEach(link => {
      if (link !== hoveredLink) link.style.opacity = this;
      logo.style.opacity = this;
    });
  }
};
dom.navLinksContainer.addEventListener('mouseover', handleHover.bind(0.4));
dom.navLinksContainer.addEventListener('mouseout', handleHover.bind(1));

//----------- sticky nav -----------//
const navHeight = dom.entireNav.getBoundingClientRect().height; // Intersection observer API \\

const observeCallback = function (entries) {
  const [entry] = entries;
  if (!entry.isIntersecting) dom.entireNav.classList.add('sticky');
  else dom.entireNav.classList.remove('sticky');
};

const observeOptions = {
  root: null,
  threshold: [0],
  rootMargin: `-${navHeight}px`,
};
const navObserver = new IntersectionObserver(observeCallback, observeOptions);
navObserver.observe(dom.header);

//------------- Reveal Section -------------//
const revealSection = function (entries, observer) {
  // const [entry] = entries;   //---- Only gives a single section that is actually intersecting

  entries.forEach(section => {
    if (!section.isIntersecting) return;
    section.target.classList.remove('section--hidden');

    //------ Removed Observer ------//
    observer.unobserve(section.target);
  });
};

const sectionObserver = new IntersectionObserver(revealSection, {
  root: null,
  threshold: [0.1], //10%
  // rootMargin: ,
});

dom.allSection.forEach(section => {
  sectionObserver.observe(section);
  section.classList.add('section--hidden');
});

//------ Lazy image ------//
const loadImg = function (entries, observer) {
  const [entry] = entries;

  if (!entry.isIntersecting) return;
  entry.target.src = entry.target.dataset.src;
  entry.target.addEventListener('load', function (e) {
    e.target.classList.remove('lazy-img');
  });
  observer.unobserve(entry.target);
};
const imgObserver = new IntersectionObserver(loadImg, {
  root: null,
  threshold: [0.6],
});
dom.imgTargets.forEach(img => imgObserver.observe(img));

//-------------- Slide DIVs --------------//
// -100% 0% 100% 200%

let curSlide = 0;
const maxSlides = dom.slides.length;

const goToSlide = function (slide) {
  dom.slides.forEach((s, i) => {
    s.style.transform = `translateX(${(i - slide) * 100}%)`;
  });
};

const nextPage = function () {
  if (curSlide === maxSlides - 1) curSlide = 0;
  else curSlide++;

  goToSlide(curSlide);
  activeDot(curSlide);
};
const prevPage = function () {
  if (curSlide === 0) curSlide = maxSlides - 1;
  else curSlide--;
  goToSlide(curSlide);
  activeDot(curSlide);
};

//---- Create Dots ----//
const createDots = function () {
  dom.slides.forEach((_, i) => {
    dom.dotsContainer.insertAdjacentHTML(
      'beforeend',
      `<button class="dots__dot" data-slide="${i}"></button>`,
    );
  });
};

const activeDot = function (slide) {
  $All('.dots__dot').forEach(dot => {
    dot.classList.remove('dots__dot--active');
  });
  document
    .querySelector(`.dots__dot[data-slide="${slide}"]`)
    .classList.add('dots__dot--active');
};

const init = function () {
  goToSlide(0);
  createDots();
  activeDot(0);
};
init();

// Handlers

dom.rightBTN.addEventListener('click', nextPage);
dom.leftBTN.addEventListener('click', prevPage);

document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') nextPage();
  if (e.key === 'ArrowLeft') prevPage();
});

dom.dotsContainer.addEventListener('click', function (e) {
  if (e.target.classList.contains('dots__dot')) {
    const { slide } = e.target.dataset;
    goToSlide(slide);
    activeDot(slide);
    curSlide = slide;
  }
});