---
title: "Do I have the paper, or do I have the citation?"
description: "What a missing PDF taught me about the word “cached.”"
date: "2026-12-16"
---

If I asked you to send me a paper and you sent me the citation, I’d probably ask you again for the paper.

I’d like my research agent to know the difference, too.

In Enrichment, I keep the details about a paper in a database called D1. The PDF lives in a separate storage bucket called R2. One of the columns in the database tells me where to look for the file.

That last sentence is easy to misread. It tells me **where to look**.

## Try breaking it in two directions

Here’s a little experiment from the test suite. Give the database a perfectly good record for a paper. Leave the address of its PDF in place, but make the storage bucket return nothing. Now make the next attempt to save the PDF fail, too.

What should the agent tell you?

The citation is still useful. And the original PDF may still be available from the publisher. What I don’t want is a link to a copy that isn’t in my bucket. In the test, the stale address gets cleared.

Now flip the experiment. Let the PDF save successfully, but make the database reject the entry.

This time I want the address of the file. I also want to know that the next search might not find it.

The same two systems are involved. Both experiments end in a failed write. The useful answer is different in each case.

```ascii
                D1          R2
              catalog      shelf
                 │           │
 stale link    [ref] ─────▶ [ ]

 unindexed      [ ]         [PDF]
```

## What I check now

Before reusing a stored PDF, Enrichment checks that the object exists and has a nonzero size. If there’s a previous byte count, the two have to agree.

That still leaves a wonderfully annoying test. Replace the paper with an entirely different PDF of exactly the same size.

It would pass that check.

So there’s a third question after “Do I have the citation?” and “Do I have the file?”

*Do I have the right paper?*
