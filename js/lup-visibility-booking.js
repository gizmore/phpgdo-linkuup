(function () {
	'use strict';
	const config = window.LUP_VISIBILITY_BOOKING;
	const input = document.querySelector('[name="room_view"]');
	const cost = document.getElementById('lup-visibility-cost');
	const canvas = document.getElementById('lup-visibility-map');
	if (!config || !input || !canvas) { return; }
	let circle = null;

	function update() {
		const km = Math.max(.01, Number(input.value) || 0);
		const credits = Math.ceil(Math.max(0, km - config.view) * config.creditsPerKm);
		cost.textContent = km.toFixed(3) + ' km — ' + credits + ' Credits';
		if (circle) { circle.setRadius(km * 1000); }
	}

	function showMap() {
		if (!(window.google && google.maps)) { setTimeout(showMap, 100); return; }
		const center = {lat: config.lat, lng: config.lng};
		const zoom = Math.max(4, Math.min(16, Math.round(14 - Math.log10(Math.max(config.view, .01)))));
		const map = new google.maps.Map(canvas, {center, zoom});
		new google.maps.Marker({map, position: center});
		circle = new google.maps.Circle({
			map, center, radius: config.view * 1000, editable: true, draggable: false,
			strokeColor: '#9b1d2b', strokeOpacity: .9, strokeWeight: 2, fillColor: '#7d101c', fillOpacity: .22,
		});
		circle.addListener('radius_changed', () => {
			const km = (circle.getRadius() / 1000).toFixed(3);
			if (km !== Number(input.value).toFixed(3)) { input.value = km; update(); }
		});
		update();
	}

	// The form and its price work without a map, Google only loads after consent.
	input.addEventListener('input', update);
	update();
	if (window.GDO?.Maps?.load) { GDO.Maps.load(canvas).then(showMap, console.error); }
	else { showMap(); }
})();
