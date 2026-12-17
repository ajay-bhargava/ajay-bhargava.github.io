---
title: "I wanted to know what my AI agent wasn't saying."
description: "Two models, a little over a terabyte of weights and a rather small change to a TypeScript file."
date: "2026-12-16"
---

If I change the model in my coding agent and leave it in exactly the same directory, will it finish the job the last one refused to do?

In [the piece about my reading companion](/blog/2026/reading-companion/), I have a paper open on the left of my screen and Pi, the agent I’m reading with, on the right.

For this bit of the story, take the paper off the screen. Leave Pi where it is.

I’ve written about [how I check whether I have the PDF or just the citation](/blog/2026/the-missing-pdf/). Suppose I’ve checked. I don’t have the PDF. Enrichment, the tool I built to look up papers and save them in my library, can’t find an open access copy either.

What happens if the paper is behind a paywall? I asked my coding agent to add Sci-Hub as a fallback. It refused. I switched models and got another refusal.

The frustrating bit was that I still had the same amount of code left to write.

I’d heard about abliterated models in a conversation on a trip to San Francisco. Somebody takes a model you can download and modifies its weights, the numbers it learned during training, to make it less likely to refuse a request. You can download the modified version, too.

DeepSeek had a good reputation for coding, so I started there. I found an abliterated version of DeepSeek V4.1 Flash.

There was a small complication with my plan to change one item in a dropdown.

The download was about 346 GB.

## Where do I put it?

I was already familiar with Modal, where I could rent a machine with a couple of H200 GPUs. Suppose I got the model running, asked it to make the change, went to bed and let Modal shut the machine down.

What would I have to do again in the morning?

I split the job in two. A function running on a CPU downloads the model from Hugging Face directly into a Modal Volume. Think of it as a disk I get to keep when I give the machine back. The download comes in seven pieces, or shards. After each one, the function saves its progress to the volume.

The machine with the GPUs gets read-only access to that volume.

```ascii
         Hugging Face
              │
        CPU downloader
              │
              ▼
     ┌──────────────────┐
     │ 7 shards, 346 GB │  stays
     └────────┬─────────┘
              │ read only
     ┌────────▼─────────┐
     │    2 × H200      │  goes away
     │    llama.cpp     │
     └──────────────────┘
```

I could interrupt a download and keep the finished pieces. I could also break the program that runs the model, rebuild it and try again without downloading a single piece.

I got to try both.

This particular package of DeepSeek weights came in a format called GGUF. I used the version of llama.cpp the publisher had tested with it. Getting that to build involved pinning a particular revision and fixing a linker error building CUDA software in an image without the GPU driver. Then I had a container that couldn’t find my own Python package.

Once that was sorted out, there was still a fairly substantial copy to make in the morning.

One of those seven pieces is a 110.6 GB lookup table called Engram. The startup code checks the sizes of all seven files, then makes a directory on the worker’s local SSD. If you list the directory, you’ll find all seven files there.

Six of them are links.

```ascii
       Worker’s model directory
       ├── 6 links ──► Volume
       └── Engram ───► local copy
                        110.6 GB
```

I wanted the lookup table on the worker’s fast local disk. I didn’t need a second copy of everything else. When the worker goes away, so does that 110.6 GB copy.

So there are two perfectly reasonable answers to “Didn’t I already download this model?”

## Ask it something

How do I know when I can start typing?

Modal can tell me the deployment succeeded before I’ve run the model once. I can check whether the server is up. I can even ask the server whether it’s healthy.

I added one more check. Generate some text.

There’s a test for the rather wonderful case where the request succeeds and I get back nothing to read. That worker doesn’t get to take requests. If startup fails, the code shuts down the server process it started.

On one cold start it took 186 seconds to get through to the authenticated service. Once it was warm, I tried three short prompts with thinking turned off. The first token took between 0.34 and 1.51 seconds to arrive.

I’d quite like to know which of those experiences I’m going to have when I press Enter.

## Put it back in Pi

The same Pi I use to discuss a paragraph can also open up the code for my paper library and edit it. I added a provider to Pi’s model configuration. Both servers I eventually ran spoke the same chat API, so I could pick a model in Pi and send the request to the appropriate server.

```ascii
              Pi
              │
       Chat completions
              │
       ┌──────┴──────┐
       ▼             ▼
   llama.cpp       vLLM
   DeepSeek        GLM
   2 × H200        8 × H200
```

There’s a round trip here that’s easy to miss if you test a coding model by asking it to write a little Python.

Suppose the model wants to read `types.ts`. It has to ask Pi to run a tool, in a form Pi understands. Pi reads the file and sends the result back. Now the model has to carry on with the answer to its question in the conversation.

I tested that round trip, along with ordinary replies and streaming the answer a bit at a time. I also checked that turning thinking off in Pi selected DeepSeek’s chat mode.

And yes, I managed to get a refusal from abliterated DeepSeek on the very task that got me into this.

## What about the other model?

The second one I tried was an abliterated GLM-5.3. Its weights came in 141 shards, about 756 GB in all. This time I used vLLM to split the work of running the model across eight GPUs. I configured it to recognise GLM’s way of indicating which bits of the response were reasoning and which were requests to run tools.

I also had to revisit my definition of healthy.

A successful health check from vLLM can have an empty body. Remember the test where I deliberately fail startup if I get an empty answer?

I kept it.

An empty answer to the health check is fine. An empty answer to the request to generate text still isn’t. There are tests for both now.

Getting through a cold start also took long enough that the program I was using to test the service gave up while the service was still starting. I changed the test client to keep trying through redirects and temporary failures, up to a deadline. Eventually GLM passed the same generation, streaming and tool tests as DeepSeek.

Now I had two models that could ask to read a file.

## How much work can I give it?

I had four candidate paper retrieval tools to try. I gave each its own Git worktree, a separate directory where an agent could change the code without tripping over the other three. I could watch the four Pi sessions in separate terminal panes.

On the first attempt all four failed to authenticate. The new panes hadn’t inherited the settings I’d used to connect to Modal.

An impressively consistent result.

Once I got past that and some network trouble, I could see the models asking to run commands and read files. I also saw repeated attempts to use tools, replies that stopped at the generation limit and stretches of output I couldn’t make sense of.

GLM had room for about 131,000 tokens of conversation to DeepSeek’s 33,000. I didn’t get four working implementations out of GLM either.

But I’d seen DeepSeek find things in the repository. What if I gave it a sentence or two and stopped there?

I tried a much smaller assignment on both models. Add the configuration needed for the Worker to know where to find an upstream paper service. In the GLM pane the edit failed. In the DeepSeek pane, with thinking off, two shell calls and an edit later, I had a change to `types.ts`.

By now I’d spent considerably longer getting the model to make that edit than it would have taken me to do it myself.

What interested me was what to do with the next instruction. If I kept typing in the same pane, I’d be sending along the history of how we’d found the file, the commands we’d run and their output. How much of that did the next job need?

The edit was already on disk.

```ascii
    Pi session 1 ──► edit types.ts
                           │
                    same worktree
                           │
    Pi session 2 ◄── read types.ts
```

I had the agent coordinating the work hand out small jobs in fresh panes, one after another. The experimental adapter ended up with tests for a cache hit, a failed upstream request and a service that sends back something other than a PDF. I used the coordinating agent for the live comparisons. The code I eventually put on the main branch changed quite a bit from that first adapter.

I can’t tell you how much of the difference came from shortening the assignment, starting fresh or turning thinking off. I changed all three. And I never ran the original and modified versions of the same checkpoint side by side to see what abliteration alone bought me.

I took GLM out of Pi and had the deployment and its 756 GB of weights removed.

For DeepSeek I wanted to make one more change. I’d originally asked Modal to give the GPUs back after half an hour of inactivity. I asked for four hours, found out the longest I could set was one and settled for that. I pay for the idle time.

It turns out I wanted a fresh conversation every few minutes. I wanted to keep the machine.
