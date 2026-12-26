/**
 * Визуальный кропер для полей загрузки изображений в админке (Cropper.js).
 *
 * - Открывается сам после выбора файла в поле <input type="file" data-image-cropper>,
 *   можно пропустить кнопкой «Без обрезки».
 * - Кнопка [data-image-cropper-source] обрезает уже загруженную картинку: результат
 *   кладётся в поле как новый файл и заменит старый при сохранении формы.
 * - Шаблоны: 800×800, 800×1067, 1584×672 и свободная обрезка. Картинка не увеличивается:
 *   если выделенная область меньше шаблона, сохраняется в её реальном размере.
 * - Обрезка делается в браузере; на сервере файл, как обычно, пережимается в WebP.
 */
(function (window, document) {
    'use strict';

    var PRESETS = [
        { id: 'square', label: '800 × 800', hint: 'Квадрат — фото товару', width: 800, height: 800 },
        { id: 'portrait', label: '800 × 1067', hint: '3:4 — вертикальне фото', width: 800, height: 1067 },
        { id: 'banner', label: '1584 × 672', hint: 'Банер', width: 1584, height: 672 },
        { id: 'free', label: 'Вільна', hint: 'Будь-які пропорції', width: null, height: null }
    ];
    var FREE_MAX_SIDE = 1920;
    var JPEG_QUALITY = 0.92;
    var STORAGE_KEY = 'ns-cropper-preset';
    var SKIP_TYPES = /^image\/(svg\+xml|gif)$/;

    var state = null; // { cropper, input, preset, fileName, fileType, objectUrl }
    var ui = null;

    function rememberPreset(id) {
        try { window.localStorage.setItem(STORAGE_KEY, id); } catch (e) { /* недоступно — не страшно */ }
    }

    function savedPreset() {
        var id = null;
        try { id = window.localStorage.getItem(STORAGE_KEY); } catch (e) { /* ignore */ }
        for (var i = 0; i < PRESETS.length; i++) {
            if (PRESETS[i].id === id) {
                return PRESETS[i];
            }
        }
        return PRESETS[0];
    }

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) {
            node.className = className;
        }
        if (text) {
            node.textContent = text;
        }
        return node;
    }

    function buildUi() {
        if (ui) {
            return ui;
        }

        var overlay = el('div', 'ns-cropper');
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', 'Обрізка зображення');
        overlay.hidden = true;

        var dialog = el('div', 'ns-cropper__dialog');

        var header = el('div', 'ns-cropper__header');
        header.appendChild(el('div', 'ns-cropper__title', 'Обрізка зображення'));
        var close = el('button', 'ns-cropper__close', '×');
        close.type = 'button';
        close.setAttribute('aria-label', 'Закрити');
        header.appendChild(close);

        var presets = el('div', 'ns-cropper__presets');
        PRESETS.forEach(function (preset) {
            var btn = el('button', 'ns-cropper__preset');
            btn.type = 'button';
            btn.dataset.preset = preset.id;
            btn.title = preset.hint;
            btn.appendChild(el('span', 'ns-cropper__preset-label', preset.label));
            btn.appendChild(el('span', 'ns-cropper__preset-hint', preset.hint));
            presets.appendChild(btn);
        });

        var tools = el('div', 'ns-cropper__tools');
        [
            { action: 'rotate-left', icon: 'fa-undo', title: 'Повернути вліво' },
            { action: 'rotate-right', icon: 'fa-repeat', title: 'Повернути вправо' },
            { action: 'zoom-in', icon: 'fa-search-plus', title: 'Збільшити' },
            { action: 'zoom-out', icon: 'fa-search-minus', title: 'Зменшити' },
            { action: 'reset', icon: 'fa-refresh', title: 'Скинути' }
        ].forEach(function (tool) {
            var btn = el('button', 'ns-cropper__tool');
            btn.type = 'button';
            btn.dataset.action = tool.action;
            btn.title = tool.title;
            btn.setAttribute('aria-label', tool.title);
            var icon = el('i', 'fa ' + tool.icon);
            icon.setAttribute('aria-hidden', 'true');
            btn.appendChild(icon);
            tools.appendChild(btn);
        });

        var stage = el('div', 'ns-cropper__stage');
        var image = el('img', 'ns-cropper__image');
        image.alt = '';
        stage.appendChild(image);

        var footer = el('div', 'ns-cropper__footer');
        var info = el('div', 'ns-cropper__info');
        var actions = el('div', 'ns-cropper__actions');
        var skip = el('button', 'btn btn-default ns-cropper__skip', 'Без обрізки');
        skip.type = 'button';
        var apply = el('button', 'btn btn-primary ns-cropper__apply', 'Застосувати');
        apply.type = 'button';
        actions.appendChild(skip);
        actions.appendChild(apply);
        footer.appendChild(info);
        footer.appendChild(actions);

        var toolbar = el('div', 'ns-cropper__toolbar');
        toolbar.appendChild(presets);
        toolbar.appendChild(tools);

        dialog.appendChild(header);
        dialog.appendChild(toolbar);
        dialog.appendChild(stage);
        dialog.appendChild(footer);
        overlay.appendChild(dialog);
        document.body.appendChild(overlay);

        presets.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-preset]');
            if (btn) {
                setPreset(btn.dataset.preset);
            }
        });

        tools.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-action]');
            if (!btn || !state || !state.cropper) {
                return;
            }
            var c = state.cropper;
            switch (btn.dataset.action) {
                case 'rotate-left': c.rotate(-90); break;
                case 'rotate-right': c.rotate(90); break;
                case 'zoom-in': c.zoom(0.1); break;
                case 'zoom-out': c.zoom(-0.1); break;
                case 'reset': c.reset(); break;
            }
        });

        close.addEventListener('click', function () { cancel(); });
        skip.addEventListener('click', function () { cancel(); });
        apply.addEventListener('click', function () { applyCrop(); });

        overlay.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                e.stopPropagation();
                cancel();
            }
        });

        ui = { overlay: overlay, image: image, presets: presets, info: info, apply: apply, skip: skip };
        return ui;
    }

    function setPreset(id) {
        if (!state) {
            return;
        }
        var preset = PRESETS.filter(function (p) { return p.id === id; })[0] || PRESETS[0];
        state.preset = preset;
        rememberPreset(preset.id);

        Array.prototype.forEach.call(ui.presets.children, function (btn) {
            var active = btn.dataset.preset === preset.id;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        if (state.cropper) {
            state.cropper.setAspectRatio(preset.width ? preset.width / preset.height : NaN);
        }
        updateInfo();
    }

    /**
     * Рамка у края картинки получается дробной (799.4 вместо 800) — если до ширины
     * исходника (с учётом поворота) меньше 2px, берём её точно.
     */
    function snapToImage(width, rotate) {
        var img = state.cropper.getImageData();
        var sideways = Math.abs(rotate || 0) % 180 === 90;
        var full = sideways ? img.naturalHeight : img.naturalWidth;
        return Math.abs(full - width) < 2 ? full : Math.round(width);
    }

    /** Итоговый размер: по шаблону, но без увеличения; свободная — не больше FREE_MAX_SIDE. */
    function outputSize() {
        // Неокруглённые координаты: рамка на всю ширину 800px даёт 799.7 — это всё ещё 800
        var data = state.cropper.getData();
        var preset = state.preset;
        var cropWidth = snapToImage(data.width, data.rotate);

        if (preset.width) {
            if (cropWidth >= preset.width) {
                return { width: preset.width, height: preset.height, upscaleAvoided: false };
            }
            return {
                width: Math.max(1, cropWidth),
                height: Math.max(1, Math.round(cropWidth * preset.height / preset.width)),
                upscaleAvoided: true
            };
        }

        var scale = Math.min(1, FREE_MAX_SIDE / Math.max(data.width, data.height, 1));
        return {
            width: Math.max(1, Math.round(data.width * scale)),
            height: Math.max(1, Math.round(data.height * scale)),
            upscaleAvoided: false
        };
    }

    function updateInfo() {
        if (!state || !state.cropper || !state.ready) {
            return;
        }
        var size = outputSize();
        var text = 'Результат: ' + size.width + ' × ' + size.height + ' px';
        if (size.upscaleAvoided) {
            text += ' · виділена область менша за шаблон, без збільшення';
        }
        ui.info.textContent = text;
        ui.info.classList.toggle('is-warning', size.upscaleAvoided);
    }

    function open(input, source, fileName, fileType) {
        if (typeof window.Cropper !== 'function') {
            return false;
        }

        buildUi();
        destroy();

        state = {
            input: input,
            preset: savedPreset(),
            fileName: fileName,
            fileType: fileType,
            objectUrl: source instanceof Blob ? URL.createObjectURL(source) : null,
            ready: false,
            cropper: null
        };

        ui.info.textContent = 'Завантаження…';
        ui.info.classList.remove('is-warning');
        ui.apply.disabled = true;
        ui.overlay.hidden = false;
        document.documentElement.classList.add('ns-cropper-open');

        ui.image.onerror = function () {
            // Формат, который браузер не умеет показать (например, HEIC в Chrome) —
            // загружаем файл как есть, сервер сам его сконвертирует.
            destroy();
            hide();
        };
        ui.image.onload = function () {
            ui.image.onload = null;
            state.cropper = new window.Cropper(ui.image, {
                viewMode: 1,
                dragMode: 'move',
                autoCropArea: 1,
                responsive: true,
                background: true,
                checkOrientation: true,
                toggleDragModeOnDblclick: false,
                aspectRatio: state.preset.width ? state.preset.width / state.preset.height : NaN,
                ready: function () {
                    state.ready = true;
                    ui.apply.disabled = false;
                    updateInfo();
                },
                crop: updateInfo
            });
            setPreset(state.preset.id);
        };
        ui.image.src = state.objectUrl || source;

        window.setTimeout(function () { ui.apply.focus(); }, 50);
        return true;
    }

    function applyCrop() {
        if (!state || !state.cropper || !state.ready) {
            return;
        }

        var size = outputSize();
        // PNG и WebP могут быть с прозрачностью (например, бусины) — сохраняем её
        var transparent = state.fileType === 'image/png' || state.fileType === 'image/webp';
        var type = state.fileType === 'image/png' ? 'image/png' : (state.fileType === 'image/webp' ? 'image/webp' : 'image/jpeg');
        var canvas = state.cropper.getCroppedCanvas({
            width: size.width,
            height: size.height,
            fillColor: transparent ? 'transparent' : '#fff',
            imageSmoothingEnabled: true,
            imageSmoothingQuality: 'high'
        });

        if (!canvas) {
            return;
        }

        // Cropper.js сохраняет дробные пропорции рамки и может отдать 799 вместо 800 —
        // приводим холст к точному размеру шаблона
        if (canvas.width !== size.width || canvas.height !== size.height) {
            var exact = document.createElement('canvas');
            exact.width = size.width;
            exact.height = size.height;
            var ctx = exact.getContext('2d');
            if (!transparent) {
                ctx.fillStyle = '#fff';
                ctx.fillRect(0, 0, exact.width, exact.height);
            }
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(canvas, 0, 0, exact.width, exact.height);
            canvas = exact;
        }

        ui.apply.disabled = true;
        ui.info.textContent = 'Обробка…';

        var input = state.input;
        var baseName = state.fileName.replace(/\.[^.]+$/, '');
        var extensions = { 'image/png': '.png', 'image/webp': '.webp', 'image/jpeg': '.jpg' };

        canvas.toBlob(function (blob) {
            if (!blob) {
                ui.apply.disabled = false;
                ui.info.textContent = 'Не вдалося обрізати зображення';
                return;
            }
            // Браузер без кодировщика WebP (Safari) вернёт PNG — берём фактический тип
            var realType = blob.type || type;
            var name = baseName + (extensions[realType] || '.png');
            setInputFile(input, new File([blob], name, { type: realType, lastModified: Date.now() }));
            destroy();
            hide();
        }, type, type === 'image/png' ? undefined : (type === 'image/webp' ? 0.95 : JPEG_QUALITY));
    }

    /** Подставляет файл в <input type="file"> и обновляет превью (через штатный change). */
    function setInputFile(input, file) {
        try {
            var transfer = new DataTransfer();
            transfer.items.add(file);
            input.files = transfer.files;
        } catch (e) {
            window.alert('Браузер не підтримує заміну файлу. Завантажте зображення без обрізки.');
            return;
        }
        // Нативное событие получают и jQuery-обработчики (превью в шаблоне поля);
        // флаг не даёт нашему же слушателю снова открыть кропер
        input.dataset.cropperSkip = '1';
        input.dispatchEvent(new Event('change', { bubbles: true }));
        delete input.dataset.cropperSkip;
        markCropped(input, file);
    }

    function markCropped(input, file) {
        var holder = input.closest('.sonata-ba-field') || input.parentNode;
        var badge = holder.querySelector('.ns-cropper-badge');
        if (!badge) {
            badge = el('div', 'ns-cropper-badge');
            input.parentNode.insertBefore(badge, input.nextSibling);
        }
        badge.textContent = 'Обрізано: ' + file.name + ' — збережеться після натискання «Зберегти»';
    }

    function cancel() {
        // «Без обрезки»: файл в поле остаётся исходным
        destroy();
        hide();
    }

    function hide() {
        if (ui) {
            ui.overlay.hidden = true;
        }
        document.documentElement.classList.remove('ns-cropper-open');
        if (state && state.input) {
            try { state.input.focus(); } catch (e) { /* ignore */ }
        }
        state = null;
    }

    function destroy() {
        if (!state) {
            return;
        }
        if (state.cropper) {
            state.cropper.destroy();
            state.cropper = null;
        }
        if (state.objectUrl) {
            URL.revokeObjectURL(state.objectUrl);
            state.objectUrl = null;
        }
        if (ui) {
            ui.image.removeAttribute('src');
        }
    }

    // Выбор нового файла в любом поле картинки (в том числе в формах, подгруженных в модалки)
    document.addEventListener('change', function (e) {
        var input = e.target;
        if (!input.matches || !input.matches('input[type=file][data-image-cropper]')) {
            return;
        }
        if (input.dataset.cropperSkip === '1') {
            return;
        }
        var file = input.files && input.files[0];
        if (!file || !/^image\//.test(file.type) || SKIP_TYPES.test(file.type)) {
            return;
        }
        open(input, file, file.name, file.type);
    });

    // Кнопка «Обрізати» у уже загруженной картинки
    document.addEventListener('click', function (e) {
        var btn = e.target.closest && e.target.closest('[data-image-cropper-source]');
        if (!btn) {
            return;
        }
        e.preventDefault();
        var input = document.getElementById(btn.dataset.imageCropperTarget);
        var url = btn.dataset.imageCropperSource;
        if (!input || !url) {
            return;
        }
        // Убираем уникальный префикс («6b2fea5f14a14_»): сервер при загрузке добавит новый
        var name = (url.split('?')[0].split('/').pop() || 'image.jpg').replace(/^[0-9a-f]{13}_/i, '');
        var ext = (name.split('.').pop() || '').toLowerCase();
        var type = ext === 'png' ? 'image/png' : (ext === 'webp' ? 'image/webp' : 'image/jpeg');
        open(input, url + (url.indexOf('?') === -1 ? '?' : '&') + 'crop=' + Date.now(), name, type);
    });
})(window, document);
