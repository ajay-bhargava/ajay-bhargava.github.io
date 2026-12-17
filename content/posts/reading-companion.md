---
title: "I built a reading companion that remembers why I stopped at a paragraph"
description: "A bookmark gets me back to the paper. I’d like to get back to the question, too."
date: "2026-12-16"
---

Suppose I bend a sheet, let go, and it returns to its original shape. Has it forgotten that I bent it?

Now suppose I highlight the paragraph in a paper that made me ask that question. A month later I open the paper, find the yellow bit and read it again.

How much of that question can I reconstruct from the yellow bit?

In this case, possibly none of it. The sheet was my example.

The last problem I worked on in my paper library was figuring out [whether I actually had a paper or just a very convincing database entry for one](/blog/2026/the-missing-pdf/). This time I have the PDF. I can even tell you where to look: page two of [*Memory formation in matter*](https://arxiv.org/abs/1810.08587v3), a review by Nathan Keim and colleagues.

Here’s what I built for the bit that happens after the download.

## Leave room for the question

I have two panes open in my terminal. On the left is Leaf, where I read the paper. On the right is Pi, the agent I’m reading with.

I drag across a passage on the left and press `H`. Leaf highlights it. The passage also shows up on the right, in the box where I’d normally type a message.

Here’s a mockup of the two panes just before I send a question. I’ve paraphrased the passage and shortened the message Pi receives.

```ascii
╭─ Leaf ──────────┬─ Pi · draft ─────╮
│ Memory          │ Selected passage │
│ formation       │ > A material can │
│ in matter       │ > retain a trace │
│                 │ > of its past.   │
│ [A material can │                  │
│  retain a trace │ My thought:      │
│  of its past.]  │ If the sheet     │
│                 │ springs back,    │
│                 │ has it forgotten │
│                 │ the bend?_       │
╰─────────────────┴──────────────────╯
```

The important detail here is that nobody has pressed Enter yet.

I can add the question about the sheet. Or I can decide that what I actually want to ask is a little different: if I handed you two identical-looking sheets, how would you tell which one I’d bent?

Those are two quite different conversations to have about exactly the same paragraph. An automatic “explain this passage” would be a third. I can get a perfectly good explanation and still lose the thing I was wondering about.

## Who said that?

Imagine Pi suggests bending both sheets again and comparing the force it takes.

That’s a proposed experiment. It would be awfully easy to come back to a tidy summary of this conversation six weeks later and write, “The authors compared the force required to bend the two sheets.”

Where did the second sheet come from? For that matter, who suggested measuring the force?

So when I discuss a selection with Pi, the reading companion saves three things separately: the passage, my words and the relevant part of Pi’s reply. I can follow up on the same passage without overwriting the first exchange. A highlight on its own stays in Leaf.

There’s a slightly fiddly problem hiding in that first item. I’m reading a Markdown edition made from the paper’s HTML and figures. If I resize the terminal, the lines move. If the same sentence appears twice, searching for the sentence gets me two perfectly good answers.

The companion checks the selected words against the particular edition I opened. It can use the surrounding text to tell two matches apart. If it still can’t tell, it leaves the exchange unsaved and tells me. I’d rather sort that out while I’m looking at the paragraph.

## Where the yellow bit goes

The files I read and the conversation I come back to take different routes. Here’s how the pieces fit together for this paper.

```ascii
 HTML + figures       Original PDF
       │                    │
 Local converter            ▼
       │             R2: reference
       ▼
 Markdown + figures ──▶ R2: edition
       │                    │
       ▼                    ▼
 D1: index          Verified copy
       │                    │
       │       ╭─ Rex ──────┴──────╮
       │       │ Leaf ─ H ▶ Pi     │
       │       │ Add my question   │
       │       │ Press Enter       │
       │       ╰─────────┬─────────╯
       ▼                 ▼
 Worker: match passage to edition
                 │
                 ▼
       D1: discussion thread
                 │
                 ▼
       Pi in a later session
```

R2 stores the files. D1 is the database. Pi talks to the Cloudflare Worker through the Model Context Protocol (MCP), both to save the exchange and to ask for it again. That last arrow is a request I can make in a new session. Nothing needs to sit there watching my terminal.

## Close everything and try again

The test I wanted was to come back with a fresh instance of the service and see what survived.

I ran it locally with the Keim review. The test imported the reading edition, checked the files, located a passage in the introduction and saved a sample exchange. A fresh instance could retrieve it. The comments were test data; the paper was real.

There’s an obvious limit here. If I highlight a sentence, think something terribly clever and go make coffee without typing it, I still have a yellow sentence.

But if I do type it, I can come back to the two sheets and pick up a question I’d quite like to answer: what would count as evidence that one of them remembers?
