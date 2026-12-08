/* ============================================================================
   HOME
   The Home tab: a heading and a few short paragraphs. Add or remove strings in `paragraphs` freely.
   ============================================================================ */

const HOME = {
  title: "Welcome to my journal!",
  paragraphs: [
    "I've made notes to keep track of things I found in my adventures, and other useful stuff that might help other players who picked up this journal",
    "This journal provides a way to document my experiences and discoveries.",
  ],
};

const renderHome = () => {
  const h = HOME;
  return `<div class="home"><h2>${esc(h.title)}</h2>${h.paragraphs.map((p) => `<p>${rich(p)}</p>`).join("")}</div>`;
};
