"""The channel numbers viewers know: Kan 11 is 11, Keshet 12 is 12. Every tool that renumbers goes through here.

usage: python -I tools/channel_numbers.py   -> renumbers channels.json + channels.js in place
Everything without a real number keeps its order from 100 up, so the real ones stay first and never collide.
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIRST_FREE = 100
REAL_NUMBERS = {
    # Broadcast & News (9-16, 23, 24, 33)
    "channel9": 9,
    "calcala10": 10,
    "kan11": 11,
    "keshet12": 12,
    "reshet13": 13,
    "now14": 14,
    "i24news_he": 15,
    "channel16": 16,
    "walla_news_il": 17,
    "ynet_live": 18,
    "walla_yes_il": 19,
    "reshet13_comedy_il": 20,
    "erez_nehederet_tv": 21,
    "savri_maranan_tv": 22,
    "kan_hinuchit": 23,
    "channel24": 24,
    "reshet13_reality_il": 25,
    "reshet13_nofesh_il": 26,
    "hot_vacation": 27,
    "home_design_israel_hd": 28,
    "travel_channel_il": 29,
    "foody_il": 30,
    "viva_plus_il": 31,
    "viva_israel": 32,
    "makan_33": 33,
    "freetv_doco_il": 34,
    "music_il_tv": 35,
    "keshet_music": 36,
    "beautyz_il": 37,
    "ynet_live_2_il": 38,
    "i24news_en": 39,
    "i24news_fr": 40,
    "i24news_fr_il": 41,
    "shelanu_tv_live": 42,
    "kan11_subs_il": 43,
    "keshet12_subs_il": 44,
    "reshet13_subs_il": 45,
    "now14_subs_il": 46,
    "kan11_subs": 47,
    "reshet13_access": 48,
    "knesset_subs_il": 49,
    # Sports (50-64 - NEXT TV / Israeli sports dial)
    "one_1_hd": 50,
    "sport1_israel": 51,
    "sport2_israel": 52,
    "sport3_israel": 53,
    "sport4_israel": 54,
    "sport5_israel_hd": 55,
    "sport5_plus_hd": 56,
    "sport_5_4k": 57,
    "sport5_live_hd": 58,
    "sport5_gold_hd": 59,
    "one_2_hd": 60,
    "sport5_stars_hd": 61,
    "sport5_max_hd": 62,
    "one_doco": 63,
    "one_edge_hd": 64,
    # Kids (70-95 - NEXT TV kids dial)
    "arutz_hayeladim": 70,
    "logi_tv": 71,
    "hop_pele_tv": 72,
    "hot_buzz_official": 73,
    "zoom_toon_official": 74,
    "zoom_official": 75,
    "luli_il_official": 76,
    "hop_il_official": 77,
    "disney_jr_il": 78,
    "disney_il_official": 79,
    "nickelodeon_il_official": 80,
    "teennick_il_official": 81,
    "nick_jr_il_official": 82,
    "junior_tv": 83,
    "yalduti_tv": 84,
    "yoyo_tv": 85,
    "baby_israel_tv": 86,
    "fomo_tv": 87,
    "a_plus_kids_il": 88,
    "stars_kids_il": 89,
    # Tradition & Knesset (90-99)
    "kotel_live_il": 90,
    "yalduti_songs_tv": 91,
    "freetv_kids_family_il": 92,
    "nickelodeon_pluto_hd": 93,
    "nick_jr_pluto_hd": 94,
    "nicktoons_pluto_hd": 95,
    "angel_tv_hebrew_hd": 96,
    "knesset_access": 97,
    "channel_98_il": 98,
    "knesset": 99,
}


def assign(channels):
    """Numbers [channels] in the order given and returns them sorted by number."""
    next_free = FIRST_FREE
    for c in channels:
        if c["id"] in REAL_NUMBERS:
            c["number"] = REAL_NUMBERS[c["id"]]
        else:
            c["number"] = next_free
            next_free += 1
    return sorted(channels, key=lambda c: c["number"])


def main():
    path = os.path.join(ROOT, "channels.json")
    with open(path, encoding="utf-8") as f:
        channels = assign(sorted(json.load(f), key=lambda c: c.get("number", 0)))
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(channels, f, ensure_ascii=False, indent=2)
    with open(os.path.join(ROOT, "channels.js"), "w", encoding="utf-8", newline="\n") as f:
        f.write("window.CHANNELS_DATA = window.ITV_CHANNELS = " + json.dumps(channels, ensure_ascii=False, indent=1) + ";\n")
    print("%d channels, real numbers: %s" % (len(channels), sorted(REAL_NUMBERS.values())))


if __name__ == "__main__":
    main()
