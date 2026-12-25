"use strict";

(async function () {
	const config = window.LUP_LOCATION_MAP;
	if (!config) { return; }

	const canvas = document.getElementById('lup-location-map-canvas');
	const status = document.getElementById('lup-location-map-status');
	const selectedLabel = document.getElementById('lup-location-map-selected');
	const saveButton = document.getElementById('lup-location-map-save');
	const roomSearch = document.getElementById('room_search');
	roomSearch?.addEventListener('gdo-completion', (event) => {
		const id = Number(event.detail?.id);
		if (!id || id === Number(config.selectedRoom)) { return; }
		const url = new URL(window.location.href);
		url.searchParams.set('room', String(id));
		window.location.assign(url.toString());
	});
	if (canvas && window.GDO?.Maps?.load) {
		if (status) { status.textContent = 'Die Karte lädt nach deiner Zustimmung.'; }
		await GDO.Maps.load(canvas).catch(console.error);
	}
	if (!canvas || !window.google || !google.maps) {
		if (status) { status.textContent = 'Google Maps konnte nicht geladen werden.'; }
		return;
	}

	const map = new google.maps.Map(canvas, {
		center: {lat: 52.264, lng: 10.526},
		zoom: 10,
		mapTypeId: google.maps.MapTypeId.HYBRID,
		mapTypeControl: false,
		streetViewControl: false,
		disableDoubleClickZoom: true,
	});
	const layers = new Map();
	const sessionKey = 'lup-location-map-active-room';
	let active = null;
	let saveTimer = null;

	function polygonPath(location) {
		const ring = location.polygon && location.polygon.coordinates && location.polygon.coordinates[0];
		if (!Array.isArray(ring)) { return []; }
		return ring.slice(0, -1).map((point) => ({lat: Number(point[1]), lng: Number(point[0])}));
	}

	function radiusPath(lat, lng, radiusKm, sides = 8) {
		const radius = Math.max(0.050, Number(radiusKm || 0.050));
		const latScale = 111.32;
		const lngScale = latScale * Math.cos(lat * Math.PI / 180);
		return Array.from({length: sides}, (_, index) => {
			const angle = index * Math.PI * 2 / sides;
			return {
				lat: lat + (Math.sin(angle) * radius / latScale),
				lng: lng + (Math.cos(angle) * radius / lngScale),
			};
		});
	}

	function containsPoint(path, lat, lng) {
		let inside = false;
		for (let index = 0, previous = path.length - 1; index < path.length; previous = index++) {
			const point = path[index];
			const before = path[previous];
			const crosses = ((point.lat > lat) !== (before.lat > lat)) &&
				(lng < ((before.lng - point.lng) * (lat - point.lat) / (before.lat - point.lat)) + point.lng);
			if (crosses) { inside = !inside; }
		}
		return inside;
	}

	function setStatus(message) {
		status.textContent = message;
	}

	function markDirty() {
		if (!active) { return; }
		active.dirty = true;
		active.revision += 1;
		saveButton.disabled = false;
		setStatus('Polygon geändert – wird gespeichert …');
		clearTimeout(saveTimer);
		saveTimer = setTimeout(() => save(active), 450);
	}

	function polygonBounds(polygon) {
		const polygonBounds = new google.maps.LatLngBounds();
		polygon.getPath().forEach((point) => polygonBounds.extend(point));
		return polygonBounds;
	}

	function nearestSegment(path, point) {
		let nearest = 0;
		let nearestDistance = Infinity;
		const latScale = Math.cos(point.lat() * Math.PI / 180);
		for (let i = 0; i < path.getLength(); i++) {
			const a = path.getAt(i);
			const b = path.getAt((i + 1) % path.getLength());
			const ax = (a.lng() - point.lng()) * latScale;
			const ay = a.lat() - point.lat();
			const bx = (b.lng() - point.lng()) * latScale;
			const by = b.lat() - point.lat();
			const dx = bx - ax;
			const dy = by - ay;
			const divisor = (dx * dx) + (dy * dy);
			const t = divisor ? Math.max(0, Math.min(1, -((ax * dx) + (ay * dy)) / divisor)) : 0;
			const px = ax + (t * dx);
			const py = ay + (t * dy);
			const distance = (px * px) + (py * py);
			if (distance < nearestDistance) {
				nearest = i;
				nearestDistance = distance;
			}
		}
		return nearest;
	}

	function select(id) {
		const layer = layers.get(id);
		if (!layer) { return; }
		if (active && active !== layer) {
			active.polygon.setEditable(false);
			active.polygon.setDraggable(false);
			active.polygon.setMap(null);
			active.marker.setMap(null);
			active.viewCircle.setMap(null);
		}
		active = layer;
		active.polygon.setMap(map);
		active.marker.setMap(map);
		active.viewCircle.setMap(map);
		saveButton.disabled = !active.dirty;
		active.polygon.setEditable(true);
		// Moving a whole geofence is too easy by accident. Its vertices remain
		// editable, but the polygon itself always stays anchored.
		active.polygon.setDraggable(false);
		selectedLabel.textContent = active.location.name + ' – Marker verschiebt den Ursprung; Eckpunkte ziehen, Doppelklick im Polygon fügt ein, außerhalb setzt Mittelpunkt + Sechseck; Rechtsklick entfernt; Kreisrand zieht den Sichtradius';
		map.fitBounds(polygonBounds(active.polygon));
		try { sessionStorage.setItem(sessionKey, String(active.location.id)); } catch (_) { /* private browser mode */ }
		setStatus('Bearbeitung aktiv.');
	}

	function relocateFromDoubleClick(event) {
		if (!active || !event.latLng) { return; }
		const path = active.polygon.getPath().getArray();
		// The visibility circle is deliberately irrelevant here: only the
		// editable geofence decides whether this is an insert or a relocation.
		if (containsPoint(path, event.latLng.lat(), event.latLng.lng())) { return; }
		const lat = event.latLng.lat();
		const lng = event.latLng.lng();
		active.location.lat = lat;
		active.location.lng = lng;
		active.marker.setPosition(event.latLng);
		active.viewCircle.setCenter(event.latLng);
		active.polygon.setPath(radiusPath(lat, lng, active.location.radius_km, 6));
		markDirty();
	}

	function geoJSON(layer) {
		const coordinates = layer.polygon.getPath().getArray().map((point) => [
			Number(point.lng().toFixed(7)),
			Number(point.lat().toFixed(7)),
		]);
		coordinates.push(coordinates[0]);
		return {type: 'Polygon', coordinates: [coordinates]};
	}

	async function save(layer) {
		if (!layer || !layer.dirty || layer.saving) { return; }
		const revision = layer.revision;
		const polygon = geoJSON(layer);
		layer.saving = true;
		let saved = false;
		saveButton.disabled = true;
		setStatus('Speichere Fläche …');
		try {
			const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
			const response = await fetch(config.saveUrl, {
				method: 'POST',
				credentials: 'same-origin',
				headers: {
					'Content-Type': 'application/json',
					'X-CSRF-TOKEN': token || '',
				},
				body: JSON.stringify({
					room: layer.location.id + '',
					polygon: polygon,
					view: layer.viewCircle.getRadius() / 1000,
					lat: layer.location.lat,
					lng: layer.location.lng,
				}),
			});
			if (!response.ok) { throw new Error('HTTP ' + response.status); }
			saved = true;
			layer.location.polygon = polygon;
			layer.location.view_km = layer.viewCircle.getRadius() / 1000;
			layer.dirty = layer.revision !== revision;
			if (active === layer) {
				saveButton.disabled = !layer.dirty;
				setStatus(layer.dirty ? 'Weitere Änderung erkannt – wird gespeichert …' : 'Gespeichert.');
			}
		} catch (error) {
			if (active === layer) {
				saveButton.disabled = false;
				setStatus('Speichern fehlgeschlagen: ' + error.message);
			}
		} finally {
			layer.saving = false;
			if (saved && layer.dirty) {
				clearTimeout(saveTimer);
				saveTimer = setTimeout(() => save(layer), 450);
			}
		}
	}

	function addLayer(location) {
		const provisional = {lat: 52.264, lng: 10.526};
		const path = polygonPath(location).length ? polygonPath(location) : radiusPath(
			location.lat ?? provisional.lat,
			location.lng ?? provisional.lng,
			location.radius_km,
		);
		const color = location.color || '#d9ac44';
		const polygon = new google.maps.Polygon({
			paths: path,
			strokeColor: color,
			strokeOpacity: 1,
			strokeWeight: 4,
			fillColor: color,
			fillOpacity: 0.42,
			map: null,
		});
		const marker = new google.maps.Marker({
			position: {lat: location.lat ?? provisional.lat, lng: location.lng ?? provisional.lng},
			draggable: true,
			map: null,
			title: location.name,
		});
		const viewCircle = new google.maps.Circle({
			center: {lat: location.lat ?? provisional.lat, lng: location.lng ?? provisional.lng},
			radius: Math.max(0.010, Number(location.view_km || 1)) * 1000,
			strokeColor: color,
			strokeOpacity: 1,
			strokeWeight: 3,
			fillColor: color,
			fillOpacity: 0.24,
			editable: true,
			draggable: false,
			map: null,
		});
		const layer = {location, polygon, marker, viewCircle, dirty: false, saving: false, revision: 0};
		layers.set(location.id, layer);
		polygon.addListener('click', () => select(location.id));
		polygon.addListener('dblclick', (event) => {
			if (active !== layer || !event.latLng) { return; }
			// This gesture belongs exclusively to the polygon editor; do not let it
			// reach the underlying Google map (or the browser).
			event.domEvent?.preventDefault();
			event.domEvent?.stopImmediatePropagation?.();
			event.domEvent?.stopPropagation?.();
			event.domEvent && (event.domEvent.cancelBubble = true);
			const path = polygon.getPath();
			path.insertAt(nearestSegment(path, event.latLng) + 1, event.latLng);
			return false;
		});
		polygon.addListener('rightclick', (event) => {
			if (active !== layer || event.vertex === undefined) { return; }
			const path = polygon.getPath();
			if (path.getLength() <= 3) {
				setStatus('Ein Polygon braucht mindestens drei Punkte.');
				return;
			}
			event.domEvent?.preventDefault();
			path.removeAt(event.vertex);
		});
		marker.addListener('click', () => select(location.id));
		marker.addListener('dragend', (event) => {
			if (active !== layer || !event.latLng) { return; }
			location.lat = event.latLng.lat();
			location.lng = event.latLng.lng();
			viewCircle.setCenter(event.latLng);
			markDirty();
		});
		polygon.getPath().addListener('set_at', markDirty);
		polygon.getPath().addListener('insert_at', markDirty);
		polygon.getPath().addListener('remove_at', markDirty);
		polygon.addListener('dragend', markDirty);
		viewCircle.addListener('center_changed', () => {
			if (active !== layer) { return; }
			const center = viewCircle.getCenter();
			if (center && (center.lat() !== location.lat || center.lng() !== location.lng)) {
				location.lat = center.lat();
				location.lng = center.lng();
				marker.setPosition(center);
				markDirty();
			}
		});
		viewCircle.addListener('radius_changed', markDirty);
		viewCircle.addListener('dblclick', (event) => {
			if (active === layer) { relocateFromDoubleClick(event); }
		});
		return layer;
	}

	saveButton.addEventListener('click', () => save(active));
	map.addListener('dblclick', relocateFromDoubleClick);
	async function loadRoom(id) {
		if (!id) { return; }
		setStatus('Location wird geladen …');
		try {
			const response = await fetch(config.roomUrl + '&room=' + encodeURIComponent(id), {
				credentials: 'same-origin',
			});
			if (!response.ok) { throw new Error('HTTP ' + response.status); }
			const payload = await response.json();
			const location = payload.data || payload;
			if (!location || !location.id) { throw new Error('Ungültige Location-Antwort'); }
			if (!layers.has(location.id)) { addLayer(location); }
			select(Number(location.id));
			if (location.needs_current_position && navigator.geolocation) { setCurrentPosition(location.id); }
		} catch (error) {
			setStatus('Location konnte nicht geladen werden: ' + error.message);
		}
	}

	function setCurrentPosition(id) {
		setStatus('Aktuelle Position wird übernommen …');
		navigator.geolocation.getCurrentPosition((position) => {
			const layer = layers.get(id);
			if (!layer) { return; }
			const lat = position.coords.latitude;
			const lng = position.coords.longitude;
			layer.location.lat = lat;
			layer.location.lng = lng;
			layer.location.needs_current_position = false;
			layer.marker.setPosition({lat, lng});
			layer.viewCircle.setCenter({lat, lng});
			layer.polygon.setPath(radiusPath(lat, lng, layer.location.radius_km));
			map.setCenter({lat, lng});
			map.setZoom(17);
			markDirty();
		}, () => setStatus('Standortfreigabe fehlt – bitte Marker manuell setzen.'));
	}

	let selectedID = Number(config.selectedRoom) || Number(new URLSearchParams(window.location.search).get('room')) || null;
	let rememberedID = null;
	try { rememberedID = Number(sessionStorage.getItem(sessionKey)); } catch (_) { /* private browser mode */ }
	if (selectedID || rememberedID) { loadRoom(selectedID || rememberedID); }
	else { setStatus('Suche nach einer Location, um ihre Fläche zu bearbeiten.'); }
})();
