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
						'<div class="bracelet3d__actions">' +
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
		$m.find('.bracelet3d__light-label').text($btn.data('light') || '☀');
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

			var seeThrough = bead && (bead.surface === 'clear' || bead.surface === 'translucent' || bead.surface === 'frosted');
			if (bead && !seeThrough) {
				var hole = new THREE.Mesh(holeGeo, holeMat);
				hole.scale.set(1, size * 1.004, 1);
				hole.position.set(x, y, 0);
				hole.rotation.z = angle; // ось цилиндра — по касательной к кольцу
				group.add(hole);
			}
		});

		// Резинка: светлая, видна в зазорах и сквозь прозрачные камни
		// (непрозрачный материал — иначе three.js не покажет её через преломление)
		var thread = new THREE.Mesh(
			new THREE.TorusGeometry(ringR, threadR, 10, 200),
			new THREE.MeshPhysicalMaterial({ color: 0xe3dcd9, roughness: 0.35, clearcoat: 0.5 })
		);
		group.add(thread);

		group.rotation.x = -0.5;
		scene.add(group);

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
			group.quaternion.copy(viewQuat).multiply(invCam);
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

		function resize() {
			var w = stage.clientWidth;
			var h = stage.clientHeight;
			if (!w || !h) {
				return;
			}
			renderer.setSize(w, h, false);
			camera.aspect = w / h;
			// на узком экране уменьшаем масштаб ровно настолько, чтобы браслет поместился по ширине
			camera.zoom = Math.min(1, camera.aspect * 1.12);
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
			controls.update();
			syncView();
			renderer.render(scene, view);
		}
		loop();

		$modal.find('.bracelet3d__save').on('click', function () {
			syncView();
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
			envRT.dispose();
			pmrem.dispose();
			renderer.dispose();
			renderer.forceContextLoss();
		});

		// для автотестов
		current.debug = { renderer: renderer, scene: scene, camera: camera, controls: controls };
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
