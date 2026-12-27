---
name: new-post
description: Write, edit or publish a post on Dylan's blog. Use when Dylan pastes a LinkedIn or X post, describes something they built, or asks to add, finish or publish a post.
---

# New post

1. Run `npm run trip` to see the drafts. If one already covers the topic, edit it.
2. Otherwise run `npm run new "Title" <card>`. Pick the card from what the post has:
   - `stat`: one number people will remember
   - `quote`: one line of Dylan's that stands alone
   - `code`: a snippet of five lines or fewer
   - `photo`: a picture, saved as `cover.jpg` or `cover.png` in the post's folder
   - `title`: anything else
3. Write the post in `src/content/blog/<slug>/index.md`.
4. Run `npm run dev` and look at the post and its **Link previews** view.
5. Show Dylan the draft and wait for a yes.
6. Run `npm run ship <slug>`, then the commands it prints.
7. When the deploy finishes, check that the live post and `/cards/<slug>.png` both load.

## Writing it

- When Dylan pastes a post, keep the wording. Fix typos, add headings and cut hashtags. Do not rewrite it into something smoother.
- Dylan writes in first person, casually, with the real numbers and what went wrong.
- Never invent a number, result, quote or opinion. If something is missing, ask.
- Put the result or the problem in the title. No slogans.
- Cut anything that expires, like "free this week".
- Ask before publishing anything about work, money or health.
