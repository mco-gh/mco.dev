# mco.dev

[![Netlify Status](https://api.netlify.com/api/v1/badges/f1ea96ef-f6de-4667-a500-109e34bb0cc7/deploy-status)](https://app.netlify.com/sites/mco-dev/deploys)

This is the source for [mco.dev](https://mco.dev), my personal site: a blog, plus a
collection of small, free [web apps](https://mco.dev/apps) I've built.

## What's here

- `content/`: the blog posts and pages, in Markdown
- `apps/<app>/`: the apps, served at `mco.dev/<app>/`. Each one is a git submodule with its own repo.
- `apps/proto/<app>/`: prototypes, also served at `mco.dev/<app>/` but not listed on the Apps page.
  Three of them (`djam`, `lmt`, `migal`) are plain folders in this repo, not submodules.
- `static/`: images, styles and other files, copied to the site as they are
- `assets/css/`: styles that the build joins with those in `static/css` and the theme into one file
- `data/links.yaml`: the short links listed at [mco.dev/links](https://mco.dev/links)
- `layouts/`, `themes/tranquilpeak/`: the site's templates and theme
- `scripts/`: checks and steps that run as part of the build
- `netlify.toml`: build settings and redirects

## Run it locally

You need [Hugo](https://gohugo.io). Clone the site with its apps:

```bash
git clone --recurse-submodules https://github.com/mco-gh/mco.dev.git
```

Then, in the `mco.dev` folder, start a preview at http://localhost:1313:

```bash
hugo server --renderToMemory
```

The live site is built with the older Hugo version set in `netlify.toml`, so a newer
local version may behave differently.

## Publish

Pushing to `master` builds and deploys the site on Netlify. To update an app, push the
change to the app's own repo first, then commit its new submodule pointer here.

## License

Copyright 2019-2026, Marc A. Cohen

Licensed under the Apache License, Version 2.0 (the "License"); you may not use this file except in compliance with the License. You may obtain a copy of the License at

http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the License for the specific language governing permissions and limitations under the License.
