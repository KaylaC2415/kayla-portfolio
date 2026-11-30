# Two worlds, one designer

A 23-second silent portfolio teaser. The source composition is in `film.html`, with the approved framing board in `storyboard.html`. The site and case-study graphics come from the parent portfolio repository.

The workspace sequence uses the Event Content Workspace Flow B MP4. The arcade insert in `media/` is a cropped capture of the existing Light It Out MAGFest case-study video. The mobile battle sequence uses the original Five Mics Mobile TCG case-study screenshots.

## Render

With Node.js, Chrome, FFmpeg and Playwright Core available, run `node portfolio-teaser/render.mjs` from the portfolio root. Set `PORTFOLIO_PLAYWRIGHT` to the installed Playwright Core module path if it is outside the Codex runtime. The local browser render loads the site's font stylesheet.

To refresh selected shots after a full render, pass their one-based numbers, for example `--shots=1,2,5`. The script rebuilds the master from all six cached shots.
