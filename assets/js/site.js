(function () {
  'use strict';
  document.documentElement.classList.add('js');
  const storageKey = 'cao-site-language';
  const params = new URLSearchParams(location.search);
  let language = 'en';
  try { language = localStorage.getItem(storageKey) || language; } catch (_) {}
  if (['en','zh'].includes(params.get('lang'))) language = params.get('lang');
  if (!['en','zh'].includes(language)) language = 'en';
  const form = document.querySelector('[data-filters]');
  const records = [...document.querySelectorAll('[data-record]')];
  const result = document.querySelector('[data-results]');
  const empty = document.querySelector('[data-empty]');
  const navigation = document.querySelector('.site-navigation');
  const menu = document.querySelector('.menu-toggle');
  function updateResults() {
    if (!form) return;
    const filters = {q:form.elements.q.value,year:form.elements.year.value,type:form.elements.type.value,stage:form.elements.stage?.value || ''};
    let count = 0;
    records.forEach(element => {
      const visible = AcademicFilters.matches({search:element.dataset.search,year:element.dataset.year,type:element.dataset.kind,stage:element.dataset.stage},filters);
      element.hidden = !visible;
      if (visible) count++;
    });
    document.querySelectorAll('[data-group]').forEach(group => {
      group.hidden = ![...group.querySelectorAll('[data-record]')].some(el => !el.hidden);
    });
    result.textContent = language === 'zh' ? '显示 ' + count + ' / ' + records.length + ' 条记录' : 'Showing ' + count + ' of ' + records.length + ' records';
    empty.hidden = count !== 0;
  }
  function setLanguage(next) {
    language = next;
    document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-en][data-zh]').forEach(el => { el.textContent = el.dataset[next]; });
    for (const attribute of ['placeholder','alt','content']) {
      document.querySelectorAll('[data-en-' + attribute + ']').forEach(el => {
        el.setAttribute(attribute,el.getAttribute('data-' + next + '-' + attribute));
      });
    }
    document.querySelectorAll('[data-set-language]').forEach(button => {
      button.setAttribute('aria-pressed',String(button.dataset.setLanguage === next));
    });
    document.querySelectorAll('a[data-local]').forEach(link => {
      // Language belongs to page links only; archive downloads keep their literal URL.
      const href = link.getAttribute('href');
      if (!/^(index|publications|projects|patents|about)\.html(?:[?#]|$)/.test(href)) return;
      const url = new URL(href,location.href);
      url.searchParams.set('lang',next);
      link.setAttribute('href',url.pathname.split('/').pop() + url.search + url.hash);
    });
    navigation.setAttribute('aria-label',next === 'zh' ? '主导航' : 'Main navigation');
    document.querySelector('.language-switch').setAttribute('aria-label',next === 'zh' ? '语言' : 'Language');
    try { localStorage.setItem(storageKey,next); } catch (_) {}
    try {
      const url = new URL(location.href);
      url.searchParams.set('lang',next);
      history.replaceState(null,'',url.pathname + url.search + url.hash);
    } catch (_) {}
    updateResults();
  }
  if (form) {
    // URL parameters also support shareable local review cases.
    for (const name of ['q','year','type','stage']) {
      if (params.has(name)) {
        const field = form.elements[name];
        if (field) field.value = params.get(name);
      }
    }
    form.addEventListener('submit',e => e.preventDefault());
    form.addEventListener('input',updateResults);
    form.addEventListener('change',updateResults);
    form.addEventListener('reset',() => { setTimeout(updateResults,0); });
  }
  function contactText(element,en,zh) {
    element.dataset.en = en;
    element.dataset.zh = zh;
    element.textContent = language === 'zh' ? zh : en;
  }
  document.querySelectorAll('[data-email-contact]').forEach(contact => {
    const reveal = contact.querySelector('[data-email-reveal]');
    const value = contact.querySelector('[data-email-value]');
    const feedback = contact.querySelector('[data-email-feedback]');
    reveal.hidden = false;
    reveal.addEventListener('click',() => {
      // Decode only after an explicit click; no address or mailto is in the initial HTML.
      const address = atob(contact.dataset.encoded);
      const link = document.createElement('a');
      link.className = 'email-address';
      link.href = 'mailto:' + address;
      link.textContent = address;
      const copy = document.createElement('button');
      copy.type = 'button';
      copy.className = 'email-copy';
      contactText(copy,'Copy','复制');
      copy.addEventListener('click',async () => {
        try {
          await navigator.clipboard.writeText(address);
          contactText(copy,'Copied','已复制');
          contactText(feedback,'Email address copied.','邮箱已复制。');
        } catch (_) {
          const range = document.createRange();
          range.selectNodeContents(link);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          contactText(copy,'Copy manually','手动复制');
          contactText(feedback,'Automatic copying is unavailable. The email address is selected; copy it manually.','自动复制不可用，邮箱已选中，请手动复制。');
        }
      });
      value.replaceChildren(link,copy);
      value.hidden = false;
      reveal.hidden = true;
      link.focus();
    },{once:true});
  });
  document.querySelectorAll('[data-set-language]').forEach(button => {
    button.addEventListener('click',() => setLanguage(button.dataset.setLanguage));
  });
  function closeMenu() {
    menu.setAttribute('aria-expanded','false');
    navigation.classList.remove('is-open');
  }
  menu.addEventListener('click',() => {
    const isOpen = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded',String(isOpen));
    navigation.classList.toggle('is-open',isOpen);
  });
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menu.focus();
    }
  });
  navigation.addEventListener('click',event => {
    if (event.target.closest('a')) closeMenu();
  });
  if (window.matchMedia) window.matchMedia('(min-width: 851px)').addEventListener('change',event => {
    if (event.matches) closeMenu();
  });
  setLanguage(language);
})();
