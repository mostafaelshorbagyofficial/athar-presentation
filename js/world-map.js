/**
 * Bilingual Interactive SVG World Map for ATHAR Season 1
 * Preserves active country across language switches.
 */

class AtharWorldMap {
  constructor(mapContainer, inspectorContainer, coords) {
    this.mapContainer = mapContainer;
    this.inspectorContainer = inspectorContainer;
    this.coords = coords;
    this.activeId = 'albania';
    this.dict = null;
  }

  project(lat, lon) {
    const minLon = -20, maxLon = 115;
    const maxLat = 62, minLat = -12;
    const x = ((lon - minLon) / (maxLon - minLon)) * 900;
    const y = ((maxLat - lat) / (maxLat - minLat)) * 460;
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  }

  setLocale(sec11Dict) {
    this.dict = sec11Dict;
    this.render();
  }

  render() {
    if (!this.dict || !this.mapContainer || !this.inspectorContainer) return;
    const d = this.dict;
    const doha = this.project(25.28, 51.53);

    const landPaths = `
      <path class="map-land" d="M72,92 L120,76 L172,56 L220,42 L290,34 L365,42 L412,68 L410,115 L368,125 L335,148 L302,155 L286,174 L268,170 L256,144 L232,146 L216,128 L182,138 L152,144 L126,134 L106,154 L76,152 Z"/>
      <path class="map-land" d="M98,64 L122,56 L128,86 L102,90 Z"/>
      <path class="map-land" d="M76,172 L145,164 L218,176 L278,184 L328,184 L356,216 L388,266 L418,284 L452,292 L462,318 L434,368 L398,426 L362,452 L292,448 L252,388 L224,332 L152,324 L98,302 L68,256 L58,212 Z"/>
      <path class="map-land" d="M362,158 L418,156 L454,174 L486,204 L518,236 L502,276 L454,296 L422,262 L386,214 L366,184 Z"/>
      <path class="map-land" d="M312,148 L382,142 L426,146 L422,166 L364,168 L314,164 Z"/>
      <path class="map-land" d="M426,146 L496,120 L585,96 L695,88 L810,96 L878,142 L862,214 L812,264 L782,312 L752,306 L734,264 L710,272 L674,328 L644,326 L618,274 L588,242 L538,228 L496,208 L454,174 Z"/>
      <path class="map-land" d="M674,336 L686,338 L684,354 L672,352 Z"/>
    `;

    const arcs = d.countries.map((c) => {
      const coord = this.coords[c.id];
      const pt = this.project(coord.lat, coord.lon);
      const mx = (doha.x + pt.x) / 2;
      const my = Math.min(doha.y, pt.y) - 34;
      return `<path class="map-route-arc" d="M${doha.x},${doha.y} Q${mx},${my} ${pt.x},${pt.y}" />`;
    }).join('');

    const pins = d.countries.map((c) => {
      const coord = this.coords[c.id];
      const pt = this.project(coord.lat, coord.lon);
      const isActive = c.id === this.activeId;
      return `
        <g class="map-pin-group ${isActive ? 'active' : ''}" data-country="${c.id}" tabindex="0" role="button" aria-label="${c.name}">
          <circle class="map-pin-pulse" cx="${pt.x}" cy="${pt.y}" r="${isActive ? 17 : 11}"></circle>
          <circle class="map-pin-dot" cx="${pt.x}" cy="${pt.y}" r="${isActive ? 7.5 : 5.5}"></circle>
          <text class="map-pin-label" x="${pt.x}" y="${pt.y - 13}" text-anchor="middle">${c.name}</text>
        </g>
      `;
    }).join('');

    this.mapContainer.innerHTML = `
      <svg class="world-map-svg" viewBox="0 0 900 460" role="img" aria-label="${d.mapAria}">
        <line class="map-grid-line" x1="0" y1="115" x2="900" y2="115"/>
        <line class="map-grid-line" x1="0" y1="230" x2="900" y2="230"/>
        <line class="map-grid-line" x1="0" y1="345" x2="900" y2="345"/>
        <line class="map-grid-line" x1="225" y1="0" x2="225" y2="460"/>
        <line class="map-grid-line" x1="450" y1="0" x2="450" y2="460"/>
        <line class="map-grid-line" x1="675" y1="0" x2="675" y2="460"/>
        ${landPaths}
        ${arcs}
        <g>
          <circle cx="${doha.x}" cy="${doha.y}" r="5" fill="#8A1538" stroke="#FFFFFF" stroke-width="1.8"></circle>
          <text x="${doha.x + 10}" y="${doha.y + 4}" fill="#DFBF74" font-size="10" font-weight="700">${d.dohaLabel}</text>
        </g>
        ${pins}
      </svg>
    `;

    this.mapContainer.querySelectorAll('.map-pin-group').forEach((g) => {
      const select = () => {
        this.activeId = g.dataset.country;
        this.render();
      };
      g.addEventListener('click', select);
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select();
        }
      });
    });

    const activeCountry = d.countries.find((x) => x.id === this.activeId) || d.countries[0];
    const relatedEps = d.episodes.filter((ep) => ep.countryId === activeCountry.id);
    const countryPhoto = window.ATHAR_ASSETS?.countryPhotos?.[activeCountry.id] || '';

    this.inspectorContainer.innerHTML = `
      <div>
        <div class="country-pills">
          ${d.countries.map((item) => `
            <button type="button" class="country-pill ${item.id === this.activeId ? 'active' : ''}" data-country="${item.id}">
              ${item.name}
            </button>
          `).join('')}
        </div>

        ${countryPhoto ? `
          <div class="country-preview-photo js-lightbox-trigger" data-src="${countryPhoto}" data-caption="${activeCountry.name} — ${activeCountry.region}">
            <img src="${countryPhoto}" alt="${activeCountry.name}" loading="lazy">
          </div>
        ` : ''}

        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px;">
          <span class="case-tag" style="margin:0;">${activeCountry.region}</span>
          <span style="font-size:0.78rem;color:var(--ink-muted);">${relatedEps.length} ${d.episodesCountLabel}</span>
        </div>

        <h3 style="font-size:1.6rem;font-weight:700;margin-bottom:10px;">${activeCountry.name}</h3>
        <p style="font-size:0.9rem;color:var(--ink-secondary);margin-bottom:18px;">${activeCountry.summary}</p>

        <div style="border-top:1px solid var(--border-subtle);padding-top:14px;">
          <div style="font-size:0.78rem;font-weight:700;color:var(--accent-gold-light);margin-bottom:10px;">
            ${d.proposedInCountry} ${activeCountry.name}:
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${relatedEps.map((ep) => `
              <a href="#episodesAnchor" class="js-jump-ep" data-ep="${ep.number}" style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;background:var(--surface-secondary);border:1px solid var(--border-subtle);">
                <span style="font-weight:700;color:var(--accent-gold-light);font-size:0.86rem;">${ep.number}</span>
                <div>
                  <div style="font-size:0.86rem;font-weight:700;">${ep.title}</div>
                  <div style="font-size:0.75rem;color:var(--ink-muted);">${ep.field}</div>
                </div>
              </a>
            `).join('')}
          </div>
        </div>
      </div>

      <div style="font-size:0.78rem;color:var(--ink-muted);border-top:1px solid var(--border-subtle);padding-top:12px;">
        ${d.mainFocusLabel} <strong style="color:var(--ink-primary);">${activeCountry.focus}</strong>
      </div>
    `;

    this.inspectorContainer.querySelectorAll('.country-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeId = btn.dataset.country;
        this.render();
      });
    });

    this.inspectorContainer.querySelectorAll('.js-jump-ep').forEach((link) => {
      link.addEventListener('click', () => {
        window.dispatchEvent(new CustomEvent('athar:open-episode', { detail: { number: link.dataset.ep } }));
      });
    });
  }
}

window.AtharWorldMap = AtharWorldMap;
