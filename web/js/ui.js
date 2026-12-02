/**
 * UI Rendering and Component Builders for Sala Vazia
 * Clean, Utility-First Design System
 */

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function renderClock(state) {
  const clockEl = document.getElementById('live-clock');
  const slotEl = document.getElementById('live-slot-badge');
  const dotEl = document.getElementById('live-dot');
  const statusEl = document.getElementById('live-status-label');

  if (clockEl) {
    clockEl.textContent = state.timeString;
  }

  if (slotEl) {
    if (state.currentSlot) {
      slotEl.textContent = `${state.currentSlot.code} (${state.currentSlot.start} – ${state.currentSlot.end})`;
    } else if (state.nextSlot && state.isExpediente) {
      slotEl.textContent = `Intervalo · Próxima: ${state.nextSlot.code} (${state.nextSlot.start})`;
    } else {
      slotEl.textContent = 'Fora de expediente';
    }
  }

  if (dotEl) {
    dotEl.className = 'live-dot';
    if (state.statusMode === 'active') {
      dotEl.classList.add('dot-active');
    } else if (state.statusMode === 'interval') {
      dotEl.classList.add('dot-interval');
    } else {
      dotEl.classList.add('dot-off');
    }
  }

  if (statusEl) {
    statusEl.textContent = `${state.dayName} · ${state.statusLabel}`;
  }
}

function renderGpsBanner(gpsState, nearestInfo) {
  const banner = document.getElementById('gps-banner');
  if (!banner) return;

  if (gpsState.loading) {
    banner.innerHTML = `
      <div class="gps-banner-card is-searching">
        <div class="gps-banner-content">
          <svg class="icon-inline" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/>
            <path d="M2 12h20"/>
          </svg>
          <span>Obtendo sua localização no campus para ordenar as salas...</span>
        </div>
      </div>
    `;
    banner.style.display = 'block';
    return;
  }

  if (gpsState.error || !gpsState.coords) {
    banner.innerHTML = `
      <div class="gps-banner-card">
        <div class="gps-banner-content">
          <svg class="icon-inline" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          <span>Localização não ativada. Use a busca ou ative o GPS para ordenar por proximidade.</span>
        </div>
        <div class="gps-banner-actions">
          <button id="btn-retry-gps" class="btn-banner-action" title="Ativar localização">Ativar GPS</button>
        </div>
      </div>
    `;
    banner.style.display = 'block';

    const retryBtn = document.getElementById('btn-retry-gps');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => window.App.requestGpsLocation());
    }
    return;
  }

  if (gpsState.coords && nearestInfo) {
    banner.innerHTML = `
      <div class="gps-banner-card is-active">
        <div class="gps-banner-content">
          <svg class="icon-inline" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          <span>Você está a <strong>${escapeHtml(nearestInfo.distanceFormatted)}</strong> do prédio <strong>${escapeHtml(nearestInfo.building.name)}</strong> · Salas ordenadas por distância</span>
        </div>
        <div class="gps-banner-actions">
          <button id="btn-refresh-gps" class="btn-banner-action" title="Atualizar localização">Atualizar</button>
        </div>
      </div>
    `;
    banner.style.display = 'block';

    const refreshBtn = document.getElementById('btn-refresh-gps');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => window.App.requestGpsLocation());
    }
    return;
  }

  banner.style.display = 'none';
}

function renderSourceNotice() {
  const banner = document.getElementById('source-notice');
  if (!banner) return;

  banner.innerHTML = `
    <div class="notice-banner-card is-warning">
      <svg class="notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
        <line x1="12" y1="9" x2="12" y2="13"/>
        <line x1="12" y1="17" x2="12.01" y2="17"/>
      </svg>
      <div class="notice-content">
        <strong>Como os dados funcionam:</strong> a disponibilidade vem das reservas de sala no SIGAA, coletadas pelos QR Codes.
        Sem uma reserva registrada, a sala aparece como livre.
      </div>
    </div>
  `;
  banner.style.display = 'block';
}

function renderMetrics(totalRooms, totalFree, totalOccupied, nearestInfo) {
  const freeEl = document.getElementById('metric-free');
  const occupiedEl = document.getElementById('metric-occupied');
  const nearestEl = document.getElementById('metric-nearest');
  const freeLabelEl = document.getElementById('free-rooms-label');

  if (totalRooms === 0) {
    if (freeEl) freeEl.textContent = '--';
    if (occupiedEl) occupiedEl.textContent = '--';
    if (nearestEl) nearestEl.textContent = '--';
    if (freeLabelEl) freeLabelEl.textContent = 'salas livres';
    return;
  }

  if (freeEl) freeEl.textContent = totalFree;
  if (occupiedEl) occupiedEl.textContent = totalOccupied;
  if (freeLabelEl) freeLabelEl.textContent = totalFree === 1 ? 'sala livre' : 'salas livres';
  if (nearestEl) {
    if (nearestInfo) {
      nearestEl.textContent = `${nearestInfo.key} · ${nearestInfo.distanceFormatted}`;
    } else {
      nearestEl.textContent = 'Ative o GPS';
    }
  }
}

function getSigaaRoomUrl(roomId) {
  // Preserve the QR Code route. The ignored origin parameter mitigates
  // intermittent 404 responses from the SIGAA public Apache front end.
  return `https://www.sigaa.ufs.br/sigaa/public/espaco_fisico/impressao_salas/${encodeURIComponent(roomId)}?origem=sala-vazia`;
}

function renderRoomCard(room, buildingInfo, distanceMeters) {
  const isOffHours = Boolean(room.is_off_hours);
  const isFree = Boolean(room.is_free_now);
  let stateClass = 'room-state-off';
  let statusClass = 'status-off';
  let statusLabel = 'Sem expediente';
  let projectionHtml = 'Fora do horário de expediente letivo';

  if (room.will_be_occupied_soon && !isOffHours) {
    stateClass = 'room-state-warning';
    statusClass = 'status-warning';
    statusLabel = 'Livre agora';
    const nextClassText = room.next_class ? ` · ${escapeHtml(room.next_class)}` : '';
    projectionHtml = `<strong>Ocupa às ${escapeHtml(room.next_slot_start || '')}</strong>${nextClassText}`;
  } else if (room.will_be_free_soon && !isOffHours) {
    stateClass = 'room-state-upcoming';
    statusClass = 'status-upcoming';
    statusLabel = `Libera às ${escapeHtml(room.next_slot_start || '')}`;
    projectionHtml = '<strong>Livre no próximo horário</strong>';
  } else if (isFree && !isOffHours) {
    stateClass = 'room-state-free';
    statusClass = 'status-free';
    statusLabel = 'Livre agora';
    projectionHtml = '<strong>Pelo restante do dia</strong>';
    if (room.free_until && room.free_until !== 'Resto do dia') {
      const nextClassText = room.next_class ? ` · Próx.: ${escapeHtml(room.next_class)}` : '';
      projectionHtml = `<strong>Até ${escapeHtml(room.free_until)}</strong>${nextClassText}`;
    }
  } else if (!isOffHours) {
    stateClass = 'room-state-occupied';
    statusClass = 'status-occupied';
    statusLabel = 'Em aula';
    const className = room.current_class ? escapeHtml(room.current_class) : 'Turma';
    const releaseTime = room.free_at ? escapeHtml(room.free_at) : 'fim do turno';
    projectionHtml = `<strong>${className}</strong> · Libera às <strong>${releaseTime}</strong>`;
  }

  const freeCount = room.free_slots_remaining !== undefined ? room.free_slots_remaining : room.free_slots_total;
  const freeCountHtml = typeof freeCount === 'number'
    ? `<span class="meta-item" title="Horários disponíveis hoje">${freeCount} ${freeCount === 1 ? 'horário hoje' : 'horários hoje'}</span>`
    : '';

  const distanceHtml = distanceMeters !== null
    ? `<span class="meta-item meta-distance">${escapeHtml(window.GeoEngine.formatDistance(distanceMeters))}</span>`
    : '';

  const roomDisplayTitle = room.room_number ? `Sala ${escapeHtml(room.room_number)}` : escapeHtml(room.name);
  const roomHeading = room.room_number
    ? `<span>Sala</span>${escapeHtml(room.room_number)}`
    : escapeHtml(room.name);
  const sigaaUrl = getSigaaRoomUrl(room.id);

  return `
    <article class="room-card ${stateClass}" data-room-id="${escapeHtml(room.id)}">
      <div class="room-identity">
        <h4 class="room-heading">${roomHeading}</h4>
        <span class="room-category">${escapeHtml(room.category || 'Sala de aula')}</span>
      </div>

      <div class="room-availability">
        <span class="room-status ${statusClass}"><span class="badge-dot"></span>${statusLabel}</span>
        <p class="room-projection">${projectionHtml}</p>
      </div>

      <div class="room-specs">
        <span class="meta-item">${room.capacity || 0} lugares</span>
        ${freeCountHtml}
        ${distanceHtml}
      </div>

      <div class="room-actions">
        <a class="btn-sigaa" href="${sigaaUrl}" target="_blank" rel="noopener noreferrer" aria-label="Abrir ${roomDisplayTitle} no SIGAA" title="Se o SIGAA retornar 404, recarregue a página para tentar outra instância do servidor.">
          SIGAA
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M15 3h6v6"/><path d="m10 14 11-11"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
          </svg>
        </a>
        <button class="btn-open-details" type="button" onclick="window.App.showRoomDetails(${room.id})" aria-label="Ver horários de ${roomDisplayTitle}">
          Horários
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>
          </svg>
        </button>
      </div>
    </article>
  `;
}

function renderRoomsGrid(rooms, buildings, userCoords, isPreview, totalCount, scheduleState) {
  const container = document.getElementById('rooms-grid');
  const countEl = document.getElementById('results-count');
  if (!container) return;

  if (scheduleState && !scheduleState.isExpediente) {
    container.innerHTML = `
      <div class="empty-state">
        <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"/>
          <polyline points="12 6 12 12 16 14"/>
        </svg>
        <h3>Expediente acadêmico encerrado</h3>
        <p>${escapeHtml(scheduleState.statusLabel)}. As atividades letivas nos campi ocorrem de segunda a sexta, das 07:30 às 22:15, e aos sábados, das 07:30 às 12:30.</p>
      </div>
    `;
    if (countEl) countEl.textContent = 'Expediente encerrado · Nenhuma sala ativa no momento';
    return;
  }

  if (rooms.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"/>
          <path d="m21 21-4.35-4.35"/>
          <line x1="8" y1="11" x2="14" y2="11"/>
        </svg>
        <h3>Nenhuma sala encontrada</h3>
        <p>Não há salas correspondentes aos filtros aplicados.</p>
        <button class="btn-reset-filters" onclick="window.App.resetFilters()">Redefinir filtros</button>
      </div>
    `;
    if (countEl) countEl.textContent = '0 salas encontradas';
    return;
  }

  if (countEl) {
    if (isPreview) {
      countEl.textContent = userCoords
        ? `${rooms.length} salas mais próximas · ${totalCount} disponíveis`
        : `${rooms.length} salas em destaque · ${totalCount} disponíveis`;
    } else {
      const freeCount = rooms.filter((r) => r.is_free_now).length;
      const occupiedCount = rooms.length - freeCount;
      if (occupiedCount > 0 && freeCount > 0) {
        countEl.textContent = `${rooms.length} salas encontradas (${freeCount} livres · ${occupiedCount} em aula)`;
      } else if (freeCount > 0) {
        countEl.textContent = `${rooms.length} ${rooms.length !== 1 ? 'salas livres encontradas' : 'sala livre encontrada'}`;
      } else {
        countEl.textContent = `${rooms.length} ${rooms.length !== 1 ? 'salas em aula encontradas' : 'sala em aula encontrada'}`;
      }
    }
  }

  const groupedRooms = new Map();
  rooms.forEach((room) => {
    if (!groupedRooms.has(room.building)) groupedRooms.set(room.building, []);
    groupedRooms.get(room.building).push(room);
  });

  const cardsHtml = Array.from(groupedRooms.entries()).map(([buildingKey, buildingRooms], groupIndex) => {
    const buildingInfo = buildings[buildingKey];
    const buildingName = buildingInfo ? buildingInfo.name : buildingKey;
    const campusName = buildingInfo ? buildingInfo.campus : 'UFS';
    const groupId = `building-group-${groupIndex}`;

    const roomRows = buildingRooms.map((room) => {
      let dist = null;
      if (userCoords && buildingInfo && typeof buildingInfo.lat === 'number') {
        dist = window.GeoEngine.haversineDistance(
          userCoords.lat,
          userCoords.lng,
          buildingInfo.lat,
          buildingInfo.lng
        );
      }
      return renderRoomCard(room, buildingInfo, dist);
    }).join('');

    return `
      <section class="room-building-group" aria-labelledby="${groupId}">
        <header class="building-header">
          <span class="building-index">${String(groupIndex + 1).padStart(2, '0')}</span>
          <div class="building-heading">
            <h3 id="${groupId}">${escapeHtml(buildingName)}</h3>
            <p>${escapeHtml(campusName)}</p>
          </div>
          <span class="building-room-count">${buildingRooms.length} ${buildingRooms.length === 1 ? 'sala' : 'salas'}</span>
        </header>
        <div class="building-rooms">${roomRows}</div>
      </section>
    `;
  }).join('');

  if (isPreview) {
    container.innerHTML = `
      ${cardsHtml}
      <div class="show-all-banner">
        <span>Resultados priorizados por disponibilidade${userCoords ? ' e distância' : ''}.</span>
        <button class="btn-show-all" onclick="window.App.setShowAll(true)">Ver todas as ${totalCount} salas</button>
      </div>
    `;
  } else {
    container.innerHTML = cardsHtml;
  }
}

window.UI = {
  escapeHtml,
  renderClock,
  renderGpsBanner,
  renderSourceNotice,
  renderMetrics,
  getSigaaRoomUrl,
  renderRoomCard,
  renderRoomsGrid
};
