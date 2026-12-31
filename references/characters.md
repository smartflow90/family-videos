# מתכון לדמות

`characters.json` הוא אובייקט: מזהה באנגלית, ולכל מזהה מתכון. כל שדה הוא רשות. צבע הוא שם מהרשימה או קוד כמו `"#5b7fa6"`.

```json
{
 "dana": {"name": "דנה", "age": "adult", "skin": "medium", "eyes": "green",
   "hair": {"style": "long-wavy", "color": "brown", "part": "left"},
   "earrings": "hoop",
   "top": {"type": "shirt", "color": "#e9e2d0", "sleeves": "rolled"},
   "bottom": {"type": "pants", "color": "#4a6d92"}}
}
```

| שדה | אפשרויות |
|---|---|
| `name` | השם שמופיע מתחת לדמות |
| `age` | `baby toddler child teen adult senior`. קובע גובה, לחיים, קמטים |
| `height` | גובה בס"מ. חשוב רק היחס בין הדמויות |
| `build` | `slim average broad heavy` |
| `face` | `oval round square long heart` |
| `skin` | `pale light medium olive tan brown dark deep` |
| `eyes` | `brown dark hazel green blue grey` |
| `nose` | `button small medium large` |
| `hair.style` | קצר: `bald buzz short spiky receding bowl curly afro`. ארוך: `bob curly-bob long long-wavy long-curly`. אסוף: `ponytail pigtails braids bun` |
| `hair` עוד | `color`: `black darkbrown brown lightbrown blond platinum red ginger grey white`. `part`: `left middle right`. `bangs`: true לפוני. `top`: נפח נוסף למעלה (0 עד 80). `length`: עד איפה מגיע שיער ארוך (920 סנטר, 1120 כתפיים, 1240 חזה). `tie`: צבע הגומייה. `sides`: false לקירח לגמרי |
| `beard` | `none stubble short full long goatee moustache`, או `{"style","color"}` |
| `brows` | `{"width": 0.8 עד 2, "color"}` |
| `glasses` | `round square`, או `{"type","color","thin":true,"sun":true}` |
| `hat` | `{"type","color","trim"}`: `kippah scarf hijab cap beanie sunhat`. `scarf` הוא מטפחת קשורה, `hijab` מכסה גם את הצוואר |
| `earrings` | `stud hoop drop`, או `{"type","color"}` |
| `necklace` | צבע |
| `freckles` `makeup` | true |
| `lashes` | true או false. בלי ציון, לפי התסרוקת |
| `mole` | `[x,y]`, ביחס לאמצע הפנים. עיניים ב-y=640, פה ב-806 |
| `smile` | `closed` למי שמחייך בפה סגור |
| `top.type` | `tee shirt sweater hoodie dress long-dress` |
| `top` עוד | `color`. `trim`: צבע הצווארון או הכפתורים. `sleeves`: `short long rolled wide none`. `stripes`: `{"color","count","width","y","gap"}`. `dots`: צבע. `belt`: צבע (שמלה). `print`: `{"type":"star heart circle moon flower bolt","color"}` |
| `bottom` | `{"type":"pants shorts leggings skirt","color","tights"}` |
| `shoes` | `{"type":"sneakers boots sandals barefoot","color","sole","laces","stripe"}` |

## איך מגיעים לדמיון

1. להתחיל מהצללית: כמה שיער, עד איפה הוא מגיע, איפה הנפח. זה מזהה אדם יותר מתווי הפנים.
2. את הצבעים לקחת מהתמונה באור הכי טבעי. תאורה צהובה או כחולה מזייפת עור ושיער.
3. בגד: צבע, סוג, ודבר אחד בולט (פסים, הדפס, כפתורים).
4. לא לתאר כל פרט. שני סימני היכר מדויקים עדיפים על עשרה בערך.
5. שני אנשים דומים? להבדיל בבגדים, בגובה ובתסרוקת.

בגד או פרט שאין ברשימה: ב-`story.js`, אחרי שהדמות נבנתה, מוסיפים ציור על החולצה עם `hooks.chest`, על הפנים עם `hooks.face`, או מעל הכול עם `hooks.front` (ראו `story.md`).
