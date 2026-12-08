# Working on peterwford.com

See `README.md` for how the site is structured, previewed and deployed.

## Pull requests

Every PR description follows `.github/pull_request_template.md`. `gh pr create --body` and `--body-file` skip the
template, so read it first and write the description to match: same headings, same order, same
**Area | Change | Why** table.

- Start with what the PR does. Don't open with where it sits in a series of PRs.
- Write for someone reviewing the live preview, not the code. One table row per change.
- End "How to check" by saying what was tested and what wasn't.
- Remove the template's comments and any empty rows.
- After review changes, update the description so it matches what the PR now does. Mark those rows "per review".
- A workflow keeps the live preview link between `<!-- pr-preview:start -->` and `<!-- pr-preview:end -->`. Fetch the
  current description before editing it, and leave that block as it is.
- If the PR fixes an issue, reference it, for example "Closes #10".

## Design

Use the existing tokens at the top of `styles.css` (colours, type, spacing) before adding a new one. If nothing fits,
say so in the PR and explain why. `/style-guide` shows them all; update it when a token or component changes.
