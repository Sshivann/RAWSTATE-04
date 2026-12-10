import { FIT_PROFILES, verifySerialCode } from '../data/products.js';
import { handleFocusTrapTab } from './focusTrap.js';

/**
 * Mount the Fit Architecture Matrix and RS-04 Serial Authenticity modal.
 */
export function mountFitVerifyModal(elements) {
  const {
    modal,
    backdrop,
    closeBtn,
    fitTriggers = [],
    verifyTriggers = [],
    tabs = [],
    fitPanel,
    verifyPanel,
    unitCmBtn,
    unitInBtn,
    fitTableBody,
    serialForm,
    serialInput,
    serialResult,
    sampleBtns = [],
  } = elements;

  let activeTab = 'fit';
  let activeUnit = 'cm';
  let lastFocusedEl = null;

  function renderFitTable() {
    if (!fitTableBody) return;
    fitTableBody.replaceChildren();
    for (const row of FIT_PROFILES) {
      const tr = document.createElement('div');
      tr.className = 'fit-profile-block';
      const cells = ['S', 'M', 'L', 'XL']
        .map(
          (sz) => `
          <div class="fit-cell">
            <span class="fit-size-label">${sz}</span>
            <span class="fit-measure">${row.measurements[sz][activeUnit]} ${activeUnit}</span>
          </div>`
        )
        .join('');
      tr.innerHTML = `
        <h4 class="fit-profile-title">${row.profile}</h4>
        <div class="fit-size-grid">${cells}</div>
      `;
      fitTableBody.appendChild(tr);
    }

    unitCmBtn?.classList.toggle('is-active', activeUnit === 'cm');
    unitInBtn?.classList.toggle('is-active', activeUnit === 'in');
  }

  function setTab(nextTab) {
    activeTab = nextTab === 'verify' ? 'verify' : 'fit';
    if (fitPanel) fitPanel.hidden = activeTab !== 'fit';
    if (verifyPanel) verifyPanel.hidden = activeTab !== 'verify';
    for (const tab of tabs) {
      tab.classList.toggle('is-active', tab.dataset.fvTab === activeTab);
    }
  }

  function open(tabName = 'fit') {
    if (!modal) return;
    lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setTab(tabName);
    renderFitTable();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    if (activeTab === 'verify') {
      serialInput?.focus?.();
    } else {
      closeBtn?.focus?.();
    }
  }

  function close() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    lastFocusedEl?.focus?.();
    lastFocusedEl = null;
  }

  function evaluateSerial(rawValue) {
    const dossier = verifySerialCode(rawValue);
    if (!serialResult) return;
    if (!dossier) {
      serialResult.classList.remove('is-valid');
      serialResult.textContent = 'INVALID SERIAL // EXPECTED FORMAT RS04-XXX (E.G. RS04-042)';
      return;
    }
    serialResult.classList.add('is-valid');
    serialResult.textContent = `${dossier.status} // ${dossier.serial} — ${dossier.garment} (${dossier.batch} · ${dossier.nfc})`;
  }

  const onFitClick = () => open('fit');
  const onVerifyClick = () => open('verify');
  const onCm = () => {
    activeUnit = 'cm';
    renderFitTable();
  };
  const onIn = () => {
    activeUnit = 'in';
    renderFitTable();
  };

  for (const btn of fitTriggers) btn?.addEventListener('click', onFitClick);
  for (const btn of verifyTriggers) btn?.addEventListener('click', onVerifyClick);
  for (const tab of tabs) {
    tab?.addEventListener('click', () => setTab(tab.dataset.fvTab));
  }
  for (const chip of sampleBtns) {
    chip?.addEventListener('click', () => {
      const code = chip.dataset.serialSample || '';
      if (serialInput) serialInput.value = code;
      evaluateSerial(code);
    });
  }

  unitCmBtn?.addEventListener('click', onCm);
  unitInBtn?.addEventListener('click', onIn);
  closeBtn?.addEventListener('click', close);
  backdrop?.addEventListener('click', close);

  serialForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    evaluateSerial(serialInput?.value ?? '');
  });

  function handleKeydown(e) {
    if (!modal?.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      close();
      return;
    }
    handleFocusTrapTab(e, modal.querySelector('.modal-panel') || modal);
  }
  window.addEventListener('keydown', handleKeydown);

  renderFitTable();

  return {
    open,
    close,
    destroy: () => {
      window.removeEventListener('keydown', handleKeydown);
      for (const btn of fitTriggers) btn?.removeEventListener('click', onFitClick);
      for (const btn of verifyTriggers) btn?.removeEventListener('click', onVerifyClick);
    },
  };
}
