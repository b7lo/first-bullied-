		function apply(values) {
			for (const control of controls) {
				const name = fieldKey(control);
				const value = values[name];
				if (control.type === 'radio') {
					const selected = controls.some((option) => option.type === 'radio' && option.name === control.name && option.value === value);
					control.checked = control.value === (selected ? value : defaults[name]);
				} else {
					const limit = control.maxLength > 0 ? control.maxLength : 12;
					control.value = typeof value === 'string' && value.length <= limit ? value : defaults[name];
				}
			}
		}

		function updateHistoryButtons() {
			undo.disabled = position === 0;
			redo.disabled = position === history.length - 1;
		}

		function record() {
			clearTimeout(recordDelay);
			const current = JSON.stringify(gather());
			if (history[position] !== current) {
				history.splice(position + 1, history.length, current);
				history = history.slice(-40);
				position = history.length - 1;
			}
			updateHistoryButtons();
		}

		function artworkLabel(values) {
			return ['معاينة الدعوة', values.names, values.date, values.time, values.venue].filter(Boolean).join('، ');
		}

		function render() {
			const generation = ++revision;
			if (!stage.dataset.drawn) stage.parentElement.classList.add('is-loading');
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(async () => {
				const values = gather();
				try {
					const artwork = await ((window.WajhatCards && window.WajhatCards.render) || window.wajhatRenderCard)({ ...values, _template: blueprint }, { preview: true });
					if (generation !== revision) return;
					stage.getContext('2d').drawImage(artwork, 0, 0);
					stage.dataset.drawn = 'true';
					stage.parentElement.classList.remove('is-loading');
					thumbnail.getContext('2d').drawImage(artwork, 0, 0, thumbnail.width, thumbnail.height);
					stage.setAttribute('aria-label', artworkLabel(values));
					layout.position(artwork.regions);
					const note = copyHint(artwork);
					warning.textContent = note && matchMedia('(max-width:767px)').matches ? 'صغّرنا الخط تلقائيًا. اختصر النص لقراءة أوضح.' : note;
					warning.title = note;
					warning.hidden = !warning.textContent;
					renderError.hidden = true;
				} catch (error) {
					if (generation !== revision) return;
					stage.parentElement.classList.remove('is-loading');
					warning.hidden = true;
					renderError.textContent = error.message === 'Empty caption' ? 'اكتب نصًا حرًا دون أقواس زاوية أو احذف طبقته.' : error instanceof RangeError ? 'النص أطول من المساحة المتاحة. اختصره لتحديث المعاينة.' : 'تعذّر تحديث المعاينة. حاول مرة ثانية.';
					renderError.hidden = false;
				}
			});
		}

		function store() {
			if (cloud.changed()) return;
			const values = gather();
			const changed = JSON.stringify(values) !== JSON.stringify(defaults);
			const saved = changed ? draft.save(key, values) : draft.clear(key);
			studio.dataset.draftSaved = String(saved);
			const text = !saved ? 'التخزين على هذا الجهاز غير متاح.' : changed ? 'المسودة محفوظة على هذا الجهاز.' : 'تُحفظ المسودة على جهازك.';
			if (draftStatus.textContent !== text) draftStatus.textContent = text;
		}
