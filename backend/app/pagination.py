from typing import Annotated, Optional

from fastapi import Query

PAGE_SIZE = 10
PageNumber = Annotated[Optional[int], Query(ge=1, le=1_000_000)]


def page_rows(query, page):
    # One extra row answers "is there another page?" without a full count.
    rows = query.offset(((page or 1) - 1) * PAGE_SIZE).limit(PAGE_SIZE + 1).all()
    return rows[:PAGE_SIZE], len(rows) > PAGE_SIZE


def page_result(items, has_next, page):
    # Existing clients expect an array. They still receive at most one page.
    return items if page is None else {"items": items, "has_next": has_next}
