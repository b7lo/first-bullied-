
		for (const tab of tabs) {
			tab.addEventListener('click', () => openTab(tab.dataset.studioTab));
			tab.addEventListener('keydown', (event) => {
				if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
				event.preventDefault();
				const next = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs.at(-1) : tabs[(tabs.indexOf(tab) + (event.key === 'ArrowLeft' ? 1 : -1) + tabs.length) % tabs.length];
				openTab(next.dataset.studioTab, true);
			});
		}
		for (const button of studio.querySelectorAll('[data-focus-field]')) {
			button.addEventListener('click', event => {
				if (direct.dragged(button,event)) return;
				const name = button.dataset.focusField;
				if (!layout.select(name)) openTab('details');
				const field = studio.querySelector('[data-card-field="' + name + '"]');
				if (name === 'date') field.focus();
				else direct.edit(button,field);
			});
		}
		studio.addEventListener('input', (event) => {
			if (!controls.includes(event.target)) return;
			clearTimeout(recordDelay);
			if (!direct.busy()) recordDelay = setTimeout(record, 380);
			undo.disabled = JSON.stringify(gather()) === history[0];
			render();
			store();
		});
		studio.addEventListener('change', (event) => {
			if (!controls.includes(event.target)) return;
			record();
			// Radios and selects (paper, palette, font, frame) must repaint the main canvas
			// even when the browser only reports the change event.
			render();
		});
		studio.addEventListener('wajhat:paper-change', () => render());
		for (const [button, step] of [[undo, -1], [redo, 1]]) {
			button.addEventListener('click', () => {
				record();
				position = Math.min(history.length - 1, Math.max(0, position + step));
				apply(JSON.parse(history[position]));
				layout.sync();
				layers.sync();
				updateHistoryButtons();
				store();
				render();
			});
		}
		studio.querySelector('[data-studio-wording]').addEventListener('change', (event) => {
			if (!event.target.value) return;
			record();
			const message = studio.querySelector('[data-card-field="message"]');
			message.value = event.target.value;
			message.dispatchEvent(new Event('input', { bubbles: true }));
			event.target.value = '';
			record();
		});
		studio.querySelector('[data-studio-reset]').addEventListener('click', () => {
			record();
			apply(defaults);
			layout.quick();
			layout.sync();
			layers.sync();
			record();
			store();
			render();
			openTab('details');
		});
		form.addEventListener('invalid', (event) => {
			if (studio.contains(event.target)) {
				layout.quick();
				openTab('details');
			}
		}, true);

		const viewport = window.visualViewport;
		if (viewport) {
			const adjustPurchaseBar = () => {
				const active = document.activeElement;
				const typing = active && active.matches('input:not([type="radio"]), textarea') && studio.contains(active);
				form.classList.toggle('wajhat-keyboard-open', typing && window.innerHeight - viewport.height > 140);
			};
			viewport.addEventListener('resize', adjustPurchaseBar);
			studio.addEventListener('focusin', adjustPurchaseBar);
			studio.addEventListener('focusout', () => requestAnimationFrame(adjustPurchaseBar));
		}

		if (typeof dialog.showModal === 'function') {
			if (submit) submit.textContent = 'راجع الدعوة وأضفها للسلة';
			for (const button of enlarge) button.addEventListener('click', () => openReview(false));
			close.addEventListener('click', () => dialog.close());
			dialog.addEventListener('click', (event) => {
				if (event.target === dialog) dialog.close();
			});
			confirm.addEventListener('click', () => {
				if (!dialog.open || confirm.disabled) return;
				confirm.disabled = true;
				dialog.close();
				approved = true;
				form.dataset.wjSubmitting = '1';
				setTimeout(() => { delete form.dataset.wjSubmitting; }, 2000);
				try {
					form.requestSubmit(submit);
				} finally {
					approved = false;
				}
			});
			form.addEventListener('submit', (event) => {
				if (approved || !submit || (event.submitter && event.submitter !== submit)) return;
				// Blocksy can send an AJAX request even for a cancelled submit.
				// Only the confirmed submit should reach the theme.
				event.preventDefault();
				event.stopImmediatePropagation();
				record();
				openReview(true);
			}, true);
		} else {
			for (const button of enlarge) button.hidden = true;
		}
	}
})();
