#!/bin/bash
# Re-generates the homepage parts of src/site/design (App, HomeMedia, ReformAgenda, ReformStory) from the Figma Make design source.  Usage: bash tools/port/port.sh ~/Downloads/mof/mof-site
# Needs: npm i --no-save @vue/compiler-sfc @vue/compiler-dom @babel/parser @babel/generator @babel/traverse @babel/types
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"; APP="$HERE/../.."
TMP="$(mktemp -d)"; cp -r "$1/src" "$TMP/src"
python3 "$HERE/patch_src.py" "$TMP/src" "$APP/src/site/data/design-images.json"
# SitePage (the inner pages) has been edited by hand since the 27 Nov 2026 redesigns, so it is not regenerated.
for c in HomeMedia:components/HomeMedia ReformAgenda:components/ReformAgenda ReformStory:components/ReformStory App:App; do
  node "$HERE/vue2react.mjs" "$TMP/src/${c#*:}.vue" "$APP/src/site/design" "${c%%:*}"
done
echo "Ported. Compare the homepage before committing: node tools/port/pdiff.js <out-dir> 1440,390 /"
