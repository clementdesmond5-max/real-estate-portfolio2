/**
 * HAVEN PROPERTIES — Property Listings Search, Favorites & Multi-Filter Logic
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const grid = document.getElementById('listingsGrid');
    if (!grid || typeof window.getAllProperties !== 'function') return;

    const filterKeyword = document.getElementById('filterKeyword');
    const filterLocation = document.getElementById('filterLocation');
    const filterType = document.getElementById('filterType');
    const filterStatus = document.getElementById('filterStatus');
    const filterMinPrice = document.getElementById('filterMinPrice');
    const filterMaxPrice = document.getElementById('filterMaxPrice');
    const filterBedrooms = document.getElementById('filterBedrooms');
    const filterSavedOnly = document.getElementById('filterSavedOnly');
    const sortBy = document.getElementById('sortBy');
    const resetBtn = document.getElementById('resetFiltersBtn');
    const emptyResetBtn = document.getElementById('emptyResetBtn');
    const resultsCount = document.getElementById('resultsCount');
    const emptyState = document.getElementById('emptyState');

    function hydrateFromUrl() {
      const params = new URLSearchParams(window.location.search);
      if (params.has('q') && filterKeyword) filterKeyword.value = params.get('q');
      if (params.has('location') && filterLocation) filterLocation.value = params.get('location');
      if (params.has('type') && filterType) filterType.value = params.get('type');
      if (params.has('status') && filterStatus) filterStatus.value = params.get('status');
      if (params.has('minPrice') && filterMinPrice) filterMinPrice.value = params.get('minPrice');
      if (params.has('maxPrice') && filterMaxPrice) filterMaxPrice.value = params.get('maxPrice');
      if (params.has('bedrooms') && filterBedrooms) filterBedrooms.value = params.get('bedrooms');
      if (params.get('saved') === '1' && filterSavedOnly) filterSavedOnly.checked = true;
    }

    function applyFilters() {
      const allProperties = window.getAllProperties();
      const q = filterKeyword ? filterKeyword.value.trim().toLowerCase() : '';
      const loc = filterLocation ? filterLocation.value : '';
      const type = filterType ? filterType.value : '';
      const status = filterStatus ? filterStatus.value : '';
      const minPrice = filterMinPrice && filterMinPrice.value ? Number(filterMinPrice.value) : 0;
      const maxPrice = filterMaxPrice && filterMaxPrice.value ? Number(filterMaxPrice.value) : Infinity;
      const minBeds = filterBedrooms && filterBedrooms.value ? Number(filterBedrooms.value) : 0;
      const savedOnly = filterSavedOnly ? filterSavedOnly.checked : false;
      const savedIds = savedOnly ? window.getSavedPropertyIds() : [];
      const sort = sortBy ? sortBy.value : 'default';

      let filtered = allProperties.filter(function (prop) {
        if (q) {
          const haystack = (
            prop.title +
            ' ' +
            prop.location +
            ' ' +
            prop.fullAddress +
            ' ' +
            prop.type +
            ' ' +
            prop.description
          ).toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        if (loc && prop.location !== loc) return false;
        if (type && prop.type !== type) return false;
        if (status && prop.status !== status) return false;
        if (prop.price < minPrice) return false;
        if (prop.price > maxPrice) return false;
        if (minBeds > 0 && prop.bedrooms < minBeds) return false;
        if (savedOnly && !savedIds.includes(prop.id)) return false;
        return true;
      });

      if (sort === 'price-asc') {
        filtered = filtered.slice().sort(function (a, b) {
          return a.price - b.price;
        });
      } else if (sort === 'price-desc') {
        filtered = filtered.slice().sort(function (a, b) {
          return b.price - a.price;
        });
      }

      if (resultsCount) {
        resultsCount.textContent =
          'Showing ' +
          filtered.length +
          ' of ' +
          allProperties.length +
          ' properties';
      }

      if (filtered.length === 0) {
        grid.innerHTML = '';
        if (emptyState) emptyState.hidden = false;
      } else {
        if (emptyState) emptyState.hidden = true;
        grid.innerHTML = filtered.map(window.renderPropertyCard).join('');
        grid.querySelectorAll('.reveal').forEach(function (el) {
          el.classList.add('is-visible');
        });
      }
    }

    function resetAll() {
      if (filterKeyword) filterKeyword.value = '';
      if (filterLocation) filterLocation.value = '';
      if (filterType) filterType.value = '';
      if (filterStatus) filterStatus.value = '';
      if (filterMinPrice) filterMinPrice.value = '';
      if (filterMaxPrice) filterMaxPrice.value = '';
      if (filterBedrooms) filterBedrooms.value = '';
      if (filterSavedOnly) filterSavedOnly.checked = false;
      if (sortBy) sortBy.value = 'default';
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, '', window.location.pathname);
      }
      applyFilters();
    }

    if (filterKeyword) filterKeyword.addEventListener('input', applyFilters);
    [filterLocation, filterType, filterStatus, filterMinPrice, filterMaxPrice, filterBedrooms, filterSavedOnly, sortBy].forEach(
      function (el) {
        if (el) el.addEventListener('change', applyFilters);
      }
    );

    window.addEventListener('haven:saved-updated', function () {
      if (filterSavedOnly && filterSavedOnly.checked) {
        applyFilters();
      }
    });

    if (resetBtn) resetBtn.addEventListener('click', resetAll);
    if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAll);

    hydrateFromUrl();
    applyFilters();
  });
})();
