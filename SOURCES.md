# מקורות – מאיפה מגיע כל ערוץ

נוצר אוטומטית מ-`channels.json` על ידי `tools/make_sources.py`. סה"כ **770** פריטים: 619 ערוצי טלוויזיה, 151 תחנות רדיו, 0 אפליקציות/שירותים.

## איך הערוצים נאספו ונבדקו

| מקור מידע | מה נלקח ממנו |
|---|---|
| [iptv-org](https://github.com/iptv-org/iptv) ([API](https://iptv-org.github.io/api/)) | מאגר קהילתי פתוח של כתובות שידור ציבוריות. ממנו רוב ערוצי הטלוויזיה, הלוגואים, השפה ומזהה הערוץ (`iptv`) |
| [radio-browser.info](https://www.radio-browser.info/) | מאגר פתוח של תחנות רדיו. ממנו תחנות הרדיו הישראליות (`/stations/bycountrycodeexact/IL`) |
| [Free-TV/IPTV](https://github.com/Free-TV/IPTV) | רשימת ערוצים חינמיים רשמיים – שימשה להצלבה של ערוצי ישראל |
| CDN של כאן + StreamTheWorld | בדקתי ידנית את שמות הזרמים של תחנות כאן (`KAN_BET`, `KAN_GIMMEL` וכו'). רשימות ה-HLS של כאן לרדיו חוזרות ריקות, לכן הרדיו מגיע מ-StreamTheWorld – המפיץ הרשמי שלהם |
| Google Play | מזהי האפליקציות הרשמיות (פרטנר, סלקום, STING, yes, HOT, כאן, 12, 13, 14, ספורט 5) |
| גרסאות קודמות של הפרויקט | ערוצים שנוספו ידנית לפני v2 (מסומנים "רשימה ידנית") |

**בדיקות:** כל שידור נבדק לפני שנכנס (פלייליסט ← תת-פלייליסט ← קטע וידאו/שמע אמיתי, `tools/add_israeli.py`); מכל ערוץ וידאו צולמה תמונה עם ffmpeg והושוותה לשם הערוץ (`tools/check_channels.py`); תחנות הרדיו ומקורות האתר נוגנו בדפדפן Chromium אמיתי.

## ⚖️ מצב הזכויות – חשוב לדעת

- **362 שידורים רשמיים** – מהשרתים של הגוף המשדר עצמו או של המפיץ שלו (כאן, 13, 14, i24NEWS, גלי צה"ל, תחנות הרדיו, DW, אל-ג'זירה...).
- **109 ערוצי FAST** – ערוצים חינמיים עם פרסומות שהבעלים מפיצים בעצמם (Pluto TV, BabyFirst, LEGO, Baby Shark...).
- **0 ערוצים מהעולם** – שידורים פתוחים מהמאגר הציבורי iptv-org (ייבוא אוטומטי, `tools/import_iptv.py`): כל אחד נבדק שהוא משדר ושיש בו תמונה, ללא ערוצים שדורשים מנוי/כתובת מיוחדת. רובם מהשרתים של הערוצים עצמם, אבל הבעלים לא נבדקו אחד-אחד.
- **264 ממסרי צד שלישי** – בעיקר `stream.mcquack.net` (0 ערוצים). אלה **אינם** השרתים של הערוצים: אתר חיצוני קולט את השידור ומפיץ אותו מחדש. בהם נמצאים גם ערוצים בתשלום (HOT, yes, viju/TV1000, ערוצי ספורט) – סביר מאוד שההפצה הזו **ללא רישיון** מבעלי הזכויות, והם עלולים להיעלם בכל רגע. ההחלטה אם להשאיר אותם היא שלך; הסקריפטים לא מוסיפים ממסרים חדשים של ערוצים בתשלום.
- **שירותי המנויים** (פרטנר, סלקום, STING, yes, HOT) – אין בפרויקט שום שידור שלהם; הכרטיס רק פותח את האפליקציה/האתר הרשמי, וצפייה דורשת מנוי.

> הסיווג רשמי / FAST / ממסר נקבע לפי שם השרת שממנו מגיע השידור (למשל CDN של הגוף המשדר), ולא אושר מול כל גוף משדר בנפרד.

## לפי שרת

| שרת | מי זה | סוג | מספר |
|---|---|---|---|
| `r.il.cdn-redge.media` | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | 141 |
| `gb25.streamgates.net` | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | 60 |
| `d1zqtf09wb8nt5.cloudfront.net` | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | 51 |
| `jmp2.uk` | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | 47 |
| `cdn.cybercdn.live` | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | 19 |
| `r.eu.cdn-redge.media` | r.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | 17 |
| `c.mjh.nz` | c.mjh.nz | ⚠️ ממסר צד שלישי | 10 |
| `playerservices.streamtheworld.com` | Triton StreamTheWorld – מפיץ הרדיו של כאן | ✅ רשמי | 7 |
| `radio.streamgates.net` | StreamGates – ה-CDN של התחנה | ✅ רשמי | 7 |
| `lotus.stingray.com` | FAST Public CDN | ✅ FAST חינמי | 6 |
| `abcnews-livestreams.akamaized.net` | abcnews-livestreams.akamaized.net | ⚠️ ממסר צד שלישי | 6 |
| `mediaserver.abnvideos.com` | mediaserver.abnvideos.com | ⚠️ ממסר צד שלישי | 6 |
| `glzwizzlv.bynetcdn.com` | גלי צה"ל / גלגלצ – CDN רשמי (Bynet) | ✅ רשמי | 6 |
| `tv-stream-test.daydreamer-json.cc` | iptv-org JP Verified Live | ✅ שידור חי | 5 |
| `88.212.15.50` | 88.212.15.50 | ⚠️ ממסר צד שלישי | 5 |
| `cast.breslevforyou.co.il` | רדיו ברסלב – שרת התחנה | ✅ רשמי | 5 |
| `2lacasaba.site` | HamalSport Direct HLS – שידור ספורט ישיר (רענון טוקן אוטומטי) | ⚠️ ממסר צד שלישי | 4 |
| `stream-us-east-1.getpublica.com` | stream-us-east-1.getpublica.com | ⚠️ ממסר צד שלישי | 4 |
| `edge1.il.kab.tv` | edge1.il.kab.tv | ⚠️ ממסר צד שלישי | 4 |
| `cdna.streamgates.net` | StreamGates – ה-CDN של התחנה | ✅ רשמי | 4 |
| `bloomberg.com` | FAST Public CDN | ✅ FAST חינמי | 4 |
| `citynewsregional.akamaized.net` | citynewsregional.akamaized.net | ⚠️ ממסר צד שלישי | 4 |
| `livestream.telvue.com` | livestream.telvue.com | ⚠️ ממסר צד שלישי | 4 |
| `live.ecast.co.il` | eCast – שרת התחנה | ✅ רשמי | 4 |
| `d1yd8hohnldm33.cloudfront.net` | ערוץ FAST ישראלי – AWS CloudFront | ✅ FAST חינמי | 3 |
| `kancdn.medonecdn.net` | כאן – תאגיד השידור (CDN רשמי) | ✅ רשמי | 3 |
| `kneset.gostreaming.tv` | ערוץ הכנסת – השידור של הכנסת (GoStreaming) | ✅ רשמי | 3 |
| `skynewsau-live.akamaized.net` | skynewsau-live.akamaized.net | ⚠️ ממסר צד שלישי | 3 |
| `edge3.uk.kab.tv` | קבלה לעם – שרת רשמי | ✅ רשמי | 3 |
| `directes-tv-int.3catdirectes.cat` | iptv-org ES Verified Live | ✅ שידור חי | 3 |
| `dash3.antik.sk` | Antik Telecom (סלובקיה), נתיבי test | ⚠️ ממסר צד שלישי | 3 |
| `rnttwmjcin.turknet.ercdn.net` | iptv-org TR Verified Live | ✅ שידור חי | 3 |
| `live.alarabiya.net` | iptv-org AE Verified Live | ✅ שידור חי | 3 |
| `n-5-1.eu.cdn-redge.media` | n-5-1.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | 3 |
| `jointil.com` | jointil.com | ⚠️ ממסר צד שלישי | 3 |
| `liveradio.co.il` | liveradio.co.il | ✅ רשמי | 3 |
| `contact.gostreaming.tv` | GoStreaming – ספק השידור של ערוץ 9 | ✅ רשמי | 2 |
| `live.wcdn.co.il` | live.wcdn.co.il | ✅ רשמי | 2 |
| `d15ds134q59udk.cloudfront.net` | ערוץ FAST ישראלי – AWS CloudFront | ✅ FAST חינמי | 2 |
| `d2dffl3588mvfk.cloudfront.net` | ערוץ FAST ישראלי – AWS CloudFront | ✅ FAST חינמי | 2 |
| `hlspackager.akamaized.net` | i24NEWS – CDN Akamai של השידור הרשמי | ✅ רשמי | 2 |
| `636ffd31f0e12.streamlock.net` | 636ffd31f0e12.streamlock.net | ⚠️ ממסר צד שלישי | 2 |
| `rgelive.akamaized.net` | ספורט 5 – השידור הרשמי של RGE (Akamai) | ✅ רשמי | 2 |
| `dai.google.com` | dai.google.com | ⚠️ ממסר צד שלישי | 2 |
| `mvg-mv-xumo.otteravision.com` | mvg-mv-xumo.otteravision.com | ⚠️ ממסר צד שלישי | 2 |
| `ma.anixa.tv` | ma.anixa.tv | ⚠️ ממסר צד שלישי | 2 |
| `a-cdn.klowdtv.com` | FAST Public CDN | ✅ FAST חינמי | 2 |
| `cdn.pishow.tv` | iptv-org IN Verified Live | ✅ שידור חי | 2 |
| `dash4.antik.sk` | iptv-org DE Verified Live | ✅ שידור חי | 2 |
| `amdlive-ch02-ctnd-com.akamaized.net` | iptv-org KR Verified Live | ✅ שידור חי | 2 |
| `dbcanada.sonarbanglatv.com` | dbcanada.sonarbanglatv.com | ⚠️ ממסר צד שלישי | 2 |
| `africa24.vedge.infomaniak.com` | africa24.vedge.infomaniak.com | ⚠️ ממסר צד שלישי | 2 |
| `cdn-euronews.akamaized.net` | cdn-euronews.akamaized.net | ⚠️ ממסר צד שלישי | 2 |
| `n-5-2.eu.cdn-redge.media` | n-5-2.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | 2 |
| `mcdn.br.de` | mcdn.br.de | ⚠️ ממסר צד שלישי | 2 |
| `boing.akamaized.net` | boing.akamaized.net | ⚠️ ממסר צד שלישי | 2 |
| `ebsonair.ebs.co.kr` | ebsonair.ebs.co.kr | ⚠️ ממסר צד שלישי | 2 |
| `castus-vod-dev.s3.amazonaws.com` | castus-vod-dev.s3.amazonaws.com | ⚠️ ממסר צד שלישי | 2 |
| `d1k6kax80wecy5.cloudfront.net` | d1k6kax80wecy5.cloudfront.net | ⚠️ ממסר צד שלישי | 2 |
| `raw.githubusercontent.com` | raw.githubusercontent.com | ⚠️ ממסר צד שלישי | 2 |
| `rtvelivestream.rtve.es` | rtvelivestream.rtve.es | ⚠️ ממסר צד שלישי | 2 |
| `183.giatvcdn.com` | 183.giatvcdn.com | ⚠️ ממסר צד שלישי | 2 |
| `media2.93fm.co.il` | קול חי – שרת התחנה | ✅ רשמי | 2 |
| `icecast.live` | icecast.live | ⚠️ ממסר צד שלישי | 2 |
| `radioangelika.com` | radioangelika.com | ✅ רשמי | 2 |
| `patefona.com` | radio-browser.info (תחנה מאומתת) | ✅ רשמי | 2 |
| `i24newshebrew-cdn.encoders.immergo.tv` | i24NEWS – שרת רשמי | ✅ רשמי | 1 |
| `ynet-live-01.ynet-pic1.yit.co.il` | ynet – השרת של ידיעות אחרונות | ✅ רשמי | 1 |
| `ynet-live-02.ynet-pic1.yit.co.il` | ynet-live-02.ynet-pic1.yit.co.il | ✅ רשמי | 1 |
| `i24newsfrench-cdn.encoders.immergo.tv` | i24NEWS – שרת רשמי | ✅ רשמי | 1 |
| `1247634592.rsc.cdn77.org` | שלנו TV – CDN77 | ✅ רשמי | 1 |
| `d18b0e6mopany4.cloudfront.net` | רשת 13 – AWS CloudFront | ✅ רשמי | 1 |
| `reshet.g-mana.live` | רשת 13 – השרת הרשמי (G-Mana) | ✅ רשמי | 1 |
| `cdn1.cast-tv.com` | cdn1.cast-tv.com | ⚠️ ממסר צד שלישי | 1 |
| `janya-digimix.akamaized.net` | Angel TV Hebrew – Akamai (רשמי) | ✅ רשמי | 1 |
| `jlt-jltv-xumo.otteravision.com` | JLTV – Ottera / Xumo FAST | ✅ FAST חינמי | 1 |
| `live.creacast.com` | ILTV – CreaCast (רשמי) | ✅ רשמי | 1 |
| `bonappetit-samsung.amagi.tv` | bonappetit-samsung.amagi.tv | ⚠️ ממסר צד שלישי | 1 |
| `e75fc053c0d2406fb74cdd71d77e1a7f.mediatailor.us-east-1.amazonaws.com` | e75fc053c0d2406fb74cdd71d77e1a7f.mediatailor.us-east-1.amazonaws.com | ⚠️ ממסר צד שלישי | 1 |
| `streaming.aurora.enhanced.live` | streaming.aurora.enhanced.live | ⚠️ ממסר צד שלישי | 1 |
| `tvf-tv5ch.otteravision.com` | tvf-tv5ch.otteravision.com | ⚠️ ממסר צד שלישי | 1 |
| `linear901-oo-hls0-prd-gtm.delivery.skycdp.com` | linear901-oo-hls0-prd-gtm.delivery.skycdp.com | ⚠️ ממסר צד שלישי | 1 |
| `dwamdstream102.akamaized.net` | DW – Akamai (רשמי) | ✅ רשמי | 1 |
| `live-cdn-stream-euw1.bfmtv.bct.nextradiotv.com` | live-cdn-stream-euw1.bfmtv.bct.nextradiotv.com | ⚠️ ממסר צד שלישי | 1 |
| `ncdn-live-bfm.pfd.sfr.net` | BFM – SFR (רשמי) | ✅ רשמי | 1 |
| `vs-hls-push-ww-live.akamaized.net` | vs-hls-push-ww-live.akamaized.net | ⚠️ ממסר צד שלישי | 1 |
| `cdn-uw2-prod.tsv2.amagi.tv` | cdn-uw2-prod.tsv2.amagi.tv | ⚠️ ממסר צד שלישי | 1 |
| `cbsn-us.cbsnstream.cbsnews.com` | cbsn-us.cbsnstream.cbsnews.com | ⚠️ ממסר צד שלישי | 1 |
| `www.bloomberg.com` | www.bloomberg.com | ⚠️ ממסר צד שלישי | 1 |
| `amg00217-newsmax-newsmax-zeasn-022k9.amagi.tv` | amg00217-newsmax-newsmax-zeasn-022k9.amagi.tv | ⚠️ ממסר צד שלישי | 1 |
| `tv-trtworld.medya.trt.com.tr` | tv-trtworld.medya.trt.com.tr | ⚠️ ממסר צד שלישי | 1 |
| `english-livetx.cgtn.com` | english-livetx.cgtn.com | ⚠️ ממסר צד שלישי | 1 |
| `skyfolk.mk` | Sky Folk Live | ✅ רשמי | 1 |
| `vivo.solumedia.com` | vivo.solumedia.com | ⚠️ ממסר צד שלישי | 1 |
| `bein-xtra-bein.amagi.tv` | bein-xtra-bein.amagi.tv | ⚠️ ממסר צד שלישי | 1 |
| `d11k1mnrgfposz.cloudfront.net` | d11k1mnrgfposz.cloudfront.net | ⚠️ ממסר צד שלישי | 1 |
| `amg00056-amg00056c6-rakuten-uk-3235.playouts.now.amagi.tv` | amg00056-amg00056c6-rakuten-uk-3235.playouts.now.amagi.tv | ⚠️ ממסר צד שלישי | 1 |
| `amg00378-mavtv-amg00378c2-rakuten-us-1048.playouts.now.amagi.tv` | amg00378-mavtv-amg00378c2-rakuten-us-1048.playouts.now.amagi.tv | ⚠️ ממסר צד שלישי | 1 |
| `amg01258-raycomsports-powernationau-samsungau-18bwc.amagi.tv` | amg01258-raycomsports-powernationau-samsungau-18bwc.amagi.tv | ⚠️ ממסר צד שלישי | 1 |
| `ch16israel-cdn.encoders.immergo.tv` | ערוץ 16 – שרת רשמי | ✅ רשמי | 1 |
| `stream.panet.com` | פאנט – הלא TV (רשמי) | ✅ רשמי | 1 |
| `i24newsarabic-cdn.encoders.immergo.tv` | i24NEWS – שרת רשמי | ✅ רשמי | 1 |
| `amg00793-amg00793c6-vizio-us-2670.playouts.now.amagi.tv` | FAST Official | ✅ FAST חינמי | 1 |
| `lds-timeline-rakuten.amagi.tv` | FAST Official | ✅ FAST חינמי | 1 |
| `bamusa-naturetime-emea-eng-rakuten.amagi.tv` | FAST Official | ✅ FAST חינמי | 1 |
| `amg01821-lovetvchannels-lovetheplanetuksamsung-samsunguk-apopw.amagi.tv` | FAST Official | ✅ FAST חינמי | 1 |
| `amg01576-blueskyeenterta-lovepetsemea-samsungse-ctamh.amagi.tv` | FAST Official | ✅ FAST חינמי | 1 |
| `amg00861-terninternation-inwild-samsunguk-w5wic.amagi.tv` | FAST Official | ✅ FAST חינמי | 1 |
| `amc-rushbyamc-1-us.vizio.wurl.tv` | FAST Official | ✅ FAST חינמי | 1 |
| `amogonetworx-artflix-1-nl.samsung.wurl.tv` | FAST Official | ✅ FAST חינמי | 1 |
| `linear-1224.frequency.stream` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `dqga3jatxofgx.cloudfront.net` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `tgn.bozztv.com` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `cc-mgr91yrk4pehy.akamaized.net` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `ef79b15c8c7c46c7a9de9d33001dbd07.mediatailor.us-west-2.amazonaws.com` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `amg00861-amg00861c10-rakuten-uk-3152.playouts.now.amagi.tv` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `95cedebd.wurl.com` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `amg01074-fueltv-fueltvemeaen-rakuten-b6j62.amagi.tv` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `nosignal1.antenaplay.ro` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `amg02278-amg02278c1-flosports-worldwide-7592.playouts.now.amagi.tv` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `drybar-drybarcomedy-1-au.samsung.wurl.tv` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `lightning-now90s-samsungnz.amagi.tv` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `live-hls-apps-aje-fa.getaj.net` | אל-ג'זירה – שרת רשמי | ✅ רשמי | 1 |
| `media-tyo.hls.nhkworld.jp` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `d8975dc3.wurl.com` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `fastlive.cctvplus.com` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `bbc-classicdrwho-1-us.roku.wurl.tv` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `linear-938.frequency.stream` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `vizioaaaa-carol-burnett-vizio-xam92.amagi.tv` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `d3i68hpvh19xjd.cloudfront.net` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `rakutenaa-tm-intl-aus-rakuten-eu-n1gtg.amagi.tv` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `amg00793-amg00793c5-vizio-us-2666.playouts.now.amagi.tv` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `mvg-mv.otteravision.com` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `amg00627-banijaygroup-dealornodeal-samsungau-si7xg.amagi.tv` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `amg00627-banijaygroup-fearfactor-samsungau-9vdod.amagi.tv` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `amg00627-banijaygroup-wipeoutxtraau-samsungau-ashbl.amagi.tv` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `edge-fast3.evrideo.tv` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `amg00441-amg00441c1-rakuten-us-6050.playouts.now.amagi.tv` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `fast-tailor.3catdirectes.cat` | iptv-org ES Verified Live | ✅ שידור חי | 1 |
| `cloud.streamingconnect.tv` | iptv-org ES Verified Live | ✅ שידור חי | 1 |
| `streamcdnr6-dddfac816632463dac50b21109dc1bb3.msvdn.net` | iptv-org IT Verified Live | ✅ שידור חי | 1 |
| `load-balancer.azotosolutions.com` | iptv-org IT Verified Live | ✅ שידור חי | 1 |
| `585b674743bbb.streamlock.net` | 70-80 TV – Wowza Streamlock | ✅ רשמי | 1 |
| `5db313b643fd8.streamlock.net` | iptv-org IT Verified Live | ✅ שידור חי | 1 |
| `stream.ichibansys.com` | stream.ichibansys.com | ⚠️ ממסר צד שלישי | 1 |
| `cdn.jmvstream.com` | iptv-org BR Verified Live | ✅ שידור חי | 1 |
| `amazonsat.brasilstream.com.br` | iptv-org BR Verified Live | ✅ שידור חי | 1 |
| `video05.logicahost.com.br` | iptv-org BR Verified Live | ✅ שידור חי | 1 |
| `617c5175c970b.streamlock.net` | 617c5175c970b.streamlock.net | ⚠️ ממסר צד שלישי | 1 |
| `panel.host-live.com` | panel.host-live.com | ⚠️ ממסר צד שלישי | 1 |
| `videostream.shockmedia.com.ar` | iptv-org AR Verified Live | ✅ שידור חי | 1 |
| `mdstrm.com` | iptv-org AR Verified Live | ✅ שידור חי | 1 |
| `7xshreeshyam.akamaized.net` | iptv-org IN Verified Live | ✅ שידור חי | 1 |
| `stream.ottlive.co.in` | iptv-org IN Verified Live | ✅ שידור חי | 1 |
| `d3472rjicrodic.cloudfront.net` | iptv-org NL Verified Live | ✅ שידור חי | 1 |
| `ms7.mx-cd.net` | iptv-org NL Verified Live | ✅ שידור חי | 1 |
| `dnx1f4sl30ba2.cloudfront.net` | iptv-org NL Verified Live | ✅ שידור חי | 1 |
| `hls.4utv.live` | iptv-org TR Verified Live | ✅ שידור חי | 1 |
| `edge.socialsmart.tv` | iptv-org TR Verified Live | ✅ שידור חי | 1 |
| `live.artidijitalmedya.com` | iptv-org TR Verified Live | ✅ שידור חי | 1 |
| `cdn1.logichost.in` | iptv-org AE Verified Live | ✅ שידור חי | 1 |
| `hamada.gaki-no-tsukai.stream` | iptv-org JP Verified Live | ✅ שידור חי | 1 |
| `vod2.abn.co.kr` | iptv-org KR Verified Live | ✅ שידור חי | 1 |
| `amdlive-ch01-ctnd-com.akamaized.net` | iptv-org KR Verified Live | ✅ שידור חי | 1 |
| `edge.enhdtv.com` | edge.enhdtv.com | ⚠️ ממסר צד שלישי | 1 |
| `vietprocast.app` | vietprocast.app | ⚠️ ממסר צד שלישי | 1 |
| `hls.afintl.com` | hls.afintl.com | ⚠️ ממסר צד שלישי | 1 |
| `cd198.anystream.uk` | cd198.anystream.uk | ⚠️ ממסר צד שלישי | 1 |
| `app.ncare.live` | app.ncare.live | ⚠️ ממסר צד שלישי | 1 |
| `stream8.cinerama.uz` | Cinerama.uz – ספק IPTV באוזבקיסטן | ⚠️ ממסר צד שלישי | 1 |
| `mumbai-edge.smartplaytv.in` | mumbai-edge.smartplaytv.in | ⚠️ ממסר צד שלישי | 1 |
| `live.livestreamtv.ca` | live.livestreamtv.ca | ⚠️ ממסר צד שלישי | 1 |
| `2-fss-2.streamhoster.com` | 2-fss-2.streamhoster.com | ⚠️ ממסר צד שלישי | 1 |
| `hls.savoir.media` | hls.savoir.media | ⚠️ ממסר צד שלישי | 1 |
| `aka-live1050.delivery.roku.com` | aka-live1050.delivery.roku.com | ⚠️ ממסר צד שלישי | 1 |
| `dce3793146fef017.mediapackage.us-west-2.amazonaws.com` | dce3793146fef017.mediapackage.us-west-2.amazonaws.com | ⚠️ ממסר צד שלישי | 1 |
| `abc-news-dmd-streams-1.akamaized.net` | abc-news-dmd-streams-1.akamaized.net | ⚠️ ממסר צד שלישי | 1 |
| `d3b73b34o7cvkq.cloudfront.net` | d3b73b34o7cvkq.cloudfront.net | ⚠️ ממסר צד שלישי | 1 |
| `edge20.vedge.infomaniak.com` | edge20.vedge.infomaniak.com | ⚠️ ממסר צד שלישי | 1 |
| `d1ib1gsg71oarf.cloudfront.net` | d1ib1gsg71oarf.cloudfront.net | ⚠️ ממסר צד שלישי | 1 |
| `live-cdn-stream-euw1.bfmb.bct.nextradiotv.com` | live-cdn-stream-euw1.bfmb.bct.nextradiotv.com | ⚠️ ממסר צד שלישי | 1 |
| `live-cdn-bfmtvlyo-euw1.bfmtv.bct.nextradiotv.com` | live-cdn-bfmtvlyo-euw1.bfmtv.bct.nextradiotv.com | ⚠️ ממסר צד שלישי | 1 |
| `stream2.mandarine.media` | stream2.mandarine.media | ⚠️ ממסר צד שלישי | 1 |
| `a57e9c69976649b582a8d7604c00e69a.mediatailor.us-east-1.amazonaws.com` | a57e9c69976649b582a8d7604c00e69a.mediatailor.us-east-1.amazonaws.com | ⚠️ ממסר צד שלישי | 1 |
| `alex-stream.rosebud-media.de` | alex-stream.rosebud-media.de | ⚠️ ממסר צד שלישי | 1 |
| `stream01.welocal.stream` | stream01.welocal.stream | ⚠️ ממסר צד שלישי | 1 |
| `stream02.welocal.stream` | stream02.welocal.stream | ⚠️ ממסר צד שלישי | 1 |
| `9e754fa707344ccca6d84955c8fcaf36.mediatailor.us-east-1.amazonaws.com` | 9e754fa707344ccca6d84955c8fcaf36.mediatailor.us-east-1.amazonaws.com | ⚠️ ממסר צד שלישי | 1 |
| `cb0c87cc605942ff9766a4e6744bbadc.mediatailor.us-east-1.amazonaws.com` | cb0c87cc605942ff9766a4e6744bbadc.mediatailor.us-east-1.amazonaws.com | ⚠️ ממסר צד שלישי | 1 |
| `bibint01.iptv-playoutcenter.de` | bibint01.iptv-playoutcenter.de | ⚠️ ממסר צד שלישי | 1 |
| `bibeltv02.iptv-playoutcenter.de` | bibeltv02.iptv-playoutcenter.de | ⚠️ ממסר צד שלישי | 1 |
| `stream.burrianateve.com` | stream.burrianateve.com | ⚠️ ממסר צד שלישי | 1 |
| `play.cdn.enetres.net` | play.cdn.enetres.net | ⚠️ ממסר צד שלישי | 1 |
| `especial7tv.gestec-video.com` | especial7tv.gestec-video.com | ⚠️ ממסר צד שלישי | 1 |
| `streaming005.gestec-video.com` | streaming005.gestec-video.com | ⚠️ ממסר צד שלישי | 1 |
| `streaming.28kanala.eus` | streaming.28kanala.eus | ⚠️ ממסר צד שלישי | 1 |
| `fastly.live.brightcove.com` | fastly.live.brightcove.com | ⚠️ ממסר צד שלישי | 1 |
| `streamtv.mediasector.es` | streamtv.mediasector.es | ⚠️ ממסר צד שלישי | 1 |
| `streamtv2.elitecomunicacion.cloud` | streamtv2.elitecomunicacion.cloud | ⚠️ ממסר צד שלישי | 1 |
| `live.atlanticotelevision.com` | live.atlanticotelevision.com | ⚠️ ממסר צד שלישי | 1 |
| `live1.ovalcast.com` | live1.ovalcast.com | ⚠️ ממסר צד שלישי | 1 |
| `stream.sen-gt.com` | stream.sen-gt.com | ⚠️ ממסר צד שלישי | 1 |
| `webstream.multistream.it` | webstream.multistream.it | ⚠️ ממסר צד שלישי | 1 |
| `5f204aff97bee.streamlock.net` | 5f204aff97bee.streamlock.net | ⚠️ ממסר צד שלישי | 1 |
| `58f12ffd2447a.streamlock.net` | 58f12ffd2447a.streamlock.net | ⚠️ ממסר צד שלישי | 1 |
| `antennasicilialive.cdn.netrw.it` | antennasicilialive.cdn.netrw.it | ⚠️ ממסר צד שלישי | 1 |
| `59d7d6f47d7fc.streamlock.net` | 59d7d6f47d7fc.streamlock.net | ⚠️ ממסר צד שלישי | 1 |
| `ed05.top-ix.org` | ed05.top-ix.org | ⚠️ ממסר צד שלישי | 1 |
| `018e1901ad234f04ae16388eda6778e5.msvdn.net` | 018e1901ad234f04ae16388eda6778e5.msvdn.net | ⚠️ ממסר צד שלישי | 1 |
| `5f22d76e220e1.streamlock.net` | 5f22d76e220e1.streamlock.net | ⚠️ ממסר צד שלישי | 1 |
| `freem3u.xyz` | freem3u.xyz | ⚠️ ממסר צד שלישי | 1 |
| `d1flvb4iqlercm.cloudfront.net` | d1flvb4iqlercm.cloudfront.net | ⚠️ ממסר צד שלישי | 1 |
| `rch01e-alive-hls.akamaized.net` | rch01e-alive-hls.akamaized.net | ⚠️ ממסר צד שלישי | 1 |
| `btn.nowcdn.co.kr` | btn.nowcdn.co.kr | ⚠️ ממסר צד שלישי | 1 |
| `live-ch1.cjonstyle.net` | live-ch1.cjonstyle.net | ⚠️ ממסר צד שלישי | 1 |
| `live-ch2.cjonstyle.net` | live-ch2.cjonstyle.net | ⚠️ ממסר צד שלישי | 1 |
| `fgtvlive.fgtv.com` | fgtvlive.fgtv.com | ⚠️ ממסר צד שלישי | 1 |
| `etv.publichs.com` | etv.publichs.com | ⚠️ ממסר צד שלישי | 1 |
| `gstv-myshop.gsshop.com` | gstv-myshop.gsshop.com | ⚠️ ממסר צד שלישי | 1 |
| `gstv-gsshop.gsshop.com` | gstv-gsshop.gsshop.com | ⚠️ ממסר צד שלישי | 1 |
| `mgugaklive.nowcdn.co.kr` | mgugaklive.nowcdn.co.kr | ⚠️ ממסר צד שלישי | 1 |
| `s28.qtcdn.co.kr` | s28.qtcdn.co.kr | ⚠️ ממסר צד שלישי | 1 |
| `livejj.hyundaihmall.com` | livejj.hyundaihmall.com | ⚠️ ממסר צד שלישי | 1 |
| `dtvstreaming.hyundaihmall.com` | dtvstreaming.hyundaihmall.com | ⚠️ ממסר צד שלישי | 1 |
| `hlive.ktv.go.kr` | hlive.ktv.go.kr | ⚠️ ממסר צד שלישי | 1 |
| `tv.patefona.com` | tv.patefona.com | ⚠️ ממסר צד שלישי | 1 |
| `reflect-channel18vod-springfield-il-us.cablecast.tv` | reflect-channel18vod-springfield-il-us.cablecast.tv | ⚠️ ממסר צד שלישי | 1 |
| `reflect-montgomerycommunitymedia.cablecast.tv` | reflect-montgomerycommunitymedia.cablecast.tv | ⚠️ ממסר צד שלישי | 1 |
| `c.streamhoster.com` | c.streamhoster.com | ⚠️ ממסר צד שלישי | 1 |
| `alt-al.otteravision.com` | alt-al.otteravision.com | ⚠️ ממסר צד שלישי | 1 |
| `stream.ecable.tv` | stream.ecable.tv | ⚠️ ממסר צד שלישי | 1 |
| `rundle.tv` | rundle.tv | ⚠️ ממסר צד שלישי | 1 |
| `hls.autopo.st` | hls.autopo.st | ⚠️ ממסר צד שלישי | 1 |
| `5caf24a595d94.streamlock.net` | 5caf24a595d94.streamlock.net | ⚠️ ממסר צד שלישי | 1 |
| `uni01rtmp.tulix.tv` | uni01rtmp.tulix.tv | ⚠️ ממסר צד שלישי | 1 |
| `3d46w.doyeltv.com` | 3d46w.doyeltv.com | ⚠️ ממסר צד שלישי | 1 |
| `hls.erfanhalgheh.live` | hls.erfanhalgheh.live | ⚠️ ממסר צד שלישי | 1 |
| `do7nccdsswstc.cloudfront.net` | do7nccdsswstc.cloudfront.net | ⚠️ ממסר צד שלישי | 1 |
| `vdo2.pro-fhi.net` | vdo2.pro-fhi.net | ⚠️ ממסר צד שלישי | 1 |
| `bibeltv03.iptv-playoutcenter.de` | bibeltv03.iptv-playoutcenter.de | ⚠️ ממסר צד שלישי | 1 |
| `58bd5b7a98e04.streamlock.net` | 58bd5b7a98e04.streamlock.net | ⚠️ ממסר צד שלישי | 1 |
| `broadcast1.radioponiente.org` | broadcast1.radioponiente.org | ⚠️ ממסר צד שלישי | 1 |
| `cloudvideo.servers10.com` | cloudvideo.servers10.com | ⚠️ ממסר צד שלישי | 1 |
| `tv.mediacp.eu` | tv.mediacp.eu | ⚠️ ממסר צד שלישי | 1 |
| `videoserver.tmcreativos.com` | videoserver.tmcreativos.com | ⚠️ ממסר צד שלישי | 1 |
| `srvx1.selftv.video` | srvx1.selftv.video | ⚠️ ממסר צד שלישי | 1 |
| `64b16f23efbee.streamlock.net` | 64b16f23efbee.streamlock.net | ⚠️ ממסר צד שלישי | 1 |
| `video-ar.radioradicale.it` | video-ar.radioradicale.it | ⚠️ ממסר צד שלישי | 1 |
| `ovp-live.akamaized.net` | ovp-live.akamaized.net | ⚠️ ממסר צד שלישי | 1 |
| `kancdn.cdns.avcom-bezeq.tv` | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | 1 |
| `sxcce.dpdns.org` | sxcce.dpdns.org | ⚠️ ממסר צד שלישי | 1 |
| `dv8lsrd8fecw9.cloudfront.net` | dv8lsrd8fecw9.cloudfront.net | ⚠️ ממסר צד שלישי | 1 |
| `janson-supersimplesongs-1-us.roku.wurl.tv` | janson-supersimplesongs-1-us.roku.wurl.tv | ⚠️ ממסר צד שלישי | 1 |
| `cc-4bhi5osabejc9.akamaized.net` | cc-4bhi5osabejc9.akamaized.net | ⚠️ ממסר צד שלישי | 1 |
| `ryanandfriends-samsungau.amagi.tv` | ryanandfriends-samsungau.amagi.tv | ⚠️ ממסר צד שלישי | 1 |
| `playworksdigital-ninjakidztv-1-us.vizio.wurl.tv` | playworksdigital-ninjakidztv-1-us.vizio.wurl.tv | ⚠️ ממסר צד שלישי | 1 |
| `d3i6upqaqzosi1.cloudfront.net` | d3i6upqaqzosi1.cloudfront.net | ⚠️ ממסר צד שלישי | 1 |
| `hls.botflix.tv` | hls.botflix.tv | ⚠️ ממסר צד שלישי | 1 |
| `lge-lgla2.otteravision.com` | lge-lgla2.otteravision.com | ⚠️ ממסר צד שלישי | 1 |
| `495c5a85d9074f29acffeaea9e0215eb.msvdn.net` | 495c5a85d9074f29acffeaea9e0215eb.msvdn.net | ⚠️ ממסר צד שלישי | 1 |
| `stream.russian-tv.com` | stream.russian-tv.com | ⚠️ ממסר צד שלישי | 1 |
| `cdn15.live-tv.cloud` | live-tv.cloud – ספק IPTV אוקראיני | ⚠️ ממסר צד שלישי | 1 |
| `m6.livecdn.io` | m6.livecdn.io | ⚠️ ממסר צד שלישי | 1 |
| `5d23269b3ec0c.streamlock.net` | 5d23269b3ec0c.streamlock.net | ⚠️ ממסר צד שלישי | 1 |
| `www.khuwemultimedia.com` | www.khuwemultimedia.com | ⚠️ ממסר צד שלישי | 1 |
| `3abn.bozztv.com` | 3abn.bozztv.com | ⚠️ ממסר צד שלישי | 1 |
| `newidco-babysharktv-1-us.roku.wurl.tv` | Baby Shark TV – Wurl (Roku FAST) | ✅ FAST חינמי | 1 |
| `cdn.fast.jwp.services` | BabyFirst – JW Player FAST | ✅ FAST חינמי | 1 |
| `zoomoo-samsungau.amagi.tv` | amagi.tv | ✅ FAST חינמי | 1 |
| `dltiqboxjw21d.cloudfront.net` | LEGO Channel – AWS CloudFront FAST | ✅ FAST חינמי | 1 |
| `vodzong.mjunoon.tv` | Cartoon Network Broadcast Stream | ✅ שידור חי | 1 |
| `moonbug-rokuus.amagi.tv` | moonbug-rokuus.amagi.tv | ⚠️ ממסר צד שלישי | 1 |
| `stream.ads.ottera.tv` | stream.ads.ottera.tv | ⚠️ ממסר צד שלישי | 1 |
| `lightning-fnf-samsungaus.amagi.tv` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `sr-live-weigel1.akamaized.net` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `linear-899.frequency.stream` | FAST Public CDN | ✅ FAST חינמי | 1 |
| `stream.paroledivita.org` | stream.paroledivita.org | ⚠️ ממסר צד שלישי | 1 |
| `dil9xdvretp0f.cloudfront.net` | dil9xdvretp0f.cloudfront.net | ⚠️ ממסר צד שלישי | 1 |
| `cartooncartoons.thatsoretro.com` | cartooncartoons.thatsoretro.com | ⚠️ ממסר צד שלישי | 1 |
| `cc-t8lqe1o99pszu.akamaized.net` | cc-t8lqe1o99pszu.akamaized.net | ⚠️ ממסר צד שלישי | 1 |
| `eco-live.mediacast.co.il` | eco99fm – Mediacast (רשמי) | ✅ רשמי | 1 |
| `102.livecdn.biz` | 102FM – LiveCDN (רשמי) | ✅ רשמי | 1 |
| `1075.livecdn.biz` | רדיו חיפה – LiveCDN (רשמי) | ✅ רשמי | 1 |
| `rs.mizrahit.fm` | rs.mizrahit.fm | ⚠️ ממסר צד שלישי | 1 |
| `www.rs.mizrahit.fm` | www.rs.mizrahit.fm | ⚠️ ממסר צד שלישי | 1 |
| `streaming.radio.co` | streaming.radio.co | ⚠️ ממסר צד שלישי | 1 |
| `kzradio.mediacast.co.il` | רדיו הקצה – Mediacast (רשמי) | ✅ רשמי | 1 |
| `995.livecdn.biz` | 99.5FM – LiveCDN (רשמי) | ✅ רשמי | 1 |
| `radio.betteradio.live` | radio.betteradio.live | ⚠️ ממסר צד שלישי | 1 |
| `ystream.live` | ystream.live | ⚠️ ממסר צד שלישי | 1 |
| `online.star33radio.com` | online.star33radio.com | ⚠️ ממסר צד שלישי | 1 |
| `n0a.radiojar.com` | n0a.radiojar.com | ⚠️ ממסר צד שלישי | 1 |
| `cast.radionahariya.com` | רדיו נהריה – שרת התחנה | ✅ רשמי | 1 |
| `radio.diki-mizrahit.co.il` | רדיו שירי דיכאון – השרת של התחנה | ✅ רשמי | 1 |
| `play.radioking.io` | play.radioking.io | ⚠️ ממסר צד שלישי | 1 |
| `1062onair.runi.ac.il` | runi.ac.il | ✅ רשמי | 1 |
| `listen.radioking.com` | RadioKing – נגן השידור של Studio Qualita | ✅ רשמי | 1 |
| `s3.yesstreaming.net` | YesStreaming – זרם הנגן באתר Radio Plus | ✅ רשמי | 1 |
| `stream.jewishmusicstream.com` | stream.jewishmusicstream.com | ⚠️ ממסר צד שלישי | 1 |
| `ff_engine.streamgates.net` | ff_engine.streamgates.net | ⚠️ ממסר צד שלישי | 1 |
| `stream.radio.co` | stream.radio.co | ⚠️ ממסר צד שלישי | 1 |
| `streams.radio.co` | streams.radio.co | ⚠️ ממסר צד שלישי | 1 |
| `uksoutha.streaming.broadcast.radio` | uksoutha.streaming.broadcast.radio | ⚠️ ממסר צד שלישי | 1 |
| `c44.radioboss.fm` | c44.radioboss.fm | ⚠️ ממסר צד שלישי | 1 |
| `rocky.kupernet.com` | rocky.kupernet.com | ⚠️ ממסר צד שלישי | 1 |
| `listen6.myradio24.com` | listen6.myradio24.com | ⚠️ ממסר צד שלישי | 1 |
| `eol-live.cdnwiz.com` | radio-browser.info (תחנה מאומתת) | ✅ רשמי | 1 |
| `broadcast.adpronet.com` | radio-browser.info (תחנה מאומתת) | ✅ רשמי | 1 |
| `radiokahollavan.com` | radio-browser.info (תחנה מאומתת) | ✅ רשמי | 1 |
| `menta-fm.co.il` | radio-browser.info (תחנה מאומתת) | ✅ רשמי | 1 |

## 📺 ערוצי ישראל - שידור חי

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 9 | ערוץ 9 הישראלי FHD | GoStreaming – ספק השידור של ערוץ 9 | ✅ רשמי | iptv-org (Channel9.il) | ✅ |
| 10 | ערוץ כלכלה 10 HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 11 | כאן 11 FHD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | שידור רשמי ויציב ללא תקיעות | ✅ |
| 12 | קשת 12 FHD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | iptv-org (Keshet12.il) | ✅ |
| 13 | רשת 13 FHD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | iptv-org (Reshet13.il) | ✅ |
| 14 | עכשיו 14 FHD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | iptv-org (Now14.il) | ✅ |
| 15 | i24NEWS עברית HD | i24NEWS – שרת רשמי | ✅ רשמי | iptv-org (i24NEWSHebrew.il) | ✅ |
| 16 | ערוץ חדשות 16 HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | iptv-org (Channel16.il) | ✅ |
| 17 | וואלה!+ חדשות – שידור חי HD | live.wcdn.co.il | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 18 | ynet Live | ynet – השרת של ידיעות אחרונות | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 19 | וואלה!+ yes תרבות ובידור HD | live.wcdn.co.il | ✅ רשמי | iptv-org (WallaYes.il) | ✅ |
| 20 | רשת 13 קומדיה ובידור HD | ערוץ FAST ישראלי – AWS CloudFront | ✅ FAST חינמי | iptv-org (Reshet13Comedy.il) | ✅ |
| 21 | ערוץ ארץ נהדרת 24/7 HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 22 | ערוץ סברי מרנן 24/7 HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 24 | ערוץ 24 HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | iptv-org (Channel24.il) | ✅ |
| 25 | רשת 13 ערוץ הריאליטי HD | ערוץ FAST ישראלי – AWS CloudFront | ✅ FAST חינמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 26 | רשת 13 ערוץ הנופש HD | ערוץ FAST ישראלי – AWS CloudFront | ✅ FAST חינמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 27 | HOT ערוץ החופש HD | ערוץ FAST ישראלי – AWS CloudFront | ✅ FAST חינמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 28 | ערוץ בית ועיצוב ישראלי HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 29 | ערוץ הטיולים HD | ערוץ FAST ישראלי – AWS CloudFront | ✅ FAST חינמי | שידור רשמי ערוץ הנופש והתיירות HD | ✅ |
| 33 | ערוץ מכאן 33 FHD | כאן – תאגיד השידור (CDN רשמי) | ✅ רשמי | סריקת ערוצים רשמית | ✅ |
| 34 | FreeTV דוקו ישראלי HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 35 | ערוץ מוזיקה il HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 36 | ערוץ המוזיקה – קשת / FreeTV | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ❌ רק באפליקציה (הפניה בלי CORS) |
| 37 | ערוץ Beautyz אופנה ויופי HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 38 | Ynet Live 2 – שידורי חדשות | ynet-live-02.ynet-pic1.yit.co.il | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 39 | i24NEWS English | i24NEWS – CDN Akamai של השידור הרשמי | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 40 | i24NEWS צרפתית HD | i24NEWS – שרת רשמי | ✅ רשמי | iptv-org (i24NEWSFrench.il) | ✅ |
| 41 | i24NEWS צרפתית ישראל FHD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 42 | Shelanu.TV – ערוץ שלנו HD | שלנו TV – CDN77 | ✅ רשמי | סריקת ערוצים מאומתת | ✅ |
| 43 | כאן 11 – כתוביות ונגישות HD | כאן – תאגיד השידור (CDN רשמי) | ✅ רשמי | iptv-org (Kan11Subs.il) | ✅ |
| 44 | קשת 12 – כתוביות ונגישות HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 45 | רשת 13 – כתוביות ונגישות HD | רשת 13 – AWS CloudFront | ✅ רשמי | iptv-org (Reshet13Subs.il) | ✅ |
| 46 | עכשיו 14 – כתוביות ונגישות HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 47 | כאן 11 – כתוביות | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 48 | רשת 13 – נגיש | רשת 13 – השרת הרשמי (G-Mana) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 49 | ערוץ הכנסת – שפת הסימנים ונגישות | ערוץ הכנסת – השידור של הכנסת (GoStreaming) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 96 | Angel TV Hebrew HD | Angel TV Hebrew – Akamai (רשמי) | ✅ רשמי | סריקת ערוצים מאומתת | ✅ |
| 97 | ערוץ הכנסת – נגיש | ערוץ הכנסת – השידור של הכנסת (GoStreaming) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 99 | ערוץ הכנסת 99 HD | ערוץ הכנסת – השידור של הכנסת (GoStreaming) | ✅ רשמי | iptv-org (KnessetChannel.il) | ✅ |
| 100 | הרדיו הראשון 89.1FM – וידאו חי | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 101 | רדיו לב המדינה 91FM – וידאו חי | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 102 | Daystar TV (FreeTV ישראל) | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 103 | JLTV טלוויזיה יהודית HD | JLTV – Ottera / Xumo FAST | ✅ FAST חינמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 104 | ILTV ישראל בצרפתית | ILTV – CreaCast (רשמי) | ✅ רשמי | iptv-org (ILTV.fr) | ✅ |
| 290 | ערוץ הקומדיה הישראלי HD | ערוץ FAST ישראלי – AWS CloudFront | ✅ FAST חינמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 291 | ערוץ קבלה לעם שידור חי HD | קבלה לעם – שרת רשמי | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 297 | ערוץ 16 ישראל HD | ערוץ 16 – שרת רשמי | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 298 | ערוץ i24NEWS עברית HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 301 | ערוץ הלא TV HD (Hala TV) | פאנט – הלא TV (רשמי) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 310 | ערוץ 9 ישראל HD | GoStreaming – ספק השידור של ערוץ 9 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 313 | ערוץ הקריוקי הישראלי HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 318 | הרשת הישראלית – The Israeli Network HD | r.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | שידור רשמי The Israeli Network | ✅ |
| 439 | ערוץ 16 ישראל HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 440 | i24NEWS ערבית ישראל FHD | i24NEWS – CDN Akamai של השידור הרשמי | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |

## 📺 ילדים ונוער (בעברית)

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 23 | כאן חינוכית 23 FHD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | שידור רשמי ויציב ללא תקיעות | ✅ |
| 70 | ערוץ הילדים HD (המקום האמיתי) | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 71 | ערוץ לוגי HD (Logi) | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 72 | ערוץ הופ! פלא HD (Hop Pele) | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 83 | ערוץ ג'וניור HD (Junior) | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 84 | ערוץ ילדותי ישראלי HD (FreeTV Yalduti) | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 85 | ערוץ יויו HD (YoYo) | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 86 | ערוץ בייבי ישראל HD (BabyTV) | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 87 | ערוץ FOMO לנוער ורשת HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 88 | ערוץ A+ ילדים HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 89 | ערוץ הכוכבים לילדים ונוער HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 91 | ערוץ שירי ילדותי HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 92 | ערוץ סרטי ילדים ומשפחה HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 608 | כאן חינוכית – קייטנה של החיים HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 609 | כאן חינוכית – האחיין שלי בנץ HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 610 | כאן חינוכית – השמרטפים HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 611 | כאן חינוכית – האולפן שלי בנץ HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 612 | כאן חינוכית – מקיף מילאנו HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 613 | כאן חינוכית – הבאר HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 614 | כאן חינוכית – בלוגה בלוז HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 615 | כאן חינוכית – מי פה הבוס? HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 616 | כאן חינוכית – שוסטר ושוסטר HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 617 | כאן חינוכית – בני מצווה HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 618 | כאן חינוכית – כראמל HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 619 | כאן חינוכית – לבד בבית HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 620 | כאן חינוכית – המתחם ה-25 HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 621 | כאן חינוכית – אתגר היצירה HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 622 | כאן חינוכית – מיוחדת HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 623 | כאן חינוכית – והילד הזה הוא אני HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 624 | כאן חינוכית – הדברים שהלכו לאיבוד HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 625 | כאן חינוכית – מדרסה HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 626 | כאן חינוכית – סושרד הצעיר HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 627 | כאן חינוכית – דודו HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 628 | כאן חינוכית – כן הסגנית HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 629 | כאן חינוכית – מסע לפולין HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 630 | כאן חינוכית – כל עוד בלבב HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 631 | כאן חינוכית – למה זה טוב? HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 632 | כאן חינוכית – סליחה על השאלה ילדים HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 633 | כאן חינוכית – גלילאו HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 634 | כאן חינוכית – המופלאה HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 635 | כאן חינוכית – להציל את חיות הבית HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 636 | כאן חינוכית – שקשוקה HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 637 | כאן חינוכית – שלי הכובשת HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 638 | כאן חינוכית – סטודיו אמציה HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 639 | כאן חינוכית – זה יוני HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 640 | כאן חינוכית – הסדרתיים HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 641 | כאן חינוכית – ילדי בית העץ HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 658 | כאן חינוכית – מהצד שלנו HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 659 | כאן חינוכית – משחקי המוח - בהנחיית מירב פלדמן ואיתי הרמן HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 660 | כאן חינוכית – חיות שטח HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 661 | כאן חינוכית – אבודים בריבוע - עם נעמי לבוב ויובל סגל HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 662 | כאן חינוכית – החפרנים HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 663 | כאן חינוכית – השופטת ליטל HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 664 | כאן חינוכית – חיות רשת HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 665 | כאן חינוכית – האוצר שלנו HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 666 | כאן חינוכית – מתחת לעור בהגשת הילה קורח, דובדבני וקובץ HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 667 | כאן חינוכית – רק בהצבעה - בהנחיית לוסי אהריש HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 668 | כאן חינוכית – המחלקה לחפצים מיוחדים עם אודי ואביעד HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 669 | כאן חינוכית – מתויגים HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 670 | כאן חינוכית – חיות במה צוחקות HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 671 | כאן חינוכית – חיות במה בהופעה - שאנן סטריט מארח מוזיקאים HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 672 | כאן חינוכית – חיות במה יוצרות בהגשת תם אהרון HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 673 | כאן חינוכית – חיות מסך בהנחיית דאנה איבגי HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 674 | כאן חינוכית – כאן ואומן בהנחיית טל פרידמן HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 675 | כאן חינוכית – אחת שיודעת בהנחיית שני כהן HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 676 | כאן חינוכית – תריץ אחורה HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 677 | כאן חינוכית – הפסקת אוכל עם רותי רוסו HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 678 | כאן חינוכית – בין השורות: דמוקרטיה HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 679 | כאן חינוכית – מה הדיבור עם אילן פלד HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 680 | כאן חינוכית – אפסילון HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 681 | כאן חינוכית – אנחנו כאן HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 682 | כאן חינוכית – עיר המספרים HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 683 | כאן חינוכית – קפה עמליה HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 684 | כאן חינוכית – דן ומוזלי HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 685 | כאן חינוכית – משפחה באוטו HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 686 | כאן חינוכית – בחצר של פופיק HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 687 | כאן חינוכית – הפלנטונים - סדרת אנימציה לילדים HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 688 | כאן חינוכית – אולי פיל HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 689 | כאן חינוכית – עולם הבובות של גלי HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 690 | כאן חינוכית – שרגא בישגדא HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 691 | כאן חינוכית – העיפרון הכי מחודד עם אורי פינק HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 692 | כאן חינוכית – פילו וסופי HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 693 | כאן חינוכית – צמר ויעלי HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 694 | כאן חינוכית – בית ספר לקוסמים HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 695 | כאן חינוכית – חלם בהלם HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 696 | כאן חינוכית – הדרדסים HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 697 | כאן חינוכית – הנסיך הקטן וחברים HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |
| 698 | כאן חינוכית – פרפר נחמד HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kankids.org.il (מאומת רשמי) | ✅ |

## 📺 ערוצי אוכל (Food Channels)

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 30 | ערוץ פודי Foody בישול ישראלי HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 127 | ערוץ פודי Foody HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | שידור ישראלי חי מאומת | ❌ רק באפליקציה (הפניה בלי CORS) |
| 128 | ערוץ האוכל והבישול – קשת / FreeTV | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ❌ רק באפליקציה (הפניה בלי CORS) |
| 129 | Bon Appétit HD – ערוץ הבישול בון אפטיט | bonappetit-samsung.amagi.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 130 | Gusto TV FHD – ערוץ האוכל העולמי גוסטו | e75fc053c0d2406fb74cdd71d77e1a7f.mediatailor.us-east-1.amazonaws.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 131 | Food Network International HD | streaming.aurora.enhanced.live | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 132 | TV5MONDE Chefs HD – שפים וגסטרונומיה | tvf-tv5ch.otteravision.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 133 | Cooking Panda HD – מתכונים ובישול | stream-us-east-1.getpublica.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 379 | השף ג׳יימי אוליבר (Jamie Oliver) | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 380 | אוכל וקולינריה (Tastemade) | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 381 | מטבח המבחן (Test Kitchen) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | iptv-org verified | ✅ |
| 382 | אוכל קוריאני (K-FOOD) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | iptv-org verified | ✅ |
| 394 | Hell's Kitchen (גורדון רמזי) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | רשימה ידנית (גרסה קודמת) | ✅ |

## 📺 סרטים וסדרות (Movies & Series)

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 31 | ערוץ ויוה איסטנבול HD (Viva Istanbul) | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 32 | ערוץ ויוה טלנובלות HD (Viva) | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 110 | סברי מרנן 24/7 – קשת / FreeTV | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 111 | ערוץ הדרמה – קשת / FreeTV | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ❌ רק באפליקציה (הפניה בלי CORS) |
| 112 | ערוץ הקומדיה – קשת / FreeTV | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ❌ רק באפליקציה (הפניה בלי CORS) |
| 113 | FreeTV סרטים ישראלי HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 114 | FreeTV סרטים פעולה HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 115 | FreeTV סרטים קומדיה HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 116 | FreeTV סרטים דרמה HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 117 | FreeTV סרטים מתח HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 118 | FreeTV סרטים אימה HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 119 | FreeTV סרטים רומנטי HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 120 | FreeTV סרטים פיל גוד HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 121 | FreeTV סרטים משפחה HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 122 | FreeTV 10 Stars סרטים HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 123 | FreeTV סדרות קומדיה 2 HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 124 | ערוץ הדרמות היומיות HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 125 | ערוץ וואמוס HD (Vamos) | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 126 | FreeTV גלובל סדרות HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 314 | ערוץ הריאליטי הישראלי HD | ערוץ FAST ישראלי – AWS CloudFront | ✅ FAST חינמי | שידור פרטנר TV רשמי | ✅ |
| 326 | AMC Thrillers HD (סרטי מתח) | FAST Official | ✅ FAST חינמי | שידור FAST רשמי | ✅ |
| 327 | ARTFLIX Movie Classics HD (קלאסיקות) | FAST Official | ✅ FAST חינמי | שידור FAST רשמי | ✅ |
| 328 | 70s Cinema (קולנוע שנות ה-70) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | שידור FAST רשמי | ✅ |
| 329 | 80s Rewind (קולנוע שנות ה-80) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | שידור FAST רשמי | ✅ |
| 330 | 90s Throwback (קולנוע שנות ה-90) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | שידור FAST רשמי | ✅ |
| 331 | 00s Replay (קולנוע שנות ה-2000) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | שידור FAST רשמי | ✅ |
| 351 | סאות׳ פארק 24/7 (South Park) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | verified | ✅ |
| 352 | קומדי סנטרל רוסט (CC Roast) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | verified | ✅ |
| 353 | סטנדאפ נקי (Dry Bar Comedy) | FAST Public CDN | ✅ FAST חינמי | verified | ✅ |
| 354 | קומדיה בריטית (British Comedy) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | verified | ✅ |
| 355 | סרטי אקשן (50 Cent Action) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | verified | ✅ |
| 370 | זירת הפשע 24/7 (CSI) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | iptv-org verified | ✅ |
| 371 | זירת הפשע מיאמי (CSI: Miami) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | iptv-org verified | ✅ |
| 372 | זירת הפשע ניו יורק (CSI: NY) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | iptv-org verified | ✅ |
| 373 | דוקטור הו קלאסי (Doctor Who) | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 374 | שרלוק הולמס 24/7 (Sherlock) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | iptv-org verified | ✅ |
| 375 | דרמות בריטיות (BBC Drama) | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 551 | ערוץ סרטי Feel Good HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 552 | ערוץ סרטי 10 Stars HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 553 | ערוץ סרטי אקשן FreeTV HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 554 | ערוץ סרטי קומדיה FreeTV HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 555 | ערוץ סרטי דרמה FreeTV HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 556 | ערוץ סרטי משפחה FreeTV HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 557 | ערוץ סרטי רומנטיקה FreeTV HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 558 | ערוץ סרטי מתח FreeTV HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 559 | ערוץ ואמוס טלנובלות HD (Vamos) | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 699 | כאן 11 – מנאייכ HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 700 | כאן 11 – טהרן HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 702 | כאן 11 – שעת נעילה HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 703 | כאן 11 – המזח HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 705 | כאן 11 – איסט סייד HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 706 | כאן 11 – מגרש הרוסים HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 707 | כאן 11 – החמאם HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 708 | כאן 11 – חוליגנים HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 709 | כאן 11 – יאפא HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 712 | כאן 11 – שעת אפס HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 713 | כאן 11 – פמת"א HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 717 | כאן 11 – הצבי HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 718 | כאן 11 – האמת HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 719 | כאן 11 – מחוננת HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 720 | כאן 11 – התנתקות HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 723 | כאן 11 – בהסתורה HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 724 | כאן 11 – מלאך משחית HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 725 | כאן 11 – לא לריב HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 726 | כאן 11 – האיש שרצה לדעת הכול HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 727 | כאן 11 – מתיר עגונות HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 728 | כאן 11 – תיק נעדר HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |

## 📺 ספורט (Sports)

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 50 | ערוץ ONE 1 FHD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 51 | ספורט 1 HD (Sport 1) | HamalSport Direct HLS – שידור ספורט ישיר (רענון טוקן אוטומטי) | ⚠️ ממסר צד שלישי | שידור ישיר צ׳רלטון HD/FHD (שרת ראשי CORS * + גיבוי 2lacasaba) | ❌ רק באפליקציה (הפניה בלי CORS) |
| 52 | ספורט 2 HD (Sport 2) | HamalSport Direct HLS – שידור ספורט ישיר (רענון טוקן אוטומטי) | ⚠️ ממסר צד שלישי | שידור ישיר צ׳רלטון HD/FHD (שרת ראשי CORS * + גיבוי 2lacasaba) | ❌ רק באפליקציה (הפניה בלי CORS) |
| 53 | ספורט 3 HD (Sport 3) | HamalSport Direct HLS – שידור ספורט ישיר (רענון טוקן אוטומטי) | ⚠️ ממסר צד שלישי | שידור ישיר צ׳רלטון HD/FHD (שרת ראשי CORS * + גיבוי 2lacasaba) | ❌ רק באפליקציה (הפניה בלי CORS) |
| 54 | ספורט 4 FHD (Sport 4) | HamalSport Direct HLS – שידור ספורט ישיר (רענון טוקן אוטומטי) | ⚠️ ממסר צד שלישי | שידור ישיר צ׳רלטון HD/FHD (שרת ראשי CORS * + גיבוי 2lacasaba) | ❌ רק באפליקציה (הפניה בלי CORS) |
| 55 | ספורט 5 FHD (5SPORT) | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 56 | ספורט 5 פלוס FHD (5PLUS) | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 57 | ערוץ ספורט 5 4K UHD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 58 | ספורט 5 לייב FHD (5LIVE) | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 59 | ספורט 5 גולד HD (5GOLD) | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 60 | ערוץ ONE 2 FHD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 61 | ספורט 5 סטארס FHD (5STARS) | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 62 | ספורט 5 מקס FHD (5MAX) | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 63 | ערוץ ONE דוקו ספורט HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 64 | ערוץ ONE Edge HD (אדג' ספורט) | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 108 | Sky Racing 1 HD (סקיי רייסינג ספורט) | 636ffd31f0e12.streamlock.net | ⚠️ ממסר צד שלישי | שידור רשמי Sky | ✅ |
| 109 | ספורט 5 – שידור חי | ספורט 5 – השידור הרשמי של RGE (Akamai) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 286 | beIN SPORTS XTRA FHD | bein-xtra-bein.amagi.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 287 | PGA Tour Golf Live FHD | d11k1mnrgfposz.cloudfront.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 289 | CBS Sports HQ FHD | dai.google.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 292 | Sky Sports F1 HD (פורמולה 1 שידור חי) | mvg-mv-xumo.otteravision.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 293 | מוטורוויז'ן Motorvision HD | mvg-mv-xumo.otteravision.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 294 | ערוץ מרוצים RACER International HD | amg00378-mavtv-amg00378c2-rakuten-us-1048.playouts.now.amagi.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 295 | ערוץ PowerNation TV מנועים ומוטורספורט | amg01258-raycomsports-powernationau-samsungau-18bwc.amagi.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 296 | ערוץ מרוצים Sky Racing 1 HD | 636ffd31f0e12.streamlock.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 345 | פיפ״א+ כדורגל (FIFA+) | FAST Public CDN | ✅ FAST חינמי | verified | ✅ |
| 346 | ספורט אקסטרים (FUEL TV) | FAST Public CDN | ✅ FAST חינמי | verified | ✅ |
| 347 | אומנויות לחימה (FightBox HD) | FAST Public CDN | ✅ FAST חינמי | verified | ✅ |
| 348 | בלטור MMA (Bellator) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | verified | ✅ |
| 349 | מרוצי מוטורספורט (FloRacing) | FAST Public CDN | ✅ FAST חינמי | verified | ✅ |
| 350 | DAZN חצים (DAZN Darts) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | verified | ✅ |

## 📺 מסורת וקהילה

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 90 | הכותל המערבי – שידור חי 24/7 HD | cdn1.cast-tv.com | ⚠️ ממסר צד שלישי | שידור רשמי הקרן למורשת הכותל | ✅ |
| 153 | ערוץ הידברות 97 HD | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | iptv-org (Hidabroot.il) | ✅ |
| 154 | ערוץ קבלה לעם 66 HD | edge1.il.kab.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 155 | קבלה לעם – צרפתית HD | edge1.il.kab.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 156 | קבלה לעם – גרמנית HD | edge1.il.kab.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 157 | קבלה לעם – איטלקית HD | edge1.il.kab.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 158 | Jai TV – טלוויזיה יהודית וישראלית | vivo.solumedia.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 312 | ערוץ קבלה לעם ברוסית HD | קבלה לעם – שרת רשמי | ✅ רשמי | סריקת ערוצים מאומתת | ✅ |
| 393 | קבלה לעם (ערוץ 66) HD | קבלה לעם – שרת רשמי | ✅ רשמי | שידור רשמי ישיר | ✅ |

## 📺 חדשות מהעולם (News)

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 134 | i24NEWS English World HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | סריקת ערוצים מאומתת | ✅ |
| 135 | Sky News UK FHD | linear901-oo-hls0-prd-gtm.delivery.skycdp.com | ⚠️ ממסר צד שלישי | שידור רשמי Sky | ✅ |
| 136 | Sky News Australia Extra 1 HD | skynewsau-live.akamaized.net | ⚠️ ממסר צד שלישי | שידור רשמי Sky | ✅ |
| 137 | Sky News Australia Extra 2 HD | skynewsau-live.akamaized.net | ⚠️ ממסר צד שלישי | שידור רשמי Sky | ✅ |
| 138 | Sky News Australia Extra 3 HD | skynewsau-live.akamaized.net | ⚠️ ממסר צד שלישי | שידור רשמי Sky | ✅ |
| 139 | DW News English HD | DW – Akamai (רשמי) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 140 | BFM TV HD (France) | live-cdn-stream-euw1.bfmtv.bct.nextradiotv.com | ⚠️ ממסר צד שלישי | iptv-org (BFMTV.fr) | ✅ |
| 141 | BFM Tech & Co HD | BFM – SFR (רשמי) | ✅ רשמי | iptv-org (BFMTechCo.fr) | ✅ |
| 142 | BBC News World FHD | vs-hls-push-ww-live.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 143 | CNN International HD | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 144 | FOX LiveNOW News HD | cdn-uw2-prod.tsv2.amagi.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 145 | CBS News 24/7 FHD | cbsn-us.cbsnstream.cbsnews.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 146 | Bloomberg TV+ Business FHD | www.bloomberg.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 147 | Newsmax TV HD | amg00217-newsmax-newsmax-zeasn-022k9.amagi.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 148 | TRT World News FHD | tv-trtworld.medya.trt.com.tr | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 149 | CGTN News English FHD | english-livetx.cgtn.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 311 | ערוץ i24NEWS ערבית HD | i24NEWS – שרת רשמי | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 362 | ABC News Live HD | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | iptv-org verified | ✅ |
| 363 | CBS News 24/7 HD | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | iptv-org verified | ✅ |
| 364 | Al Jazeera English HD | אל-ג'זירה – שרת רשמי | ✅ רשמי | iptv-org verified | ✅ |
| 365 | NHK World יפן HD | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |

## 📺 טבע ודוקו (Documentary & Nature)

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 150 | ערוץ הטבע הישראלי HD (Teva) | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 320 | BBC Earth HD (טבע ומדע) | FAST Official | ✅ FAST חינמי | שידור FAST רשמי | ✅ |
| 321 | History Hit HD (היסטוריה) | FAST Official | ✅ FAST חינמי | שידור FAST רשמי | ✅ |
| 322 | NatureTime HD (עולם הטבע) | FAST Official | ✅ FAST חינמי | שידור FAST רשמי | ✅ |
| 323 | Love The Planet HD (כדור הארץ) | FAST Official | ✅ FAST חינמי | שידור FAST רשמי | ✅ |
| 324 | Love Pets HD (חיות מחמד וטבע) | FAST Official | ✅ FAST חינמי | שידור FAST רשמי | ✅ |
| 325 | INWILD HD (חיות בר) | FAST Official | ✅ FAST חינמי | שידור FAST רשמי | ✅ |
| 336 | חלל בשידור חי (Space Live 4K) | FAST Public CDN | ✅ FAST חינמי | verified | ✅ |
| 337 | ספארי חי באפריקה (WildEarth) | FAST Public CDN | ✅ FAST חינמי | verified | ✅ |
| 338 | אווירה ורגיעה (ZenLIFE) | FAST Public CDN | ✅ FAST חינמי | verified | ✅ |
| 339 | טבע ונופים (Better Life) | FAST Public CDN | ✅ FAST חינמי | verified | ✅ |
| 340 | סמית׳סוניאן דוקו (Smithsonian) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | verified | ✅ |
| 341 | ערוץ המדע (Pluto Science) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | verified | ✅ |
| 342 | דוקו עולמי (DocuBay) | FAST Public CDN | ✅ FAST חינמי | verified | ✅ |
| 343 | דוקומנטרי+ (Documentary+) | FAST Public CDN | ✅ FAST חינמי | verified | ✅ |
| 344 | טיולים בעולם (INTRAVEL) | FAST Public CDN | ✅ FAST חינמי | verified | ✅ |

## 📺 מוזיקה (Music TV)

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 151 | רדיוס 100FM – אולפן וידאו HD | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 152 | Sky Folk TV HD (סקיי פולק) | Sky Folk Live | ✅ רשמי | שידור רשמי Sky | ✅ |
| 288 | Vevo Pop Music Hits FHD | amg00056-amg00056c6-rakuten-uk-3235.playouts.now.amagi.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 299 | ערוץ מוזיקה ישראלית 24/7 HD | FreeTV – השידור הרשמי (AWS CloudFront) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 300 | MTV Hits & Clips HD | ma.anixa.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 356 | MTV להיטי פופ (MTV Pop) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | verified | ✅ |
| 357 | MTV שירים חדשים (MTV New) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | verified | ✅ |
| 358 | ערוץ הרוק (NOW Rock) | FAST Public CDN | ✅ FAST חינמי | verified | ✅ |
| 359 | מוזיקה אלקטרונית (Clubbing TV) | FAST Public CDN | ✅ FAST חינמי | verified | ✅ |
| 360 | פסקולים מסרטים (Movie Music) | FAST Public CDN | ✅ FAST חינמי | verified | ✅ |
| 361 | מוזיקה קלאסית (Classica) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | verified | ✅ |
| 396 | Stingray Greatest Hits – קלאסיקות | stingray.com | ✅ FAST חינמי | iptv-org | ✅ |
| 397 | Stingray 2000s – להיטי שנות ה-2000 | stingray.com | ✅ FAST חינמי | iptv-org | ✅ |
| 398 | Stingray Hit List – להיטים עכשוויים | stingray.com | ✅ FAST חינמי | iptv-org | ✅ |
| 399 | Stingray Hip-Hop / R&B | stingray.com | ✅ FAST חינמי | iptv-org | ✅ |
| 560 | ערוץ פטפונה TV (Patefona) | tv.patefona.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |

## 📺 סדרות לצפייה ישירה (VOD)

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 302 | קופה ראשית FHD (VOD) | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 303 | היהודים באים FHD (VOD) | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 304 | המפקדת FHD (VOD) | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 305 | בואו לאכול איתי FHD (VOD) | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 306 | כראמל FHD (VOD) | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 307 | זהו זה! FHD (VOD) | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 308 | חזרות FHD (VOD) | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 309 | שעת נעילה FHD (VOD) | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |

## 📺 רדיו ישראלי (Israeli Radio)

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 315 | הרדיו הטוב 106.4FM (The Best Radio) | StreamGates – ה-CDN של התחנה | ✅ רשמי | שידור רשמי הרדיו הטוב | ✅ |
| 316 | הרדיו הראשון 89.1FM (Первое радио) | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | שידור רשמי הרדיו הראשון | ✅ |
| 317 | רדיוס 100% רוסית 89.1 (Radios Russian) | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | שידור רדיוס 100FM רשמי | ✅ |

## 📺 כלכלה ועסקים (Business)

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 366 | Bloomberg TV+ כלכלה ועסקים | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 367 | Bloomberg Originals דוקו ועסקים | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 368 | Bloomberg Europe שוק ההון | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 369 | CGTN Global Business | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |

## 📺 קומדיה (Comedy)

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 376 | סאות׳ פארק: קרטמן (Cartman 24/7) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | iptv-org verified | ✅ |
| 377 | מופע קומדיה קלאסי (Carol Burnett) | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 378 | איי קארלי 24/7 (iCarly) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | iptv-org verified | ✅ |
| 701 | כאן 11 – המפקדת HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 704 | כאן 11 – שישה אפסים HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 710 | כאן 11 – חזרות HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 711 | כאן 11 – זהו זה! HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 714 | כאן 11 – מותק בול באמצע HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 715 | כאן 11 – אבירם כץ HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 716 | כאן 11 – סובייצקה HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 721 | כאן 11 – מקום שמח HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |
| 722 | כאן 11 – כל האימהות משקרות HD | Redge – ה-CDN הרשמי של כאן, ערוץ 14 וכלכלה 10 | ✅ רשמי | kan.org.il / כאן BOX (מאומת רשמי) | ✅ |

## 📺 לייף סטייל ובידור

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 383 | טופ גיר רכב 24/7 (Top Gear) | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 384 | עולם הרכב והמרוצים (Motorvision FHD) | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 385 | מכוניות על (Cars.TV) | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 386 | מרדפי מכוניות בשידור חי (Car Chase) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | iptv-org verified | ✅ |
| 387 | דיל או לא דיל 24/7 (Deal or No Deal) | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 388 | אפקט הפחד 24/7 (Fear Factor) | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 389 | ווייפאאוט אקסטרים (Wipeout) | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 390 | ערוץ האופנה פריז (FashionTV) | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 391 | עיצוב ואדריכלות (Design Network) | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |

## 📺 טיולים והרפתקאות (Travel)

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 392 | מסעות בעולם (BBC Travel) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | iptv-org verified | ✅ |

## 📺 סרטים (Movies)

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 395 | Pluto Action Movies HD – סרטי אקשן | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | רשימה ידנית (גרסה קודמת) | ✅ |

## 📺 ערוצים בינלאומיים (World TV)

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 400 | 3Cat Càmeres del temps (ספרד) | iptv-org ES Verified Live | ✅ שידור חי | שידור חי מאומת מספרד | ✅ |
| 401 | 3Cat Plats bruts (ספרד) | iptv-org ES Verified Live | ✅ שידור חי | שידור חי מאומת מספרד | ✅ |
| 402 | 3CatInfo (ספרד) | iptv-org ES Verified Live | ✅ שידור חי | שידור חי מאומת מספרד | ✅ |
| 403 | A Nove TV (ספרד) | iptv-org ES Verified Live | ✅ שידור חי | שידור חי מאומת מספרד | ✅ |
| 404 | 7 Gold (איטליה) | iptv-org IT Verified Live | ✅ שידור חי | שידור חי מאומת מאיטליה | ✅ |
| 405 | 50 Canale (איטליה) | iptv-org IT Verified Live | ✅ שידור חי | שידור חי מאומת מאיטליה | ✅ |
| 406 | 70-80 TV (איטליה) | 70-80 TV – Wowza Streamlock | ✅ רשמי | שידור חי מאומת מאיטליה | ✅ |
| 407 | 111 TV (איטליה) | iptv-org IT Verified Live | ✅ שידור חי | שידור חי מאומת מאיטליה | ✅ |
| 408 | +MaisUm (ברזיל) | stream.ichibansys.com | ⚠️ ממסר צד שלישי | שידור חי מאומת מברזיל | ✅ |
| 409 | Adesso TV (ברזיל) | iptv-org BR Verified Live | ✅ שידור חי | שידור חי מאומת מברזיל | ✅ |
| 410 | Amazon Sat (ברזיל) | iptv-org BR Verified Live | ✅ שידור חי | שידור חי מאומת מברזיל | ✅ |
| 411 | Araruna TV (ברזיל) | iptv-org BR Verified Live | ✅ שידור חי | שידור חי מאומת מברזיל | ✅ |
| 412 | 5tv (ארגנטינה) | 617c5175c970b.streamlock.net | ⚠️ ממסר צד שלישי | שידור חי מאומת מארגנטינה | ✅ |
| 413 | 24/7 Canal de Noticias (ארגנטינה) | panel.host-live.com | ⚠️ ממסר צד שלישי | שידור חי מאומת מארגנטינה | ✅ |
| 414 | ABTV Bariloche (ארגנטינה) | iptv-org AR Verified Live | ✅ שידור חי | שידור חי מאומת מארגנטינה | ✅ |
| 415 | Aire de Santa Fe (ארגנטינה) | iptv-org AR Verified Live | ✅ שידור חי | שידור חי מאומת מארגנטינה | ✅ |
| 416 | 7S Music (הודו) | iptv-org IN Verified Live | ✅ שידור חי | שידור חי מאומת מהודו | ✅ |
| 417 | 7X Music (הודו) | iptv-org IN Verified Live | ✅ שידור חי | שידור חי מאומת מהודו | ✅ |
| 418 | 9 Plus News (הודו) | iptv-org IN Verified Live | ✅ שידור חי | שידור חי מאומת מהודו | ✅ |
| 419 | 1Almere TV (הולנד) | iptv-org NL Verified Live | ✅ שידור חי | שידור חי מאומת מהולנד | ✅ |
| 420 | 1Twente TV (הולנד) | iptv-org NL Verified Live | ✅ שידור חי | שידור חי מאומת מהולנד | ✅ |
| 421 | 360TuneBox (הולנד) | Antik Telecom (סלובקיה), נתיבי test | ⚠️ ממסר צד שלישי | שידור חי מאומת מהולנד | ✅ |
| 422 | Altena TV (הולנד) | iptv-org NL Verified Live | ✅ שידור חי | שידור חי מאומת מהולנד | ✅ |
| 423 | 4U TV (טורקיה) | iptv-org TR Verified Live | ✅ שידור חי | שידור חי מאומת מטורקיה | ✅ |
| 424 | A Haber (טורקיה) | iptv-org TR Verified Live | ✅ שידור חי | שידור חי מאומת מטורקיה | ✅ |
| 425 | Afroturk TV (טורקיה) | iptv-org TR Verified Live | ✅ שידור חי | שידור חי מאומת מטורקיה | ✅ |
| 426 | Aksu TV (טורקיה) | iptv-org TR Verified Live | ✅ שידור חי | שידור חי מאומת מטורקיה | ✅ |
| 427 | Ajman TV (אמירויות) | iptv-org AE Verified Live | ✅ שידור חי | שידור חי מאומת מאמירויות | ✅ |
| 428 | Al Arabiya (אמירויות) | iptv-org AE Verified Live | ✅ שידור חי | שידור חי מאומת מאמירויות | ✅ |
| 429 | Al Arabiya Business (אמירויות) | iptv-org AE Verified Live | ✅ שידור חי | שידור חי מאומת מאמירויות | ✅ |
| 430 | Al Arabiya Programs (אמירויות) | iptv-org AE Verified Live | ✅ שידור חי | שידור חי מאומת מאמירויות | ✅ |
| 431 | 6ter (צרפת) | iptv-org FR Verified Live | ✅ שידור חי | שידור חי מאומת מצרפת | ✅ |
| 432 | AB1 (צרפת) | iptv-org FR Verified Live | ✅ שידור חי | שידור חי מאומת מצרפת | ✅ |
| 433 | 3sat (גרמניה) | iptv-org DE Verified Live | ✅ שידור חי | שידור חי מאומת מגרמניה | ✅ |
| 434 | Gaki no Tsukai (יפן) | iptv-org JP Verified Live | ✅ שידור חי | שידור חי מאומת מיפן | ✅ |
| 435 | JOJG-DTV (יפן) | iptv-org JP Verified Live | ✅ שידור חי | שידור חי מאומת מיפן | ✅ |
| 436 | ABN TV (קוריאה) | iptv-org KR Verified Live | ✅ שידור חי | שידור חי מאומת מקוריאה | ✅ |
| 437 | Arirang Radio (קוריאה) | iptv-org KR Verified Live | ✅ שידור חי | שידור חי מאומת מקוריאה | ✅ |
| 438 | Arirang TV (קוריאה) | iptv-org KR Verified Live | ✅ שידור חי | שידור חי מאומת מקוריאה | ✅ |

## 📺 ערוצי עולם פופולריים (World TV)

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 441 | 6 Wise Tv (ארה״ב) | edge.enhdtv.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 442 | 48 Hours (ארה״ב) | dai.google.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 443 | ABC News Live 1 (ארה״ב) | abcnews-livestreams.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 444 | ABC News Live 6 (ארה״ב) | abcnews-livestreams.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 445 | ABC News Live 7 (ארה״ב) | abcnews-livestreams.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 446 | ABC News Live 8 (ארה״ב) | abcnews-livestreams.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 447 | ABC News Live 9 (ארה״ב) | abcnews-livestreams.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 448 | ABC News Live 10 (ארה״ב) | abcnews-livestreams.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 449 | ABHP TV (ארה״ב) | vietprocast.app | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 450 | ABN Afghanistan (ארה״ב) | mediaserver.abnvideos.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 451 | ABN Africa (ארה״ב) | mediaserver.abnvideos.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 452 | ABN Bible Movies (ארה״ב) | mediaserver.abnvideos.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 453 | ABN China (ארה״ב) | mediaserver.abnvideos.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 454 | ABN Freedom of Speech (ארה״ב) | mediaserver.abnvideos.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 455 | ABN I AM (ארה״ב) | mediaserver.abnvideos.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 456 | Afghanistan International (בריטניה) | hls.afintl.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 457 | Ahlulbayt TV (בריטניה) | cd198.anystream.uk | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 458 | ATN Bangla UK (בריטניה) | app.ncare.live | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 459 | BBC News Europe (בריטניה) | Cinerama.uz – ספק IPTV באוזבקיסטן | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 460 | BBC News South Asia (בריטניה) | mumbai-edge.smartplaytv.in | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 461 | BBC News UK HD (בריטניה) | n-5-1.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 462 | BBC One (בריטניה) | r.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 463 | BBC Two HD (בריטניה) | n-5-1.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 464 | Bloomberg TV EMEA Live Event (בריטניה) | bloomberg.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 465 | Az Star TV (קנדה) | live.livestreamtv.ca | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 466 | Azan TV (קנדה) | dbcanada.sonarbanglatv.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 467 | C Malayalam TV (קנדה) | 2-fss-2.streamhoster.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 468 | Canal Savoir (קנדה) | hls.savoir.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 469 | CBC News Network (קנדה) | aka-live1050.delivery.roku.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 470 | CityNews Calgary (קנדה) | citynewsregional.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 471 | CityNews Edmonton (קנדה) | citynewsregional.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 472 | CityNews Toronto (קנדה) | citynewsregional.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 473 | CityNews Vancouver (קנדה) | citynewsregional.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 474 | 10 Bold Adelaide (אוסטרליה) | dce3793146fef017.mediapackage.us-west-2.amazonaws.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 475 | ABC Entertains (אוסטרליה) | c.mjh.nz | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 476 | ABC News (אוסטרליה) | abc-news-dmd-streams-1.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 477 | ABC TV ACT (אוסטרליה) | c.mjh.nz | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 478 | ABC TV NSW (אוסטרליה) | c.mjh.nz | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 479 | ABC TV QLD (אוסטרליה) | c.mjh.nz | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 480 | ABC TV SA (אוסטרליה) | c.mjh.nz | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 481 | ABC TV VIC (אוסטרליה) | c.mjh.nz | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 482 | Action (צרפת) | r.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 483 | ADN TV+ (צרפת) | d3b73b34o7cvkq.cloudfront.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 484 | Africa 24 (צרפת) | africa24.vedge.infomaniak.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 485 | Africa 24 English (צרפת) | edge20.vedge.infomaniak.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 486 | Africa 24 Sport (צרפת) | africa24.vedge.infomaniak.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 487 | Africanews English (צרפת) | cdn-euronews.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 488 | Africanews French (צרפת) | cdn-euronews.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 489 | Animaux (צרפת) | r.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 490 | arte (צרפת) | r.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 491 | Automoto la chaine (צרפת) | r.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 492 | BFM2 (צרפת) | d1ib1gsg71oarf.cloudfront.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 493 | BFM Business (צרפת) | live-cdn-stream-euw1.bfmb.bct.nextradiotv.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 494 | BFM Lyon (צרפת) | live-cdn-bfmtvlyo-euw1.bfmtv.bct.nextradiotv.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 495 | BFM TV (צרפת) | n-5-2.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 496 | Brionnais TV (צרפת) | stream2.mandarine.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 497 | Adventure Earth (גרמניה) | a57e9c69976649b582a8d7604c00e69a.mediatailor.us-east-1.amazonaws.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 498 | Alex Berlin (גרמניה) | alex-stream.rosebud-media.de | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 499 | Allgäu TV (גרמניה) | stream01.welocal.stream | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 500 | ARD-alpha (גרמניה) | mcdn.br.de | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 501 | Augsburg TV (גרמניה) | stream02.welocal.stream | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 502 | Autentic History (גרמניה) | 9e754fa707344ccca6d84955c8fcaf36.mediatailor.us-east-1.amazonaws.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 503 | Autentic Travel (גרמניה) | cb0c87cc605942ff9766a4e6744bbadc.mediatailor.us-east-1.amazonaws.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 504 | Bibel TV (גרמניה) | bibint01.iptv-playoutcenter.de | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 505 | Bibel TV Impuls (גרמניה) | bibeltv02.iptv-playoutcenter.de | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 506 | BurrianaTeVe (ספרד) | stream.burrianateve.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 507 | 7 TeleValencia (ספרד) | play.cdn.enetres.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 508 | 7TV (ספרד) | especial7tv.gestec-video.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 509 | 8 La Marina TV (ספרד) | streaming005.gestec-video.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 510 | 24 Horas (ספרד) | n-5-2.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 511 | 28 kanala (ספרד) | streaming.28kanala.eus | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 512 | A Punt (ספרד) | fastly.live.brightcove.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 513 | Activa TV (ספרד) | streamtv.mediasector.es | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 514 | Arabí TV (ספרד) | streamtv2.elitecomunicacion.cloud | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 515 | Atlantico Television (ספרד) | live.atlanticotelevision.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 516 | BCN Gospel TV HD (ספרד) | live1.ovalcast.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 517 | Bon Dia TV (ספרד) | directes-tv-int.3catdirectes.cat | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 518 | A2i TV (איטליה) | stream.sen-gt.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 519 | ACI Sport TV (איטליה) | webstream.multistream.it | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 520 | Alto Adige TV (איטליה) | 5f204aff97bee.streamlock.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 521 | Antenna 2 TV (איטליה) | 58f12ffd2447a.streamlock.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 522 | Antenna Sicilia (איטליה) | antennasicilialive.cdn.netrw.it | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 523 | Aurora Arte (איטליה) | 59d7d6f47d7fc.streamlock.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 524 | Azzurra TV (איטליה) | ed05.top-ix.org | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 525 | Bike Channel HD (איטליה) | 018e1901ad234f04ae16388eda6778e5.msvdn.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 526 | Boing HD (איטליה) | boing.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 527 | Bom Channel (איטליה) | 5f22d76e220e1.streamlock.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 528 | NHK General TV JOJG-DTV (יפן) | tv-stream-test.daydreamer-json.cc | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 529 | NHK World-Japan (יפן) | cdn.pishow.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 530 | NHK World-Japan HD (יפן) | freem3u.xyz | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 531 | QVC (יפן) | d1flvb4iqlercm.cloudfront.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 532 | Sakuranbo TV (יפן) | tv-stream-test.daydreamer-json.cc | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 533 | TV-U Yamagata (יפן) | tv-stream-test.daydreamer-json.cc | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 534 | Weathernews (יפן) | rch01e-alive-hls.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 535 | YTS Yamagata TV (יפן) | tv-stream-test.daydreamer-json.cc | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 536 | Arirang TV UN (קוריאה) | amdlive-ch02-ctnd-com.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 537 | BTN TV (קוריאה) | btn.nowcdn.co.kr | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 538 | CJ OnStyle (קוריאה) | live-ch1.cjonstyle.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 539 | CJ OnStyle Plus (קוריאה) | live-ch2.cjonstyle.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 540 | EBS+ 1 (קוריאה) | ebsonair.ebs.co.kr | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 541 | EBS+ 2 (קוריאה) | ebsonair.ebs.co.kr | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 542 | FGTV (קוריאה) | fgtvlive.fgtv.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 543 | Gongyoung Shopping (קוריאה) | etv.publichs.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 544 | GS My Shop (קוריאה) | gstv-myshop.gsshop.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 545 | GS Shop (קוריאה) | gstv-gsshop.gsshop.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 546 | GugakTV 국악방송 (קוריאה) | mgugaklive.nowcdn.co.kr | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 547 | Home & Shopping (קוריאה) | s28.qtcdn.co.kr | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 548 | Hyundai Home Shopping (קוריאה) | livejj.hyundaihmall.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 549 | Hyundai Home Shopping Plus (קוריאה) | dtvstreaming.hyundaihmall.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 550 | Korea TV (קוריאה) | hlive.ktv.go.kr | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 561 | Access 4 PAC (ארה״ב) | reflect-channel18vod-springfield-il-us.cablecast.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 562 | Access 19 (ארה״ב) | reflect-montgomerycommunitymedia.cablecast.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 563 | Access Nashua (ארה״ב) | livestream.telvue.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 564 | AccessVision Channel 16 (ארה״ב) | livestream.telvue.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 565 | AccessVision Channel 17 (ארה״ב) | livestream.telvue.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 566 | Ace TV (ארה״ב) | c.streamhoster.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 567 | ACTV (ארה״ב) | castus-vod-dev.s3.amazonaws.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 568 | AfroLandTV (ארה״ב) | alt-al.otteravision.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 569 | AFTV (ארה״ב) | livestream.telvue.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 570 | Akaku 53 (ארה״ב) | castus-vod-dev.s3.amazonaws.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 571 | Afrobeats (בריטניה) | stream.ecable.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 572 | BBC First Romania (בריטניה) | rundle.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 573 | Brit Asia TV (בריטניה) | hls.autopo.st | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 574 | Canaf54 TV (בריטניה) | 5caf24a595d94.streamlock.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 575 | Amazing Discoveries TV (קנדה) | uni01rtmp.tulix.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 576 | DesheBideshe TV (קנדה) | dbcanada.sonarbanglatv.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 577 | Doyel TV (קנדה) | 3d46w.doyeltv.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 578 | Erfan Halgheh TV (קנדה) | hls.erfanhalgheh.live | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 579 | ABC TV Plus (אוסטרליה) | c.mjh.nz | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 580 | ABC TV TAS (אוסטרליה) | c.mjh.nz | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 581 | ABC TV WA (אוסטרליה) | c.mjh.nz | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 582 | Bloomberg TV Australia (אוסטרליה) | bloomberg.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 583 | C31 Melbourne (אוסטרליה) | d1k6kax80wecy5.cloudfront.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 584 | Channel 44 (אוסטרליה) | d1k6kax80wecy5.cloudfront.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 585 | C Star (צרפת) | r.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 586 | Caillou (צרפת) | do7nccdsswstc.cloudfront.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 587 | Cannes Lérins TV (צרפת) | vdo2.pro-fhi.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 588 | Chasse & Peche (צרפת) | r.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 589 | CNews (צרפת) | raw.githubusercontent.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 590 | CNEWS PRIME (צרפת) | raw.githubusercontent.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 591 | Comedy Central (צרפת) | r.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 592 | Comedy Central HD (צרפת) | r.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 593 | Crime District (צרפת) | r.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 594 | Bibel TV Musik (גרמניה) | bibeltv03.iptv-playoutcenter.de | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 595 | BLK Regional TV (גרמניה) | 58bd5b7a98e04.streamlock.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 596 | BR Fernsehen Nord (גרמניה) | mcdn.br.de | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 597 | Almeria 24h TV (ספרד) | broadcast1.radioponiente.org | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 598 | Afortunadas TV (ספרד) | cloudvideo.servers10.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 599 | Ahora TV Tenerife (ספרד) | tv.mediacp.eu | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 600 | Canal 4 Tenerife (ספרד) | videoserver.tmcreativos.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 601 | Canal 24 Horas Canarias (ספרד) | rtvelivestream.rtve.es | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 602 | Canal 24 Horas Catalunya (ספרד) | rtvelivestream.rtve.es | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 603 | CafeTV24 (איטליה) | srvx1.selftv.video | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 604 | Calabria TV (איטליה) | 64b16f23efbee.streamlock.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 605 | Camera dei Deputati (איטליה) | video-ar.radioradicale.it | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 606 | Canale 5 HD (איטליה) | n-5-1.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 607 | Casa Italia 53 (איטליה) | ovp-live.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 790 | ABC Kids (אוסטרליה) | c.mjh.nz | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 791 | BeJoy.kids (איטליה) | stream.paroledivita.org | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |

## 📺 ילדים מהעולם (Kids World)

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 729 | מינימקס לילדים HD (Minimax) | 88.212.15.50 | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ❌ רק באפליקציה (HTTP) |
| 730 | ערוץ הילדים RiK HD (סדרות מצוירות) | 88.212.15.50 | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ❌ רק באפליקציה (HTTP) |
| 731 | ערוץ דיסני HD (Disney Channel) | sxcce.dpdns.org | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 732 | טלטאביז HD (Teletubbies 24/7) | dv8lsrd8fecw9.cloudfront.net | ⚠️ ממסר צד שלישי | iptv-org | ✅ |
| 733 | שירים לפעוטות HD (Super Simple Songs) | janson-supersimplesongs-1-us.roku.wurl.tv | ⚠️ ממסר צד שלישי | iptv-org | ✅ |
| 734 | דיסני ג'וניור HD (Disney Jr.) | 88.212.15.50 | ⚠️ ממסר צד שלישי | iptv-org (DisneyJunior.il) | ❌ רק באפליקציה (HTTP) |
| 735 | דיסני אירופה HD (Disney Channel EU) | 88.212.15.50 | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ❌ רק באפליקציה (HTTP) |
| 736 | ניקלודיאון HD (Nickelodeon) | r.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 737 | ניקטונס HD (Nicktoons) | r.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 738 | ניק ג'וניור HD (Nick Jr.) | r.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 739 | Nickelodeon Pluto TV HD (ניקלודיאון עולמי) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | שידור FAST רשמי Pluto TV | ✅ |
| 740 | Nick Jr. Pluto TV HD (ניק ג'וניור עולמי) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | שידור FAST רשמי Pluto TV | ✅ |
| 741 | NickToons Pluto TV HD (ניקטונס) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | שידור FAST רשמי Pluto TV | ✅ |
| 742 | טום וג'רי – בומרנג HD (Tom & Jerry) | 183.giatvcdn.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 743 | ספר הג'ונגל HD (The Jungle Book) | cc-4bhi5osabejc9.akamaized.net | ⚠️ ממסר צד שלישי | iptv-org | ✅ |
| 744 | ריאן וחברים HD (Ryan and Friends) | ryanandfriends-samsungau.amagi.tv | ⚠️ ממסר צד שלישי | iptv-org | ✅ |
| 745 | נינג'ה קידז TV HD (Ninja Kidz) | playworksdigital-ninjakidztv-1-us.vizio.wurl.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 746 | ערוץ הילדים Watch It KID HD | stream-us-east-1.getpublica.com | ⚠️ ממסר צד שלישי | iptv-org | ✅ |
| 747 | TG ג'וניור לפעוטות HD (TG Junior) | d3i6upqaqzosi1.cloudfront.net | ⚠️ ממסר צד שלישי | iptv-org | ✅ |
| 748 | בוטפליקס ילדים HD (Botflix Kids) | hls.botflix.tv | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 749 | ניקלודיאון גרמניה HD (Nickelodeon DE) | ma.anixa.tv | ⚠️ ממסר צד שלישי | iptv-org | ✅ |
| 750 | ניק ג'וניור אירופה HD (Nick Jr. EU) | 88.212.15.50 | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ❌ רק באפליקציה (HTTP) |
| 751 | קיקה – ערוץ הילדים HD (KiKA) | dash4.antik.sk | ⚠️ ממסר צד שלישי | iptv-org | ✅ |
| 752 | ראי יויו – לפעוטות HD (Rai Yoyo) | r.eu.cdn-redge.media | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 753 | קלאן – מצוירים לילדים HD (Clan) | lge-lgla2.otteravision.com | ⚠️ ממסר צד שלישי | iptv-org | ✅ |
| 754 | סופר! – ילדים ונוער HD (Super!) | 495c5a85d9074f29acffeaea9e0215eb.msvdn.net | ⚠️ ממסר צד שלישי | iptv-org | ✅ |
| 755 | קרוסל – מצוירים לילדים HD (Carousel) | stream.russian-tv.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 756 | אל צ'אבו לילדים HD (El Chavo TV) | 183.giatvcdn.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 757 | מיניקה – פעוטות HD (Minika Cocuk) | rnttwmjcin.turknet.ercdn.net | ⚠️ ממסר צד שלישי | iptv-org | ✅ |
| 758 | מיניקה גו – מצוירים HD (Minika Go) | rnttwmjcin.turknet.ercdn.net | ⚠️ ממסר צד שלישי | iptv-org | ✅ |
| 759 | פיקסל TV – אנימציה HD (Pixel TV) | live-tv.cloud – ספק IPTV אוקראיני | ⚠️ ממסר צד שלישי | iptv-org | ✅ |
| 760 | אקילי קידז HD (Akili Kids!) | m6.livecdn.io | ⚠️ ממסר צד שלישי | iptv-org | ✅ |
| 761 | סמייל TV – לילדים HD (Smile TV) | 5d23269b3ec0c.streamlock.net | ⚠️ ממסר צד שלישי | iptv-org | ✅ |
| 762 | ממלכת הילדים HD (Reino Infantil) | www.khuwemultimedia.com | ⚠️ ממסר צד שלישי | iptv-org | ✅ |
| 763 | 3ABN קידז HD (3ABN Kids) | 3abn.bozztv.com | ⚠️ ממסר צד שלישי | iptv-org | ✅ |
| 768 | Baby Shark TV (בייבי שארק לילדים) | Baby Shark TV – Wurl (Roku FAST) | ✅ FAST חינמי | סריקת ערוצי ילדים | ✅ |
| 769 | ערוץ בייבי BabyTV Global HD | BabyFirst – JW Player FAST | ✅ FAST חינמי | סריקת ערוצי ילדים | ✅ |
| 770 | ערוץ זו-מו לילדים (ZooMoo HD) | amagi.tv | ✅ FAST חינמי | סריקת ערוצי ילדים | ✅ |
| 771 | דאק טי וי פלוס ducktv PLUS HD | Antik Telecom (סלובקיה), נתיבי test | ⚠️ ממסר צד שלישי | iptv-org (ducktvPLUS.sk) | ✅ |
| 772 | ערוץ לגו Lego Channel HD | LEGO Channel – AWS CloudFront FAST | ✅ FAST חינמי | iptv-org (LegoChannel.us) | ✅ |
| 773 | דאק טי וי ducktv HD | Antik Telecom (סלובקיה), נתיבי test | ⚠️ ממסר צד שלישי | iptv-org (ducktv.sk) | ✅ |
| 774 | Cartoon Network HD (קארטון נטוורק) | Cartoon Network Broadcast Stream | ✅ שידור חי | iptv-org | ✅ |
| 775 | Crunchyroll Anime HD | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 776 | PBS Kids HD | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 777 | Moonbug Kids HD (קוקומלון ומונבאג קידס) | moonbug-rokuus.amagi.tv | ⚠️ ממסר צד שלישי | שידור FAST רשמי Moonbug Kids | ✅ |
| 778 | Peppa Pig TV (פפה פיג 24/7) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | שידור FAST רשמי Pluto TV | ✅ |
| 779 | Smurf TV (הדרדסים 24/7) | stream.ads.ottera.tv | ⚠️ ממסר צד שלישי | שידור FAST רשמי Smurf TV | ✅ |
| 780 | ערוץ לגו לילדים (LEGO Kids TV) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | iptv-org verified | ✅ |
| 781 | גארפילד וחברים 24/7 (Garfield) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | iptv-org verified | ✅ |
| 782 | קרטוניטו לילדים (Cartoonito HD) | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 783 | ערוץ המצוירים (Kartoon Channel!) | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 784 | מצוירים קלאסיים (MeTV Toons) | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 785 | סוניק הקיפוד 24/7 (Sonic TV) | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 786 | נארוטו שיפודן 24/7 (Shippuden) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | iptv-org verified | ✅ |
| 787 | ערוץ אנימה (Anime x HIDIVE) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | iptv-org verified | ✅ |
| 788 | אנימה רטרו קלאסית (RetroCrush) | FAST Public CDN | ✅ FAST חינמי | iptv-org verified | ✅ |
| 789 | סרטי אנימה (Pluto Anime Movies) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | iptv-org verified | ✅ |

## 📺 ילדים ונוער (מהעולם)

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 764 | דורה וחברים 24/7 (Dora TV) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 765 | קלאסיקות ניק שנות ה-90 (90s Kids) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 766 | ניק רטרו לילדים 2 (90s Kids 2) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 767 | מועדון ניק גוניור (Nick Jr. Club) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 792 | ילדים לנצח (Forever Kids) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 793 | מועדון סרטי הילדים (Kids Movie Club) | Pluto TV (חינמי) דרך שירות ההפניה jmp2.uk | ✅ FAST חינמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 794 | האפי קידס HD (HappyKids) | dil9xdvretp0f.cloudfront.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 795 | קרטון קרטונס HD (Cartoon Cartoons) | cartooncartoons.thatsoretro.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 796 | אפיק קידס HD (Epic Kids) | cc-t8lqe1o99pszu.akamaized.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 797 | קידספליקס HD (KidsFlix) | stream-us-east-1.getpublica.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |

## 📻 רדיו

| # | ערוץ | שרת השידור | סוג | נמצא ב | באתר (דפדפן) |
|---|---|---|---|---|---|
| 105 | רדיוס 100% שירי דיסני | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 106 | רדיוס 100% ילדים | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 107 | רדיוס 100% ערוץ הכוכבים | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 159 | ברסלב: הלכות ודף יומי | רדיו ברסלב – שרת התחנה | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 160 | ברסלב: ספרי ברסלב | רדיו ברסלב – שרת התחנה | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 161 | ברסלב: קצר וקולע | רדיו ברסלב – שרת התחנה | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 162 | ברסלב: תורה וזימרה | רדיו ברסלב – שרת התחנה | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 163 | כאן ב - רשת ב | Triton StreamTheWorld – מפיץ הרדיו של כאן | ✅ רשמי | radio-browser.info + בדיקת שמות הזרמים של כאן | ✅ |
| 164 | כאן גימל | Triton StreamTheWorld – מפיץ הרדיו של כאן | ✅ רשמי | radio-browser.info + בדיקת שמות הזרמים של כאן | ✅ |
| 165 | כאן 88 | Triton StreamTheWorld – מפיץ הרדיו של כאן | ✅ רשמי | radio-browser.info + בדיקת שמות הזרמים של כאן | ✅ |
| 166 | כאן תרבות | Triton StreamTheWorld – מפיץ הרדיו של כאן | ✅ רשמי | radio-browser.info + בדיקת שמות הזרמים של כאן | ✅ |
| 167 | כאן מורשת | Triton StreamTheWorld – מפיץ הרדיו של כאן | ✅ רשמי | radio-browser.info + בדיקת שמות הזרמים של כאן | ✅ |
| 168 | כאן רקע | Triton StreamTheWorld – מפיץ הרדיו של כאן | ✅ רשמי | radio-browser.info + בדיקת שמות הזרמים של כאן | ✅ |
| 169 | כאן קול המוזיקה | Triton StreamTheWorld – מפיץ הרדיו של כאן | ✅ רשמי | radio-browser.info + בדיקת שמות הזרמים של כאן | ✅ |
| 170 | גלגלצ | גלי צה"ל / גלגלצ – CDN רשמי (Bynet) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 171 | גלי צה"ל | גלי צה"ל / גלגלצ – CDN רשמי (Bynet) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 172 | גלגלצ להיטים | גלי צה"ל / גלגלצ – CDN רשמי (Bynet) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 173 | eco99fm | eco99fm – Mediacast (רשמי) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 174 | 103FM | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 175 | רדיוס 100FM | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 176 | לב המדינה 91FM | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 177 | 102FM רדיו תל אביב | 102FM – LiveCDN (רשמי) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 178 | רדיו חיפה 107.5FM | רדיו חיפה – LiveCDN (רשמי) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 179 | 101FM רדיו ירושלים | StreamGates – ה-CDN של התחנה | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 180 | 90FM אמצע הדרך | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 181 | רדיו דרום 101.5FM | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 182 | רדיו דרום 97FM | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 183 | 104.5FM רדיו צפון | StreamGates – ה-CDN של התחנה | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 184 | קול רגע 96FM | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 185 | 102FM קול הים האדום | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 186 | גלי ישראל 94FM | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 187 | קול חי 93FM | קול חי – שרת התחנה | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 188 | קול חי מיוזיק | קול חי – שרת התחנה | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 189 | קול ברמה | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 190 | קול ברמה מוזיקה (קול פליי) | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 191 | רדיו 2000 | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 192 | רדיו ברסלב | רדיו ברסלב – שרת התחנה | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 193 | מזרחית FM | rs.mizrahit.fm | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ❌ רק באפליקציה (HTTP) |
| 194 | נושמים מזרחית | www.rs.mizrahit.fm | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ❌ רק באפליקציה (HTTP) |
| 195 | רדיו עברי 6 (מוזיקה ישראלית) | streaming.radio.co | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 196 | רדיו הקצה KZ | רדיו הקצה – Mediacast (רשמי) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 197 | רדיו ספורט 5 | ספורט 5 – השידור הרשמי של RGE (Akamai) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 198 | 99.5FM רדיו | 99.5FM – LiveCDN (רשמי) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 199 | Israeli Voice Radio | icecast.live | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 200 | TIMBR רדיו | radio.betteradio.live | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 201 | Up2Dance רדיו | icecast.live | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 202 | yStream | ystream.live | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 203 | ג'וינט רדיו בלוז רוק | jointil.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 204 | ג'וינט רדיו טראנס | jointil.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 205 | ג'וינט רדיו רגאיי | jointil.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 206 | גלגלצ עשורים | גלי צה"ל / גלגלצ – CDN רשמי (Bynet) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 207 | גלגלצ רגוע | גלי צה"ל / גלגלצ – CDN רשמי (Bynet) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 208 | גלגלצ רוק | גלי צה"ל / גלגלצ – CDN רשמי (Bynet) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 209 | סטאר 33 רדיו | online.star33radio.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 210 | קול הצפון | eCast – שרת התחנה | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 211 | רדיו CS קלאסי | n0a.radiojar.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 212 | רדיו אהבה – רומנטי | liveradio.co.il | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 213 | רדיו התחנה 101.5 | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 214 | רדיו נהריה | רדיו נהריה – שרת התחנה | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 215 | רדיו סהר | eCast – שרת התחנה | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 216 | רדיו שירי דיכאון | רדיו שירי דיכאון – השרת של התחנה | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 217 | רדיוס 100% K-Pop | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 218 | רדיוס 100% אגדות | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 219 | רדיוס 100% אהבה | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 220 | רדיוס 100% אולדיז | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 221 | רדיוס 100% אימון | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 222 | רדיוס 100% אירוויזיון | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 223 | רדיוס 100% בלוז | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 224 | רדיוס 100% בריטפופ | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 225 | רדיוס 100% ג'אז | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 226 | רדיוס 100% גיימר | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 227 | רדיוס 100% טופ 40 | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 228 | רדיוס 100% טיקטוק | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 229 | רדיוס 100% יהודי | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 230 | רדיוס 100% להיטים | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 231 | רדיוס 100% לטינו | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 232 | רדיוס 100% מוזיקת עולם | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 233 | רדיוס 100% מזרחית | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 234 | רדיוס 100% סטנדאפ | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 235 | רדיוס 100% סלפי | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 236 | רדיוס 100% סרטים | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 237 | רדיוס 100% צ'ילאאוט | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 238 | רדיוס 100% קאברים | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 239 | רדיוס 100% קאנטרי | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 240 | רדיוס 100% קלאב | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 241 | רדיוס 100% קלאסית | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 242 | רדיוס 100% רגוע | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 243 | רדיוס 100% רוק | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 244 | רדיוס 100% רוק קלאסי | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 245 | רדיוס 100% רטרו | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 246 | רדיוס 100% שנות ה-80 | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 247 | רדיוס 100% שנות ה-90 | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 248 | רדיוס נוסטלגי 96.3 | StreamGates – ה-CDN של התחנה | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 249 | רק מוזיקה (Rak Musica) | play.radioking.io | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 250 | AudioVersity רדיו אוניברסיטת רייכמן | runi.ac.il | ✅ רשמי | סריקת ערוצים מאומתת | ✅ |
| 251 | Radio Angelika תל אביב | radioangelika.com | ✅ רשמי | סריקת ערוצים מאומתת | ✅ |
| 252 | רדיו קווליטה (Radio Qualita) | RadioKing – נגן השידור של Studio Qualita | ✅ רשמי | זרם Radio Qualita; זהות התחנה אומתה באתר qualita.org.il | ✅ |
| 253 | Radio Plus ישראל | YesStreaming – זרם הנגן באתר Radio Plus | ✅ רשמי | נגן Radio Plus באתר radioplus.co.il | ✅ |
| 254 | Jewish Music Stream (מוזיקה יהודית) | stream.jewishmusicstream.com | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 255 | רדיוס 100% שלמה ארצי | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 256 | רדיוס 100% ישראלי | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 257 | רדיוס 100% חפלה | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 258 | רדיוס 100% ים תיכוני לוהט | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 259 | רדיוס 100% נוסטלגיה | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 260 | רדיוס 100FM – עושים היסטוריה | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 261 | רדיוס 100% שנות ה-70 | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 262 | רדיוס 100% שנות ה-2000 | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 263 | רדיוס 100% טראנס | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 264 | רדיוס 100% דאנס | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 265 | רדיוס 100% היפ הופ | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 266 | רדיוס 100% דיפ (Deep) | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 267 | רדיוס 100% סט די-ג'יי | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 268 | רדיוס 100% קריוקי | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 269 | רדיוס 100% קפה (Café) | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 270 | רדיוס 100% דרייב טיים | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 271 | רדיוס 100% מקום ראשון (No.1) | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 272 | רדיוס 100% הופעות חיות | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 273 | רדיוס 100% יוונית | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 274 | רדיוס 100% איטלקית | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 275 | רדיוס 100% צרפתית | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 276 | רדיוס 100FM – תומר מייזנר | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 277 | רדיוס 100FM – VIP Digital | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 278 | רדיוס 100FM – בית לוינשטיין | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 279 | רדיוס 100FM – התקליטייה | StreamGates – ערוצי רדיוס 100FM | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 280 | רדיוס 100FM – מבזק חדשות 12 | ff_engine.streamgates.net | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ❌ רק באפליקציה (HTTP) |
| 281 | כאן חינוכית – רדיו ילדים | כאן – תאגיד השידור (CDN רשמי) | ✅ רשמי | רשימה ידנית (גרסה קודמת) | ✅ |
| 282 | רדיו חב"ד – מוזיקה יהודית | stream.radio.co | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 283 | רדיו חב"ד – שיעורי תורה | streams.radio.co | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 284 | קול רדיו (Kol Radio) | uksoutha.streaming.broadcast.radio | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ❌ רק באפליקציה (HTTP) |
| 285 | Imsostablee Radio ישראל | c44.radioboss.fm | ⚠️ ממסר צד שלישי | רשימה ידנית (גרסה קודמת) | ✅ |
| 319 | רדיו זה רוק (Ze Rock Radio) | rocky.kupernet.com | ⚠️ ממסר צד שלישי | שידור רשמי Ze Rock Radio | ✅ |
| 332 | רדיו א-שמס 101FM (A-Shams) | StreamGates – ה-CDN של התחנה | ✅ רשמי | שידור רשמי רדיו א-שמס | ✅ |
| 333 | רדיו נאס ישראל (Radio Nas) | StreamGates – ה-CDN של התחנה | ✅ רשמי | שידור רשמי רדיו נאס | ✅ |
| 334 | רדיו אנג'ליקה ישראל (Radio Angelika) | radioangelika.com | ✅ רשמי | שידור רשמי Radio Angelika | ✅ |
| 335 | רדיו אלי ניסמן ישראל (Eli Nisman) | listen6.myradio24.com | ⚠️ ממסר צד שלישי | שידור רשמי Eli Nisman | ✅ |
| 642 | רדיו קסם 106FM | CyberCDN – ה-CDN של תחנות הרדיו עצמן | ✅ רשמי | radio-browser.info (IL) | ✅ |
| 643 | רדיו מהות החיים | radio-browser.info (תחנה מאומתת) | ✅ רשמי | radio-browser.info (IL) | ✅ |
| 644 | רדיו קצב מזרחית | liveradio.co.il | ✅ רשמי | radio-browser.info (IL) | ✅ |
| 645 | רדיו קול הגליל העליון 105.3FM | StreamGates – ה-CDN של התחנה | ✅ רשמי | radio-browser.info (IL) | ✅ |
| 646 | רדיו קול הכנרת 106FM | StreamGates – ה-CDN של התחנה | ✅ רשמי | radio-browser.info (IL) | ✅ |
| 647 | רדיו קול השפלה 103.6FM | StreamGates – ה-CDN של התחנה | ✅ רשמי | radio-browser.info (IL) | ✅ |
| 648 | רדיו קול יזרעאל 106FM | StreamGates – ה-CDN של התחנה | ✅ רשמי | radio-browser.info (IL) | ✅ |
| 649 | רדיו קול גלים 106FM | eCast – שרת התחנה | ✅ רשמי | radio-browser.info (IL) | ✅ |
| 650 | רדיו קול הגולן | radio-browser.info (תחנה מאומתת) | ✅ רשמי | radio-browser.info (IL) | ✅ |
| 651 | טוקר FM (מוזיקה יהודית) | radio-browser.info (תחנה מאומתת) | ✅ רשמי | radio-browser.info (IL) | ✅ |
| 652 | רדיו כחול לבן | radio-browser.info (תחנה מאומתת) | ✅ רשמי | radio-browser.info (IL) | ✅ |
| 653 | רדיו מנטה | radio-browser.info (תחנה מאומתת) | ✅ רשמי | radio-browser.info (IL) | ✅ |
| 654 | הרדיו החברתי הראשון | eCast – שרת התחנה | ✅ רשמי | radio-browser.info (IL) | ✅ |
| 655 | רדיו קול רמת השרון 106FM | StreamGates – ה-CDN של התחנה | ✅ רשמי | radio-browser.info (IL) | ✅ |
| 656 | רדיו פטפונה – ספרות ושירה | radio-browser.info (תחנה מאומתת) | ✅ רשמי | radio-browser.info (IL) | ✅ |
| 657 | רדיו פטפונה – לילדים 0+ | radio-browser.info (תחנה מאומתת) | ✅ רשמי | radio-browser.info (IL) | ✅ |

## 📲 מנויים ואפליקציות

| # | שירות | אפליקציה בטלפון | אפליקציה ב-Android TV | אתר |
|---|---|---|---|---|

## רכיבים וספריות

| רכיב | מקור | רישיון |
|---|---|---|
| hls.js (`assets/hls.min.js`) | [video-dev/hls.js](https://github.com/video-dev/hls.js) | Apache-2.0 |
| גופן Heebo | Google Fonts | OFL |
| Electron (אפליקציות Linux / macOS) | [electron/electron](https://github.com/electron/electron) – קבצי ה-release הרשמיים, נבדקו מול SHASUMS256 | MIT |
| Microsoft WebView2 (אפליקציית Windows) | חבילת NuGet `Microsoft.Web.WebView2` | רישיון Microsoft (מותר להפצה) |
| Whisper בדפדפן (דיבוב מקומי) | transformers.js דרך jsDelivr | Apache-2.0 / MIT |
| תרגום וקול לדיבוב | Google Gemini / OpenAI (מפתח של המשתמש), Google Translate | לפי תנאי השירות |
| לוגואים של ערוצים | iptv-org / ויקימדיה; לוגואי הרדיו והאפליקציות נוצרו ב-`tools/add_israeli.py` | הלוגואים הם סימני מסחר של בעליהם |
