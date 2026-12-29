# Acertijos con el mapa de España

https://cesio.es/acertijos/

Riddles in Spanish that are solved with the head and the map of Spain. Twelve to start, and one more every day until 31 January 2027. By Cesio.

- `data/acertijos.json`: the riddles. `data/dibujos.json` and `data/defs.svg`: the drawings, made from the official limits.
- `node build.mjs` writes `site/` with the riddles that are already out today in Spain (`node build.mjs 2027-01-31` writes all of them).
- `node tools/ver.mjs check` tries every page at four screen sizes; `og` makes the preview pictures.
- GitHub Actions publishes it every night.

Limits of the provinces: CC BY 4.0 ign.es (Instituto Geográfico Nacional). Population: INE. Other countries: Natural Earth. Typeface: Besley, SIL Open Font License (`OFL.txt`).
