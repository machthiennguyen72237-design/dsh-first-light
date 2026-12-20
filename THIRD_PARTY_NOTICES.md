# Third-party notices

## dsh-startup-screen

FIRST LIGHT was built after studying the architecture and user experience of
[`6shenhonghong9/dsh-startup-screen`](https://github.com/6shenhonghong9/dsh-startup-screen)
(MIT, © 沈宏宏). The reference informed the general approach of injecting an
opening before the DSH shell mounts, exposing a local settings endpoint, and
offering a replay preview.

FIRST LIGHT does not bundle or reuse the reference's artwork, screenshots,
audio recordings, character identity, story beats, setting copy, or runtime
source files. Its beacon SVG, layout, palette, motion, copy, synthesized
audio/voice design, settings panel and code were written for this package.

The reference project is licensed under the MIT License, reproduced here for
attribution:

```text
MIT License

Copyright (c) 沈宏宏

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## dsh-chat-wallpaper

The archived [`LeeRolling/dsh-chat-wallpaper`](https://github.com/LeeRolling/dsh-chat-wallpaper)
project (MIT, © LeeRolling) and its documentation were read for the public idea
of cross-dissolving a fading opening into an already-opaque second film layer.
The deprecated plugin was not installed or modified, and no source files,
artwork, videos or audio from it were copied. Its successor `dsh-boot-suite` was
also only inspected as documentation.

## J.A.R.V.I.S.-style voice files

The seven English lines in `lib/audio/line-1.mp3` … `line-7.mp3` are original
text written for FIRST LIGHT and were synthesized for this package with
Microsoft Edge TTS (`en-GB-HollieNeural`), then lightly processed locally with
FFmpeg. They are a synthetic butler-style narration, not recordings of, or
voice clones of, any actor or film character. Microsoft Edge TTS output may be
subject to Microsoft's terms; verify those terms before redistributing the
voice files at scale.

## Optional user-provided transition film

No transition film is bundled with this package. The "transition video" setting
is an optional path to a video that the user supplies and has the right to use.
Such a file stays on the user's computer and is served only by the authenticated
local Host route; it is never uploaded by FIRST LIGHT. Its copyright remains
with its author. The sound comes from FIRST LIGHT's original Web Audio effects
and synthesized lines, not from the local film.
