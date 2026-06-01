/** Questions suggérées, cliquables pour préremplir/envoyer. */
export default function SuggestionChips({ suggestions, onPick }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">Suggestions</p>
      <ul className="flex flex-col gap-2">
        {suggestions.map((s) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => onPick(s)}
              className="w-full rounded-full border border-primary/40 px-4 py-2 text-left text-sm text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {s}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
