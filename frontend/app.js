const API_BASE = 'http://localhost:5000/api';

const state = {
  token: localStorage.getItem('servisRotaToken'),
  currentUser: null,
  view: 'overview',
  lines: [],
  passengers: [],
  drivers: [],
  shuttles: [],
  routes: [],
  driverRoutes: [],
  report: null,
  mapLineFilter: '',
  mapActiveOnly: true,
  selectedPassengerProfileId: null
};

const elements = {
  loginPanel: document.getElementById('loginPanel'),
  dashboard: document.getElementById('dashboard'),
  loginForm: document.getElementById('loginForm'),
  loginMessage: document.getElementById('loginMessage'),
  appMessage: document.getElementById('appMessage'),
  logoutButton: document.getElementById('logoutButton'),
  refreshButton: document.getElementById('refreshButton'),
  viewTitle: document.getElementById('viewTitle'),
  userRole: document.getElementById('userRole'),
  lineCount: document.getElementById('lineCount'),
  passengerCount: document.getElementById('passengerCount'),
  driverCount: document.getElementById('driverCount'),
  shuttleCount: document.getElementById('shuttleCount'),
  routeCount: document.getElementById('routeCount'),
  reportTotalRoutes: document.getElementById('reportTotalRoutes'),
  reportScheduled: document.getElementById('reportScheduled'),
  reportInProgress: document.getElementById('reportInProgress'),
  reportCompleted: document.getElementById('reportCompleted'),
  reportCancelled: document.getElementById('reportCancelled'),
  linesTable: document.getElementById('linesTable'),
  passengersTable: document.getElementById('passengersTable'),
  driversTable: document.getElementById('driversTable'),
  shuttlesTable: document.getElementById('shuttlesTable'),
  routesTable: document.getElementById('routesTable'),
  driverRoutesTable: document.getElementById('driverRoutesTable'),
  reportLinesTable: document.getElementById('reportLinesTable'),
  reportDriversTable: document.getElementById('reportDriversTable'),
  mapBoard: document.getElementById('mapBoard'),
  mapList: document.getElementById('mapList'),
  mapDetail: document.getElementById('mapDetail'),
  mapLineFilter: document.getElementById('mapLineFilter'),
  mapActiveOnly: document.getElementById('mapActiveOnly'),
  passengerLineSelect: document.getElementById('passengerLineSelect'),
  shuttleLineSelect: document.getElementById('shuttleLineSelect'),
  shuttleDriverSelect: document.getElementById('shuttleDriverSelect'),
  routeLineSelect: document.getElementById('routeLineSelect'),
  routeDateInput: document.getElementById('routeDateInput'),
  driverRouteDateInput: document.getElementById('driverRouteDateInput'),
  reportDateInput: document.getElementById('reportDateInput'),
  routeForm: document.getElementById('routeForm'),
  reportForm: document.getElementById('reportForm'),
  loadRoutesButton: document.getElementById('loadRoutesButton'),
  loadDriverRoutesButton: document.getElementById('loadDriverRoutesButton'),
  lineForm: document.getElementById('lineForm'),
  passengerForm: document.getElementById('passengerForm'),
  driverForm: document.getElementById('driverForm'),
  shuttleForm: document.getElementById('shuttleForm'),
  editModal: document.getElementById('editModal'),
  editModalForm: document.getElementById('editModalForm'),
  modalTitle: document.getElementById('modalTitle'),
  modalFields: document.getElementById('modalFields'),
  modalMessage: document.getElementById('modalMessage'),
  modalCloseButton: document.getElementById('modalCloseButton'),
  modalCancelButton: document.getElementById('modalCancelButton')
};

let activeModalSubmit = null;

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Istek basarisiz oldu');
  }

  return data;
}

function formToPayload(form) {
  return Array.from(new FormData(form).entries()).reduce((payload, [key, value]) => {
    if (value === '') {
      return payload;
    }

    if (['start_latitude', 'start_longitude', 'end_latitude', 'end_longitude', 'latitude', 'longitude'].includes(key)) {
      payload[key] = Number(value);
      return payload;
    }

    if (['estimated_duration_minutes', 'seat_capacity', 'assigned_line_id', 'current_driver_id', 'line_id'].includes(key)) {
      payload[key] = Number(value);
      return payload;
    }

    payload[key] = value;
    return payload;
  }, {});
}

function setMessage(message, isError = false) {
  elements.appMessage.textContent = message;
  elements.appMessage.style.color = isError ? '#b91c1c' : '#65717c';
}

function showAuthenticated(isAuthenticated) {
  elements.loginPanel.classList.toggle('hidden', isAuthenticated);
  elements.dashboard.classList.toggle('hidden', !isAuthenticated);
  elements.logoutButton.classList.toggle('hidden', !isAuthenticated);
}

function setView(view) {
  state.view = view;
  const titles = {
    overview: 'Ozet',
    lines: 'Hatlar',
    passengers: 'Personel',
    drivers: 'Suruculer',
    shuttles: 'Servisler',
    routes: 'Rotalar',
    reports: 'Raporlar',
    driverRoutes: 'Bugunku Rota',
    map: 'Harita'
  };

  document.querySelectorAll('.nav-tab').forEach((button) => {
    button.classList.toggle('active', button.dataset.view === view);
  });

  document.querySelectorAll('.view, #overviewView').forEach((section) => {
    section.classList.add('hidden');
  });

  document.getElementById(`${view}View`).classList.remove('hidden');
  elements.viewTitle.textContent = titles[view];
}

function renderSelect(select, items, labelKey, placeholder) {
  select.innerHTML = `<option value="">${placeholder}</option>`;
  items.forEach((item) => {
    const option = document.createElement('option');
    option.value = item.id;
    option.textContent = item[labelKey];
    select.appendChild(option);
  });
}

function createField(field) {
  const label = document.createElement('label');
  label.textContent = field.label;

  const input =
    field.type === 'select' ? document.createElement('select') : document.createElement('input');

  input.name = field.name;

  if (field.type && field.type !== 'select') {
    input.type = field.type;
  }

  if (field.step) {
    input.step = field.step;
  }

  if (field.min) {
    input.min = field.min;
  }

  if (field.required) {
    input.required = true;
  }

  if (field.type === 'select') {
    (field.options || []).forEach((optionData) => {
      const option = document.createElement('option');
      option.value = optionData.value;
      option.textContent = optionData.label;
      input.appendChild(option);
    });
  }

  input.value = field.value ?? '';
  label.appendChild(input);
  return label;
}

function openModal(title, fields, onSubmit) {
  elements.modalTitle.textContent = title;
  elements.modalFields.innerHTML = '';
  elements.modalMessage.textContent = '';
  fields.forEach((field) => elements.modalFields.appendChild(createField(field)));
  activeModalSubmit = onSubmit;
  elements.editModal.classList.remove('hidden');
  const firstInput = elements.modalFields.querySelector('input, select');

  if (firstInput) {
    firstInput.focus();
  }
}

function closeModal() {
  activeModalSubmit = null;
  elements.editModal.classList.add('hidden');
  elements.editModalForm.reset();
}

function modalPayload() {
  return Array.from(new FormData(elements.editModalForm).entries()).reduce((payload, [key, value]) => {
    const nullableNumberFields = ['assigned_line_id', 'current_driver_id', 'line_id'];
    const numberFields = [
      'start_latitude',
      'start_longitude',
      'end_latitude',
      'end_longitude',
      'latitude',
      'longitude',
      'estimated_duration_minutes',
      'seat_capacity'
    ];

    if (nullableNumberFields.includes(key)) {
      payload[key] = value === '' ? null : Number(value);
      return payload;
    }

    if (numberFields.includes(key)) {
      payload[key] = value === '' ? null : Number(value);
      return payload;
    }

    payload[key] = value;
    return payload;
  }, {});
}

function renderTable(tbody, rows, columns) {
  tbody.innerHTML = '';

  if (!rows.length) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = columns.length;
    cell.textContent = 'Kayit yok';
    row.appendChild(cell);
    tbody.appendChild(row);
    return;
  }

  rows.forEach((item) => {
    const row = document.createElement('tr');

    columns.forEach((column) => {
      const cell = document.createElement('td');
      const value = column.render(item);

      if (value instanceof Node) {
        cell.appendChild(value);
      } else {
        cell.textContent = value;
      }

      row.appendChild(cell);
    });

    tbody.appendChild(row);
  });
}

function statusBadge(isActive) {
  const badge = document.createElement('span');
  badge.className = `badge${isActive ? '' : ' off'}`;
  badge.textContent = isActive ? 'Aktif' : 'Pasif';
  return badge;
}

function routeStatusBadge(status) {
  const badge = document.createElement('span');
  badge.className = `badge${status === 'Scheduled' ? '' : ' off'}`;
  badge.textContent = status;
  return badge;
}

function todayString() {
  return new Date().toISOString().slice(0, 10);
}

function initials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function renderMap() {
  renderSelect(elements.mapLineFilter, state.lines.filter((line) => line.is_active), 'line_name', 'Tum hatlar');
  elements.mapLineFilter.value = state.mapLineFilter;
  elements.mapActiveOnly.checked = state.mapActiveOnly;

  const markers = state.passengers
    .map((passenger) => ({
      passenger,
      location: passenger.passenger_profile?.location
    }))
    .filter((item) => item.location?.latitude != null && item.location?.longitude != null)
    .filter((item) => !state.mapActiveOnly || item.passenger.is_active)
    .filter((item) => {
      if (!state.mapLineFilter) {
        return true;
      }

      return String(item.passenger.passenger_profile?.assigned_line?.id || '') === state.mapLineFilter;
    });

  elements.mapBoard.innerHTML = '';
  elements.mapList.innerHTML = '';
  elements.mapDetail.innerHTML = '';

  if (!markers.length) {
    elements.mapBoard.textContent = 'Konum bilgisi olan personel yok';
    elements.mapList.textContent = 'Kayit yok';
    elements.mapDetail.textContent = 'Filtreyi degistirerek tekrar deneyebilirsin';
    return;
  }

  if (
    state.selectedPassengerProfileId &&
    !markers.some((item) => item.passenger.passenger_profile?.id === state.selectedPassengerProfileId)
  ) {
    state.selectedPassengerProfileId = null;
  }

  const latitudes = markers.map((item) => item.location.latitude);
  const longitudes = markers.map((item) => item.location.longitude);
  const minLat = Math.min(...latitudes);
  const maxLat = Math.max(...latitudes);
  const minLng = Math.min(...longitudes);
  const maxLng = Math.max(...longitudes);
  const latRange = maxLat - minLat || 0.01;
  const lngRange = maxLng - minLng || 0.01;

  markers.forEach(({ passenger, location }) => {
    const isSelected = passenger.passenger_profile?.id === state.selectedPassengerProfileId;
    const x = 8 + ((location.longitude - minLng) / lngRange) * 84;
    const y = 92 - ((location.latitude - minLat) / latRange) * 84;
    const marker = document.createElement('button');
    marker.type = 'button';
    marker.className = `map-marker${isSelected ? ' selected' : ''}`;
    marker.style.left = `${x}%`;
    marker.style.top = `${y}%`;
    marker.title = `${passenger.full_name} - ${passenger.passenger_profile?.home_address || ''}`;
    marker.textContent = initials(passenger.full_name);
    marker.addEventListener('click', () => {
      state.selectedPassengerProfileId = passenger.passenger_profile.id;
      renderMap();
    });
    elements.mapBoard.appendChild(marker);

    const item = document.createElement('div');
    item.className = `map-list-item${isSelected ? ' selected' : ''}`;
    const name = document.createElement('strong');
    const address = document.createElement('span');
    const coordinates = document.createElement('span');
    name.textContent = passenger.full_name;
    address.textContent = passenger.passenger_profile?.home_address || '-';
    coordinates.textContent = `${location.latitude}, ${location.longitude}`;
    item.append(name, address, coordinates);
    item.addEventListener('click', () => {
      state.selectedPassengerProfileId = passenger.passenger_profile.id;
      renderMap();
    });
    elements.mapList.appendChild(item);
  });

  const selected =
    markers.find((item) => item.passenger.passenger_profile?.id === state.selectedPassengerProfileId) || markers[0];
  const { passenger, location } = selected;
  state.selectedPassengerProfileId = passenger.passenger_profile.id;
  elements.mapDetail.append(
    detailLine(passenger.full_name, true),
    detailLine(passenger.passenger_profile?.assigned_line?.line_name || 'Hatsiz'),
    detailLine(passenger.passenger_profile?.home_address || '-'),
    detailLine(`${location.latitude}, ${location.longitude}`),
    detailLine(passenger.phone_number || 'Telefon yok')
  );
}

function detailLine(text, strong = false) {
  const element = document.createElement(strong ? 'strong' : 'span');
  element.textContent = text;
  return element;
}

function createActionButton(label, onClick, variant = '') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `table-button${variant ? ` ${variant}` : ''}`;
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

function actionGroup(buttons) {
  const group = document.createElement('div');
  group.className = 'action-group';
  buttons.forEach((button) => group.appendChild(button));
  return group;
}

function readOptionalNumber(value) {
  if (value === null) {
    return undefined;
  }

  if (value.trim() === '') {
    return null;
  }

  const numberValue = Number(value);
  return Number.isNaN(numberValue) ? undefined : numberValue;
}

async function editLine(line) {
  openModal(
    'Hat Duzenle',
    [
      { name: 'line_name', label: 'Hat adi', value: line.line_name, required: true },
      { name: 'description', label: 'Aciklama', value: line.description || '' },
      {
        name: 'estimated_duration_minutes',
        label: 'Tahmini sure dakika',
        type: 'number',
        min: '1',
        value: line.estimated_duration_minutes || ''
      }
    ],
    async () => {
      await request(`/lines/${line.id}`, {
        method: 'PATCH',
        body: JSON.stringify(modalPayload())
      });
      closeModal();
      await loadDashboard();
      setMessage('Hat guncellendi');
    }
  );
}

async function deactivateLine(line) {
  if (!confirm(`${line.line_name} pasife alinsin mi?`)) {
    return;
  }

  await request(`/lines/${line.id}`, { method: 'DELETE' });
  await loadDashboard();
  setMessage('Hat pasife alindi');
}

async function editPassenger(user) {
  const profile = user.passenger_profile;

  if (!profile) {
    setMessage('Personel profili bulunamadi', true);
    return;
  }

  openModal(
    'Personel Duzenle',
    [
      { name: 'full_name', label: 'Ad soyad', value: user.full_name, required: true },
      { name: 'email', label: 'E-posta', type: 'email', value: user.email, required: true },
      { name: 'phone_number', label: 'Telefon', value: user.phone_number || '' },
      { name: 'home_address', label: 'Ev adresi', value: profile.home_address || '', required: true },
      {
        name: 'assigned_line_id',
        label: 'Hat',
        type: 'select',
        value: profile.assigned_line?.id || '',
        options: [
          { value: '', label: 'Hatsiz' },
          ...state.lines
            .filter((line) => line.is_active)
            .map((line) => ({ value: line.id, label: line.line_name }))
        ]
      }
    ],
    async () => {
      await request(`/users/passengers/${profile.id}`, {
        method: 'PATCH',
        body: JSON.stringify(modalPayload())
      });
      closeModal();
      await loadDashboard();
      setMessage('Personel guncellendi');
    }
  );
}

async function deactivatePassenger(user) {
  const profile = user.passenger_profile;

  if (!profile) {
    setMessage('Personel profili bulunamadi', true);
    return;
  }

  if (!confirm(`${user.full_name} pasife alinsin mi?`)) {
    return;
  }

  await request(`/users/passengers/${profile.id}`, { method: 'DELETE' });
  await loadDashboard();
  setMessage('Personel pasife alindi');
}

async function editDriver(user) {
  openModal(
    'Surucu Duzenle',
    [
      { name: 'full_name', label: 'Ad soyad', value: user.full_name, required: true },
      { name: 'email', label: 'E-posta', type: 'email', value: user.email, required: true },
      { name: 'phone_number', label: 'Telefon', value: user.phone_number || '' }
    ],
    async () => {
      await request(`/users/drivers/${user.id}`, {
        method: 'PATCH',
        body: JSON.stringify(modalPayload())
      });
      closeModal();
      await loadDashboard();
      setMessage('Surucu guncellendi');
    }
  );
}

async function deactivateDriver(user) {
  if (!confirm(`${user.full_name} pasife alinsin mi?`)) {
    return;
  }

  await request(`/users/drivers/${user.id}`, { method: 'DELETE' });
  await loadDashboard();
  setMessage('Surucu pasife alindi');
}

async function editShuttle(shuttle) {
  openModal(
    'Servis Araci Duzenle',
    [
      { name: 'license_plate', label: 'Plaka', value: shuttle.license_plate, required: true },
      {
        name: 'seat_capacity',
        label: 'Koltuk kapasitesi',
        type: 'number',
        min: '1',
        value: shuttle.seat_capacity,
        required: true
      },
      { name: 'vehicle_model', label: 'Model', value: shuttle.vehicle_model || '' },
      {
        name: 'current_driver_id',
        label: 'Surucu',
        type: 'select',
        value: shuttle.Driver?.id || '',
        options: [
          { value: '', label: 'Surucusuz' },
          ...state.drivers
            .filter((driver) => driver.is_active)
            .map((driver) => ({ value: driver.id, label: driver.full_name }))
        ]
      },
      {
        name: 'line_id',
        label: 'Hat',
        type: 'select',
        value: shuttle.Line?.id || '',
        options: [
          { value: '', label: 'Hatsiz' },
          ...state.lines
            .filter((line) => line.is_active)
            .map((line) => ({ value: line.id, label: line.line_name }))
        ]
      }
    ],
    async () => {
      await request(`/shuttles/${shuttle.id}`, {
        method: 'PATCH',
        body: JSON.stringify(modalPayload())
      });
      closeModal();
      await loadDashboard();
      setMessage('Servis araci guncellendi');
    }
  );
}

async function deactivateShuttle(shuttle) {
  if (!confirm(`${shuttle.license_plate} pasife alinsin mi?`)) {
    return;
  }

  await request(`/shuttles/${shuttle.id}`, { method: 'DELETE' });
  await loadDashboard();
  setMessage('Servis araci pasife alindi');
}

function render() {
  elements.lineCount.textContent = state.lines.length;
  elements.passengerCount.textContent = state.passengers.length;
  elements.driverCount.textContent = state.drivers.length;
  elements.shuttleCount.textContent = state.shuttles.length;
  elements.routeCount.textContent = state.routes.length;

  renderSelect(elements.passengerLineSelect, state.lines.filter((line) => line.is_active), 'line_name', 'Hat sec');
  renderSelect(elements.shuttleLineSelect, state.lines.filter((line) => line.is_active), 'line_name', 'Hat sec');
  renderSelect(elements.shuttleDriverSelect, state.drivers.filter((driver) => driver.is_active), 'full_name', 'Surucu sec');
  renderSelect(elements.routeLineSelect, state.lines.filter((line) => line.is_active), 'line_name', 'Hat sec');

  renderTable(elements.linesTable, state.lines, [
    { render: (line) => line.line_name },
    { render: (line) => (line.estimated_duration_minutes ? `${line.estimated_duration_minutes} dk` : '-') },
    { render: (line) => String(line.passenger_count || 0) },
    { render: (line) => statusBadge(line.is_active) },
    {
      render: (line) =>
        actionGroup([
          createActionButton('Duzenle', () => editLine(line).catch((error) => setMessage(error.message, true))),
          createActionButton('Pasife al', () => deactivateLine(line).catch((error) => setMessage(error.message, true)), 'danger')
        ])
    }
  ]);

  renderTable(elements.passengersTable, state.passengers, [
    { render: (user) => user.full_name },
    { render: (user) => user.passenger_profile?.home_address || '-' },
    { render: (user) => user.passenger_profile?.assigned_line?.line_name || '-' },
    { render: (user) => statusBadge(user.is_active) },
    {
      render: (user) =>
        actionGroup([
          createActionButton('Duzenle', () => editPassenger(user).catch((error) => setMessage(error.message, true))),
          createActionButton(
            'Pasife al',
            () => deactivatePassenger(user).catch((error) => setMessage(error.message, true)),
            'danger'
          )
        ])
    }
  ]);

  renderTable(elements.driversTable, state.drivers, [
    { render: (user) => user.full_name },
    { render: (user) => user.email },
    { render: (user) => user.phone_number || '-' },
    { render: (user) => statusBadge(user.is_active) },
    {
      render: (user) =>
        actionGroup([
          createActionButton('Duzenle', () => editDriver(user).catch((error) => setMessage(error.message, true))),
          createActionButton('Pasife al', () => deactivateDriver(user).catch((error) => setMessage(error.message, true)), 'danger')
        ])
    }
  ]);

  renderTable(elements.shuttlesTable, state.shuttles, [
    { render: (shuttle) => shuttle.license_plate },
    { render: (shuttle) => `${shuttle.seat_capacity} koltuk` },
    { render: (shuttle) => shuttle.Driver?.full_name || '-' },
    { render: (shuttle) => shuttle.Line?.line_name || '-' },
    {
      render: (shuttle) =>
        actionGroup([
          createActionButton('Duzenle', () => editShuttle(shuttle).catch((error) => setMessage(error.message, true))),
          createActionButton(
            'Pasife al',
            () => deactivateShuttle(shuttle).catch((error) => setMessage(error.message, true)),
            'danger'
          )
        ])
    }
  ]);

  renderTable(elements.routesTable, state.routes, [
    { render: (route) => String(route.sequence_number) },
    { render: (route) => route.passenger?.full_name || '-' },
    { render: (route) => route.shuttle?.license_plate || '-' },
    { render: (route) => route.shuttle?.driver?.full_name || '-' },
    { render: (route) => routeStatusBadge(route.route_status) },
    { render: (route) => routeActions(route) }
  ]);

  renderTable(elements.driverRoutesTable, state.driverRoutes, [
    { render: (route) => String(route.sequence_number) },
    { render: (route) => route.passenger?.full_name || '-' },
    { render: (route) => route.passenger?.home_address || '-' },
    { render: (route) => route.passenger?.phone_number || '-' },
    { render: (route) => routeStatusBadge(route.route_status) },
    { render: (route) => driverRouteActions(route) }
  ]);

  renderReport();

  renderMap();
}

function renderReport() {
  const report = state.report || {
    totals: {
      total_routes: 0,
      scheduled: 0,
      in_progress: 0,
      completed: 0,
      cancelled: 0
    },
    by_line: [],
    by_driver: []
  };

  elements.reportTotalRoutes.textContent = report.totals.total_routes;
  elements.reportScheduled.textContent = report.totals.scheduled;
  elements.reportInProgress.textContent = report.totals.in_progress;
  elements.reportCompleted.textContent = report.totals.completed;
  elements.reportCancelled.textContent = report.totals.cancelled;

  renderTable(elements.reportLinesTable, report.by_line, [
    { render: (item) => item.name },
    { render: (item) => String(item.total_routes) },
    { render: (item) => String(item.completed) },
    { render: (item) => String(item.cancelled) }
  ]);

  renderTable(elements.reportDriversTable, report.by_driver, [
    { render: (item) => item.name },
    { render: (item) => String(item.total_routes) },
    { render: (item) => String(item.completed) },
    { render: (item) => String(item.cancelled) }
  ]);
}

async function loadDashboard() {
  const me = await request('/auth/me');
  elements.userRole.textContent = `${me.data.full_name} - ${me.data.role}`;
  state.currentUser = me.data;

  if (me.data.role === 'Driver') {
    await loadDriverRoutes();
    renderRoleNavigation('Driver');
    showAuthenticated(true);
    setView('driverRoutes');
    setMessage('Sofor rotalari guncellendi');
    return;
  }

  const [lines, passengers, drivers, shuttles, routes, report] = await Promise.all([
    request('/lines'),
    request('/users/passengers'),
    request('/users/drivers'),
    request('/shuttles'),
    request(`/routes?date=${elements.routeDateInput?.value || todayString()}`),
    request(`/reports/daily-summary?date=${elements.reportDateInput?.value || todayString()}`)
  ]);

  state.lines = lines.data || [];
  state.passengers = passengers.data || [];
  state.drivers = drivers.data || [];
  state.shuttles = shuttles.data || [];
  state.routes = routes.data || [];
  state.report = report.data;
  renderRoleNavigation('Admin');
  render();
  showAuthenticated(true);
  setView(state.view);
  setMessage('Veriler guncellendi');
}

function renderRoleNavigation(role) {
  document.querySelectorAll('.nav-tab').forEach((button) => {
    const buttonRole = button.dataset.role;
    const isDriverOnly = buttonRole === 'Driver';
    button.classList.toggle('hidden', role === 'Driver' ? !isDriverOnly : isDriverOnly);
  });
}

async function loadRoutes() {
  const routeDate = elements.routeDateInput.value || todayString();
  const lineId = elements.routeLineSelect.value;
  const query = new URLSearchParams({ date: routeDate });

  if (lineId) {
    query.set('line_id', lineId);
  }

  const result = await request(`/routes?${query.toString()}`);
  state.routes = result.data || [];
  render();
  setMessage('Rotalar listelendi');
}

async function loadReport() {
  const reportDate = elements.reportDateInput.value || todayString();
  const result = await request(`/reports/daily-summary?date=${reportDate}`);
  state.report = result.data;
  render();
  setMessage('Rapor guncellendi');
}

async function loadDriverRoutes() {
  const routeDate = elements.driverRouteDateInput.value || todayString();
  const result = await request(`/routes/driver/today?date=${routeDate}`);
  state.driverRoutes = result.data || [];
  render();
  setMessage('Sofor rotalari listelendi');
}

async function generateRoutes() {
  const payload = formToPayload(elements.routeForm);
  const result = await request('/routes/generate', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  state.routes = result.data.routes || [];
  render();
  setMessage(`${result.data.created_count} rota kaydi olusturuldu`);
}

async function updateRouteStatus(route, status) {
  await request(`/routes/${route.id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ route_status: status })
  });

  await loadRoutes();
  setMessage('Rota durumu guncellendi');
}

function routeActions(route) {
  const actions = [];

  if (route.route_status === 'Scheduled') {
    actions.push(
      createActionButton('Baslat', () =>
        updateRouteStatus(route, 'InProgress').catch((error) => setMessage(error.message, true))
      )
    );
  }

  if (route.route_status === 'Scheduled' || route.route_status === 'InProgress') {
    actions.push(
      createActionButton('Tamamla', () =>
        updateRouteStatus(route, 'Completed').catch((error) => setMessage(error.message, true))
      )
    );
    actions.push(
      createActionButton(
        'Iptal',
        () => updateRouteStatus(route, 'Cancelled').catch((error) => setMessage(error.message, true)),
        'danger'
      )
    );
  }

  if (!actions.length) {
    const text = document.createElement('span');
    text.textContent = '-';
    return text;
  }

  return actionGroup(actions);
}

async function updateDriverRouteStatus(route, status) {
  await request(`/routes/driver/${route.id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ route_status: status })
  });

  await loadDriverRoutes();
  setMessage('Rota durumu guncellendi');
}

function driverRouteActions(route) {
  const actions = [];

  if (route.route_status === 'Scheduled') {
    actions.push(
      createActionButton('Aldim', () =>
        updateDriverRouteStatus(route, 'InProgress').catch((error) => setMessage(error.message, true))
      )
    );
  }

  if (route.route_status === 'Scheduled' || route.route_status === 'InProgress') {
    actions.push(
      createActionButton('Tamamla', () =>
        updateDriverRouteStatus(route, 'Completed').catch((error) => setMessage(error.message, true))
      )
    );
    actions.push(
      createActionButton(
        'Iptal',
        () => updateDriverRouteStatus(route, 'Cancelled').catch((error) => setMessage(error.message, true)),
        'danger'
      )
    );
  }

  if (!actions.length) {
    const text = document.createElement('span');
    text.textContent = '-';
    return text;
  }

  return actionGroup(actions);
}

async function handleCreate(form, path) {
  const payload = formToPayload(form);
  await request(path, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  form.reset();
  await loadDashboard();
}

elements.loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  elements.loginMessage.textContent = '';

  try {
    const result = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: document.getElementById('emailInput').value,
        password: document.getElementById('passwordInput').value
      })
    });

    state.token = result.data.token;
    localStorage.setItem('servisRotaToken', state.token);
    await loadDashboard();
  } catch (error) {
    elements.loginMessage.textContent = error.message;
  }
});

elements.logoutButton.addEventListener('click', () => {
  state.token = null;
  state.currentUser = null;
  localStorage.removeItem('servisRotaToken');
  renderRoleNavigation('Admin');
  showAuthenticated(false);
});

elements.refreshButton.addEventListener('click', () => {
  loadDashboard().catch((error) => setMessage(error.message, true));
});

elements.mapLineFilter.addEventListener('change', (event) => {
  state.mapLineFilter = event.target.value;
  state.selectedPassengerProfileId = null;
  renderMap();
});

elements.mapActiveOnly.addEventListener('change', (event) => {
  state.mapActiveOnly = event.target.checked;
  state.selectedPassengerProfileId = null;
  renderMap();
});

document.querySelectorAll('.nav-tab').forEach((button) => {
  button.addEventListener('click', () => setView(button.dataset.view));
});

elements.lineForm.addEventListener('submit', (event) => {
  event.preventDefault();
  handleCreate(event.currentTarget, '/lines').catch((error) => setMessage(error.message, true));
});

elements.passengerForm.addEventListener('submit', (event) => {
  event.preventDefault();
  handleCreate(event.currentTarget, '/users/passengers').catch((error) => setMessage(error.message, true));
});

elements.driverForm.addEventListener('submit', (event) => {
  event.preventDefault();
  handleCreate(event.currentTarget, '/users/drivers').catch((error) => setMessage(error.message, true));
});

elements.shuttleForm.addEventListener('submit', (event) => {
  event.preventDefault();
  handleCreate(event.currentTarget, '/shuttles').catch((error) => setMessage(error.message, true));
});

elements.routeForm.addEventListener('submit', (event) => {
  event.preventDefault();
  generateRoutes().catch((error) => setMessage(error.message, true));
});

elements.reportForm.addEventListener('submit', (event) => {
  event.preventDefault();
  loadReport().catch((error) => setMessage(error.message, true));
});

elements.loadRoutesButton.addEventListener('click', () => {
  loadRoutes().catch((error) => setMessage(error.message, true));
});

elements.loadDriverRoutesButton.addEventListener('click', () => {
  loadDriverRoutes().catch((error) => setMessage(error.message, true));
});

elements.editModalForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!activeModalSubmit) {
    return;
  }

  elements.modalMessage.textContent = '';

  try {
    await activeModalSubmit();
  } catch (error) {
    elements.modalMessage.textContent = error.message;
    elements.modalMessage.style.color = '#b91c1c';
  }
});

elements.modalCloseButton.addEventListener('click', closeModal);
elements.modalCancelButton.addEventListener('click', closeModal);
elements.editModal.addEventListener('click', (event) => {
  if (event.target === elements.editModal) {
    closeModal();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !elements.editModal.classList.contains('hidden')) {
    closeModal();
  }
});

showAuthenticated(false);
elements.routeDateInput.value = todayString();
elements.driverRouteDateInput.value = todayString();
elements.reportDateInput.value = todayString();
renderRoleNavigation('Admin');

if (state.token) {
  loadDashboard().catch(() => {
    state.token = null;
    localStorage.removeItem('servisRotaToken');
    showAuthenticated(false);
  });
}
