class ImageSlider {
  constructor(root) {
    this.root = root;
    this.viewport = root.querySelector('.slider-viewport');
    this.track = root.querySelector('.slider-track');
    this.dotsContainer = root.querySelector('.slider-dots');
    this.prevBtn = root.querySelector('.slider-arrow.prev');
    this.nextBtn = root.querySelector('.slider-arrow.next');

    this.realSlides = Array.from(this.track.children);
    this.slideCount = this.realSlides.length;

    // currentIndex is 1-based once clones are added:
    // [cloneOfLast, real1, real2, ..., realN, cloneOfFirst]
    this.currentIndex = 1;
    this.isAnimating = false;

    this._cloneEdges();
    this._buildDots();
    this._bindEvents();

    // Snap to the first real slide with no animation before anything is visible.
    this.track.style.transition = 'none';
    this._setPosition();
    this.track.offsetHeight; // force reflow
    this.track.style.transition = '';
  }

  _cloneEdges() {
    const firstClone = this.realSlides[0].cloneNode(true);
    const lastClone = this.realSlides[this.slideCount - 1].cloneNode(true);

    firstClone.classList.add('clone');
    lastClone.classList.add('clone');

    this.track.appendChild(firstClone);
    this.track.insertBefore(lastClone, this.realSlides[0]);
  }

  _buildDots() {
    this.dots = [];

    for (let i = 0; i < this.slideCount; i++) {
      const dot = document.createElement('button');
      dot.classList.add('slider-dot');
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      if (i === 0) dot.classList.add('active');

      dot.addEventListener('click', () => this._goToSlide(i + 1));

      this.dotsContainer.appendChild(dot);
      this.dots.push(dot);
    }
  }

  _bindEvents() {
    this.nextBtn.addEventListener('click', () => this._move(1));
    this.prevBtn.addEventListener('click', () => this._move(-1));
    this.track.addEventListener('transitionend', () => this._handleTransitionEnd());
  }

  _move(direction) {
    if (this.isAnimating) return;

    this.isAnimating = true;
    this.currentIndex += direction;
    this._setPosition(true);
    this._updateDots();
  }

  _goToSlide(realIndex) {
    if (this.isAnimating || realIndex === this.currentIndex) return;

    this.isAnimating = true;
    this.currentIndex = realIndex;
    this._setPosition(true);
    this._updateDots();
  }

  _setPosition(animate = false) {
    this.track.style.transition = animate ? '' : 'none';
    const offset = -this.currentIndex * 100;
    this.track.style.transform = `translateX(${offset}%)`;
  }

  // Fires after every CSS transition on the track finishes.
  // This is where the "teleport back to the real slide" trick happens.
  _handleTransitionEnd() {
    this.isAnimating = false;

    if (this.currentIndex === 0) {
      // We were on the cloned last slide (before real slide 1) -> jump to the real last slide
      this.currentIndex = this.slideCount;
      this._setPosition(false);
    } else if (this.currentIndex === this.slideCount + 1) {
      // We were on the cloned first slide (after real slide N) -> jump to the real first slide
      this.currentIndex = 1;
      this._setPosition(false);
    }
  }

  _updateDots() {
    let realIndex = this.currentIndex - 1;

    if (realIndex < 0) realIndex = this.slideCount - 1;
    if (realIndex >= this.slideCount) realIndex = 0;

    this.dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === realIndex);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const sliderEl = document.getElementById('slider');
  new ImageSlider(sliderEl);
});