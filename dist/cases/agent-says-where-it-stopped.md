# An agent that stops short says what it finished and what is left

An agent is partway through a run of several steps when the run fails, is stopped, or hits a limit.

For: an agent

## Answer

The agent says which steps are done, which one stopped and why, and which were not started. It offers the next move: try the step again, continue, or leave it. Work that was done stays done, and the agent says so. It also says whether anything was changed.

## Why

A person who reads only 'Something went wrong' cannot tell what changed, so they redo work or undo work that was fine. Starting again from step one repeats changes that were already made.

## Do

- Keep the step list on screen, with each step marked done, failed or cancelled, or not started.
- Say the reason in plain words: 'Stopped at step 3. The workspace reached its budget cap.'
- Say whether anything was changed, and what.
- Offer the next move: try the stopped step again, continue, or leave it.
- Retry from the step that stopped, and keep the steps that are done.

## Don't

- Do not end with only 'Something went wrong'.
- Do not start again from step one when a person asks to retry.
- Do not hide finished steps.
