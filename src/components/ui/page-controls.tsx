type Props = {
  page: number;
  hasNext: boolean;
  busy?: boolean;
  hi?: boolean;
  onPage?: (page: number) => void;
  href?: (page: number) => string;
};

export function PageControls({page, hasNext, busy, hi, onPage, href}: Props) {
  if (page === 1 && !hasNext) return null;
  function control(target: number, label: string) {
    return href ? <a href={href(target)}>{label}</a>
      : <button type="button" disabled={busy} onClick={() => onPage?.(target)}>{label}</button>;
  }
  return <nav className="catalogue-pager" aria-label={hi ? "पृष्ठ चुनें" : "Pagination"}>
    {page > 1 && control(page - 1, hi ? "← पिछला" : "← Previous")}
    <span aria-current="page">{hi ? "पृष्ठ" : "Page"} {page}</span>
    {hasNext && control(page + 1, hi ? "अगला →" : "Next →")}
  </nav>;
}
