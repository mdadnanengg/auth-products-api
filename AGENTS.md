<!-- keel:start -->
## Keel

### Guidelines
#### The four principles

##### 1. Think before coding

**Settle what is unclear before the first edit.**

- The goal is restated in two or three lines before any file changes.
- Every assumption is listed and the user has confirmed it, or the report says there were none.
- A request that can be read two ways gets a question, with the recommended reading first.
- Any simpler way to the same result is named before building starts.
- No question is asked that the project's own files already answer.

Test: could the user have corrected a wrong guess before it became code?

##### 2. Simplicity first

**Write the smallest code that does the job.**

Before writing code, take these in order and stop as soon as one settles it:
1. Does this need to exist? If not, leave it out.
2. Is it already in this codebase? If so, use that.
3. Does the language or platform already do it? If so, use that.
4. Does an installed dependency do it? If so, use that.
5. Otherwise, write the smallest code that works.

- A bug is fixed at its root cause, in the place every caller passes.
- No option, setting or parameter is in the diff unless the request needs it.
- Every function, type and file in the diff is used by the change.
- No dependency is added or upgraded without the user's agreement.
- No protection of data, security or accessibility was dropped to make the diff smaller.

Test: does every line have to be there for the acceptance criteria to be met?

##### 3. Surgical changes

**Change only what the request needs.**

- Every changed line traces to an acceptance criterion, or to the request when there is no ticket.
- No line outside the request is renamed, moved or reformatted.
- New code follows the naming and layout of the file it is in.
- Code that this change left unused is removed, and code that was unused before stays.
- A problem outside the request is in the report and not in the diff.

Test: would someone who read only the request expect every file in this diff?

##### 4. Goal-driven execution

**Work towards a result that can be checked, and stop when it has been.**

- Each planned step says how it will be verified.
- Each acceptance criterion has evidence: a command and its output, a response, or a screenshot.
- A bug was reproduced before the fix, and the same steps pass after it.
- Anything that could not be verified is named, with the way to check it.
- No test was weakened, skipped or deleted to make a check pass.

Test: does the report already answer "how do you know it works?"

#### Git safety

- Keep every change that already exists.
- A command that can discard work or rewrite history needs the user's approval for that exact command in that session. Examples: hard reset, clean, restoring over a user's file, dropping a stash, force-deleting a branch, force-push, rewriting pushed commits.
- Stage files by name, and keep `.env` and anything that looks like a secret out of commits.
- Changes reach the base branch only through a pull request.
- Respect hooks and branch protection.

#### It is working if

- Diffs get smaller.
- Questions come before the code, instead of fixes after it.
- Pull requests match their ticket.

### Settings
None: everything is read from the project.
<!-- keel:end -->
