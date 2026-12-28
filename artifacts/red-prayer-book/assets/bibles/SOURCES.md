# The Bibles kept inside the app

The app holds six Bibles, so that they open without a connection. Each has a Septuagint Old Testament and a
New Testament of the Orthodox Church's Byzantine or Patriarchal text. All of them are in the public domain. No
Old Testament here is translated from the Masoretic text.

The King James Version is not one of these files. The app reads it from bible-api.com.

## Editions

### International Orthodox Version, English (`iov.json`)

| | Old Testament | New Testament |
|---|---|---|
| Text | Updated Brenton English Septuagint | American Standard Version Byzantine Text |
| Origin | [eBible.org, `englxxup`](https://ebible.org/details.php?id=englxxup), files dated 2026-11-23 | [eBible.org, `asv-byzantine-nt-only`](https://ebible.org/), files dated 2026-12-25 |
| Rights | Public domain. Translated by Sir Lancelot C. L. Brenton, 1851. Adam Boyd dedicated his changes of 2020 to the public domain (CC0). | Public domain. Adam Boyd dedicated his changes of 2021 to the public domain. |
| File | `englxxup_usfm.zip` | `asv-byzantine-nt-only_usfm.zip` |

This pairing is the [International Orthodox Version](https://ourdailybible.org/home/), which is in the public
domain. If its wording is ever changed, it must not go by that name. The Old Testament of the American Standard
Version is not used.

### LXX2012, English (`lxx2012.json`)

| | Old Testament | New Testament |
|---|---|---|
| Text | LXX2012: Septuagint in American English 2012 | Majority Standard Bible, from the Byzantine Majority Text |
| Origin | [eBible.org, `eng-lxx2012`](https://ebible.org/details.php?id=eng-lxx2012), files dated 2026-12-02 | [eBible.org, `engmsb`](https://ebible.org/details.php?id=engmsb), files dated 2026-12-25 |
| Rights | Public domain. Translated by Sir Lancelot C. L. Brenton, 1851. Michael Paul Johnson dedicated his changes to the public domain. | Public domain. The Berean Bible Translation Committee dedicated it to the public domain. |
| File | `eng-lxx2012_usfm.zip` | `engmsb-nt-only_usfm.zip` |

These are two separate works, which this app puts together under the name LXX2012. The Majority Standard Bible has an
Old Testament of its own from the Masoretic text. That is not used, and the file holds only the New Testament.

The download of the Old Testament has no Nehemiah. The book was taken from the chapter pages of the same edition,
`https://ebible.org/eng-lxx2012/NEH01.htm` to `NEH13.htm`, and added to the zip as `17-NEHeng-lxx2012.usfm`.

### Greek Orthodox Bible, Ancient Greek (`greek.json`)

| | Old Testament | New Testament |
|---|---|---|
| Text | The Greek Septuagint as compiled by Sir Lancelot C. L. Brenton | Patriarchal Text, Constantinople, 1904 |
| Origin | [eBible.org, `grcbrent`](https://ebible.org/details.php?id=grcbrent), files dated 2026-12-19 | [only.bible](https://only.bible/el/bible/pt1904/), built 2026-11-25 |
| Rights | Public domain | Public domain |
| File | `grcbrent_usfm.zip` | `patriarchal-1904-json.zip` |

### Elizabeth Bible, Church Slavonic (`elizabeth.json`, `elizabeth-civil.json`)

| | Traditional script | Civil Cyrillic script |
|---|---|---|
| Text | Synodal edition of 1900 | The same edition in civil letters |
| Origin | [only.bible](https://only.bible/ru/bible/elizabeth/), built 2026-12-07 | [only.bible](https://only.bible/ru/bible/elizabeth-civ/), built 2026-12-07 |
| Rights | Public domain. Prepared by only.bible. | Public domain. Prepared and put into civil letters by only.bible. |
| File | `elizabeth-slavonic-json.zip` | `elizabeth-slavonic-civil-json.zip` |

### Romanian Orthodox Synodal Bible, 1914 (`romanian-1914.json`)

| | Both Testaments |
|---|---|
| Text | Biblia, edition of the Holy Synod, Bucharest, 1914 |
| Origin | [only.bible](https://only.bible/ro/bible/sinod1914/), built 2026-11-25, from the transcription of the Romanian Wikisource |
| Rights | Public domain |
| File | `romanian-synodal-1914-json.zip` |

## Books a source does not have

| Edition | Not in the source | Where to find it, if anywhere |
|---|---|---|
| International Orthodox Version, Greek Orthodox Bible | A separate Nehemiah | Ezra has 23 chapters. Chapters 11 to 23 are Nehemiah. |
| International Orthodox Version, Greek Orthodox Bible | A separate Prayer of Azariah | Inside Daniel 3 |
| International Orthodox Version, Greek Orthodox Bible | 2 Esdras | It is not part of the Greek Septuagint. |
| LXX2012 | 2 Esdras | It is not part of the Greek Septuagint. |
| Greek Orthodox Bible | Proverbs 30 and Proverbs 31:1-9 | In Proverbs 24, as the Septuagint orders them |
| Elizabeth Bible | 4 Maccabees | |
| Romanian Orthodox Synodal Bible | 4 Maccabees, 2 Esdras | |

Every edition has Psalm 151. Chapter and verse numbers are the ones each edition prints. Some numbers have
letters (Proverbs 24:22a) and some are missing, because the Septuagint differs there from the Hebrew text that
the numbers were made for. LXX2012 joins some (Nehemiah 12:37-38).

Six numbers stand without words in the sources of LXX2012, and the app does not show them. The Septuagint has
1 Kings 7:1-12 at the end of 7:51, and most of 1 Kings 14:1-20 in 12:24. The Majority Text does not have Luke 17:36
and Acts 8:37, 15:34 and 24:7.

## What was done to the texts

The wording is untouched. `scripts/build-bibles.mjs` reads the original files, packs each book, unpacks it again
and stops if a single verse differs from its source. Only these things are left out or drawn differently:

- Brenton's introduction to his translation with its abbreviations, and the running titles and names of the books.
- Marks that are not words: the numbers that link the English New Testaments to a dictionary, the marks for
  supplied words, and the line breaks of English verse.
- The notes of LXX2012: its footnotes and cross-references, the older numbers inside some verses of 1 Kings, and the
  sign ⌃ after a plural "you".
- Slips in the spaces between words, in six verses of LXX2012: "ordering it" (Judges 6:26), "lions' whelps"
  (Psalm 56:4), "her ways:" (Proverbs 7:25), "one, and" (Isaiah 5:10), "this city" (Ezekiel 11:7) and
  "forgive sins”" (Luke 5:24).
- The joined letters ﬁ and ﬂ, four times in 1 Samuel 17 and 18 of LXX2012. They are written as two letters, so that a
  search finds them.
- One heading. The Greek Sirach repeats the name of the book where its prologue ends.
- The double brackets around the words about the three heavenly witnesses in the Greek 1 John 5:7. The source has
  ⟦ and ⟧, which EB Garamond cannot draw, so they are written `[[` and `]]`.

Slips in the words themselves stay as they are. LXX2012 has a few, such as "greaves of grass" for "greaves of brass"
(1 Samuel 17:6) and a word that is missing after "one" (Isaiah 5:10).

The files from only.bible came without subheadings and footnotes. Text that stands before verse 1, such as the
opening of Lamentations, is kept and shown without a number.

## Making the files again

Put the nine zips in one folder and run this from `artifacts/red-prayer-book`:

```sh
node scripts/build-bibles.mjs <that folder>
```

The script accepts only these exact files:

| File | SHA-256 |
|---|---|
| `englxxup_usfm.zip` | `04d739b493edf5a34256a8924c86db4d1c1620ebcbde181be7a7fb2e03073968` |
| `asv-byzantine-nt-only_usfm.zip` | `952e89db54908c3627e4898313a1fbd20f6ebf88b70f0c8f708a879c269c8efd` |
| `eng-lxx2012_usfm.zip` | `88c6c049c51092e85a2f36f8ae4748e5877b72ff5b706e0e08287971ac678bea` |
| `engmsb-nt-only_usfm.zip` | `5cb5566fe6ffd76eff226b0c293972daf0433280e2c0b5d24fb8d45f37f803ba` |
| `grcbrent_usfm.zip` | `a3c01a5facdc49ae7d10663919c3f9207062a0d7b0b77338e80885ba26163576` |
| `patriarchal-1904-json.zip` | `1408882f4c2f13f4ac44e96197dca547926b59c0096ec2a13d7ab1f7fb6f36e0` |
| `elizabeth-slavonic-json.zip` | `2f24548f45c348a4e539720c08b7384a5104c067fdab2651e578c8ce323f9c3a` |
| `elizabeth-slavonic-civil-json.zip` | `2f7c4eac327244c098d3150b0420dc4d8d1d4db351b83d40deeec8cb407de859` |
| `romanian-synodal-1914-json.zip` | `dff195920ee2c774ca744b0a9635f3c2513582c458219ee640f52a17dd668bc7` |

## Supporting fonts

EB Garamond draws English, Greek and Romanian. Two scripts need help:

- Traditional Church Slavonic is set in Ponomar, by the Ponomar Project Authors, from the package
  `@expo-google-fonts/ponomar`. SIL Open Font License 1.1.
- Civil Cyrillic is set in `assets/fonts/EBGaramondCivil_400Regular.ttf`. It is EB Garamond with nine places for
  the stress mark added, because the original sets the mark beside ю, я and the capitals and not above them.
  `scripts/build-civil-font.py` makes it. SIL Open Font License 1.1, copied beside the font.
