/* ============================================================================
   HOME
   The Home tab: the closed leather cover of BASIL's Journal.
   ============================================================================ */

const HOME = {
  title: "Property of BASIL",
  subtitle: "A journal of survival notes, locations, bosses, and memories from adventures across the realm.",
};

const renderHome = () => {
  const h = HOME;
  return `
    <div class="book-cover">
      <div class="cover-emblem">
        <h2>${esc(h.title)}</h2>
        <span class="cover-rule" aria-hidden="true"><span>&#10022;</span></span>
        <p>${rich(h.subtitle)}</p>
      </div>
    </div>`;
};
