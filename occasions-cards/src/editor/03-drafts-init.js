
		function openTab(name, focus = false) {
			for (const tab of tabs) {
				const selected = tab.dataset.studioTab === name;
				tab.setAttribute('aria-selected', String(selected));
				tab.tabIndex = selected ? 0 : -1;
				if (selected && focus) tab.focus();
			}
			for (const panel of panels) panel.hidden = panel.dataset.studioPanel !== name;
		}

		async function openReview(purchasing) {
			if (layers.busy()) {
				draftStatus.textContent = 'انتظر اكتمال تجهيز الصورة ثم راجع الدعوة.';
				return;
			}
			const current = ++reviewRequest;
			const values = gather();
			dialog.querySelector('[data-review-title]').textContent = purchasing ? 'راجع دعوتك قبل الإضافة' : 'معاينة الدعوة';
			confirm.hidden = !purchasing;
			confirm.disabled = true;
			review.hidden = true;
			reviewStatus.textContent = 'جاري تجهيز المعاينة…';
			zoom.disabled = true;
			magnify(false);
			if (!dialog.open) dialog.showModal();
			try {
				const artwork = await ((window.WajhatCards && window.WajhatCards.render) || window.wajhatRenderCard)({ ...values, _template: blueprint }, { preview: true, fullSize: true });
				if (!dialog.open || current !== reviewRequest) return;
				review.getContext('2d').drawImage(artwork, 0, 0);
				review.setAttribute('aria-label', artworkLabel(values));
				review.hidden = false;
				zoom.disabled = false;
				reviewStatus.textContent = copyHint(artwork);
				confirm.disabled = false;
			} catch (error) {
				if (dialog.open && current === reviewRequest) reviewStatus.textContent = error.message === 'Empty caption' ? 'اكتب نصًا حرًا دون أقواس زاوية أو احذف طبقته.' : error instanceof RangeError ? 'اختصر النص ليظهر كاملًا داخل البطاقة.' : 'تعذّر تحميل المعاينة. ارجع وحاول مرة ثانية.';
			}
		}

		const direct = ((window.WajhatCards && window.WajhatCards.direct) || window.wjDirect)(studio, record);
		const layout = ((window.WajhatCards && window.WajhatCards.layout) || window.wajhatLayout)(studio, record, openTab, direct);
		const layers = ((window.WajhatCards && window.WajhatCards.layers) || window.wajhatLayers)(studio, record, layout.openTool, direct);
		const cloud = ((window.WajhatCards && window.WajhatCards.accountDraft) || window.wjAccountDraft)(studio, gather, layers);
		let saved = cloud.initial || draft.load(key);
		if (!cloud.initial && owner !== '0') {
			try {
				const transfer = 'wj-login-' + studio.dataset.draft;
				if (Number(sessionStorage.getItem(transfer)) > Date.now()) saved = draft.load(studio.dataset.draft);
				sessionStorage.removeItem(transfer);
			} catch {}
		}
		if (Object.keys(saved).length && !saved.fit) saved.fit = 'legacy';
		apply(saved);
		layout.sync();
		layers.sync();
		history = [JSON.stringify(gather())];
		studio.classList.add('is-ready');
		for (const element of studio.querySelectorAll('[data-studio-enhanced]')) element.hidden = false;
		for (const panel of panels) {
			panel.setAttribute('role', 'tabpanel');
			panel.setAttribute('aria-labelledby', tabs.find((tab) => tab.dataset.studioTab === panel.dataset.studioPanel).id);
		}
		openTab('details');
		store();
		render();
		updateHistoryButtons();
