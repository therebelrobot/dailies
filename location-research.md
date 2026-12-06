# Filming-country research (dailies#7)

Baseline: **397/838** films had a filming country from Wikidata `P915` → `P17`.

Result: **715/838 (85%)** after adding **318** sourced rows. The 80% acceptance threshold (671 films) is met.

## Method

Four passes over the 441 films that had no filming country:

1. Wikipedia article prose, especially Production / Filming / Background sections (234 rows).
2. A hard-case pass over the 131 films skipped by the first three passes: IMDb `/locations/` pages, alternate-language Wikipedias, AFI Catalog and other film pages (85 rows from IMDb, 1 from German Wikipedia).

Each entry in `location-overrides.json` carries the film key, a country list, a source URL and a verbatim evidence quote of at most 200 characters. A country was added only when a source explicitly stated that the film was shot there. A city or studio was mapped to a country only when the country was explicit or unambiguous. Country of origin, distributor, setting and the film's subject were never used as proxies. Every country is an exact string from the canon's existing 55-country normalisation list.

Two candidate entries were dropped after the merge: `Ab-normal Beauty (2004)` (Hong Kong) and `Juan of the Dead (2012)` (Cuba), because neither country is in that list. Adding them would have changed the normalisation that issue #7 forbade.

## Source caveats

- IMDb `/filminglocations/` returned 404/202; the working endpoint was `/locations/`.
- TMDB began returning 403 partway through; Rotten Tomatoes, Tribute Movies and Wikipedia series articles covered the 25 films with no Wikipedia article.
- Two retained rows rely on a cited source headline in the Wikipedia article rather than article prose: `Last Night in Soho (2021)` → United Kingdom and `Hellraiser (2022)` → Serbia. The headline is an explicit filming statement and the source URL is recorded, but they are weaker evidence than prose.
- One hard-case row used German Wikipedia: *Leprechaun in the Hood: Die Dreharbeiten fanden in Los Angeles statt.*

## Left open

123 films still show `Unknown` on the Locations chip. They have a durable home in [dailies#11](https://github.com/therebelrobot/dailies/issues/11), labelled `left-undone`, which raises the bar to 90% without relaxing the sourcing or normalisation rules.
