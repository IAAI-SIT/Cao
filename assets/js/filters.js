/* Pure matching functions shared by the UI and the verification script. */
(function (root) {
  'use strict';
  function normalize(value) {
    return String(value || '').normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }
  function matches(record, filters) {
    if (filters.year && String(record.year ?? 'unknown') !== String(filters.year)) return false;
    if (filters.type && record.type !== filters.type) return false;
    if (filters.stage && record.stage !== filters.stage) return false;
    const haystack = normalize(record.search);
    const compactHaystack = haystack.replace(/\s/g, '');
    return normalize(filters.q).split(/\s+/).filter(Boolean).every(term =>
      haystack.includes(term) || compactHaystack.includes(term));
  }
  root.AcademicFilters = Object.freeze({normalize, matches});
})(globalThis);
