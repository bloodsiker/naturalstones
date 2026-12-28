/**
 * 3D-просмотр браслета из конструктора (/constructor).
 *
 * Читает собранный браслет из DOM конструктора (.bracelet-stone + выбранный размер),
 * строит сцену на Three.js (грузится лениво, только по кнопке) и позволяет
 * крутить браслет мышкой/пальцем, приближать и сохранять снимок.
 *
 * Картинки камней — фото шара спереди. Из каждого фото строится «развёртка»
 * (equirectangular-текстура): передняя полусфера повторяет фото, задняя — его
 * зеркало, поэтому бусина с любой стороны выглядит как исходный камень, а
 * объём и блики добавляет освещение.
 */
(function ($) {
	'use strict';

	var scriptSrc = (document.currentScript && document.currentScript.src) || '';
	var VENDOR = scriptSrc.replace(/js\/bracelet-3d\.js(\?.*)?$/, 'vendor/three/');

	var TEXTURE_W = 512;
	var TEXTURE_H = 256;
	var PATCH_PX = 128;
	// Участок фото без бликов: квадрат стороной 0.6R, центр смещён вправо-вниз от центра шара
	var PATCH_SIDE = 0.6;
	var PATCH_CX = 0.14;
	var PATCH_CY = 0.36;

	/**
	 * Как ведёт себя поверхность камня (по slug камня из конструктора).
	 * Не указанные здесь камни — полированные глянцевые (glossy).
	 */
	// Порог средней яркости рисунка: выше — цвет материала приглушается (см. albedoScale)
	var ALBEDO_MAX = 0.28;

	// Пределы слайдера «Світло», % от базового света студии: ниже — камни тусклые, выше — пересвет
	var LIGHT_MIN = 65;
	var LIGHT_MAX = 135;

	// Мягкая тень под браслетом. Выключена для пробы: true — вернуть
	var SHOW_SHADOW = false;

	// Примерка на руке (рука-манекен): поворот кисти тыльной стороной к зрителю, прижатый большой палец,
	// длина предплечья в мм и длительность анимации надевания
	var HAND_YAW = -Math.PI / 2; // тыльной стороной к зрителю
	var HAND_THUMB = -0.6;
	var HAND_TILT = 0.45; // наклон горизонтальной руки тыльной стороной вверх, к камере
	var FOREARM_LEN = 95;
	var FOREARM_SEG = 64;   // точек по окружности предплечья
	var SLOPE_DY = 3;
	var RAD_DIRS = 48;      // направлений в контуре руки для посадки бусин       // мм: по двум сечениям кисти считается наклон её поверхности у среза
	var CUT_ABOVE = 15; // на сколько мм выше низа модели кисть обрезается и начинается предплечье
	var TRY_ON_MS = 3000;
	// Обхват запястья манекена, мм (слайдер 14–24 см, шаг 0.5 см); манекен масштабируется под него целиком
	var WRIST_MIN = 140;
	var WRIST_MAX = 240;
	var WRIST_DEFAULT = 160;
	var WRIST_MORPH_MS = 650;
	var HAND_LEN_EXP = 0.35; // длина руки ∝ S^0.35: при обхвате 24 см кисть длиннее на ~19%, а не на 65%

	var SURFACES = {
		'gematit': 'metal',               // зеркальный металлический блеск
		'gornyy-hrustal': 'clear',        // прозрачный, видна нить внутри
		'rozovyy-kvarc': 'translucent',   // полупрозрачный
		'halcedon': 'translucent',
		'moroznyy-agat': 'frosted',       // матовый полупрозрачный
		'saharnyy-kvarc': 'frosted',
		'vulkanicheskaya-lava': 'porous', // матовый, объёмные поры
		'labrador': 'iridescent'          // переливы (иризация)
	};

	var state = null; // открытая сцена

	function loadThree() {
		if (!loadThree.promise) {
			loadThree.promise = Promise.all([
				import(VENDOR + 'three.module.min.js'),
				import(VENDOR + 'OrbitControls.js'),
				import(VENDOR + 'RoomEnvironment.js')
			]).then(function (m) {
				return { THREE: m[0], OrbitControls: m[1].OrbitControls, RoomEnvironment: m[2].RoomEnvironment };
			});
			loadThree.promise.catch(function () {
				loadThree.promise = null;
			});
		}

		return loadThree.promise;
	}

	function supportsWebGL() {
		try {
			var c = document.createElement('canvas');

			return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
		} catch (e) {
			return false;
		}
	}

	/** Собранный браслет: размер бусины (мм) и камень в каждой позиции ({src, surface} или null — пусто). */
	function readBracelet() {
		var size = parseInt($('.size-button.selected').data('size'), 10) || 10;
		var beads = [];

		$('#bracelet .bracelet-stone').each(function () {
			var bg = this.style.backgroundImage || '';
			var m = bg.match(/url\((['"]?)(.*?)\1\)/);
			if (!m || !$(this).data('id')) {
				beads.push(null);
				return;
			}
			beads.push({
				src: m[2],
				texture: this.getAttribute('data-texture') || null, // безшовная текстура из админки (если есть)
				surface: SURFACES[this.getAttribute('data-stone')] || 'glossy'
			});
		});

		return { size: size, beads: beads };
	}

	function loadImage(src) {
		return new Promise(function (resolve) {
			var img = new Image();
			img.decoding = 'async';
			img.onload = function () { resolve(img); };
			img.onerror = function () { resolve(null); };
			img.src = src;
		});
	}

	function lum(d, i) {
		return 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
	}

	function smoothstep(a, b, x) {
		var t = Math.min(1, Math.max(0, (x - a) / (b - a)));

		return t * t * (3 - 2 * t);
	}

	/**
	 * «Чистый» участок камня из фото шара.
	 *
	 * Фото снято со студийным светом: сверху-слева широкие отражения окна, по краям
	 * тёмный ободок. Если натянуть фото на шар как есть, блик будет крутиться вместе
	 * с бусиной белым пятном. Поэтому берём квадрат снизу-справа от центра (там
	 * бликов практически нет), убираем плавную светотень и гасим остаточные блики.
	 * Объём и настоящие блики потом даёт свет в 3D-сцене.
	 */
	function stonePatch(img) {
		var w = img.naturalWidth;
		var h = img.naturalHeight;
		var r = Math.min(w, h) / 2;
		var side = r * PATCH_SIDE;
		var sx = w / 2 + r * PATCH_CX - side / 2;
		var sy = h / 2 + r * PATCH_CY - side / 2;

		var c = document.createElement('canvas');
		c.width = c.height = PATCH_PX;
		var ctx = c.getContext('2d', { willReadFrequently: true });
		ctx.imageSmoothingQuality = 'high';
		ctx.drawImage(img, sx, sy, side, side, 0, 0, PATCH_PX, PATCH_PX);
		var data = ctx.getImageData(0, 0, PATCH_PX, PATCH_PX);
		var d = data.data;

		// Плавная светотень участка: уменьшаем до 4×4 и растягиваем обратно
		var small = document.createElement('canvas');
		small.width = small.height = 4;
		var sctx = small.getContext('2d');
		sctx.imageSmoothingQuality = 'high';
		sctx.drawImage(c, 0, 0, 4, 4);
		var blur = document.createElement('canvas');
		blur.width = blur.height = PATCH_PX;
		var bctx = blur.getContext('2d', { willReadFrequently: true });
		bctx.imageSmoothingQuality = 'high';
		bctx.drawImage(small, 0, 0, PATCH_PX, PATCH_PX);
		var b = bctx.getImageData(0, 0, PATCH_PX, PATCH_PX).data;

		var i;
		var sum = [0, 0, 0];
		var n = d.length / 4;
		var lums = new Float32Array(n);
		for (i = 0; i < d.length; i += 4) {
			sum[0] += d[i];
			sum[1] += d[i + 1];
			sum[2] += d[i + 2];
			lums[i / 4] = lum(d, i);
		}
		var mean = [sum[0] / n, sum[1] / n, sum[2] / n];
		var meanLum = 0.299 * mean[0] + 0.587 * mean[1] + 0.114 * mean[2];

		// 1) делим на светотень — ровная яркость, рисунок камня сохраняется
		for (i = 0; i < d.length; i += 4) {
			var k = Math.min(1.7, Math.max(0.6, (meanLum + 6) / (lum(b, i) + 6)));
			d[i] = Math.min(255, d[i] * k);
			d[i + 1] = Math.min(255, d[i + 1] * k);
			d[i + 2] = Math.min(255, d[i + 2] * k);
			lums[i / 4] = lum(d, i);
		}

		// 2) остаточные блики (заметно ярче почти всего участка) плавно заменяем цветом камня
		var sorted = Array.prototype.slice.call(lums).sort(function (p, q) { return p - q; });
		var p90 = sorted[Math.floor(n * 0.9)];
		var t0 = p90 + (255 - p90) * 0.25;
		var t1 = p90 + (255 - p90) * 0.75;
		for (i = 0; i < d.length; i += 4) {
			var m = smoothstep(t0, t1, lums[i / 4]);
			if (m > 0) {
				d[i] = d[i] * (1 - m) + mean[0] * m;
				d[i + 1] = d[i + 1] * (1 - m) + mean[1] * m;
				d[i + 2] = d[i + 2] * (1 - m) + mean[2] * m;
			}
		}

		ctx.putImageData(data, 0, 0);

		return c;
	}

	/**
	 * Текстура шара: участок камня, размноженный зеркально (2×1, одна ось симметрии — как «книжный» распил камня), без швов,
	 * в том числе на стыке u=0/1. Рисунок у бусин разный за счёт случайного поворота.
	 */
	function photoToSphereCanvas(img) {
		var patch = stonePatch(img);
		var out = document.createElement('canvas');
		out.width = TEXTURE_W;
		out.height = TEXTURE_H;
		var ctx = out.getContext('2d');
		var cols = 2;
		var rows = 1;
		var tw = TEXTURE_W / cols;
		var th = TEXTURE_H / rows;

		for (var row = 0; row < rows; row++) {
			for (var col = 0; col < cols; col++) {
				ctx.save();
				ctx.translate(col * tw + (col % 2 ? tw : 0), row * th + (row % 2 ? th : 0));
				ctx.scale(col % 2 ? -1 : 1, row % 2 ? -1 : 1);
				ctx.drawImage(patch, 0, 0, tw, th);
				ctx.restore();
			}
		}

		return out;
	}

	/** Детерминированный «случайный» поворот, чтобы бусины не были одинаковыми. */
	function seeded(i) {
		var s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;

		return s - Math.floor(s);
	}

	function shadowTexture(THREE) {
		var c = document.createElement('canvas');
		c.width = c.height = 128;
		var ctx = c.getContext('2d');
		var g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
		g.addColorStop(0, 'rgba(60, 30, 45, 0.24)');
		g.addColorStop(0.5, 'rgba(60, 30, 45, 0.10)');
		g.addColorStop(1, 'rgba(60, 30, 45, 0)');
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, 128, 128);
		var t = new THREE.CanvasTexture(c);
		t.colorSpace = THREE.SRGBColorSpace;

		return t;
	}

	function buildModal($btn) {
		var $m = $(
			'<div class="bracelet3d" role="dialog" aria-modal="true">' +
				'<div class="bracelet3d__dialog">' +
					'<div class="bracelet3d__header">' +
						'<div class="bracelet3d__title"></div>' +
						'<button type="button" class="bracelet3d__close" aria-label="Close">&times;</button>' +
					'</div>' +
					'<div class="bracelet3d__stage">' +
						'<div class="bracelet3d__loader"><span class="bracelet3d__spinner"></span><span class="bracelet3d__loader-text"></span></div>' +
					'</div>' +
					'<div class="bracelet3d__footer">' +
						'<div class="bracelet3d__hint"></div>' +
						'<label class="bracelet3d__light">' +
							'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
							'<span class="bracelet3d__light-label"></span>' +
							'<input type="range" class="bracelet3d__light-range" min="' + LIGHT_MIN + '" max="' + LIGHT_MAX + '" step="5" value="100">' +
						'</label>' +
						'<div class="bracelet3d__wrist" hidden>' +
							'<label class="bracelet3d__wrist-ctl">' +
								'<span class="bracelet3d__wrist-label"></span>' +
								'<input type="range" class="bracelet3d__wrist-range" min="' + WRIST_MIN + '" max="' + WRIST_MAX + '" step="5" value="' + WRIST_DEFAULT + '">' +
								'<output class="bracelet3d__wrist-value"></output>' +
							'</label>' +
							'<span class="bracelet3d__fit"></span>' +
						'</div>' +
						'<div class="bracelet3d__actions">' +
							'<button type="button" class="bracelet3d__btn bracelet3d__btn--ghost bracelet3d__try" aria-pressed="false"></button>' +
							'<button type="button" class="bracelet3d__btn bracelet3d__btn--ghost bracelet3d__rotate" aria-pressed="true"></button>' +
							'<button type="button" class="bracelet3d__btn bracelet3d__save"></button>' +
						'</div>' +
					'</div>' +
				'</div>' +
			'</div>'
		);
		$m.find('.bracelet3d__title').text($btn.data('title') || '3D');
		$m.find('.bracelet3d__hint').text($btn.data('hint') || '');
		$m.find('.bracelet3d__loader-text').text($btn.data('loading') || '');
		$m.find('.bracelet3d__save').text($btn.data('save') || 'PNG');
		$m.find('.bracelet3d__rotate').text($btn.data('rotate') || '⟳');
		$m.find('.bracelet3d__try').data({ on: $btn.data('try') || 'Hand', off: $btn.data('tryOff') || '×' });
		$m.find('.bracelet3d__light-label').text($btn.data('light') || '☀');
		$m.find('.bracelet3d__wrist-label').text($btn.data('wrist') || '⌀');
		$m.find('.bracelet3d__wrist-range').attr('aria-label', $btn.data('wrist') || 'Wrist');
		$m.find('.bracelet3d__wrist').data({
			cm: $btn.data('cm') || 'cm',
			fit: { small: $btn.data('fitSmall'), snug: $btn.data('fitSnug'), ok: $btn.data('fitOk'), loose: $btn.data('fitLoose') }
		});
		$m.find('.bracelet3d__light-range').attr('aria-label', $btn.data('light') || 'Light');

		return $m.appendTo(document.body);
	}

	function open($btn) {
		if (state) {
			return;
		}

		var data = readBracelet();
		if (!data.beads.length) {
			return;
		}

		var $modal = buildModal($btn);
		var $stage = $modal.find('.bracelet3d__stage');
		document.documentElement.classList.add('bracelet3d-open');
		state = { $modal: $modal, disposed: false, cleanup: [] };
		var current = state;

		var onKey = function (e) {
			if (e.key === 'Escape') {
				close();
			}
		};
		document.addEventListener('keydown', onKey);
		current.cleanup.push(function () { document.removeEventListener('keydown', onKey); });

		$modal.on('click', function (e) {
			if (e.target === $modal[0]) {
				close();
			}
		});
		$modal.find('.bracelet3d__close').on('click', close);

		if (!supportsWebGL()) {
			$modal.find('.bracelet3d__loader').addClass('is-error').find('.bracelet3d__loader-text').text($btn.data('error') || 'WebGL');
			return;
		}

		var uniq = data.beads
			.reduce(function (all, b) { return b ? all.concat(b.texture ? [b.src, b.texture] : [b.src]) : all; }, [])
			.filter(function (v, i, a) { return v && a.indexOf(v) === i; });

		Promise.all([loadThree(), Promise.all(uniq.map(loadImage))]).then(function (res) {
			if (current.disposed) {
				return;
			}
			var images = {};
			uniq.forEach(function (src, i) { images[src] = res[1][i]; });
			buildScene(res[0], current, $stage, $modal, data, images);
			$modal.find('.bracelet3d__loader').remove();
		}).catch(function (e) {
			console.error('3D viewer:', e);
			$modal.find('.bracelet3d__loader').addClass('is-error').find('.bracelet3d__loader-text').text($btn.data('error') || 'Error');
		});
	}

	function buildScene(lib, current, $stage, $modal, data, images) {
		var THREE = lib.THREE;
		var stage = $stage[0];

		var renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
		renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
		renderer.outputColorSpace = THREE.SRGBColorSpace;
		// Без ACES: он «выбеливает» и обесцвечивает светлые пастельные камни (ангелит, кварц).
		// Пересвет светлых текстур гасится в materialFor (albedoScale), а не тон-маппингом.
		renderer.toneMapping = THREE.LinearToneMapping;
		renderer.toneMappingExposure = 0.95;
		stage.appendChild(renderer.domElement);

		var scene = new THREE.Scene();
		// Фон — тот же мягкий градиент, что в окне. Он нужен в самой сцене: прозрачные
		// камни (хрусталь, кварц) показывают преломлённый фон, а с прозрачным холстом он был бы чёрным.
		var bgCanvas = document.createElement('canvas');
		bgCanvas.width = bgCanvas.height = 512;
		var bgCtx = bgCanvas.getContext('2d');
		var bgGrad = bgCtx.createRadialGradient(256, 225, 0, 256, 225, 380);
		bgGrad.addColorStop(0, '#fff7f7');
		bgGrad.addColorStop(0.46, '#ffffff');
		bgGrad.addColorStop(1, '#f6eeee');
		bgCtx.fillStyle = bgGrad;
		bgCtx.fillRect(0, 0, 512, 512);
		var bgTex = new THREE.CanvasTexture(bgCanvas);
		bgTex.colorSpace = THREE.SRGBColorSpace;
		scene.background = bgTex;
		var pmrem = new THREE.PMREMGenerator(renderer);
		var envRT = pmrem.fromScene(new lib.RoomEnvironment(renderer), 0.04);
		scene.environment = envRT.texture;

		// Основной свет всегда спереди-сверху от зрителя (браслет поворачивается, а не камера — см. syncView)
		var key = new THREE.DirectionalLight(0xffffff, 1.2); // свет студии приглушён на 15%: цвета камней насыщеннее
		var hemi = new THREE.HemisphereLight(0xfff6f6, 0xd9cfd4, 0.42);
		scene.add(hemi);
		key.userData.base = key.intensity;
		hemi.userData.base = hemi.intensity;

		// Реальные пропорции в миллиметрах. У натуральных бусин размер чуть «гуляет» (±2.5%),
		// между ними небольшой зазор, в котором видна резинка.
		var d = data.size;
		var n = data.beads.length;
		var gap = d * 0.035;
		var sizes = data.beads.map(function (b, i) { return d * (1 + (seeded(i + 101) - 0.5) * 0.05); });
		var circumference = sizes.reduce(function (sum, s) { return sum + s + gap; }, 0);
		var ringR = circumference / (2 * Math.PI);
		var threadR = Math.max(0.22, d * 0.035);
		var group = new THREE.Group();

		var sphere = new THREE.SphereGeometry(0.5, 64, 40); // диаметр 1, масштабируется под бусину
		var textures = {};
		var materials = {};
		var maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

		function canvasTexture(canvas, srgb) {
			var t = new THREE.CanvasTexture(canvas);
			if (srgb) {
				t.colorSpace = THREE.SRGBColorSpace;
			}
			t.anisotropy = maxAniso;

			return t;
		}

		/** Безшовная текстура из админки → canvas не больше 1024px (большие картинки только тормозят). */
		function seamlessCanvas(img) {
			var size = Math.min(1024, Math.max(img.naturalWidth, img.naturalHeight));
			var c = document.createElement('canvas');
			c.width = c.height = size;
			var ctx = c.getContext('2d');
			ctx.imageSmoothingQuality = 'high';
			ctx.drawImage(img, 0, 0, size, size);

			return c;
		}

		/**
		 * Средняя яркость рисунка (линейная). Светлые камни под ярким светом студии уходят
		 * в белый — для них цвет материала приглушается, чтобы оттенок оставался видимым.
		 */
		function albedoScale(canvas) {
			var px = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
			var sum = 0;
			var count = 0;
			for (var i = 0; i < px.length; i += 64) {
				sum += 0.2126 * Math.pow(px[i] / 255, 2.2) + 0.7152 * Math.pow(px[i + 1] / 255, 2.2) + 0.0722 * Math.pow(px[i + 2] / 255, 2.2);
				count++;
			}
			var mean = count ? sum / count : 0;

			return mean > ALBEDO_MAX ? Math.sqrt(ALBEDO_MAX / mean) : 1;
		}

		/** Карта рельефа из рисунка камня: тёмные места (поры, трещинки) — углубления. */
		function bumpCanvas(colorCanvas) {
			var c = document.createElement('canvas');
			c.width = colorCanvas.width;
			c.height = colorCanvas.height;
			var ctx = c.getContext('2d');
			ctx.drawImage(colorCanvas, 0, 0);
			var img = ctx.getImageData(0, 0, c.width, c.height);
			var px = img.data;
			for (var i = 0; i < px.length; i += 4) {
				var l = lum(px, i);
				px[i] = px[i + 1] = px[i + 2] = l;
			}
			ctx.putImageData(img, 0, 0);

			return c;
		}

		function materialFor(bead) {
			if (!bead || !images[bead.src]) {
				if (!materials._empty) {
					materials._empty = new THREE.MeshPhysicalMaterial({
						color: 0xf1e7ea, roughness: 0.55, transparent: true, opacity: 0.45, clearcoat: 0.4
					});
				}

				return materials._empty;
			}

			// Есть загруженная текстура и она загрузилась — берём её, иначе развёртку фото бусины
			var texSrc = bead.texture && images[bead.texture] ? bead.texture : null;
			var key = (texSrc || bead.src) + '|' + bead.surface;
			if (materials[key]) {
				return materials[key];
			}

			var texKey = texSrc || bead.src;
			if (!textures[texKey]) {
				var colorCanvas = texSrc ? seamlessCanvas(images[texSrc]) : photoToSphereCanvas(images[bead.src]);
				textures[texKey] = {
					map: canvasTexture(colorCanvas, true),
					bump: canvasTexture(bumpCanvas(colorCanvas), false),
					scale: albedoScale(colorCanvas)
				};
				if (texSrc) {
					// квадратная текстура на шаре: по окружности 2 повтора, по высоте 1 — без растяжения
					[textures[texKey].map, textures[texKey].bump].forEach(function (t) {
						t.wrapS = t.wrapT = THREE.RepeatWrapping;
						t.repeat.set(2, 1);
					});
				}
			}
			var tex = textures[texKey];
			var p = {
				map: tex.map,
				bumpMap: tex.bump,
				bumpScale: 0.6,
				roughness: 0.3,
				metalness: 0,
				clearcoat: 1,
				clearcoatRoughness: 0.06,
				envMapIntensity: 0.75
			};
			if (tex.scale < 1) {
				p.color = new THREE.Color(tex.scale, tex.scale, tex.scale);
			}

			switch (bead.surface) {
				case 'metal':
					// гематит: почти зеркало, цвет — тёмная сталь (рисунок фото тут не нужен — это отражения)
					delete p.map;
					delete p.bumpMap;
					p.color = new THREE.Color(0x7d8189);
					p.metalness = 1;
					p.roughness = 0.14;
					p.bumpScale = 0.15;
					p.clearcoat = 0.6;
					p.envMapIntensity = 1.05;
					break;
				case 'clear':
					// тонкая «толщина» и низкий ior — мягче преломление: иначе шар как линза
					// показывает соседние бусины перевёрнутыми тёмными пятнами и раздувает резинку внутри в широкую полосу
					p.transmission = 1;
					p.thickness = d * 0.1;
					p.ior = 1.08;
					p.roughness = 0.04;
					p.bumpScale = 0.1;
					break;
				case 'translucent':
					p.transmission = 0.4;
					p.thickness = d * 0.3;
					p.ior = 1.3;
					p.roughness = 0.3;
					p.bumpScale = 0.2;
					break;
				case 'frosted':
					p.transmission = 0.35;
					p.thickness = d * 0.3;
					p.ior = 1.3;
					p.roughness = 0.65;
					p.clearcoat = 0;
					p.bumpScale = 0.5;
					break;
				case 'porous':
					p.roughness = 0.95;
					p.clearcoat = 0;
					p.bumpScale = 4;
					p.envMapIntensity = 0.42;
					break;
				case 'iridescent':
					p.iridescence = 1;
					p.iridescenceIOR = 1.8;
					p.iridescenceThicknessRange = [260, 620];
					break;
			}

			materials[key] = new THREE.MeshPhysicalMaterial(p);
			materials[key].userData.envBase = materials[key].envMapIntensity;

			return materials[key];
		}

		// Отверстие под нить у непрозрачных камней: тёмный ободок там, где резинка входит в бусину.
		// У прозрачных камней вместо него сквозь камень видна сама резинка.
		var holeGeo = new THREE.CylinderGeometry(threadR * 1.5, threadR * 1.5, 1, 20);
		var holeMat = new THREE.MeshStandardMaterial({ color: 0x2b2427, roughness: 1 });

		var pos = 0;
		var parts = []; // бусины и отверстия: при примерке на руке кольцо растягивается (резинка)
		data.beads.forEach(function (bead, i) {
			var size = sizes[i];
			pos += size / 2;
			// первая бусина сверху, дальше по часовой — как в конструкторе
			var angle = Math.PI / 2 - (pos / circumference) * Math.PI * 2;
			pos += size / 2 + gap;

			var x = Math.cos(angle) * ringR;
			var y = Math.sin(angle) * ringR;

			var mesh = new THREE.Mesh(sphere, materialFor(bead));
			mesh.scale.setScalar(size);
			mesh.position.set(x, y, 0);
			// Полюса текстуры смотрят в отверстия (по касательной к кольцу), как у настоящей бусины:
			// там рисунок сходится, но это место скрыто стыком с соседней бусиной.
			// Вокруг оси отверстия — случайный поворот, чтобы бусины одного камня различались.
			mesh.rotation.set(0, seeded(i) * Math.PI * 2, angle, 'ZYX');
			group.add(mesh);
			var part = { mesh: mesh, hole: null, angle: angle };
			parts.push(part);

			var seeThrough = bead && (bead.surface === 'clear' || bead.surface === 'translucent' || bead.surface === 'frosted');
			if (bead && !seeThrough) {
				var hole = new THREE.Mesh(holeGeo, holeMat);
				hole.scale.set(1, size * 1.004, 1);
				hole.position.set(x, y, 0);
				hole.rotation.z = angle; // ось цилиндра — по касательной к кольцу
				group.add(hole);
				part.hole = hole;
			}
		});

		// Резинка: светлая, видна в зазорах и сквозь прозрачные камни
		// (непрозрачный материал — иначе three.js не покажет её через преломление)
		var thread = new THREE.Mesh(
			new THREE.TorusGeometry(ringR, threadR, 10, 200),
			new THREE.MeshPhysicalMaterial({ color: 0xe3dcd9, roughness: 0.35, clearcoat: 0.5 })
		);
		group.add(thread);

		// pivot поворачивается вместо камеры (см. syncView); в нём либо браслет, либо рука с браслетом
		var pivot = new THREE.Group();
		pivot.add(group);
		scene.add(pivot);

		/** Растянуть резинку: кольцо становится эллипсом sx × sy, бусины расходятся, сами не деформируются. */
		function setStretch(sx, sy) {
			parts.forEach(function (pt) {
				var a = pt.angle;
				var x = Math.cos(a) * ringR * sx;
				var y = Math.sin(a) * ringR * sy;
				var rz = Math.atan2(sy * Math.cos(a), -sx * Math.sin(a)) - Math.PI / 2; // по касательной к эллипсу
				pt.mesh.position.set(x, y, 0);
				pt.mesh.rotation.z = rz;
				if (pt.hole) {
					pt.hole.position.set(x, y, 0);
					pt.hole.rotation.z = rz;
				}
			});
			thread.scale.set(sx, sy, 1);
		}

		// Мягкая тень под браслетом
		var shadowTex = shadowTexture(THREE);
		var shadow = new THREE.Mesh(
			new THREE.PlaneGeometry(ringR * 3.2, ringR * 3.2),
			new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
		);
		shadow.rotation.x = -Math.PI / 2;
		shadow.position.y = -ringR - d * 1.6;
		shadow.visible = SHOW_SHADOW;
		scene.add(shadow);

		var camera = new THREE.PerspectiveCamera(35, 1, 1, 2000);
		var dist = (ringR + d) * 4.1;
		camera.position.set(0, ringR * 0.55, dist);

		// Одинаковый свет со всех сторон. OrbitControls крутит «виртуальную» камеру (camera),
		// а рисуем мы неподвижной камерой view: вместо полёта камеры вокруг поворачивается
		// сам браслет (group). Студия — свет и отражения окружения — всегда остаётся спереди,
		// поэтому задняя сторона браслета освещена так же, как передняя.
		var view = new THREE.PerspectiveCamera(35, 1, 1, 2000);
		var viewDir = camera.position.clone().normalize();
		view.position.copy(camera.position);
		view.lookAt(0, 0, 0);
		var viewQuat = view.quaternion.clone();
		var invCam = new THREE.Quaternion();
		// свет сверху-слева от зрителя, светит в центр браслета (target по умолчанию — 0,0,0)
		key.position.set(-dist * 0.45, dist * 0.6, dist);
		scene.add(key);

		function syncView() {
			// поворот браслета = поворот зрителя относительно виртуальной камеры
			invCam.copy(camera.quaternion).invert();
			pivot.quaternion.copy(viewQuat).multiply(invCam);
			view.position.copy(viewDir).multiplyScalar(camera.position.length()); // зум колесом
		}

		var controls = new lib.OrbitControls(camera, renderer.domElement);
		controls.enableDamping = true;
		controls.dampingFactor = 0.08;
		controls.enablePan = false;
		controls.minDistance = (ringR + d) * 1.6;
		controls.maxDistance = dist * 1.8;
		controls.autoRotate = true;
		controls.autoRotateSpeed = 1.6;
		controls.target.set(0, 0, 0);
		controls.update();

		var $rotate = $modal.find('.bracelet3d__rotate');
		function setAutoRotate(on) {
			controls.autoRotate = on;
			$rotate.attr('aria-pressed', on ? 'true' : 'false').toggleClass('is-active', on);
		}
		setAutoRotate(true);
		$rotate.on('click', function () { setAutoRotate(!controls.autoRotate); });
		controls.addEventListener('start', function () { setAutoRotate(false); });

		// Слайдер «Світло»: яркость студии в разумных пределах (LIGHT_MIN…LIGHT_MAX % от базовой).
		// Меняются свет и отражения окружения, фон остаётся прежним.
		function setLight(percent) {
			var k = Math.min(LIGHT_MAX, Math.max(LIGHT_MIN, percent)) / 100;
			key.intensity = key.userData.base * k;
			hemi.intensity = hemi.userData.base * k;
			Object.keys(materials).forEach(function (name) {
				var m = materials[name];
				if (m.userData.envBase !== undefined) {
					m.envMapIntensity = m.userData.envBase * k;
				}
			});
		}
		var $light = $modal.find('.bracelet3d__light-range');
		var savedLight = 100;
		try {
			savedLight = parseInt(localStorage.getItem('bracelet3d-light'), 10) || 100;
		} catch (e) { /* приватный режим — просто без запоминания */ }
		savedLight = Math.min(LIGHT_MAX, Math.max(LIGHT_MIN, savedLight));
		$light.val(savedLight);
		setLight(savedLight);
		$light.on('input', function () {
			var v = parseInt(this.value, 10);
			setLight(v);
			try {
				localStorage.setItem('bracelet3d-light', String(v));
			} catch (e) { /* ignore */ }
		});

		/**
		 * «Приміряти на руці»: рука-манекен (модель WebXR generic-hand, лицензия MIT) + предплечье.
		 * Браслет съезжает с пальцев на запястье, по пути растягиваясь на костяшках, как резинка.
		 */
		function setupTryOn() {
			var t = { active: false, busy: false, tick: null, root: null, prof: null, loading: null, S: 1, spin: 0 };
			var $try = $modal.find('.bracelet3d__try');
			var handMat = new THREE.MeshPhysicalMaterial({
				// тёплый бежево-серый манекен: чуть темнее фона, браслет на нём контрастнее
				color: 0xc4b2a7, roughness: 0.62, sheen: 0.2, sheenRoughness: 0.8, sheenColor: new THREE.Color(0xfff3ee),
				clearcoat: 0.15, clearcoatRoughness: 0.6, envMapIntensity: 0.6
			});
			handMat.userData.envBase = handMat.envMapIntensity;
			handMat.side = THREE.DoubleSide; // внутренняя стенка у среза не просвечивает фоном
			var forearmMat = handMat.clone(); // предплечье не обрезается
			forearmMat.userData.envBase = handMat.envMapIntensity;
			var cutPlane = new THREE.Plane();
			handMat.clippingPlanes = [cutPlane];
			renderer.localClippingEnabled = true;
			// яркость — вместе со слайдером «Світло», удаление — вместе с остальными
			materials._hand = handMat;
			materials._forearm = forearmMat;
			var forearmGeo = null;
			var braceletDist = camera.position.length();
			var braceletLimits = [controls.minDistance, controls.maxDistance];

			function label() {
				$try.text(t.active ? $try.data('off') : $try.data('on'))
					.attr('aria-pressed', t.active ? 'true' : 'false')
					.toggleClass('is-active', t.active)
					.prop('disabled', t.busy);
			}

			function loadHand() {
				if (!t.loading) {
					t.loading = import(VENDOR + 'GLTFLoader.js').then(function (m) {
						return new m.GLTFLoader().loadAsync(VENDOR + '../../models/hand-left.glb');
					}).then(build);
					t.loading.catch(function () { t.loading = null; });
				}

				return t.loading;
			}

			/** Собрать руку: модель в мм, пальцы вверх, тыльной стороной к зрителю, большой палец прижат; снизу — предплечье. */
			function build(gltf) {
				var model = gltf.scene;
				model.scale.setScalar(1000); // модель в метрах, браслет в мм
				// большой палец прижимаем к ладони — так руку держат, когда надевают браслет
				var piv = model.getObjectByName('thumb-metacarpal').position.clone();
				var q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), HAND_THUMB);
				['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'].forEach(function (n) {
					var o = model.getObjectByName(n);
					o.position.sub(piv).applyQuaternion(q).add(piv);
					o.quaternion.premultiply(q);
				});
				var hand = new THREE.Group();
				hand.add(model);
				hand.rotation.set(0, HAND_YAW, Math.PI, 'YXZ'); // пальцы вверх

				var root = new THREE.Group();
				root.add(hand);
				root.updateMatrixWorld(true);

				var skinned = null;
				model.traverse(function (o) {
					if (o.isMesh) {
						o.material = handMat;
						o.frustumCulled = false;
						if (o.isSkinnedMesh) {
							skinned = o;
						}
					}
				});

				// точки поверхности руки в координатах root (с учётом позы пальцев)
				var pts = [];
				var nrm = []; // нормали кисти — чтобы свет на стыке с предплечьем совпадал
				var v = new THREE.Vector3();
				var vn = new THREE.Vector3();
				var pa = skinned.geometry.attributes.position;
				var na = skinned.geometry.attributes.normal;
				var i;
				for (i = 0; i < pa.count; i++) {
					v.fromBufferAttribute(pa, i);
					vn.fromBufferAttribute(na, i).multiplyScalar(0.001).add(v);
					skinned.applyBoneTransform(i, v);
					skinned.applyBoneTransform(i, vn);
					v.applyMatrix4(skinned.matrixWorld);
					vn.applyMatrix4(skinned.matrixWorld).sub(v).normalize();
					pts.push(v.x, v.y, v.z);
					nrm.push(vn.x, vn.y, vn.z);
				}

				// срез запястья (низ модели) — от него продолжаем предплечье
				var minY = Infinity;
				var maxY = -Infinity;
				for (i = 0; i < pts.length; i += 3) {
					minY = Math.min(minY, pts[i + 1]);
					maxY = Math.max(maxY, pts[i + 1]);
				}
				// Низ кисти закрыт выпуклым донцем со светлой кромкой. Кисть обрезаем плоскостью на высоте y0
				// (clippingPlanes), а предплечье начинаем точно по сечению кисти на этой высоте и с тем же
				// наклоном поверхности — переход гладкий, без ступеньки и перепада света.
				var y0 = minY + CUT_ABOVE;
				var tris = skinned.geometry.index ? skinned.geometry.index.array : null;
				var nTri = tris ? tris.length / 3 : pa.count / 3;
				var cut0 = sliceHand(pts, nrm, tris, nTri, y0);
				var cut1 = sliceHand(pts, nrm, tris, nTri, y0 + SLOPE_DY);
				var top0 = rayRadii(cut0.segs, cut0.cx, cut0.cz, FOREARM_SEG);
				var rad1 = rayRadii(cut1.segs, cut0.cx, cut0.cz, FOREARM_SEG).r;
				var slope = top0.r.map(function (r, j) { return (r - rad1[j]) / SLOPE_DY; }); // на сколько мм шире на 1 мм вниз
				forearmGeo = forearmGeometry(cut0.cx, cut0.cz, top0.r, top0.n, slope, y0, FOREARM_LEN);
				root.add(new THREE.Mesh(forearmGeo, forearmMat));
				// кисть заходит на 0.8 мм под край предплечья — без щёлочки на стыке
				t.cutLocal = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(y0 - 0.8));
				t.cutY = y0;
				var handPts = pts.slice();
				var fp = forearmGeo.attributes.position;
				var forePts = [];
				for (i = 0; i < fp.count; i++) {
					pts.push(fp.getX(i), fp.getY(i), fp.getZ(i));
					forePts.push(fp.getX(i), fp.getY(i), fp.getZ(i));
				}
				var foreIdx = forearmGeo.index.array;

				// рука лежит горизонтально: пальцы вправо, тыльная сторона к зрителю и чуть вверх
				var tilt = new THREE.Group();
				tilt.rotation.set(HAND_TILT, 0, -Math.PI / 2);
				// body: в нём рука (масштабируется под обхват запястья) и браслет (реального размера)
				var body = new THREE.Group();
				body.add(root);
				tilt.add(body);
				t.body = body;
				t.tilt = tilt;
				t.root = root;
				t.seam = y0 + 3; // линия запястья (стык кисти и предплечья) — бусины её закрывают
				t.top = maxY;
				t.bottom = y0 - FOREARM_LEN;
				t.prof = profile(pts, t.bottom - 10, maxY);
				var wristCut = sliceHand(handPts, nrm, tris, nTri, t.seam);
				var wr = rayRadii(wristCut.segs, wristCut.cx, wristCut.cz, 96).r;
				t.wristBase = wr.reduce(function (sum, r, j) {
					var a0 = j / 96 * Math.PI * 2;
					var a1 = (j + 1) / 96 * Math.PI * 2;
					var r1 = wr[(j + 1) % 96];
					return sum + Math.hypot(Math.cos(a1) * r1 - Math.cos(a0) * r, Math.sin(a1) * r1 - Math.sin(a0) * r);
				}, 0);
				// контур руки по направлениям на каждой высоте — бусины ложатся по нему, а не по эллипсу
				t.radial = radialMap(
					{ pts: handPts, nrm: nrm, tris: tris, nTri: nTri, from: y0 - 0.8 },
					{ pts: forePts, nrm: new Float32Array(forePts.length), tris: foreIdx, nTri: foreIdx.length / 3, to: y0 }
				);
			}

			/**
			 * Радиусы сечения руки по RAD_DIRS направлениям для каждого среза профиля (центр — как в профиле).
			 * Бусина — шар, поэтому берём максимум по высоте в пределах ±d/2.
			 */
			function radialMap(hand, fore) {
				var p = t.prof;
				var segsAt = p.s.map(function (_, i) {
					var y = p.y0 + i * p.step;
					var segs = [];
					if (y >= hand.from) {
						segs = segs.concat(sliceHand(hand.pts, hand.nrm, hand.tris, hand.nTri, y).segs);
					}
					if (y <= fore.to) {
						segs = segs.concat(sliceHand(fore.pts, fore.nrm, fore.tris, fore.nTri, y).segs);
					}
					return segs;
				});
				var win = Math.ceil(d / 2 / p.step);
				return p.s.map(function (c, i) {
					var r = [];
					for (var k = 0; k < RAD_DIRS; k++) {
						r.push(0);
					}
					for (var j = Math.max(0, i - win); j <= Math.min(p.s.length - 1, i + win); j++) {
						if (!segsAt[j].length) {
							continue;
						}
						var rr = rayRadii(segsAt[j], c.cx, c.cz, RAD_DIRS).r;
						for (k = 0; k < RAD_DIRS; k++) {
							r[k] = Math.max(r[k], rr[k]);
						}
					}
					return r;
				});
			}

			/** Сечение кисти плоскостью y: отрезки контура (x, z) по треугольникам модели и центр контура. */
			function sliceHand(pts, nrm, tris, nTri, y) {
				var segs = [];
				var cx = 0;
				var cz = 0;
				var wsum = 0;
				for (var f = 0; f < nTri; f++) {
					var ids = tris ? [tris[f * 3], tris[f * 3 + 1], tris[f * 3 + 2]] : [f * 3, f * 3 + 1, f * 3 + 2];
					var hit = [];
					for (var e = 0; e < 3; e++) {
						var a = ids[e] * 3;
						var b = ids[(e + 1) % 3] * 3;
						var ya = pts[a + 1] - y;
						var yb = pts[b + 1] - y;
						if (ya * yb < 0) {
							var k = ya / (ya - yb);
							hit.push([
								pts[a] + (pts[b] - pts[a]) * k, pts[a + 2] + (pts[b + 2] - pts[a + 2]) * k,
								[0, 1, 2].map(function (c) { return nrm[a + c] + (nrm[b + c] - nrm[a + c]) * k; })
							]);
						}
					}
					if (hit.length === 2) {
						segs.push(hit);
						var w = Math.hypot(hit[1][0] - hit[0][0], hit[1][1] - hit[0][1]);
						cx += (hit[0][0] + hit[1][0]) / 2 * w;
						cz += (hit[0][1] + hit[1][1]) / 2 * w;
						wsum += w;
					}
				}

				return { segs: segs, cx: cx / wsum, cz: cz / wsum };
			}

			/** Радиус контура по n направлениям от центра: луч до самого внешнего пересечения с отрезками. */
			function rayRadii(segs, cx, cz, n) {
				var out = [];
				var nout = [];
				for (var i = 0; i < n; i++) {
					var a = i / n * Math.PI * 2;
					var dx = Math.cos(a);
					var dz = Math.sin(a);
					var best = 0;
					var bestN = null;
					segs.forEach(function (sg) {
						var ex = sg[1][0] - sg[0][0];
						var ez = sg[1][1] - sg[0][1];
						var den = dx * ez - dz * ex;
						if (Math.abs(den) < 1e-9) {
							return;
						}
						var px = sg[0][0] - cx;
						var pz = sg[0][1] - cz;
						var tt = (px * ez - pz * ex) / den; // расстояние по лучу
						var u = (px * dz - pz * dx) / den;  // положение на отрезке
						if (tt > 0 && u >= -1e-6 && u <= 1 + 1e-6 && tt > best) {
							best = tt;
							bestN = [0, 1, 2].map(function (c) { return sg[0][2][c] + (sg[1][2][c] - sg[0][2][c]) * u; });
						}
					});
					out.push(best);
					nout.push(bestN);
				}
				// на всякий случай: пропуски (луч мимо контура) — среднее соседей
				for (i = 0; i < n; i++) {
					if (!out[i]) {
						out[i] = (out[(i - 1 + n) % n] + out[(i + 1) % n]) / 2;
						nout[i] = nout[(i - 1 + n) % n] || nout[(i + 1) % n];
					}
				}

				return { r: out, n: nout };
			}

			/**
			 * Предплечье: трубка вниз от среза запястья. Сверху точно повторяет сечение кисти и продолжает
			 * её наклон, дальше плавно округляется и расширяется к локтю; внизу закруглённый торец —
			 * как у подставки-манекена в ювелирной витрине.
			 */
			function forearmGeometry(cx, cz, rad, topN, slope, y0, len) {
				var seg = rad.length;
				// контур кисти угловатый (модель низкополигональная) — ниже по руке берём сглаженный
				var smooth = rad;
				for (var pass = 0; pass < 3; pass++) {
					smooth = smooth.map(function (v, i) { return (smooth[(i - 1 + seg) % seg] + v * 2 + smooth[(i + 1) % seg]) / 4; });
				}
				var steps = 22;
				var mean = rad.reduce(function (a, b) { return a + b; }, 0) / seg;
				// сверху — «крышка» (сходится в центр), на всякий случай закрывает трубку изнутри
				// (отдельные вершины: иначе нормали крышки «загибают» свет на боковой стенке — светлая полоса)
				var rings = [{ y: y0, r: rad.map(function () { return 0; }) }, { y: y0, r: rad, cut: true }];
				var j;
				for (j = 0; j <= steps; j++) {
					var k = Math.pow(j / steps, 1.6); // у стыка кольца чаще — плавнее изгиб
					var u = k * len;                    // мм вниз от среза
					var w = 1 + k * k * 0.1 + k * 0.06;  // к локтю шире
					var fade = Math.exp(-u / 14);        // наклон кисти «затухает» за ~1.5 см
					rings.push({
						y: y0 - u,
						blend: Math.exp(-u / 7), // насколько нормали ещё «кистевые»
						r: rad.map(function (r0, i) {
							var rs = smooth[i];
							var target = (rs + (mean - rs) * k * 0.35) * w; // округляется и расширяется
							// у самого стыка радиус и наклон совпадают с кистью
							return target + (r0 + slope[i] * u - target) * fade;
						})
					});
				}
				// закруглённый торец
				var last = rings[rings.length - 1];
				[[0.92, 2.2], [0.75, 4.5], [0.45, 6], [0, 6.6]].forEach(function (c) {
					rings.push({ y: last.y - c[1], r: last.r.map(function (r) { return r * c[0]; }) });
				});

				var posArr = [];
				var idx = [];
				rings.forEach(function (r) {
					for (var i = 0; i < seg; i++) {
						var a = i / seg * Math.PI * 2;
						posArr.push(cx + Math.cos(a) * r.r[i], r.y, cz + Math.sin(a) * r.r[i]);
					}
				});
				for (j = 0; j < rings.length - 1; j++) {
					if (rings[j].cut) {
						continue; // край крышки не сшиваем с боковой стенкой
					}
					for (var i2 = 0; i2 < seg; i2++) {
						var a0 = j * seg + i2;
						var a1 = j * seg + (i2 + 1) % seg;
						idx.push(a0, a1, a0 + seg, a1, a1 + seg, a0 + seg);
					}
				}
				var g = new THREE.BufferGeometry();
				g.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
				g.setIndex(idx);
				g.computeVertexNormals();
				// у стыка нормали плавно переходят от нормалей кисти к своим — свет без шва
				var nAttr = g.attributes.normal;
				var nv = new THREE.Vector3();
				var hn = new THREE.Vector3();
				rings.forEach(function (r, j) {
					if (!r.blend || r.blend < 0.01) {
						return;
					}
					for (var i = 0; i < seg; i++) {
						if (!topN[i]) {
							continue;
						}
						var id = j * seg + i;
						nv.fromBufferAttribute(nAttr, id);
						hn.set(topN[i][0], topN[i][1], topN[i][2]).normalize();
						nv.lerp(hn, r.blend).normalize();
						nAttr.setXYZ(id, nv.x, nv.y, nv.z);
					}
				});
				nAttr.needsUpdate = true;

				return g;
			}

			/**
			 * Профиль руки по высоте: центр и полуоси сечения через каждые 2 мм.
			 * Бусина имеет толщину, поэтому берём максимум в окне ±d/2 — кольцо не проходит сквозь пальцы.
			 */
			function profile(pts, y0, y1) {
				var step = 2;
				var n = Math.ceil((y1 - y0) / step) + 1;
				var raw = [];
				var i;
				for (i = 0; i < n; i++) {
					raw.push({ x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity });
				}
				for (i = 0; i < pts.length; i += 3) {
					var b = raw[Math.min(n - 1, Math.max(0, Math.round((pts[i + 1] - y0) / step)))];
					b.x0 = Math.min(b.x0, pts[i]);
					b.x1 = Math.max(b.x1, pts[i]);
					b.z0 = Math.min(b.z0, pts[i + 2]);
					b.z1 = Math.max(b.z1, pts[i + 2]);
				}
				var win = Math.ceil(d / 2 / step);
				var out = [];
				for (i = 0; i < n; i++) {
					var r = { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity };
					for (var j = Math.max(0, i - win); j <= Math.min(n - 1, i + win); j++) {
						r.x0 = Math.min(r.x0, raw[j].x0);
						r.x1 = Math.max(r.x1, raw[j].x1);
						r.z0 = Math.min(r.z0, raw[j].z0);
						r.z1 = Math.max(r.z1, raw[j].z1);
					}
					out.push(isFinite(r.x0) ? {
						cx: (r.x0 + r.x1) / 2, cz: (r.z0 + r.z1) / 2,
						ax: (r.x1 - r.x0) / 2, az: (r.z1 - r.z0) / 2
					} : null);
				}
				// пустые срезы (ниже предплечья, выше пальцев) — без растяжения, центр как у соседнего
				var near = null;
				for (i = 0; i < n; i++) {
					if (out[i]) {
						near = out[i];
					} else if (near) {
						out[i] = { cx: near.cx, cz: near.cz, ax: 0, az: 0 };
					}
				}
				near = null;
				for (i = n - 1; i >= 0; i--) {
					if (out[i]) {
						near = out[i];
					} else if (near) {
						out[i] = { cx: near.cx, cz: near.cz, ax: 0, az: 0 };
					}
				}

				return { y0: y0, step: step, s: out };
			}

			/** Кольцо на высоте y: центр и растяжение, чтобы бусины изнутри не входили в руку. */
			function ringAt(y) {
				var S = t.S;
				var p = t.prof;
				var f = Math.min(p.s.length - 1, Math.max(0, (y / lenScale() - p.y0) / p.step));
				var i0 = Math.floor(f);
				var i1 = Math.min(p.s.length - 1, i0 + 1);
				var k = f - i0;
				var a = p.s[i0];
				var b = p.s[i1];
				var ax = (a.ax + (b.ax - a.ax) * k) * S;
				var az = (a.az + (b.az - a.az) * k) * S;
				var inner = ringR - d / 2 - 0.6; // внутренний радиус браслета в покое
				var ra = t.radial[i0];
				var rb = t.radial[i1];

				return {
					rad: ra.map(function (v, j) { return (v + (rb[j] - v) * k) * S; }),
					cx: (a.cx + (b.cx - a.cx) * k) * S,
					cz: (a.cz + (b.cz - a.cz) * k) * S,
					sx: Math.max(1, (ax + d / 2 + 0.6) / ringR),
					sz: Math.max(1, (az + d / 2 + 0.6) / ringR),
					need: Math.max(ax, az) / inner
				};
			}

			/** Размеры руки в мм сцены (рука масштабирована под обхват запястья). */
			function top() { return t.top * lenScale(); }
			function bottom() { return t.bottom * lenScale(); }
			function seam() { return t.seam * lenScale(); }

			/** Где браслет остановится: ниже самого узкого места запястья — там, где упирается в предплечье. */
			function restY() {
				var y;
				var best = Infinity;
				var fore = FOREARM_LEN * lenScale();
				var bestY = bottom() + fore;
				// узкое место ищем от середины предплечья до нижней трети кисти
				for (y = bottom() + fore * 0.5; y < bottom() + fore + (top() - bottom()) * 0.25; y += 1) {
					var r = ringAt(y);
					if (r.need < best) {
						best = r.need;
						bestY = y;
					}
				}
				if (best >= 1) {
					return Math.max(bestY, seam()); // плотный — на самом узком месте, но не ниже линии запястья
				}
				// свободный браслет сползает к предплечью, но не ниже запястной косточки (линии запястья) —
				// там его и носят; заодно бусины закрывают стык модели
				for (y = bestY; y > bottom() + d; y -= 0.5) {
					if (ringAt(y).need >= 1 || y <= seam()) {
						return Math.max(y, seam());
					}
				}

				return seam();
			}

			function ease(x) {
				return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
			}

			function lerp(a, b, k) {
				return a + (b - a) * k;
			}

			/** Кадр: центр и расстояние камеры, чтобы по ширине (рука горизонтальна) влезло всё от y0 до y1. */
			function frameFor(y0, y1) {
				var half = Math.tan(camera.fov * Math.PI / 360);
				var w = (y1 - y0) * 1.12 / 2 / (half * camera.aspect);
				var h = 120 / 2 / half; // по высоте: ладонь с растянутым браслетом

				return { y: (y0 + y1) / 2, dist: Math.max(w, h) };
			}

			/**
			 * Браслет на высоте y. Кольцо лежит горизонтально (рука проходит сквозь него), каждая бусина —
			 * на своём направлении не ближе контура руки + радиус бусины: резинка обтягивает руку, как настоящая.
			 */
			function place(y, spin) {
				var r = ringAt(y);
				group.position.set(r.cx, y, r.cz);
				group.rotation.set(-Math.PI / 2, 0, spin);
				var pos = parts.map(function (pt) {
					// локальный угол бусины → направление в координатах руки (поворот кольца на -90° по X)
					var phi = -(pt.angle + spin);
					var f = ((phi / (Math.PI * 2)) % 1 + 1) % 1 * RAD_DIRS;
					var i0 = Math.floor(f) % RAD_DIRS;
					var i1 = (i0 + 1) % RAD_DIRS;
					var contour = r.rad[i0] + (r.rad[i1] - r.rad[i0]) * (f - Math.floor(f));
					var dist = Math.max(ringR, contour + d / 2 + 0.5);
					return [Math.cos(pt.angle) * dist, Math.sin(pt.angle) * dist];
				});
				var n = parts.length;
				parts.forEach(function (pt, i) {
					var prev = pos[(i - 1 + n) % n];
					var next = pos[(i + 1) % n];
					var rz = Math.atan2(-(next[0] - prev[0]), next[1] - prev[1]); // отверстие — по касательной
					pt.mesh.position.set(pos[i][0], pos[i][1], 0);
					pt.mesh.rotation.z = rz;
					if (pt.hole) {
						pt.hole.position.set(pos[i][0], pos[i][1], 0);
						pt.hole.rotation.z = rz;
					}
				});
				setHandThread(pos);
			}

			/** Резинка через центры бусин (на руке кольцо не круглое — тор не подходит). */
			var handThread = null;
			function setHandThread(pos) {
				if (handThread) {
					group.remove(handThread);
					handThread.geometry.dispose();
					handThread = null;
				}
				if (!pos) {
					thread.visible = true;
					return;
				}
				thread.visible = false;
				var curve = new THREE.CatmullRomCurve3(pos.map(function (q) { return new THREE.Vector3(q[0], q[1], 0); }), true, 'centripetal');
				handThread = new THREE.Mesh(new THREE.TubeGeometry(curve, pos.length * 8, threadR, 8, true), thread.material);
				group.add(handThread);
			}

			function setCam(dist) {
				camera.position.copy(viewDir).multiplyScalar(dist);
				camera.lookAt(0, 0, 0);
			}

			function setRotateOff() {
				controls.autoRotate = false;
				$modal.find('.bracelet3d__rotate').attr('aria-pressed', 'false').removeClass('is-active');
			}

			/** Кадры камеры и посадка браслета для текущего масштаба руки. */
			function layout() {
				var narrow = camera.aspect < 1; // телефон: кадр плотнее, предплечье уходит за край
				var endY = restY();
				var startY = top() + d + 14;

				return {
					startY: startY,
					endY: endY,
					from: frameFor(narrow ? endY - 20 : bottom() + 10, startY + d + (narrow ? 5 : 25)),
					// в конце рука-манекен целиком (от торца предплечья до кончиков пальцев) — по центру кадра;
					// на телефоне — кисть с запястьем, тоже по центру
					to: narrow ? frameFor(endY - 30, top() + 6) : frameFor(bottom() - 20, top() + 4),
					axis: ringAt(endY) // ось руки у запястья — в центр кадра
				};
			}

			/** Масштаб руки: толщина — ровно под обхват (S), длина растёт слабее (у широкого запястья кисть не в 1.6 раза длиннее). */
			function lenScale() {
				return Math.pow(t.S, HAND_LEN_EXP);
			}

			function applyScale() {
				t.root.scale.set(t.S, lenScale(), t.S);
				t.root.updateMatrixWorld(true);
			}

			// --- обхват запястья: слайдер 14–24 см, манекен масштабируется, подсказка «как сидит»
			var $wrist = $modal.find('.bracelet3d__wrist');
			var $wristRange = $wrist.find('.bracelet3d__wrist-range');
			var wristMM = WRIST_DEFAULT;
			try {
				wristMM = parseInt(localStorage.getItem('bracelet3d-wrist'), 10) || WRIST_DEFAULT;
			} catch (e) { /* приватный режим */ }
			wristMM = Math.min(WRIST_MAX, Math.max(WRIST_MIN, wristMM));
			$wristRange.val(wristMM);

			/**
			 * Как сидит браслет: длина браслета (бусины × размер) минус обхват запястья.
			 * Обычно берут на 1.5–2 см больше обхвата.
			 */
			function fitText(mm) {
				var slack = n * d - mm; // запас длины, мм
				var fit = $wrist.data('fit') || {};
				if (slack < 5) {
					return { key: 'small', text: fit.small || '' };
				}
				if (slack < 13) {
					return { key: 'snug', text: fit.snug || '' };
				}
				if (slack <= 30) {
					return { key: 'ok', text: fit.ok || '' };
				}
				return { key: 'loose', text: fit.loose || '' };
			}

			function wristLabel(mm) {
				var cm = (mm / 10).toFixed(mm % 10 ? 1 : 0).replace('.', ',');
				$wrist.find('.bracelet3d__wrist-value').text(cm + ' ' + $wrist.data('cm'));
				var f = fitText(mm);
				$wrist.find('.bracelet3d__fit').text(f.text).attr('data-fit', f.key);
			}
			wristLabel(wristMM);

			/** Плавно перейти к новому обхвату: рука меняет размер, браслет заново садится, камера подстраивается. */
			function morphTo(mm) {
				var S0 = t.S;
				var S1 = mm / t.wristBase;
				t.S = S1;
				var L1 = layout();
				t.S = S0;
				var y0 = t.restYNow;
				var cam0 = camera.position.length();
				var frame0 = -t.body.position.y;
				var ax0 = t.body.position.x;
				var az0 = t.body.position.z;
				var start = performance.now();
				var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
				t.tick = function (now) {
					var k = reduce ? 1 : ease(Math.min(1, (now - start) / WRIST_MORPH_MS));
					t.S = lerp(S0, S1, k);
					applyScale();
					var y = lerp(y0, L1.endY, k);
					place(y, t.spin);
					t.body.position.set(lerp(ax0, -L1.axis.cx, k), -lerp(frame0, L1.to.y, k), lerp(az0, -L1.axis.cz, k));
					setCam(lerp(cam0, L1.to.dist, k));
					if (k >= 1) {
						t.tick = null;
						t.restYNow = L1.endY;
						t.endY = L1.endY;
						controls.minDistance = L1.to.dist * 0.4;
						controls.maxDistance = L1.from.dist * 1.5;
					}
				};
			}

			$wristRange.on('input', function () {
				wristMM = parseInt(this.value, 10);
				wristLabel(wristMM);
				try {
					localStorage.setItem('bracelet3d-wrist', String(wristMM));
				} catch (e) { /* ignore */ }
				if (t.active && !t.busy) {
					morphTo(wristMM);
				}
			});

			function enter() {
				t.busy = true;
				label();
				loadHand().then(function () {
					if (current.disposed) {
						return;
					}
					t.active = true;
					setRotateOff();
					t.S = wristMM / t.wristBase;
					applyScale();
					pivot.remove(group);
					t.body.add(group);
					pivot.add(t.tilt);
					$wrist.prop('hidden', false);
					resize();

					var L = layout();
					var startDist = camera.position.length();
					var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
					var t0 = performance.now();
					var dur = reduce ? 1 : TRY_ON_MS;
					controls.minDistance = L.to.dist * 0.4;
					controls.maxDistance = L.from.dist * 1.5;
					t.endY = L.endY;
					$wristRange.prop('disabled', true);

					t.tick = function (now) {
						var k = Math.min(1, (now - t0) / dur);
						// 0–15%: камера отъезжает и показывает руку; 10–85%: браслет едет вниз; в конце — «усаживается»
						var cam = ease(Math.min(1, k / 0.15));
						var slide = ease(Math.min(1, Math.max(0, (k - 0.1) / 0.75)));
						var settle = Math.max(0, (k - 0.85) / 0.15);
						var y = lerp(L.startY, L.endY, slide) - Math.sin(settle * Math.PI) * d * 0.25;
						t.spin = slide * 0.9;
						place(y, t.spin);
						t.body.position.set(-L.axis.cx, -lerp(L.from.y, L.to.y, slide), -L.axis.cz);
						setCam(lerp(lerp(startDist, L.from.dist, cam), L.to.dist, slide));
						if (k >= 1) {
							t.tick = null;
							t.busy = false;
							t.restYNow = L.endY;
							$wristRange.prop('disabled', false);
							label();
							// пока шла анимация, размер могли сменить
							if (Math.abs(wristMM / t.wristBase - t.S) > 1e-6) {
								morphTo(wristMM);
							}
						}
					};
					label();
				}).catch(function (e) {
					console.error('3D try-on:', e);
					t.busy = false;
					label();
				});
			}

			function leave() {
				t.tick = null;
				t.active = false;
				t.busy = false;
				t.body.remove(group);
				pivot.remove(t.tilt);
				pivot.add(group);
				group.position.set(0, 0, 0);
				group.rotation.set(0, 0, 0);
				setHandThread(null);
				setStretch(1, 1);
				$wrist.prop('hidden', true);
				$wristRange.prop('disabled', false);
				controls.minDistance = braceletLimits[0];
				controls.maxDistance = braceletLimits[1];
				setCam(braceletDist);
				resize();
				label();
			}

			$try.on('click', function () {
				if (t.busy) {
					return;
				}
				if (t.active) {
					leave();
				} else {
					enter();
				}
			});
			label();

			/** Плоскость среза — в мировых координатах (рука вращается вместе с pivot). */
			t.syncCut = function () {
				if (t.active) {
					pivot.updateMatrixWorld(true); // pivot только что повернули в syncView
					cutPlane.copy(t.cutLocal).applyMatrix4(t.root.matrixWorld);
				}
			};

			t.dispose = function () {
				setHandThread(null);
				if (t.root) {
					t.root.traverse(function (o) {
						if (o.isMesh) {
							o.geometry.dispose();
						}
					});
				}
			};

			return t;
		}

		var tryOn = setupTryOn();

		function resize() {
			var w = stage.clientWidth;
			var h = stage.clientHeight;
			if (!w || !h) {
				return;
			}
			renderer.setSize(w, h, false);
			camera.aspect = w / h;
			// на узком экране уменьшаем масштаб ровно настолько, чтобы браслет поместился по ширине
			// (рука высокая и узкая — ей это не нужно)
			camera.zoom = tryOn.active ? 1 : Math.min(1, camera.aspect * 1.12);
			camera.updateProjectionMatrix();
			view.aspect = camera.aspect;
			view.zoom = camera.zoom;
			view.updateProjectionMatrix();
		}
		var ro = new ResizeObserver(resize);
		ro.observe(stage);
		resize();

		var raf = 0;
		function loop() {
			raf = requestAnimationFrame(loop);
			if (tryOn.tick) {
				tryOn.tick(performance.now());
			}
			controls.update();
			syncView();
			tryOn.syncCut();
			renderer.render(scene, view);
		}
		loop();

		$modal.find('.bracelet3d__save').on('click', function () {
			syncView();
			tryOn.syncCut();
			renderer.render(scene, view);
			var c = renderer.domElement;
			var a = document.createElement('a');
			a.download = 'bracelet-3d.png';
			a.href = c.toDataURL('image/png');
			document.body.appendChild(a);
			a.click();
			a.remove();
		});

		current.cleanup.push(function () {
			cancelAnimationFrame(raf);
			ro.disconnect();
			controls.dispose();
			sphere.dispose();
			holeGeo.dispose();
			holeMat.dispose();
			bgTex.dispose();
			thread.geometry.dispose();
			thread.material.dispose();
			shadow.geometry.dispose();
			shadow.material.dispose();
			shadowTex.dispose();
			Object.keys(materials).forEach(function (k) { materials[k].dispose(); });
			Object.keys(textures).forEach(function (k) { textures[k].map.dispose(); textures[k].bump.dispose(); });
			tryOn.dispose();
			envRT.dispose();
			pmrem.dispose();
			renderer.dispose();
			renderer.forceContextLoss();
		});

		// для автотестов
		current.debug = { renderer: renderer, scene: scene, camera: camera, controls: controls, tryOn: tryOn };
		window.__bracelet3d = current;
	}

	function close() {
		if (!state) {
			return;
		}
		var s = state;
		state = null;
		s.disposed = true;
		s.cleanup.forEach(function (fn) {
			try { fn(); } catch (e) { /* ignore */ }
		});
		s.$modal.remove();
		document.documentElement.classList.remove('bracelet3d-open');
		window.__bracelet3d = null;
	}

	// для отладки и автотестов
	window.NSBracelet3D = { open: open, close: close, texture: photoToSphereCanvas, patch: stonePatch };

	$(function () {
		$(document).on('click', '#btn-bracelet-3d', function (e) {
			e.preventDefault();
			open($(this));
		});
	});
})(jQuery);
