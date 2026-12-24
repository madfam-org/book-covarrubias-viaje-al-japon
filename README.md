# Francisco Díaz Covarrubias, *Viaje de la Comisión Astronómica Mexicana al Japón*

The manuscript of an edition for the web: 96 pieces and 19 figures that move. Spanish (es-MX).

## Where the words come from

- *Viaje de la Comisión Astronómica Mexicana al Japón para observar el tránsito del planeta Venus por el disco del Sol el 8 de diciembre de 1874*, C. Ramiro y Ponce de León, Mexico City, 1876: the letter to the minister and the sixteen chapters. Copied from the images of a scanned print and compared with its machine reading.
- The coasts of the map come from Natural Earth, which gives them to the public domain.

The page [`nodes/va-001.md`](nodes/va-001.md) tells the reader what is here and what is not, how the text was made, and what was
printed wrong and stays.

## What is in the folders

| Path | What it is |
|---|---|
| `work.yaml` | The title, the languages, the authors and translators, the order of the contents |
| `nodes/` | One file for each piece |
| `figures/` | Each figure with its page, its code and its still drawings. Made by `workshop/build.sh` |
| `references.json` | The books and scans that are cited, in CSL-JSON |
| `workshop/` | The source of the figures, and the kit that makes them |

`workshop/build.sh` makes the figures again. `node workshop/figkit/every.mjs . 30` then draws each one in many of its states and
says whether anything is missing.

The edition is made by MADFAM's publishing platform, which reads this folder as it is, at one exact commit.

## Rights

The named authors and translators died in or before 1925, and the printed books came out before 1931: the words are in the public domain
in Mexico and in the United States. The figures, their code, the captions and the notes of this edition are MADFAM's. No licence has
been chosen for them yet, so all rights in them are reserved.
