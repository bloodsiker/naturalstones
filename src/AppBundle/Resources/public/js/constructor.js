$(document).ready(function() {
	const constructor = $('.constructor');

	if (!constructor.length) {
		return;
	}

	let selectedStone = 'Ruby'; // По умолчанию
	let selectedStoneImage = null; // По умолчанию
	let selectedStoneId = null; // По умолчанию id пустой
	let selectedStoneTexture = ''; // текстура для 3D-просмотра (если загружена в админке)
	let stoneSize = 50; // По умолчанию размер камня 50px
	let stoneType = {}; // Объект для хранения типов камней и их изображений с уникальными id
		let stones = []; // Массив для хранения списка камней
		const bracelet = $('#bracelet');
		const lineContainer = $('#line-container');
		const stoneSummary = $('#stone-summary');
		const constructorNotice = $('#constructor-notice');
		const stoneCountButtons = $('#stone-count-buttons');
		const fillAllButton = $('#btn-fill-all');

	//Объект для хранения типов камней и их изображений с уникальными id
	// const stoneType = {
	//     'yashma': [{'id': 1, 'name': 'Яшма', 'img': 'images/ruby.png'}, {'id': 2, 'name': 'Яшма', 'img': 'images/sapphire.png'}],
	//     'agat': [{'id': 4, 'name': 'Агат', 'img': 'images/emerald.png'}, {'id': 5, 'name': 'Агат', 'img': 'images/sapphire.png'}, {'id': 6, 'name': 'Агат', 'img': 'images/diamond.png'}],
	//     'topaz': [{'id': 7, 'name': 'Топаз', 'img': 'images/ruby.png'}, {'id': 8, 'name': 'Топаз', 'img': 'images/sapphire.png'}],
	//     'rubin': [{'id': 10, 'name': 'Рубин', 'img': 'images/ruby.png'}, {'id': 11, 'name': 'Рубин', 'img': 'images/emerald.png'}, {'id': 12, 'name': 'Рубин', 'img': 'images/diamond.png'}],
	// };

	// Объект для хранения радиусов, количества камней и значений по умолчанию для каждого размера
	const sizeOptions = {
		10: {
			stoneSize: 50,
			radii: {
				16: 135,
				17: 145,
				18: 150,
				19: 155,
				20: 157, // было 160 — на телефоне вылезало за край на 1 px
				21: 155, // 21–22 бусины (21–22 см) — на запястье 19–20.5 см
				22: 156  // бусины чуть мельче, круг не больше — помещается в блок и на телефоне
			},
			counts: [16, 17, 18, 19, 20, 21, 22],
			defaultCount: 18
		},
		// 8 мм: 20–24 бусины = 16–19.2 см (было 18–22 = 14.4–17.6 см — впритык)
		8: {
			stoneSize: 45,
			radii: {
				20: 142,
				21: 146,
				22: 150,
				23: 154,
				24: 157
			},
			counts: [20, 21, 22, 23, 24],
			defaultCount: 22
		},
		// 6 мм: 26–34 бусины = 15.6–20.4 см (было 20–24 = 12–14.4 см — мало почти на любое запястье)
		6: {
			stoneSize: 40,
			radii: {
				26: 140,
				28: 147,
				30: 154,
				32: 160,
				34: 166
			},
			counts: [26, 28, 30, 32, 34],
			defaultCount: 30
		},
		// 4 мм: 40–48 бусин = 16–19.2 см — на обычное запястье 14.5–17.5 см (браслет на 1.5–2 см длиннее обхвата).
		// Раньше было 26–30 (10.4–12 см) — мало даже на самое тонкое запястье.
		// Радиус ≤ 166 px: круг помещается в блок и на телефоне.
		4: {
			stoneSize: 30,
			radii: {
				40: 150,
				42: 154,
				44: 158,
				46: 162,
				48: 166
			},
			counts: [40, 42, 44, 46, 48],
			defaultCount: 44
		}
	};

	function fetchStoneType(size, callback) {
		let url = constructor.data('url');
		$.ajax({
			url: url,
			method: 'POST',
			data: { size: size },
			success: function(response) {
				stones = response.stones;
				stoneType = response.stoneType;
				renderStoneSelect();
				callback();
			},
			error: function(error) {
				console.error('Ошибка при получении данных камней:', error);
			}
		});
	}

	const stoneSelect = $('#stone-select');
	const MAX_STONE_BEADS = 4;

	// Пункт выпадающего списка: название камня слева, иконки бусин справа
	function formatStoneOption(option) {
		if (!option.id) {
			return option.text;
		}

		const variants = stoneType[option.id] || [];
		const $item = $('<span class="stone-select-item"></span>');
		$('<span class="stone-select-item__name"></span>').text(option.text).appendTo($item);

		const $beads = $('<span class="stone-select-item__beads"></span>');
		variants.slice(0, MAX_STONE_BEADS).forEach(function(variant) {
			$('<img class="stone-select-item__bead" alt="" loading="lazy">')
				.attr('src', variant.img)
				.appendTo($beads);
		});
		if (variants.length > MAX_STONE_BEADS) {
			$('<span class="stone-select-item__more"></span>')
				.text('+' + (variants.length - MAX_STONE_BEADS))
				.appendTo($beads);
		}

		return $item.append($beads);
	}

	// Поиск в списке камней: по названию (без учёта регистра и апострофов) и по латинскому slug
	function normalizeSearch(str) {
		return String(str || '').toLowerCase().replace(/['’ʼ`]/g, '').replace(/ё/g, 'е').trim();
	}

	function matchStone(params, data) {
		const term = normalizeSearch(params.term);
		if (!term) {
			return data;
		}
		if (!data.id) {
			return null;
		}
		const haystack = normalizeSearch(data.text) + ' ' + normalizeSearch(data.id).replace(/-/g, ' ');
		return term.split(/\s+/).every(part => haystack.indexOf(part) !== -1) ? data : null;
	}

	if ($.fn.select2) {
		stoneSelect.select2({
			minimumResultsForSearch: 0, // поле поиска всегда
			matcher: matchStone,
			language: {
				noResults: () => stoneSelect.data('noResults') || '—'
			},
			width: '100%',
			containerCssClass: 'stone-select2',
			dropdownCssClass: 'stone-select2-dropdown',
			templateResult: formatStoneOption,
			templateSelection: formatStoneOption
		});
		// подсказка в поле поиска
		stoneSelect.on('select2:open', function () {
			$('.stone-select2-dropdown .select2-search__field').attr('placeholder', stoneSelect.data('searchPlaceholder') || '');
		});
	}

	function renderStoneSelect() {
		const previous = stoneSelect.val();
		stoneSelect.empty();
		for (let key in stones) {
			if (stones.hasOwnProperty(key)) {
				let stone = stones[key];
				stoneSelect.append($('<option></option>').val(stone.slug).text(stone.name));
			}
		}
		// Сохраняем выбранный камень при смене размера, если он есть в новом списке
		if (previous && stoneSelect.find('option').filter(function() { return this.value === previous; }).length) {
			stoneSelect.val(previous);
		}
		stoneSelect.trigger('change.select2');
	}

		function generateBracelet(num, size) {
			stopFillAll();
			bracelet.empty();
			lineContainer.empty();
			const radius = sizeOptions[size].radii[num] || 150; // Используем радиус по умолчанию, если значение не найдено

			// Бусина чуть меньше шага по кругу — между соседями остаётся зазор, в котором видна нитка
			const pitch = 2 * Math.PI * radius / num;
			const beadSize = Math.round(Math.min(stoneSize, pitch - Math.max(4, stoneSize * 0.1)));

			// Нитка (резинка) по кругу под бусинами — как в 3D-просмотре; видна в зазорах между бусинами
			const threadWidth = Math.max(2, Math.round(stoneSize / 16));
			$('<div class="bracelet-thread" aria-hidden="true"></div>').css({
				width: radius * 2 + 'px',
				height: radius * 2 + 'px',
				borderWidth: threadWidth + 'px'
			}).appendTo(bracelet);

		for (let i = 0; i < num; i++) {
			const angle = (i / num) * 2 * Math.PI - Math.PI / 2; // Начинаем с вершины круга
			const x = radius * Math.cos(angle);
			const y = radius * Math.sin(angle);
			const stone = $('<div class="bracelet-stone" data-index="' + i + '"></div>');
			stone.css({
				width: beadSize + 'px',
				height: beadSize + 'px',
				top: 'calc(50% + ' + y + 'px)',
				left: 'calc(50% + ' + x + 'px)'
			}).text(i + 1);
			bracelet.append(stone);

			const lineStone = $('<div class="line-stone" data-index="' + i + '"></div>');
			lineStone.css({
				width: Math.max(stoneSize - 10, 20) + 'px',
				height: Math.max(stoneSize - 10, 20) + 'px'
			});
			lineContainer.append(lineStone);
		}

		$('.bracelet-stone').on('click', function() {
			if (!selectedStoneId) {
				showConstructorNotice();
				return;
			}

			stopFillAll();
			placeStone($(this));
			updateStoneSummary();
		});
	}

	// Ставит выбранную бусину в ячейку браслета (и в линейку под ним)
	function placeStone($cell) {
		const index = $cell.data('index');
		const lineStone = $('.line-stone[data-index="' + index + '"]');
		lineStone.css('background-image', selectedStoneImage);
		lineStone.css('background-size', 'cover');
		$cell.css('background-image', selectedStoneImage);
		$cell.css('background-size', 'cover');
		$cell.css('border', 'none');
		$cell.data('id', selectedStoneId);
		$cell.attr('data-stone', stoneSelect.val()); // тип каменя для 3D-просмотра
		$cell.attr('data-texture', selectedStoneTexture);
		$cell.text('');
	}

	// «Заповнити всі»: бусины по очереди встают во все ячейки браслета
	let fillTimers = [];

	function stopFillAll() {
		fillTimers.forEach(clearTimeout);
		fillTimers = [];
		fillAllButton.removeClass('is-busy');
	}

	function fillAll() {
		if (!selectedStoneId) {
			showConstructorNotice();
			return;
		}

		stopFillAll();
		const cells = $('.bracelet-stone');
		if (!cells.length) {
			return;
		}

		const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		// весь браслет заполняется примерно за 1.2–1.5 секунды, сколько бы ни было бусин
		const step = reduceMotion ? 0 : Math.min(70, Math.round(1400 / cells.length));
		fillAllButton.addClass('is-busy');

		cells.each(function(i) {
			const $cell = $(this);
			fillTimers.push(setTimeout(function() {
				placeStone($cell);
				if (!reduceMotion) {
					$cell.removeClass('is-dropping');
					void $cell[0].offsetWidth; // перезапуск анимации, если ячейка уже анимировалась
					$cell.addClass('is-dropping');
				}
				updateStoneSummary();
				if (i === cells.length - 1) {
					fillTimers = [];
					fillAllButton.removeClass('is-busy');
				}
			}, i * step));
		});
	}

	// «Очистити»: возвращаем все ячейки к пустым кружкам с номерами
	function clearAll() {
		stopFillAll();
		$('.bracelet-stone').each(function(i) {
			$(this)
				.removeClass('is-dropping')
				.css({ 'background-image': '', 'background-size': '', 'border': '' })
				.removeData('id')
				.removeAttr('data-stone data-texture')
				.text(i + 1);
		});
		$('.line-stone').css({ 'background-image': '', 'background-size': '' });
		updateStoneSummary();
	}

	fillAllButton.on('click', fillAll);
	$('#btn-clear-all').on('click', clearAll);
	bracelet.on('animationend', '.bracelet-stone', function() {
		$(this).removeClass('is-dropping');
	});

	function showConstructorNotice() {
		constructorNotice.addClass('is-visible');
	}

	function generateStoneOptions(type) {
		const stones = stoneType[type] || [];
		const stonePicker = $('.stone-picker');
		stonePicker.empty();
		selectedStoneId = null;
		selectedStoneImage = null;
		stones.forEach(stone => {
			const stoneOption = $('<div class="stone-option"></div>');
			stoneOption.css('background-image', `url(${stone.img})`);
			stoneOption.data('id', stone.id);
			stoneOption.attr('data-texture', stone.texture || '');
			stonePicker.append(stoneOption);
		});

		$('.stone-option').on('click', function() {
			selectedStoneId = $(this).data('id');
			selectedStoneImage = $(this).css('background-image');
			selectedStoneTexture = $(this).attr('data-texture') || '';
			$('.stone-option').removeClass('selected');
			$(this).addClass('selected');
			constructorNotice.removeClass('is-visible');
		});
	}

	function updateStoneSummary() {
		const stoneCounts = {};
		$('.bracelet-stone').each(function() {
			const stoneImage = $(this).css('background-image');
			const stoneId = $(this).data('id');
			if (stoneImage !== 'none' && stoneId) {
				const stone = Object.values(stoneType).flat().find(s => s.id == stoneId);
				if (stone) {
					if (!stoneCounts[stone.id]) {
						stoneCounts[stone.id] = { count: 0, img: stone.img, name: stone.name };
					}
					stoneCounts[stone.id].count++;
				}
			}
		});

		stoneSummary.empty();
		// stoneSummary.append('<h3 class="title_stone_summary">Заполненные камни:</h3>');
		for (const [stoneId, stoneInfo] of Object.entries(stoneCounts)) {
			const summaryItem = $('<div class="summary-item"></div>');
			summaryItem.append(`<img src=${stoneInfo.img} alt="${stoneId}">`);
			summaryItem.append(`<span>${stoneInfo.name}: ${stoneInfo.count} шт.</span>`);
			stoneSummary.append(summaryItem);
		}
	}

	function updateStoneCountOptions(size) {
		const options = sizeOptions[size].counts;
		const defaultCount = sizeOptions[size].defaultCount;
		stoneCountButtons.empty();
		stoneCountButtons.toggleClass('is-many', options.length > 5); // 7 кнопок (10 мм) — компактнее, в одну строку
		options.forEach(option => {
			const isSelected = option === defaultCount ? ' selected' : '';
			stoneCountButtons.append(`<button type="button" class="stone-count-button${isSelected}" data-count="${option}">${option}</button>`);
		});
		numStones = defaultCount;
		generateBracelet(numStones, size);
	}

	$('.size-button').on('click', function() {
		stoneSummary.empty();
		selectedStoneId = null;
		selectedStoneImage = null;
		$('.size-button').removeClass('selected');
		$(this).addClass('selected');
		const size = $(this).data('size');
		stoneSize = sizeOptions[size].stoneSize;
		// updateStoneCountOptions(size);
		fetchStoneType(size, function() {
			updateStoneCountOptions(size);
			generateStoneOptions($('#stone-select').val());
		});
	});

	$('#stone-select').on('change', function() {
		const selectedType = $(this).val();
		generateStoneOptions(selectedType);
		// сразу делаем активной первую бусину выбранного камня — можно ставить в браслет без лишнего клика
		$('.stone-picker .stone-option').first().trigger('click');
	});

	stoneCountButtons.on('click', '.stone-count-button', function() {
		stoneSummary.empty();
		$('.stone-count-button').removeClass('selected');
		$(this).addClass('selected');
		numStones = parseInt($(this).data('count'));
		generateBracelet(numStones, $('.size-button.selected').data('size'));
	});

	// Изначально генерируем браслет с 18 камнями, камни для начального типа и размером 10мм
	// generateBracelet(sizeOptions[10].defaultCount, 10);
	// generateStoneOptions($('#stone-select').val());
	// updateStoneCountOptions(10); // Устанавливаем начальные опции для 10мм
	// $('.size-button[data-size="10"]').addClass('selected'); // Устанавливаем начальную выбранную кнопку

	// Изначально получаем данные камней и генерируем браслет с 18 камнями и размером 10мм
	fetchStoneType(10, function() {
		$('.size-button[data-size="10"]').addClass('selected'); // Устанавливаем начальную выбранную кнопку
		generateBracelet(sizeOptions[10].defaultCount, 10);
		generateStoneOptions($('#stone-select').val());
		updateStoneCountOptions(10); // Устанавливаем начальные опции для 10мм
	});



	$('#btn-screenshot').on('click', function() {
		html2canvas(document.querySelector("#constructor-container")).then(canvas => {
			let link = document.createElement('a');
			link.href = canvas.toDataURL();
			link.download = 'screenshot.png';
			link.click();
		});
	});
});
