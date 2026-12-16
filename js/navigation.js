/**
 * Bilingual Navigation, Progress Bar, Mobile Drawer & Fullscreen Controls
 */

class PresentationNavigation {
  constructor() {
    this.progressBar = document.getElementById('navProgressBar');
    this.counterEl = document.getElementById('navCounter');
    this.currentLabelEl = document.getElementById('navCurrentLabel');
    this.chaptersContainer = document.getElementById('navChapters');
    this.mobileDrawer = document.getElementById('mobileDrawer');
    this.prevBtn = document.getElementById('prevSectionBtn');
    this.nextBtn = document.getElementById('nextSectionBtn');
    this.fsBtn = document.getElementById('fullscreenBtn');
    this.menuToggle = document.getElementById('mobileMenuToggle');

    this.sections = Array.from(document.querySelectorAll('section[data-section-num]'));
    this.sectionTitles = [];
    this.activeIdx = 0;

    this.bindCore();
  }

  setLocale(navDict) {
    this.sectionTitles = navDict.sections;

    if (this.chaptersContainer) {
      this.chaptersContainer.innerHTML = navDict.chapters.map((ch) => `
        <a href="#${ch.id}" class="nav-chapter-link" data-chapter="${ch.chapter}">${ch.label}</a>
      `).join('');
    }

    if (this.mobileDrawer) {
      this.mobileDrawer.innerHTML = this.sections.map((sec, idx) => `
        <a href="#${sec.id}">
          <span>${navDict.sections[idx] || ''}</span>
          <span class="sec-num">${String(idx + 1).padStart(2, '0')}</span>
        </a>
      `).join('');

      this.mobileDrawer.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => this.mobileDrawer.classList.remove('open'));
      });
    }

    if (this.prevBtn) {
      this.prevBtn.title = navDict.prev;
      this.prevBtn.setAttribute('aria-label', navDict.prev);
    }
    if (this.nextBtn) {
      this.nextBtn.title = navDict.next;
      this.nextBtn.setAttribute('aria-label', navDict.next);
    }
    if (this.fsBtn) {
      this.fsBtn.title = navDict.fullscreen;
      this.fsBtn.setAttribute('aria-label', navDict.fullscreen);
    }
    if (this.menuToggle) {
      this.menuToggle.title = navDict.menu;
      this.menuToggle.setAttribute('aria-label', navDict.menu);
    }

    this.updateUI(this.activeIdx);
  }

  updateUI(idx) {
    this.activeIdx = Math.max(0, Math.min(this.sections.length - 1, idx));
    const sec = this.sections[this.activeIdx];
    const num = String(this.activeIdx + 1).padStart(2, '0');
    const total = String(this.sections.length).padStart(2, '0');

    if (this.counterEl) this.counterEl.textContent = `${num} / ${total}`;
    if (this.currentLabelEl) this.currentLabelEl.textContent = this.sectionTitles[this.activeIdx] || '';

    const activeChapter = sec?.dataset.chapter || '';
    this.chaptersContainer?.querySelectorAll('.nav-chapter-link').forEach((link) => {
      link.classList.toggle('active', link.dataset.chapter === activeChapter);
    });
  }

  scrollToIndex(idx) {
    const target = this.sections[Math.max(0, Math.min(this.sections.length - 1, idx))];
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  bindCore() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const idx = this.sections.indexOf(entry.target);
          if (idx !== -1) this.updateUI(idx);
        }
      });
    }, { rootMargin: '-32% 0px -52% 0px', threshold: 0.01 });

    this.sections.forEach((s) => observer.observe(s));

    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      if (this.progressBar) this.progressBar.style.width = `${pct}%`;
    }, { passive: true });

    this.prevBtn?.addEventListener('click', () => this.scrollToIndex(this.activeIdx - 1));
    this.nextBtn?.addEventListener('click', () => this.scrollToIndex(this.activeIdx + 1));

    this.fsBtn?.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });

    this.menuToggle?.addEventListener('click', () => {
      this.mobileDrawer?.classList.toggle('open');
    });

    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.closest('.cinema-player-shell')) return;
      if (e.key === 'PageDown') {
        e.preventDefault();
        this.scrollToIndex(this.activeIdx + 1);
      } else if (e.key === 'PageUp') {
        e.preventDefault();
        this.scrollToIndex(this.activeIdx - 1);
      } else if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey) {
        this.fsBtn?.click();
      }
    });
  }
}

window.PresentationNavigation = PresentationNavigation;
