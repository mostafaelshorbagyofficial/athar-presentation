/**
 * PROMEDIA × QATAR CHARITY — ATHAR
 * Strict Bilingual State Controller & Section Hydrator
 */

document.addEventListener('DOMContentLoaded', () => {
  const assets = window.ATHAR_ASSETS;
  let currentLang = 'ar';
  let activeRegionIdx = -1; // -1 = all
  let openEpisodeNum = '01';

  const getDict = () => (currentLang === 'ar' ? window.I18N_AR : window.I18N_EN);

  // Persistent Stateful Components (preserved across language switches)
  const nav = new window.PresentationNavigation();
  const initialDict = getDict();

  const showreelPlayer = new window.CinemaVideoPlayer(
    document.getElementById('showreelPlayerMount'),
    assets.media.showreel,
    initialDict.player,
    initialDict.player.showreelTitle,
    initialDict.player.showreelBadge
  );

  const k3abPlayer = new window.CinemaVideoPlayer(
    document.getElementById('k3abPlayerMount'),
    assets.media.k3abDayr,
    initialDict.player,
    initialDict.player.k3abTitle,
    initialDict.player.k3abBadge
  );

  const tabsomPlayer = new window.TabsomVideoSwitcher(
    document.getElementById('tabsomPlayerMount'),
    assets.tabsomVideos,
    initialDict.player,
    initialDict.sec07.videos
  );

  const worldMap = new window.AtharWorldMap(
    document.getElementById('atharWorldMap'),
    document.getElementById('atharCountryInspector'),
    assets.countryCoords
  );

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function renderEpisodes(d11) {
    const filterBar = document.getElementById('episodesFilterBar');
    const grid = document.getElementById('episodesGrid');
    if (!filterBar || !grid) return;

    filterBar.innerHTML = `
      <button type="button" class="filter-pill ${activeRegionIdx === -1 ? 'active' : ''}" data-ridx="-1">${d11.filterAll}</button>
      ${d11.regions.map((reg, idx) => `
        <button type="button" class="filter-pill ${activeRegionIdx === idx ? 'active' : ''}" data-ridx="${idx}">${reg}</button>
      `).join('')}
    `;

    filterBar.querySelectorAll('.filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeRegionIdx = Number(btn.dataset.ridx);
        renderEpisodes(getDict().sec11);
      });
    });

    const selectedRegion = activeRegionIdx === -1 ? null : d11.regions[activeRegionIdx];
    const filtered = selectedRegion
      ? d11.episodes.filter((ep) => ep.region === selectedRegion)
      : d11.episodes;

    grid.innerHTML = filtered.map((ep) => {
      const idxNum = Number(ep.number) - 1;
      const accent = assets.episodeAccents[idxNum] || '#C8A355';
      const isOpen = ep.number === openEpisodeNum;
      return `
        <article class="episode-card ${isOpen ? 'is-open' : ''}" data-ep="${ep.number}">
          <div class="episode-card-head" role="button" tabindex="0" aria-expanded="${isOpen}">
            <div style="display:flex;gap:14px;align-items:flex-start;">
              <div class="episode-num-badge" style="background:${accent};">${ep.number}</div>
              <div>
                <div class="episode-meta-row">
                  <span class="episode-tag">${ep.country}</span>
                  <span class="episode-tag">${ep.field}</span>
                </div>
                <h3 class="episode-title">${ep.title}</h3>
              </div>
            </div>
            <span class="episode-expand-icon"><i class="fa-solid fa-chevron-down"></i></span>
          </div>
          <div class="episode-details">
            <div class="episode-detail-block">
              <h4>${d11.conceptLabel}</h4>
              <p>${ep.concept}</p>
            </div>
            <div class="episode-detail-block">
              <h4>${d11.visualLabel} (${ep.format})</h4>
              <p>${ep.visual}</p>
            </div>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('.episode-card-head').forEach((head) => {
      const toggle = () => {
        const card = head.closest('.episode-card');
        const epNum = card.dataset.ep;
        const willOpen = !card.classList.contains('is-open');
        openEpisodeNum = willOpen ? epNum : null;
        card.classList.toggle('is-open', willOpen);
        head.setAttribute('aria-expanded', String(willOpen));
      };
      head.addEventListener('click', toggle);
      head.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  function applyLanguage(lang) {
    const prevScrollY = window.scrollY;
    currentLang = lang;
    const d = getDict();

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = d.meta.title;

    setText('navBrandMark', d.meta.brandBadge);
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    // Update persistent stateful modules WITHOUT interrupting video playback
    nav.setLocale(d.nav);
    showreelPlayer.setLocale(d.player, d.player.showreelTitle, d.player.showreelBadge);
    k3abPlayer.setLocale(d.player, d.player.k3abTitle, d.player.k3abBadge);
    tabsomPlayer.setLocale(d.player, d.sec07.videos);
    worldMap.setLocale(d.sec11);

    // Section 01 — Opening + Embedded Showreel
    setText('s01Eyebrow', d.sec01.eyebrow);
    setText('s01PresentedBy', d.sec01.presentedBy);
    setText('s01PresentedFor', d.sec01.presentedFor);
    setText('s01Title', d.sec01.title);
    setText('s01Subtitle', d.sec01.subtitle);
    setText('s01CtaStart', d.sec01.ctaStart);
    setText('s01Attribution', d.sec01.attribution);
    setText('s01Note', d.sec01.note);

    // Section 02 — ProMedia Intro + Film Production Photo Strip
    setText('s02Kicker', d.sec02.kicker);
    setText('s02Title', d.sec02.title);
    setText('s02Lead1', d.sec02.lead1);
    setText('s02Lead2', d.sec02.lead2);
    document.getElementById('s02Pillars').innerHTML = d.sec02.pillars.map((p) => `
      <div class="ui-card">
        <div class="ui-card-num">${p.num}</div>
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
      </div>
    `).join('');

    const s02Strip = document.getElementById('s02PhotoStrip');
    if (s02Strip) {
      s02Strip.innerHTML = assets.promediaPhotos.map((src, i) => `
        <div class="editorial-photo-card js-lightbox-trigger" data-src="${src}" data-caption="${d.sec02.photoCaptions[i]}">
          <img src="${src}" alt="${d.sec02.photoCaptions[i]}" loading="lazy">
          <div class="editorial-photo-caption">${d.sec02.photoCaptions[i]}</div>
        </div>
      `).join('');
    }

    // Section 04 — K3AB DAYR
    setText('s04Kicker', d.sec04.kicker);
    setText('s04Title', d.sec04.title);
    setText('s04Tag', d.sec04.tag);
    setText('s04ExtLink', d.sec04.extLink);
    setText('s04Desc', d.sec04.desc);
    setText('s04PlayerLabel', d.sec04.playerLabel);
    setText('s04GalleryTitle', d.sec04.galleryTitle);
    setText('s04GalleryHint', d.sec04.galleryHint);
    setText('s04ReelsTitle', d.sec04.reelsTitle);

    document.getElementById('s04Stats').innerHTML = d.sec04.stats.map((st) => `
      <div class="stat-box">
        <div class="stat-box-source">${st.source}</div>
        <div class="stat-box-value">${st.value}</div>
        <div class="stat-box-label">${st.label}</div>
      </div>
    `).join('');

    document.getElementById('s04Gallery').innerHTML = d.sec04.gallery.map((g, i) => `
      <div class="gallery-tile js-lightbox-trigger" data-src="${assets.k3abGallery[i]}" data-caption="${g.full}">
        <img src="${assets.k3abGallery[i]}" alt="${g.full}" loading="lazy">
        <div class="gallery-tile-caption">${g.caption}</div>
      </div>
    `).join('');

    document.getElementById('s04Reels').innerHTML = d.sec04.reels.map((r, i) => `
      <a href="${assets.k3abReels[i].url}" target="_blank" rel="noopener noreferrer" class="reel-card">
        <div class="reel-thumb">
          <img src="${assets.k3abReels[i].img}" alt="${r.title}" loading="lazy">
          <span class="reel-play-badge"><i class="fa-brands fa-instagram"></i> ${d.sec04.reelBadge}</span>
        </div>
        <div class="reel-info">
          <small>${r.season}</small>
          <strong>${r.title}</strong>
        </div>
      </a>
    `).join('');

    // Section 05 — Dedicated Profile: MOHAMED ELHAGAN
    setText('s05Kicker', d.sec05.kicker);
    setText('s05Title', d.sec05.title);
    setText('s05Role', d.sec05.role);
    setText('s05Bio1', d.sec05.bio1);
    setText('s05Bio2', d.sec05.bio2);
    setText('s05LinksTitle', d.sec05.linksTitle);
    setText('s05IgLabel', d.sec05.instagramLabel);
    setText('s05FbLabel', d.sec05.facebookLabel);
    setText('s05TabsomLabel', d.sec05.tabsomLabel);
    const elhaganFrame = document.getElementById('s05PortraitTrigger');
    if (elhaganFrame) elhaganFrame.dataset.caption = d.sec05.portraitCaption;
    document.getElementById('s05Highlights').innerHTML = d.sec05.highlights.map((h) => `
      <div class="profile-highlight-row">
        <small>${h.label}</small>
        <span>${h.value}</span>
      </div>
    `).join('');

    // Section 06 — Dedicated Profile: THE ZOZAT
    setText('s06Kicker', d.sec06.kicker);
    setText('s06Title', d.sec06.title);
    setText('s06Role', d.sec06.role);
    setText('s06Bio1', d.sec06.bio1);
    setText('s06Bio2', d.sec06.bio2);
    setText('s06AppearTitle', d.sec06.appearancesTitle);
    setText('s06AppearDesc', d.sec06.appearancesDesc);
    setText('s06LinksTitle', d.sec06.linksTitle);
    setText('s06IgLabel', d.sec06.instagramLabel);
    setText('s06FbLabel', d.sec06.facebookLabel);
    setText('s06K3abLabel', d.sec06.k3abLabel);
    setText('s06MazenName', d.sec06.mazenName);
    setText('s06MazenRole', d.sec06.mazenRole);
    setText('s06MoazName', d.sec06.moazName);
    setText('s06MoazRole', d.sec06.moazRole);
    document.getElementById('s06MazenCard').dataset.caption = `${d.sec06.mazenName} — ${d.sec06.mazenRole}`;
    document.getElementById('s06MoazCard').dataset.caption = `${d.sec06.moazName} — ${d.sec06.moazRole}`;
    document.getElementById('s06Stats').innerHTML = d.sec06.stats.map((st) => `
      <div class="stat-box">
        <div class="stat-box-value">${st.value}</div>
        <div class="stat-box-label">${st.label}</div>
      </div>
    `).join('');

    // Section 07 — TABSOM
    setText('s07Kicker', d.sec07.kicker);
    setText('s07Title', d.sec07.title);
    setText('s07Tag', d.sec07.tag);
    setText('s07ExtLink', d.sec07.extLink);
    setText('s07PresenterName', d.sec07.presenterName);
    setText('s07PresenterRole', d.sec07.presenterRole);
    setText('s07Quote', d.sec07.quote);
    setText('s07PdfTitle', d.sec07.pdfGroupTitle);
    setText('s07ExcelTitle', d.sec07.excelGroupTitle);
    setText('s07SourceNote', d.sec07.sourceNote);
    setText('s07PlayerLabel', d.sec07.playerLabel);
    setText('s07StoriesTitle', d.sec07.storiesTitle);
    setText('s07PressTitle', d.sec07.pressTitle);

    document.getElementById('s07PdfStats').innerHTML = d.sec07.pdfStats.map((st) => `
      <div class="stat-box">
        <div class="stat-box-source">${st.source}</div>
        <div class="stat-box-value">${st.value}</div>
        <div class="stat-box-label">${st.label}</div>
      </div>
    `).join('');

    document.getElementById('s07ExcelStats').innerHTML = d.sec07.excelStats.map((st) => `
      <div class="stat-box">
        <div class="stat-box-source">${st.source}</div>
        <div class="stat-box-value">${st.value}</div>
        <div class="stat-box-label">${st.label}</div>
      </div>
    `).join('');

    document.getElementById('s07Stories').innerHTML = d.sec07.stories.map((st, i) => `
      <div class="gallery-tile js-lightbox-trigger" data-src="${assets.tabsomStories[i]}" data-caption="${st.num} — ${st.title}: ${st.desc}">
        <img src="${assets.tabsomStories[i]}" alt="${st.title}" loading="lazy">
        <div class="gallery-tile-caption">
          <div style="color:var(--accent-gold-light);font-size:0.72rem;font-weight:700;">${st.num} · ${st.reach}</div>
          <div>${st.title}</div>
        </div>
      </div>
    `).join('');

    document.getElementById('s07Press').innerHTML = d.sec07.press.map((p, i) => `
      <button type="button" class="press-pill js-lightbox-trigger" data-src="${assets.tabsomPress[i]}" data-caption="${p.caption}">
        <img src="${assets.tabsomPress[i]}" alt="${p.name}" loading="lazy">
        <span>${p.name}</span>
      </button>
    `).join('');

    // Section 07 — ProMedia Capabilities + Supporting Photos
    setText('s08Kicker', d.sec08.kicker);
    setText('s08Title', d.sec08.title);
    setText('s08Lead', d.sec08.lead);
    const s08Strip = document.getElementById('s08PhotoStrip');
    if (s08Strip) {
      s08Strip.innerHTML = [1, 2].map((idx) => `
        <div class="editorial-photo-card js-lightbox-trigger" data-src="${assets.promediaPhotos[idx]}" data-caption="${d.sec02.photoCaptions[idx]}">
          <img src="${assets.promediaPhotos[idx]}" alt="${d.sec02.photoCaptions[idx]}" loading="lazy">
          <div class="editorial-photo-caption">${d.sec02.photoCaptions[idx]}</div>
        </div>
      `).join('');
    }
    document.getElementById('s08Grid').innerHTML = d.sec08.items.map((item) => `
      <div class="ui-card">
        <div class="ui-card-num">${item.num}</div>
        <h3>${item.title}</h3>
        <p>${item.desc}</p>
      </div>
    `).join('');

    // Section 09 — ATHAR Introduction
    setText('s09Kicker', d.sec09.kicker);
    setText('s09PreTitle', d.sec09.preTitle);
    setText('s09Wordmark', d.sec09.wordmark);
    setText('s09Tagline', d.sec09.tagline);
    setText('s09Quote', d.sec09.quote);
    setText('s09Lead', d.sec09.lead);
    setText('s09StoryTitle', d.sec09.storyTitle);
    setText('s09StatementLabel', d.sec09.statementLabel);
    setText('s09Statement', d.sec09.statement);
    document.getElementById('s09Pills').innerHTML = d.sec09.pills.map((p) => `<span class="meta-pill">${p}</span>`).join('');
    document.getElementById('s09StoryCards').innerHTML = d.sec09.storyCards.map((c) => `
      <div class="ui-card">
        <h3>${c.title}</h3>
        <p>${c.desc}</p>
      </div>
    `).join('');

    // Section 09 — Concept (8 Documentary Theme Cards), Vision, Format & Why Qatar Charity
    setText('s10Kicker', d.sec10.kicker);
    setText('s10Title', d.sec10.title);
    setText('s10Lead', d.sec10.lead);
    setText('s10VisualDisclaimer', d.sec10.visualDisclaimer);
    setText('s10VisionTitle', d.sec10.visionTitle);
    setText('s10FormatTitle', d.sec10.formatTitle);
    setText('s10WhyQcTitle', d.sec10.whyQcTitle);
    setText('s10WhyQcBody', d.sec10.whyQcBody);
    setText('s10WhyQcNote', d.sec10.whyQcNote);

    document.getElementById('s10Fields').innerHTML = d.sec10.fields.map((f, i) => `
      <div class="ui-card ui-card--photo">
        <div class="ui-card-media js-lightbox-trigger" data-src="${assets.atharFieldPhotos[i]}" data-caption="${f.title} — ${f.desc}">
          <img src="${assets.atharFieldPhotos[i]}" alt="${f.title}" loading="lazy">
        </div>
        <div class="ui-card-body">
          <h3>${f.title}</h3>
          <p>${f.desc}</p>
        </div>
      </div>
    `).join('');

    document.getElementById('s10Principles').innerHTML = d.sec10.principles.map((p) => `
      <div class="ui-card">
        <div class="ui-card-num">${p.num}</div>
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
      </div>
    `).join('');

    document.getElementById('s10Format').innerHTML = d.sec10.formatItems.map((it) => `
      <div class="ui-card">
        <div class="ui-card-num">${it.label}</div>
        <p style="color:var(--ink-primary);font-weight:600;">${it.value}</p>
      </div>
    `).join('');

    // Section 11 — Proposed Countries & 10 Episodes
    setText('s11Kicker', d.sec11.kicker);
    setText('s11Title', d.sec11.title);
    setText('s11Lead', d.sec11.lead);
    setText('s11Disclaimer', d.sec11.disclaimer);
    setText('s11EpHeading', d.sec11.episodesHeading);
    setText('s11EpSub', d.sec11.episodesSub);
    renderEpisodes(d.sec11);

    // Section 12 — Production & Ethical Approach
    setText('s12Kicker', d.sec12.kicker);
    setText('s12Title', d.sec12.title);
    setText('s12FormatsTitle', d.sec12.formatsTitle);
    setText('s12DirectionTitle', d.sec12.directionTitle);
    setText('s12DirectionLead', d.sec12.directionLead);
    setText('s12DignityLabel', d.sec12.dignityLabel);
    setText('s12DignityQuote', d.sec12.dignityQuote);
    setText('s12EthicsTitle', d.sec12.ethicsTitle);

    document.getElementById('s12Formats').innerHTML = d.sec12.formats.map((f) => `
      <div class="ui-card">
        <div class="ui-card-num">${f.num}</div>
        <h3>${f.title}</h3>
        <p>${f.desc}</p>
      </div>
    `).join('');

    document.getElementById('s12Ethics').innerHTML = d.sec12.ethics.map((e) => `
      <div class="ui-card"><p style="color:var(--ink-primary);">${e}</p></div>
    `).join('');

    // Section 13 — Strategic Partnership
    setText('s13Kicker', d.sec13.kicker);
    setText('s13Title', d.sec13.title);
    setText('s13QcTitle', d.sec13.qcTitle);
    setText('s13PmTitle', d.sec13.pmTitle);
    setText('s13ValueTitle', d.sec13.valueTitle);

    document.getElementById('s13QcList').innerHTML = d.sec13.qcRoles.map((r) => `<li><i class="fa-solid fa-check"></i><span>${r}</span></li>`).join('');
    document.getElementById('s13PmList').innerHTML = d.sec13.pmRoles.map((r) => `<li><i class="fa-solid fa-check"></i><span>${r}</span></li>`).join('');
    document.getElementById('s13Values').innerHTML = d.sec13.values.map((v) => `
      <div class="ui-card">
        <h3>${v.title}</h3>
        <p>${v.desc}</p>
      </div>
    `).join('');

    // Section 14 — Distribution, Roadmap & Deliverables
    setText('s14Kicker', d.sec14.kicker);
    setText('s14Title', d.sec14.title);
    setText('s14PlatformsTitle', d.sec14.platformsTitle);
    setText('s14RoadmapTitle', d.sec14.roadmapTitle);
    setText('s14RoadmapNote', d.sec14.roadmapNote);
    setText('s14DelivTitle', d.sec14.deliverablesTitle);

    document.getElementById('s14DistCards').innerHTML = d.sec14.distCards.map((c) => `
      <div class="ui-card">
        <div class="stat-box-value" style="color:var(--accent-gold-light);">${c.value}</div>
        <h3>${c.title}</h3>
        <p>${c.desc}</p>
      </div>
    `).join('');

    document.getElementById('s14Platforms').innerHTML = d.sec14.platforms.map((p) => `<span class="meta-pill">${p}</span>`).join('');
    document.getElementById('s14Roadmap').innerHTML = d.sec14.roadmap.map((r) => `
      <div class="ui-card">
        <div class="ui-card-num">${r.num}</div>
        <h3>${r.title}</h3>
        <p>${r.desc}</p>
      </div>
    `).join('');
    document.getElementById('s14Deliverables').innerHTML = d.sec14.deliverables.map((x) => `<li><i class="fa-solid fa-circle-check"></i><span>${x}</span></li>`).join('');
    document.getElementById('s14Beyond').innerHTML = d.sec14.beyond.map((x) => `<li><i class="fa-solid fa-arrow-trend-up"></i><span>${x}</span></li>`).join('');

    // Section 15 — Next Steps & Closing
    setText('s15Kicker', d.sec15.kicker);
    setText('s15Title', d.sec15.title);
    setText('s15Wordmark', d.sec15.closingWordmark);
    setText('s15Statement', d.sec15.closingStatement);
    setText('s15Desc', d.sec15.closingDesc);
    setText('s15Credits', d.sec15.closingCredits);
    setText('s15Cta', d.sec15.closingCta);
    setText('s15BackTop', d.sec15.backTop);

    document.getElementById('s15Steps').innerHTML = d.sec15.steps.map((st, idx) => `
      <div class="next-step-item">
        <span class="next-step-num">${String(idx + 1).padStart(2, '0')}</span>
        <p style="font-size:0.9rem;color:var(--ink-primary);">${st}</p>
      </div>
    `).join('');

    document.getElementById('lightboxClose')?.setAttribute('aria-label', d.nav.close);

    // Preserve exact scroll position after re-render
    requestAnimationFrame(() => window.scrollTo(0, prevScrollY));
  }

  // Language switcher bindings
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetLang = btn.dataset.lang;
      if (targetLang && targetLang !== currentLang) {
        applyLanguage(targetLang);
      }
    });
  });

  // Jump from Map to Episode
  window.addEventListener('athar:open-episode', (e) => {
    activeRegionIdx = -1;
    openEpisodeNum = e.detail?.number || '01';
    renderEpisodes(getDict().sec11);
  });

  // Lightbox
  const lightbox = document.getElementById('imageLightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbCaption = document.getElementById('lightboxCaption');
  const lbClose = document.getElementById('lightboxClose');

  document.body.addEventListener('click', (e) => {
    const trigger = e.target.closest('.js-lightbox-trigger');
    if (trigger && lightbox && lbImg) {
      lbImg.src = trigger.dataset.src;
      lbImg.alt = trigger.dataset.caption || '';
      if (lbCaption) lbCaption.textContent = trigger.dataset.caption || '';
      lightbox.classList.add('open');
    }
  });

  const closeLb = () => lightbox?.classList.remove('open');
  lbClose?.addEventListener('click', closeLb);
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) closeLb(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });

  // Initial Render (Arabic Default)
  applyLanguage('ar');
});
