/**
 * Bilingual Interactive World Map for ATHAR Season 1
 * Powered by verified Natural Earth 1:110m vector geometry & Natural Earth 1 projection.
 * Preserves all existing content, country names, episode associations, interactions & coordinates.
 */

class AtharWorldMap {
  constructor(mapContainer, inspectorContainer, coords) {
    this.mapContainer = mapContainer;
    this.inspectorContainer = inspectorContainer;
    this.coords = coords;
    this.activeId = 'albania';
    this.dict = null;
  }

  /** Exact Natural Earth 1 (Šavrič et al. 2011) projection matching WORLD_GEO_DATA */
  project(lat, lon) {
    const geo = window.WORLD_GEO_DATA;
    const p = geo?.projection || { centerLon: 12, scale: 182, offsetX: 500, offsetY: 278 };
    const A0 = 0.870700, A1 = -0.131979, A2 = -0.013791, A3 = 0.003971, A4 = -0.001529;
    const B0 = 1.007226, B1 = 0.015085, B2 = -0.044475, B3 = 0.028874, B4 = -0.005916;

    let dLon = lon - p.centerLon;
    if (dLon > 180) dLon -= 360;
    if (dLon < -180) dLon += 360;

    const lam = (dLon * Math.PI) / 180;
    const phi = (lat * Math.PI) / 180;
    const phi2 = phi * phi;
    const phi4 = phi2 * phi2;

    const xRaw = lam * (A0 + phi2 * (A1 + phi2 * (A2 + phi4 * phi2 * (A3 + phi2 * A4))));
    const yRaw = phi * (B0 + phi2 * (B1 + phi2 * (B2 + phi2 * (B3 + phi2 * B4))));

    return {
      x: Math.round((p.offsetX + xRaw * p.scale) * 10) / 10,
      y: Math.round((p.offsetY - yRaw * p.scale) * 10) / 10
    };
  }

  setLocale(sec11Dict) {
    this.dict = sec11Dict;
    this.render();
  }

  render() {
    if (!this.dict || !this.mapContainer || !this.inspectorContainer) return;
    const d = this.dict;
    const geo = window.WORLD_GEO_DATA;
    const doha = this.project(25.28, 51.53);

    // Non-overlapping cartographic label offsets (markers remain at exact lat/lon)
    const labelOffsets = {
      bosnia: { dx: -14, dy: -18, anchor: 'end' },
      kosovo: { dx: 16, dy: -5, anchor: 'start' },
      albania: { dx: -12, dy: 18, anchor: 'end' },
      syria: { dx: 14, dy: -10, anchor: 'start' },
      chad: { dx: 0, dy: -14, anchor: 'middle' },
      somalia: { dx: 14, dy: 6, anchor: 'start' },
      bangladesh: { dx: 14, dy: -8, anchor: 'start' }
    };

    const countryPolygons = (geo?.countries || []).map((c) => {
      const isTarget = Boolean(c.targetId);
      const isActive = c.targetId && c.targetId === this.activeId;
      const cls = isActive
        ? 'map-land map-land--active'
        : (isTarget ? 'map-land map-land--target' : 'map-land');
      const interactiveAttr = isTarget ? `data-country="${c.targetId}" style="cursor:pointer;"` : '';
      return `<path class="${cls}" d="${c.d}" ${interactiveAttr}/>`;
    }).join('');

    const arcs = d.countries.map((c) => {
      const coord = this.coords[c.id];
      const pt = this.project(coord.lat, coord.lon);
      const mx = (doha.x + pt.x) / 2;
      const my = Math.min(doha.y, pt.y) - 28;
      const activeCls = c.id === this.activeId ? 'map-route-arc map-route-arc--active' : 'map-route-arc';
      return `<path class="${activeCls}" d="M${doha.x},${doha.y} Q${mx},${my} ${pt.x},${pt.y}" />`;
    }).join('');

    const pins = d.countries.map((c) => {
      const coord = this.coords[c.id];
      const pt = this.project(coord.lat, coord.lon);
      const isActive = c.id === this.activeId;
      const off = labelOffsets[c.id] || { dx: 0, dy: -12, anchor: 'middle' };
      return `
        <g class="map-pin-group ${isActive ? 'active' : ''}" data-country="${c.id}" tabindex="0" role="button" aria-label="${c.name}">
          <circle cx="${pt.x}" cy="${pt.y}" r="14" fill="transparent" pointer-events="all"></circle>
          <circle class="map-pin-pulse" cx="${pt.x}" cy="${pt.y}" r="${isActive ? 14 : 9}"></circle>
          <circle class="map-pin-dot" cx="${pt.x}" cy="${pt.y}" r="${isActive ? 5.5 : 4}"></circle>
          <text class="map-pin-label" x="${pt.x + off.dx}" y="${pt.y + off.dy}" text-anchor="${off.anchor}">${c.name}</text>
        </g>
      `;
    }).join('');

    this.mapContainer.innerHTML = `
      <svg class="world-map-svg" width="100%" viewBox="${geo?.viewBox || '0 0 1000 520'}" role="img" aria-label="${d.mapAria}">
        <path class="map-ocean" d="${geo?.outline || ''}"/>
        <path class="map-graticule" d="${geo?.graticule || ''}"/>
        <g class="map-countries">${countryPolygons}</g>
        <g class="map-arcs">${arcs}</g>
        <g class="map-hub">
          <circle cx="${doha.x}" cy="${doha.y}" r="4.2" fill="#8A1538" stroke="#FFFFFF" stroke-width="1.5"></circle>
          <text class="map-hub-label" x="${doha.x + 8}" y="${doha.y + 4}">${d.dohaLabel}</text>
        </g>
        <g class="map-pins">${pins}</g>
      </svg>
    `;

    const bindSelect = (el) => {
      const select = () => {
        this.activeId = el.dataset.country;
        this.render();
      };
      el.addEventListener('click', select);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select();
        }
      });
    };

    this.mapContainer.querySelectorAll('.map-pin-group, .map-land--target, .map-land--active').forEach(bindSelect);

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
