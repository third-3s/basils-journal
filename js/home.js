/* ============================================================================
   HOME
   The Home tab: the closed leather cover of BASIL's Journal.
   ============================================================================ */

const HOME = {
  title: "Property of BASIL",
  subtitle: "A journal for guides and notes from our server.",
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
