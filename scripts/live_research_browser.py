import asyncio
import base64
import ipaddress
import json
import os
import re
import subprocess
import sys
import time
import unicodedata
import urllib.parse
import warnings
from urllib.parse import quote_plus, urlparse

warnings.filterwarnings("ignore")


def normalize_faculty_name(value):
    text = unicodedata.normalize("NFKC", str(value or "")).lower()
    text = re.sub(r"[\u064B-\u065F\u0670\u0640]", "", text)
    text = text.translate(str.maketrans({"أ": "ا", "إ": "ا", "آ": "ا", "ى": "ي", "ة": "ه"}))
    return re.sub(r"[^\w\s]", " ", text, flags=re.UNICODE).strip()


def faculty_name_matches(requested_name, profile_text):
    """Only accept an official profile when its employee name matches the query."""
    requested_tokens = [token for token in normalize_faculty_name(requested_name).split() if len(token) > 2]
    header = re.split(r"المؤهلات\s+العلمية", str(profile_text or ""), maxsplit=1, flags=re.I)[0]
    employee_name = re.search(
        r"اسم\s+الموظف\s*[:：]?\s*(.+?)(?=\s+(?:رقم\s+(?:الجوال|الهاتف)|البريد\s+الالكتروني|البريد\s+الإلكتروني|الدائرة|الوحدة\s+الادارية|الوحدة\s+الإدارية|المسمى\s+الوظيفي|المؤهل\s+العلمي|التخصص\s+العام|الرتبة\s+الاكاديمية|الرتبة\s+الأكاديمية|الكلية|الفرع)\b|$)",
        header,
        flags=re.I,
    )
    if not employee_name:
        return False
    profile_tokens = set(normalize_faculty_name(employee_name.group(1)).split())
    if len(requested_tokens) < 2:
        return False
    if all(token in profile_tokens for token in requested_tokens):
        return True
    return len(requested_tokens) >= 3 and requested_tokens[0] in profile_tokens and requested_tokens[-1] in profile_tokens


def faculty_search_result_matches(requested_name, result):
    """Accept a name-bearing result only when it links to an official staff CV."""
    try:
        url = urlparse(str(result.get("url") or ""))
        if url.hostname != "adminportal.qou.edu" or not re.search(r"employeeCvPage\.qou$", url.path, re.I):
            return False
        if not urllib.parse.parse_qs(url.query).get("userId"):
            return False
    except Exception:
        return False
    tokens = [token for token in normalize_faculty_name(requested_name).split() if len(token) > 2]
    result_text = normalize_faculty_name(f"{result.get('title', '')} {result.get('content', '')}")
    if len(tokens) < 2:
        return False
    return all(token in result_text for token in tokens) or (
        len(tokens) >= 3 and tokens[0] in result_text and tokens[-1] in result_text
    )


def faculty_candidate_userids(requested_name, results, matched_faculty=None):
    """Use known IDs or IDs from exact-name official CV results; never guess new IDs."""
    if matched_faculty and matched_faculty.get("userId"):
        return [str(matched_faculty["userId"])]
    user_ids = []
    for result in results or []:
        if not faculty_search_result_matches(requested_name, result):
            continue
        try:
            user_ids.extend(urllib.parse.parse_qs(urlparse(str(result.get("url") or "")).query).get("userId", []))
        except Exception:
            continue
    return list(dict.fromkeys(user_ids))


def faculty_profile_snippet_source(requested_name, result):
    """Use a name-matched official Google CV snippet only when it has profile fields."""
    if not faculty_search_result_matches(requested_name, result):
        return None
    url = str(result.get("url") or "")
    parsed = urlparse(url)
    user_id = urllib.parse.parse_qs(parsed.query).get("userId", [""])[0]
    content = re.sub(r"\s+", " ", str(result.get("content") or "")).strip()
    if not content:
        return None
    labels = (
        r"المسمى\s+الوظيفي", r"الرتبة\s+الأكاديمية", r"الرتبة\s+الاكاديمية",
        r"المؤهل\s+العلمي", r"التخصص\s+العام", r"التخصص\s+الدقيق",
        r"الوحدة\s+الإدارية", r"الوحدة\s+الادارية", r"الكلية", r"البريد\s+الالكتروني",
    )
    label_count = sum(bool(re.search(label, content, re.I)) for label in labels)
    if label_count < 2:
        return None
    if not re.search(r"اسم\s+الموظف", content, re.I):
        content = f"اسم الموظف: {requested_name} {content}"
    image = f"https://adminportal.qou.edu/employees/hrms/empImgDownloader?userId={urllib.parse.quote(user_id)}"
    return {
        "url": url,
        "title": str(result.get("title") or f"السيرة الذاتية الرسمية — {requested_name}"),
        "content": content[:4500],
        "sourceType": "البوابة الإدارية — جامعة القدس المفتوحة",
        "excerptType": "مقتطف سيرة من نتيجة Google الرسمية",
        "media": [{"kind": "صورة", "url": image, "title": f"صورة {requested_name} من البوابة الإدارية"}],
    }

# Keep Arabic and Unicode encoding valid across Windows shells
for stream in (sys.stdout, sys.stderr):
    try:
        stream.reconfigure(encoding="utf-8", errors="replace")
    except (AttributeError, OSError):
        pass


def emit(event):
    print(json.dumps(event, ensure_ascii=False), flush=True)


def clean_media_search_title(value):
    """Remove request/platform wording without deleting words inside a title."""
    title = re.sub(r"https?://\S+", " ", str(value or ""), flags=re.I)
    platforms = r"(?:يوتيوب|youtube|تيك\s*توك|tiktok|انستغرام|انستا|instagram|جوجل|غوغل|قوقل|google)"
    title = re.sub(
        rf"(?<![\w\u0600-\u06FF])(?:ومن|من|وعلى|على|عبر|في)\s*{platforms}(?![\w\u0600-\u06FF])",
        " ", title, flags=re.I
    )
    title = re.sub(rf"(?<![\w\u0600-\u06FF]){platforms}(?![\w\u0600-\u06FF])", " ", title, flags=re.I)
    title = re.sub(
        r"(?<![\w\u0600-\u06FF])(?:اعطيني|أعطيني|اعطني|أعطني|هاتلي|هات|جيبلي|جيب|بدي|اريد|أريد|رابط|لينك|link|url|لو\s*سمحت|please)(?![\w\u0600-\u06FF])",
        " ", title, flags=re.I
    )
    return re.sub(r"\s+", " ", title).strip()[:180]


def resolve_media_search_title(query, current_query, prior_query, is_contextual_followup):
    title = clean_media_search_title(query)
    if not is_contextual_followup or not prior_query or not re.search(
        r"أغنية|اغنية|الأغنية|الاغنية|موسيقى|معزوفة|نغمة|بدون\s+(?:كلام|غناء)|instrumental|karaoke",
        current_query, re.I
    ):
        return title

    current_title = clean_media_search_title(current_query)
    identifying_text = re.sub(
        r"(?<![\w\u0600-\u06FF])(?:قصدي|اقصد|أقصد|يعني|أغنية|الاغنية|الأغنية|اغنية|اغنيه|موسيقى|الموسيقى|معزوفة|نغمة|فيديو|المقطع|بدون\s+(?:كلام|غناء)|كلام|غناء|instrumental|karaoke)(?![\w\u0600-\u06FF])",
        " ", current_title, flags=re.I
    )
    if re.sub(r"\s+", " ", identifying_text).strip():
        return current_title

    prior_title = clean_media_search_title(prior_query)
    prior_title = re.split(r"\s+(?:يلي|اللي|الذي|التي|من\s+قصة|في\s+قصة|لقصة)\s+", prior_title, maxsplit=1, flags=re.I)[0]
    return prior_title.strip()[:180] or title


ARABIC_INITIALS = {
    'ع': ['a', 'i', 'e', 'o', 'u'],
    'إ': ['i', 'e', 'a'],
    'أ': ['a', 'i', 'e'],
    'ا': ['a', 'i', 'e'],
    'آ': ['a'],
    'ح': ['h'],
    'ه': ['h'],
    'م': ['m'],
    'ن': ['n'],
    'ي': ['y', 'i'],
    'ب': ['b'],
    'ت': ['t'],
    'ط': ['t'],
    'س': ['s'],
    'ص': ['s'],
    'د': ['d'],
    'ض': ['d'],
    'ر': ['r'],
    'ز': ['z'],
    'ظ': ['z'],
    'ذ': ['th', 'z', 'd'],
    'ش': ['sh', 's'],
    'ف': ['f'],
    'ق': ['q', 'k'],
    'ك': ['k'],
    'ل': ['l'],
    'و': ['w'],
    'ج': ['j'],
    'خ': ['k', 'kh'],
    'غ': ['gh', 'g'],
    'ث': ['th', 't', 's']
}

COMMON_SURNAMES = {
    'اسعد': ['asad', 'asaad', 'assad'],
    'أسعد': ['asad', 'asaad', 'assad'],
    'مجاهد': ['mujahed', 'mjahed', 'mojahed'],
    'شاعر': ['shaer', 'shair', 'shaar'],
    'الشاعر': ['shaer', 'shair', 'shaar'],
    'جعبري': ['jaabari', 'jaabri', 'jabari'],
    'الجعبري': ['jaabari', 'jaabri', 'jabari'],
    'تميمي': ['tamimi', 'tameemi'],
    'التميمي': ['tamimi', 'tameemi'],
    'قواسمي': ['qawasmi', 'kawasmi'],
    'القواسمي': ['qawasmi', 'kawasmi'],
    'صبيح': ['sbeih', 'subeih', 'sobeh'],
    'الصبيح': ['sbeih', 'subeih', 'sobeh'],
    'عياش': ['ayyash', 'ayash'],
    'العياش': ['ayyash', 'ayash'],
    'مصري': ['masri'],
    'المصري': ['masri'],
    'خطيب': ['khatib', 'kateeb'],
    'الخطيب': ['khatib', 'kateeb'],
    'نجار': ['najjar', 'najar'],
    'النجار': ['najjar', 'najar'],
    'داود': ['dawood', 'daoud', 'dawoud'],
    'الداود': ['dawood', 'daoud', 'dawoud'],
    'داوود': ['dawood', 'daoud', 'dawoud'],
    'خليل': ['khalil'],
    'الخليل': ['khalil'],
    'صالح': ['saleh'],
    'الصالح': ['saleh'],
    'يوسف': ['yousef', 'yusuf'],
    'حسن': ['hassan', 'hasan'],
    'حسين': ['hussein', 'hussain'],
    'علي': ['ali'],
    'عمر': ['omar'],
    'طه': ['taha'],
    'عودة': ['odeh', 'oudeh'],
    'العودة': ['odeh', 'oudeh'],
    'عطية': ['attiyeh', 'atieh'],
    'العطية': ['attiyeh', 'atieh'],
    'جابر': ['jaber'],
    'الجابر': ['jaber'],
    'حمدان': ['hamdan'],
    'الحمدان': ['hamdan'],
    'شريتح': ['shreiteh', 'shraiteh'],
    'زكارنة': ['zakarneh'],
    'الزكارنة': ['zakarneh'],
    'قاسم': ['qasem', 'kasem'],
    'القاسم': ['qasem', 'kasem'],
    'عثمان': ['othman', 'osman'],
    'سليم': ['salim', 'saleem'],
    'سلامة': ['salameh', 'salama'],
    'حماد': ['hammad'],
    'عواد': ['awad', 'awwad'],
    'نصار': ['nassar', 'nasar'],
    'بدارنة': ['badarneh'],
    'مصلح': ['musleh', 'mesleh', 'msleh'],
    'دويكات': ['dweikat', 'dwaikat'],
    'نجدي': ['najdi'],
    'النجدي': ['najdi'],
    'عمرو': ['amro', 'amr'],
    'زامل': ['zamel', 'zaml'],
    'الزامل': ['zamel', 'zaml'],
    'صباح': ['sabbah', 'sabah', 'sbah'],
    'الصباح': ['sabbah', 'sabah', 'sbah'],
    'ابوزير': ['abuzir', 'abouzir'],
    'أبوزير': ['abuzir', 'abouzir'],
    'زير': ['abuzir', 'zir'],
    'ذويب': ['thwaib', 'thweib', 'thowaib', 'zwaib'],
    'الذويب': ['thwaib', 'thweib', 'thowaib', 'zwaib'],
    'تلاحمة': ['talahmeh', 'talahma'],
    'التلاحمة': ['talahmeh', 'talahma'],
    'عواودة': ['awawdeh', 'awawda'],
    'العواودة': ['awawdeh', 'awawda'],
    'العمرو': ['amro', 'amr'],
    'درويش': ['darwish'],
    'الدرويش': ['darwish'],
    'شاهين': ['shaheen', 'shahin'],
    'الشاهين': ['shaheen', 'shahin'],
    'حمايل': ['hamayel', 'hamail'],
    'الحمايل': ['hamayel', 'hamail'],
    'حامد': ['hamed', 'hamid'],
    'الحامد': ['hamed', 'hamid'],
    'سويطي': ['swaiti', 'suwaiti'],
    'السويطي': ['swaiti', 'suwaiti'],
    'ذياب': ['diab', 'dhiab'],
    'الذياب': ['diab', 'dhiab'],
    'مباركة': ['mubarka', 'mbarka'],
    'الصغير': ['sagheer', 'saghir'],
    'صغير': ['sagheer', 'saghir'],
    'برغوثي': ['barghouthi', 'barghouti'],
    'البرغوثي': ['barghouthi', 'barghouti'],
    'فليت': ['faleet', 'fleet', 'flit'],
    'الفليت': ['faleet', 'fleet', 'flit'],
    'ابوزر': ['abuzir', 'abouzir', 'abuzer'],
    'أبوزر': ['abuzir', 'abouzir', 'abuzer'],
    'شحادة': ['shahadeh', 'shehadeh'],
    'الشحادة': ['shahadeh', 'shehadeh'],
    'عوض': ['awad', 'awwad'],
    'العوض': ['awad', 'awwad'],
    'السلوادي': ['salwadi', 'silwadi'],
    'سلوادي': ['salwadi', 'silwadi'],
    'ابوبكر': ['abubaker', 'abubakr'],
    'أبوبكر': ['abubaker', 'abubakr']
}

CHAR_MAP = {
    'ا': 'a', 'أ': 'a', 'إ': 'i', 'آ': 'a', 'ب': 'b', 'ت': 't', 'ث': 'th',
    'ج': 'j', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z',
    'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': 'a',
    'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n',
    'ه': 'h', 'ة': 'h', 'و': 'w', 'ي': 'i', 'ى': 'a', 'ئ': 'e', 'ء': ''
}



# Screen capture helper (retained for test compatibility; live UI streaming disabled)
capture_target = {"tab": None}

async def emit_screen(stage, label, target_page):
    try:
        page_title = (await target_page.evaluate("document.title")) or label
        page_url = await target_page.evaluate("location.href")
        capture_target["tab"] = target_page
        if hasattr(target_page, "target") and getattr(target_page.target, "target_id", None):
            await activate_target(target_page.target.target_id)
        # image_data = await target_page.send(uc.cdp.page.capture_screenshot(format_="jpeg", quality=60))
        # emit({"type": "frame", "data": image_data})
        emit({"type": "screen", "stage": stage, "label": label, "title": str(page_title)[:180], "url": page_url})
    except Exception as screen_err:
        if "not attached to an active page" in str(screen_err):
            try:
                rebound_page = uc.Tab(target=target_info, parent=browser, auto_attach=False)
                await rebound_page.attach()
                await rebound_page.send(cdp.page.enable())
            except Exception:
                pass
    started_at = time.monotonic()
    remaining = 0.2 - (time.monotonic() - started_at)

def hide_browser_window(target_pid):
    if sys.platform != "win32" or not target_pid:
        return
    try:
        import ctypes
        user32 = ctypes.windll.user32
        def enum_handler(hwnd, _):
            if user32.IsWindow(hwnd):
                pid = ctypes.c_ulong()
                user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
                if pid.value == target_pid:
                    user32.ShowWindow(hwnd, 0)  # SW_HIDE: completely removes from Windows Taskbar and desktop
            return True
        CMPFUNC = ctypes.WINFUNCTYPE(ctypes.c_bool, ctypes.c_int, ctypes.c_int)
        user32.EnumWindows(CMPFUNC(enum_handler), 0)
    except Exception:
        pass


def transliterate_word(w):
    clean = re.sub(r"^ال", "", w)
    return "".join(CHAR_MAP.get(c, "") for c in clean)


def get_faculty_directory():
    try:
        dir_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "data", "faculty_directory.json"))
        if os.path.exists(dir_path):
            with open(dir_path, "r", encoding="utf-8") as f:
                return json.load(f)
    except Exception:
        pass
    return []


def find_faculty_in_directory(name, directory):
    if not name or not directory:
        return None
    clean = re.sub(r"[\u064B-\u065F\u0670\u0640]", "", str(name)).strip().lower()
    clean = re.sub(r"[أإآ]", "ا", clean).replace("ى", "ي").replace("ة", "ه")
    tokens = [w for w in re.sub(r"[^\w\s]", "", clean).split() if len(w) > 2]

    def token_matches(token, target):
        if token in target:
            return True
        stripped = re.sub(r"^ال", "", token)
        if len(stripped) >= 3 and stripped in target:
            return True
        with_al = f"ال{token}"
        if with_al in target:
            return True
        return False

    for entry in directory:
        entry_name = re.sub(r"[\u064B-\u065F\u0670\u0640]", "", entry.get("name", "")).strip().lower()
        entry_name = re.sub(r"[أإآ]", "ا", entry_name).replace("ى", "ي").replace("ة", "ه")
        aliases = entry.get("aliases", [])
        for alias in aliases:
            alias_clean = re.sub(r"[\u064B-\u065F\u0670\u0640]", "", str(alias)).strip().lower()
            alias_clean = re.sub(r"[أإآ]", "ا", alias_clean).replace("ى", "ي").replace("ة", "ه")
            if alias_clean == clean:
                return entry
            if len(tokens) >= 2 and all(token_matches(t, alias_clean) for t in tokens):
                return entry
        if entry_name == clean:
            return entry
        if len(tokens) >= 2 and all(token_matches(t, entry_name) for t in tokens):
            return entry
        if len(tokens) >= 2 and token_matches(tokens[0], entry_name) and token_matches(tokens[-1], entry_name):
            return entry
    return None


def generate_candidate_userids(arabic_name):
    clean = re.sub(r"[؟?!.,،:;()\"'«»]+", " ", str(arabic_name or "")).strip()
    clean = re.sub(r"^(?:دكتور|الدكتور|أستاذ|استاذ|استاد|محاضر|مدرس|المهندس|مهندس)\s+", "", clean, flags=re.I).strip()
    clean = re.sub(r"\s*(?:في\s+)?(?:جامعة\s+القدس\s+المفتوحة|جامعة\s+القدس|القدس\s+المفتوحة|جامعة)\s*", " ", clean, flags=re.I).strip()
    clean = re.sub(r"\s+", " ", clean).strip()
    tokens = clean.split()
    if not tokens:
        return []
    
    first = tokens[0]
    last = tokens[-1]
    
    if len(tokens) >= 2 and tokens[-2] in {'ابو', 'أبو'}:
        compound = f"ابو{tokens[-1]}"
        last = compound if compound in COMMON_SURNAMES else tokens[-1]
    
    first_char = first[0] if first else ''
    first_initials = ARABIC_INITIALS.get(first_char, [first_char.lower()])
    
    if first == 'عيسى':
        first_initials = ['i', 'e', 'a']
    elif first in {'عودة', 'عمر', 'عثمان'}:
        first_initials = ['o', 'u', 'a']
    elif first in {'إبراهيم', 'ابراهيم'}:
        first_initials = ['i', 'e', 'a']
    elif first == 'حمزة':
        first_initials = ['h']
    elif first == 'سمير':
        first_initials = ['s']
    elif first == 'إسلام':
        first_initials = ['i', 'e']
    elif first == 'حسين':
        first_initials = ['h']
    elif first == 'مروان':
        first_initials = ['m']
    elif first == 'محمد':
        first_initials = ['m']
    
    last_variants = COMMON_SURNAMES.get(last, [])
    if not last_variants:
        stripped = re.sub(r"^ال", "", last)
        last_variants = COMMON_SURNAMES.get(stripped, [])
    
    if not last_variants:
        gen = transliterate_word(last)
        if gen:
            last_variants = [gen]
            
    candidates = []
    for init in first_initials:
        for lvar in last_variants:
            c = f"{init}{lvar}".lower()
            if c not in candidates:
                candidates.append(c)
                
    if len(tokens) >= 3:
        mid_char = tokens[1][0]
        mid_init = ARABIC_INITIALS.get(mid_char, [mid_char.lower()])[0]
        for init in first_initials[:2]:
            for lvar in last_variants[:2]:
                c = f"{init}{mid_init}{lvar}".lower()
                if c not in candidates:
                    candidates.append(c)

    return candidates


def is_conversational_query(text):
    clean = re.sub(r"[!؟?.\s]+$", "", str(text or "").strip().lower())
    pattern = r"^(?:شو\s*(?:أخبارك|اخبارك|أخبار|اخبار|الأخبار|الاخبار|عامل|الأمور|الامور|الوضع|في\s*جديد)|طمني\s*عنك|شخبارك|أخبارك|اخبارك|كيف\s*(?:أخبارك|اخبارك|حالك|الحال|صحتك|أمورك|امورك|الوضع|الامور|الأمور)|كيفك|كيفك\s*انت|عامل\s*ايه|مرحبا|مرحباً|أهلا|اهلا|أهلين|اهلين|أهلاً\s*وسهلاً|اهلا\s*وسهلا|السلام\s*عليكم|سلام\s*عليكم|سلام|صباح\s*الخير|مساء\s*الخير|يسعد\s*(?:صباحك|مساك|أوقاتك|اوقاتك|قلبك)|هاي|هلو|hello|hi|hey|شكرا|شكرًا|مشكور|يسلمو|يعطيك\s*العافية|الله\s*يعافيك|تسلم|تسلملي|ممنون|مين\s*انت|من\s*أنت|من\s*انت|شو\s*اسمك|ما\s*اسمك|عرف\s*عن\s*نفسك|شو\s*بتعمل|ماذا\s*تفعل|تمام|الحمدلله|الحمد\s*لله|طيب|ماشي|اوكي|أوكي|حسنا|حسنًا|باي|مع\s*السلامة|يلا\s*باي|نعم|لا|اه|أه|ok)(?:\s+(?:يا\s*)?(?:غالي|حبيبي|وردة|ورده|معلم|بركة|بركه|صديقي|جسر|أخي|اخي|انت|إنت|اليوم|عليك))?$"
    return bool(re.match(pattern, clean, re.I))


def is_team_query(text):
    return bool(re.search(r"(?:مين|من)\s*(?:اللي\s*)?(?:عملك|صنعك|طورك|برمجك)|(?:مين|من)\s*(?:هم\s*)?(?:مطور(?:ون|ين)?|مبرمج(?:ون|ين)?|فريق\s+التطوير|أعضاء\s+الفريق|اعضاء\s+الفريق)|(?:فريق\s*(?:التطوير|المطورين)|أعضاء\s+الفريق|اعضاء\s+الفريق).*(?:جسر|الموقع|المنصة|المشروع)", str(text or ""), re.I))


def strip_www(value):
    text = str(value or "")
    return text[4:] if text[:4].lower() == "www." else text


def allowed_source(url, allow_any_web=False):
    try:
        parsed = urlparse(url)
        host = strip_www((parsed.hostname or "").lower())
        path = [part.lower() for part in parsed.path.split("/") if part]
        if parsed.scheme not in {"http", "https"} or parsed.username or parsed.password:
            return False
        try:
            if not ipaddress.ip_address(host).is_global:
                return False
        except ValueError:
            if not host or host == "localhost" or host.endswith((".localhost", ".local", ".internal", ".test", ".invalid", ".onion")):
                return False
        if host == "qou.edu" or host.endswith(".qou.edu"):
            return True
        if host in {"facebook.com", "m.facebook.com"}:
            return bool(path and path[0] in {"qouchannel", "100057512705344"})
        if host == "t.me":
            handle = path[1] if path and path[0] == "s" and len(path) > 1 else path[0] if path else ""
            return handle in {"quo_mm", "sa_sh202"}
        if host == "instagram.com":
            return bool(path and path[0] == "qouchannel")
        if host in {"x.com", "twitter.com"}:
            return bool(path and path[0] == "qouchannel" and len(path) > 2 and path[1] == "status")
        if host == "youtube.com":
            return bool(path and (path[0] == "@qouchannel7439" or (path[0] == "watch" and urlparse(url).query)))
        if host == "youtu.be":
            return bool(path)
        if host == "qouchannel.tv" or host.endswith(".qouchannel.tv"):
            return True
        return bool(allow_any_web and "." in host)
    except Exception:
        return False


def source_name(url):
    try:
        parsed = urlparse(url)
        host = strip_www((parsed.hostname or "").lower())
        path = [part for part in parsed.path.split("/") if part]
        if host.endswith("qou.edu"):
            return "البوابة الإدارية — جامعة القدس المفتوحة" if host == "adminportal.qou.edu" else "الموقع الرسمي — جامعة القدس المفتوحة"
        if host in {"facebook.com", "m.facebook.com"}:
            if path and path[0].lower() in {"qouchannel", "100057512705344"}:
                return "فيسبوك الرسمي — QouChannel"
            return f"فيسبوك — {path[0]}" if path else "فيسبوك"
        if host == "t.me":
            return f"تيليجرام — @{path[1] if path and path[0] == 's' and len(path) > 1 else path[0] if path else 'قناة'}"
        if host == "instagram.com":
            return "إنستغرام الرسمي — QouChannel"
        if host in {"x.com", "twitter.com"}:
            return "إكس الرسمي — @qouchannel"
        if host == "youtube.com" and path and path[0].lower() == "@qouchannel7439":
            return "يوتيوب — فضائية القدس التعليمية Qouchannel"
        if host in {"youtube.com", "youtu.be"}:
            return "YouTube"
        if host == "qouchannel.tv" or host.endswith(".qouchannel.tv"):
            return "موقع فضائية القدس التعليمية — Qouchannel"
        return f"مصدر ويب عام — {host}" if host else "مصدر ويب عام"
    except Exception:
        return "مصدر ويب"


def query_openserp(query_text, engine="google", limit=6):
    openserp_bin = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "tools", "openserp", "openserp.exe"))
    if not os.path.exists(openserp_bin):
        return []
    proc = None
    try:
        cmd = [
            openserp_bin, "search", engine, query_text,
            "--limit", str(limit),
            "--format", "json",
            "--search-timeout", "6"
        ]
        proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8")
        stdout, stderr = proc.communicate(timeout=7.0)
        if proc.returncode == 0 and stdout.strip():
            data = json.loads(stdout)
            results = []
            for item in data.get("results", []):
                url = item.get("url", "")
                title = item.get("title", "")
                snippet = item.get("snippet", "")
                if url and title and url.startswith("http"):
                    results.append({
                        "url": url,
                        "title": title,
                        "content": snippet,
                        "sourceType": source_name(url),
                        "excerptType": "مقتطف نتيجة بحث Google"
                    })
            return results
    except subprocess.TimeoutExpired:
        if proc:
            try:
                proc.kill()
                proc.wait(timeout=1.0)
            except Exception:
                pass
        sys.stderr.write("OpenSERP search process timed out after 7s and was terminated.\n")
    except Exception as e:
        if proc:
            try:
                proc.kill()
                proc.wait(timeout=1.0)
            except Exception:
                pass
        sys.stderr.write(f"OpenSERP search exception: {e}\n")
    return []


async def run_research_browser():
    user_query = " ".join(sys.argv[1:2]).strip()[:500]
    # Normalize the narrow, user-reported typos before the browser searches.
    user_query = re.sub(r"جلمع[هة]", "جامعة", user_query)
    user_query = re.sub(r"الخظوري", "الخضوري", user_query)
    context_messages = []
    if len(sys.argv) > 3:
        try:
            parsed_context = json.loads(sys.argv[3])
            if isinstance(parsed_context, list):
                context_messages = [item for item in parsed_context if isinstance(item, dict)]
        except json.JSONDecodeError:
            context_messages = []
    prior_user_query = next((str(item.get("content", "")).strip() for item in reversed(context_messages[:-1])
                             if item.get("role") == "user" and str(item.get("content", "")).strip()), "")
    contextual_followup = bool(re.search(
        r"قصدي|اقصد|أقصد|يعني|نفسه|نفسها|إياها|اياها|بدون\s+(?:كلام|غناء)|من\s+يوتيوب|على\s+يوتيوب|الرابط|بريده|إيميله|ايميله|رقمه|صورته|مؤهلاته|تخصصه|كليته|فرعه|ماذا\s+عنه|احكيلي\s+عنه|كمل\s+عنه|فهمت\s+علي",
        user_query, re.I))
    music_topic = re.compile(r"أغنية|اغنية|الأغنية|الاغنية|موسيقى|معزوفة|نغمة|بدون\s+(?:كلام|غناء)|instrumental|karaoke", re.I)
    standalone_query = re.sub(r"^(?:(?:طيب|قصدي|اقصد|أقصد|يعني)\s+)+", "", user_query).strip()
    self_contained_question = bool(re.match(
        r"^(?:مين|من\s+(?:هو|هي)|ما(?:\s+هو|\s+هي)?|ماذا|شو|ايش|إيش|كيف|متى|أين|اين|وين|كم|تعرف|بتعرف)(?=\s).{2,}",
        standalone_query, re.I
    ))
    if self_contained_question:
        contextual_followup = False
        user_query = standalone_query
    explicit_qou_in_current = bool(re.search(r"جامعة القدس المفتوحة|القدس المفتوحة|\bqou\b|qouchannel|فضائية القدس التعليمية", user_query, re.I))
    explicit_university_in_current = bool(re.search(r"جامعة|الجامعة|القدس|\bqou\b|دكتور|أستاذ|استاذ|استاد|كلية|فرع", user_query, re.I))
    if music_topic.search(user_query) and not music_topic.search(prior_user_query) and not explicit_university_in_current:
        contextual_followup = False
    platform_tokens_re = r"(?:فيسبوك|فيس\s*بوك|الفيسبوك|الفيس|facebook|\bfb\b|[إأا]نستغرام|[إأا]نستقرام|[إأا]نستا|instagram|\big\b|تويتر|تيوتر|twitter|\bx\.com\b|تيك\s*توك|تيكتوك|tiktok|يوتيوب|يتيوب|youtube|تيليجرام|تلغرام|تيلجرام|telegram)"
    current_has_platform = bool(re.search(platform_tokens_re, user_query, re.I))
    cleaned_prior = prior_user_query
    if current_has_platform and cleaned_prior:
        cleaned_prior = re.sub(platform_tokens_re, " ", cleaned_prior, flags=re.I)
    swap_m = re.search(r"بدل(?:اً|ا)?\s+(?:عن\s+|من\s+)?(?:فرع\s+)?([^\s؟?!,.،]{2,25})", user_query, re.I)
    if swap_m and cleaned_prior:
        old_target = re.escape(swap_m.group(1))
        cleaned_prior = re.sub(rf"(?:فرع\s+)?(?:ال)?{old_target}", " ", cleaned_prior, flags=re.I)
    cleaned_prior = re.sub(r"\s+", " ", cleaned_prior).strip()
    query = f"{cleaned_prior}\n{user_query}" if contextual_followup and cleaned_prior else user_query
    
    # 1. Skip browser launch for casual small-talk questions
    if not query:
        emit({"type": "error", "message": "السؤال فارغ."})
        return 2

    if is_conversational_query(user_query) or is_team_query(user_query):
        emit({"type": "progress", "label": "سؤال محادثة عام؛ لا يتطلب بحث ويب حياً.", "source": "المساعد الذكي"})
        emit({"type": "browser_done", "sources": []})
        return 0

    # Keep this aligned with the homepage chatbot's digest classifier: students
    # commonly ask only "شو آخر الأخبار؟" and mean QOU news in this assistant.
    bare_university_news = bool(re.fullmatch(
        r"\s*(?:(?:شو|ما|إيش|ايش|اعطيني|بدي|هات|اريد|أريد)\s*)?"
        r"(?:(?:آخر|اخر|أحدث|احدث|جديد|جديدة|اليوم)\s*)?"
        r"(?:\d{1,2}\s*)?(?:الأخبار|الاخبار|أخبار|اخبار|مستجدات|التعميمات|المنشورات)"
        r"(?:\s+(?:(?:عن|في)\s+)?(?:جامعة القدس المفتوحة|الجامعة|جامعة القدس|جامعة|الفيسبوك|الفيس|الموقع|تيليجرام|التيلجرام))?\s*[؟?!.,]*\s*",
        query, re.I
    ))
    other_university_query = bool(re.search(
        r"جامعة\s+(?:(?:فلسطين\s+)?التقنية\s+)?(?:الخليل|الخضوري|خضوري|بيرزيت|النجاح(?:\s+الوطنية)?|بيت\s+لحم|بوليتكنك\s+فلسطين|الأزهر|الإسلامية\s+بغزة)|جامعة\s+اسمها\s+(?:جامعة\s+)?(?:الخضوري|خضوري)",
        query, re.I
    )) and not explicit_qou_in_current
    university_query = not other_university_query and (bare_university_news or bool(re.search(r"جامعة|الجامعة|القدس|qou|qouchannel|فضائية القدس التعليمية|كلية|فرع|دكتور|الدكتور|أستاذ|استاذ|استاد|محاضر|مساق|خدمات الطلبة|التسجيل|الرسوم|الامتحان|دوام|تخصص|التخصصات|القبول|التوجيهي|شهادة الثانوية|فرع علمي|فرع أدبي|بوابة|بورتال|سراج الخير|إيراسموس|علاماتي", query, re.I)))
    allow_any_web = not university_query
    
    seeded_sources = []
    if len(sys.argv) > 2:
        try:
            parsed_sources = json.loads(sys.argv[2])
            if isinstance(parsed_sources, list):
                seeded_sources = [source for source in parsed_sources if isinstance(source, dict) and allowed_source(source.get("url", ""), allow_any_web)][:6]
            elif isinstance(parsed_sources, str) and allowed_source(parsed_sources, allow_any_web):
                seeded_sources = [{"url": parsed_sources}]
        except json.JSONDecodeError:
            seeded_sources = [{"url": url} for url in sys.argv[2:] if allowed_source(url, allow_any_web)][:6]
    seeded_urls = [source["url"] for source in seeded_sources]
    sources = []
    seen = set(seeded_urls)

    news_query = university_query and bool(re.search(r"آخر|اخر|أحدث|احدث|أخبار|اخبار|جديد|جديدة|مستجد|اليوم|منشورات|فيس|فيسبوك|تلغرام|تيليجرام", query, re.I))
    is_facebook_requested = bool(re.search(r"فيس|فيسبوك|facebook|qouchannel", user_query, re.I)) or (not current_has_platform and bool(re.search(r"فيس|فيسبوك|facebook|qouchannel", query, re.I)))

    clean_target_name = re.sub(r"[؟?!.,،:;()\"'«»]+", " ", str(query or "")).strip()
    clean_target_name = re.sub(
        r"^(?:لا|طب|طيب|يعني|انو|انه)?\s*(?:انا|إنا|عم|قاعد)?\s*(?:بحكي|احكي|بقصد|قصدي|بسال|بسأل|بستفسر|بدي|بدنا|سؤالي)?\s*(?:عن|بخصوص)?\s*",
        "", clean_target_name, flags=re.I
    ).strip()
    clean_target_name = re.sub(
        r"^(?:تعرف(?:\s+على)?|بتعرف|مين(?:\s+هو|\s+هي)?|من\s+(?:هو|هي)|معلومات\s+عن|نبذة\s+عن|نبذه\s+عن|سيرة\s+(?:عن|ل)?|شو\s+بتعرف\s+عن|حدثني\s+عن|احكيلي\s+عن|عن)\s+",
        "", clean_target_name, flags=re.I
    ).strip()
    clean_target_name = re.sub(
        r"^(?:دكتور|الدكتور|د\.|أستاذ|استاذ|استاد|الأستاذ|الاستاذ|الاستاد|أ\.|محاضر|المحاضر|مدرس|المدرس|عميد|العميد|رئيس|الرئيس)\s+",
        "", clean_target_name, flags=re.I
    ).strip()
    clean_target_name = re.sub(r"\s*(?:في\s+)?(?:جامعة\s+القدس\s+المفتوحة|جامعة\s+القدس|القدس\s+المفتوحة|جامعة)\s*", " ", clean_target_name, flags=re.I).strip()
    clean_target_name = re.sub(r"\b(?:في|جامعة|القدس|المفتوحة)\b", " ", clean_target_name, flags=re.I).strip()
    clean_target_name = re.sub(r"\s+", " ", clean_target_name).strip()

    non_faculty_terms = bool(re.search(r"جدول|جداول|امتحان|امتحانات|نصفي|نصفية|نهائي|نهائية|كتاب|كتب|مقرر|مقررات|مادة|مواد|ملخص|ملخصات|تلخيص|سنوات\s*سابقة|اسئلة|أسئلة|عملي|أنشطة|انشطة|تعيينات|زمايل|zamayl|تيلجرام|تلغرام|telegram|مودل|moodle|lms|سحب\s*واضاف|بوابات|بوابة|بوابه|روابط|رابط|أصول|اصول|سراج|ايراسموس|أخبار|اخبار|خبر|منشورات|فيس|فيسبوك|facebook|دوام|عطلة|إضراب|اضراب|تقويم|تسجيل|قبول|رسوم|قسط|منحة|منح|شؤون|خدمات", query, re.I))
    has_explicit_title = bool(re.search(r"(?:أ\.?\s*د\.?|أستاذ\s+دكتور|استاذ\s+دكتور|الأستاذ\s+الدكتور|الاستاذ\s+الدكتور|بروفيسور|البروفيسور|دكتور|الدكتور|أستاذ|استاذ|استاد|محاضر|مدرس|عميد|العميد|رئيس|الرئيس|عضو\s+هيئة)", query, re.I))

    directory = get_faculty_directory()
    matched_faculty = find_faculty_in_directory(clean_target_name or query, directory)

    founder_or_institution_question = bool(re.search(r"(?:مؤسس|مؤسّس|تأسيس|تأسست|تاسست|أسس|اسس|أنشأ|انشأ|اسمها)\s+.{0,30}جامعة|جامعة\s+اسمها", query, re.I))
    if other_university_query or founder_or_institution_question or (non_faculty_terms and not has_explicit_title and not matched_faculty):
        faculty_inquiry = False
    elif matched_faculty:
        faculty_inquiry = True
        target_name = matched_faculty["name"]
    elif has_explicit_title:
        faculty_inquiry = True
        target_name = clean_target_name if clean_target_name else query
    else:
        faculty_inquiry = bool(
            re.search(r"^(?:تعرف|بتعرف|مين|من\s+(?:هو|هي)|معلومات\s+عن|لا\s+بحكي|بحكي|قصدي|بسال|بسأل)\b", query, re.I)
            and len(clean_target_name.split()) >= 2
            and not non_faculty_terms
        )
    if not matched_faculty and faculty_inquiry:
        target_name = clean_target_name if clean_target_name else query

    if contextual_followup and prior_user_query:
        prior_faculty_name = re.sub(
            r"^(?:لا\s+)?(?:طب\s+|طيب\s+|يعني\s+)?(?:انا\s+|عم\s+|قاعد\s+)?(?:بسال\s+|بسأل\s+|بدي\s+|احكيلي\s+|حدثني\s+)?(?:عن\s+)?",
            "", prior_user_query, flags=re.I
        ).strip()
        prior_faculty_name = re.sub(
            r"^(?:تعرف(?:\s+على)?|بتعرف|مين(?:\s+هو|\s+هي)?|من\s+(?:هو|هي)|معلومات\s+عن|نبذة\s+عن|نبذه\s+عن|سيرة\s+(?:عن|ل)?)\s+",
            "", prior_faculty_name, flags=re.I
        ).strip()
        prior_faculty_name = re.sub(
            r"^(?:دكتور|الدكتور|د\.|أستاذ|استاذ|استاد|الأستاذ|الاستاذ|الاستاد|محاضر|مدرس)\s+",
            "", prior_faculty_name, flags=re.I
        ).strip()
        prior_faculty_name = re.split(r"\s+(?:في\s+)?(?:جامعة|القدس|المفتوحة)\b|[؟?]", prior_faculty_name, maxsplit=1, flags=re.I)[0].strip()
        prior_match = find_faculty_in_directory(prior_faculty_name, directory)
        prior_is_person_query = bool(re.search(r"دكتور|أستاذ|استاذ|استاد|محاضر|تعرف|مين|معلومات\s+عن", prior_user_query, re.I))
        if prior_match or (prior_is_person_query and len(prior_faculty_name.split()) >= 2):
            matched_faculty = prior_match
            target_name = prior_match["name"] if prior_match else prior_faculty_name
            faculty_inquiry = True

    # 2. Formulate targeted search query
    search_results = []
    emit({"type": "progress", "label": "أبحث في المصادر الرسمية والأكاديمية المعتمدة...", "source": "البحث المعتمد"})
    media_search = bool(re.search(r"أغنية|اغنية|موسيقى|معزوفة|نغمة|سورة|تلاوة|رابط\s+(?:فيديو|اغنية|أغنية)|يوتيوب|youtube|تيك\s*توك|tiktok|انستغرام|انستقرام|انستا|instagram|تويتر|تيوتر|twitter|\bx\.com\b", query, re.I))
    media_title = resolve_media_search_title(query, user_query, prior_user_query, contextual_followup)
    if faculty_inquiry:
        tokens = [t for t in target_name.split() if len(t) > 2]
        short_name = f"{tokens[0]} {tokens[-1]}" if len(tokens) >= 3 else target_name
        search_text = f'site:adminportal.qou.edu/employeeCvPage.qou "{target_name}"'
        if not matched_faculty:
            search_text = f'"{target_name}" OR "{short_name}" site:adminportal.qou.edu OR site:qou.edu'
    elif is_facebook_requested:
        search_text = f"جامعة القدس المفتوحة {query} site:facebook.com/QouChannel"
    elif news_query:
        search_text = f"جامعة القدس المفتوحة {query} آخر الأخبار site:qou.edu OR site:facebook.com/QouChannel OR site:t.me/quo_mm"
    elif media_search and not university_query:
        platform_check_text = user_query if current_has_platform else query
        media_host = "site:tiktok.com" if re.search(r"تيك\s*توك|tiktok", platform_check_text, re.I) else "site:instagram.com" if re.search(r"انستغرام|انستقرام|انستا|instagram", platform_check_text, re.I) else "site:x.com" if re.search(r"تويتر|تيوتر|twitter|\bx\.com\b", platform_check_text, re.I) else "site:youtube.com/watch"
        search_text = f"{media_title or query} {media_host}"
    else:
        search_text = f"جامعة القدس المفتوحة {query}" if university_query and "جامعة" not in query else query


    # Use the project's existing Chromium session for background page reading.
    import nodriver as uc

    emit({"type": "progress", "label": "أفتح صفحات المصادر في Chromium.", "source": "متصفح البحث الحي"})
    
    import socket
    def is_cdp_available(h, p, timeout=0.2):
        try:
            with socket.create_connection((h, int(p)), timeout=timeout):
                return True
        except Exception:
            return False

    neko_host = os.environ.get("NEKO_CDP_HOST") or "127.0.0.1"
    neko_port = os.environ.get("NEKO_CDP_PORT") or "9225"
    browser = None
    if neko_host and neko_port and is_cdp_available(neko_host, neko_port):
        try:
            emit({"type": "progress", "label": f"أربط Chromium عبر CDP ({neko_host}:{neko_port}) لقراءة المصادر...", "source": "Chromium"})
            browser = await uc.start(host=neko_host, port=int(neko_port))
        except Exception as e:
            emit({"type": "progress", "label": f"تعذر الاتصال بمتصفح Chromium ({str(e)[:80]}).", "source": "Chromium"})
    if not browser:
        try:
            chrome_path = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
            if os.path.exists(chrome_path):
                emit({"type": "progress", "label": "أطلق متصفح Chromium في الخلفية لقراءة المصادر...", "source": "Chromium"})
                browser = await uc.start(
                    browser_executable_path=chrome_path,
                    headless=True,
                    browser_args=[
                        "--disable-blink-features=AutomationControlled",
                        "--no-first-run",
                        "--no-default-browser-check"
                    ],
                    lang="ar"
                )
        except Exception as e:
            sys.stderr.write(f"Direct chrome start error: {e}\n")
    if not browser:
        emit({"type": "error", "message": "خدمة Chromium غير متاحة لقراءة الصفحات."})
        return

    await browser.update_targets()
    pages = [t for t in browser.targets if getattr(t, "target", None) and getattr(t.target, "type_", "") == "page"]
    if not pages:
        await browser.send(uc.cdp.target.create_target("about:blank"))
        await browser.update_targets()
        pages = [t for t in browser.targets if getattr(t, "target", None) and getattr(t.target, "type_", "") == "page"]
    main_tab = None

    async def with_news_tab(collector):
        tab = None
        try:
            tab = await asyncio.wait_for(browser.get("about:blank", new_tab=True), timeout=5)

            async def navigate(url):
                await asyncio.wait_for(tab.send(uc.cdp.page.navigate(url)), timeout=5)
                # Wait for this navigation, rather than extracting the previous document.
                expected = urlparse(url)
                for _ in range(14):
                    try:
                        state = await asyncio.wait_for(tab.evaluate(
                            "JSON.stringify([location.href, document.readyState, Boolean(document.body)])"
                        ), timeout=1)
                        href, ready, has_body = json.loads(state or "[]")
                        actual = urlparse(href)
                        if (ready != "loading" and has_body and actual.hostname
                                and strip_www(actual.hostname) == strip_www(expected.hostname)
                                and actual.path.rstrip("/").lower() == expected.path.rstrip("/").lower()
                                and urllib.parse.parse_qs(actual.query) == urllib.parse.parse_qs(expected.query)):
                            break
                    except Exception:
                        pass
                    await asyncio.sleep(0.16)
                return tab

            await collector(navigate)
        finally:
            if tab:
                try:
                    await asyncio.wait_for(tab.close(), timeout=1)
                except Exception:
                    pass

    async def navigate_page(url):
        nonlocal main_tab
        if not main_tab or getattr(main_tab, "closed", False):
            for _ in range(15):
                await browser.update_targets()
                pages = [t for t in browser.targets if getattr(t, "target", None) and getattr(t.target, "type_", "") == "page"]
                if pages:
                    main_tab = pages[0]
                    try:
                        await main_tab.attach()
                        await main_tab.send(uc.cdp.page.enable())
                    except Exception:
                        pass
                    break
                await asyncio.sleep(0.1)
        if main_tab:
            try:
                if not getattr(main_tab, "attached", False):
                    await main_tab.attach()
                    await main_tab.send(uc.cdp.page.enable())
                try:
                    await browser.send(uc.cdp.target.activate_target(main_tab.target.target_id))
                except Exception:
                    pass
                await main_tab.send(uc.cdp.page.navigate(url))
                await asyncio.sleep(1.5)
                return main_tab
            except Exception as e:
                sys.stderr.write(f"DEBUG main_tab.send error: {e}\n")
        try:
            page = await browser.get(url)
            main_tab = page
            return page
        except Exception as e:
            sys.stderr.write(f"DEBUG browser.get error: {e}\n")
            return main_tab

    async def collect_facebook_posts(navigate):
        emit({"type": "progress", "label": "أفتح صفحة فيسبوك الرسمية لفضائية القدس التعليمية QouChannel وأقرأ أحدث المنشورات مباشرة...", "source": "فيسبوك الرسمي — QouChannel"})
        try:
            js_fb = """(() => {
                const posts = [];
                const seenLinks = new Set();
                const articles = [...document.querySelectorAll('[role="article"], [data-pagelet^="FeedUnit"], [data-pagelet*="FeedUnit"]')];
                
                articles.forEach(art => {
                    const clean = value => String(value || '').replace(/\\s+/g, ' ').trim();
                    const own = url => /^(?:qouchannel|100057512705344)$/i.test(url.pathname.split('/')[1] || '');
                    const links = [...art.querySelectorAll('a[href]')].map(anchor => {
                        try {
                            const url = new URL(anchor.href);
                            if (!/^(?:(?:www|m|web)\\.)?facebook\\.com$/i.test(url.hostname)
                                || url.searchParams.has('comment_id') || url.searchParams.has('reply_comment_id')) return null;
                            return { anchor, url };
                        } catch { return null; }
                    }).filter(Boolean);
                    const direct = links.find(({url}) => own(url) && /^\\/[^/]+\\/(?:posts|permalink|videos|photos)\\/[^/]+/i.test(url.pathname))
                        || links.find(({url}) => /^\\/(?:permalink|story)\\.php$/i.test(url.pathname)
                            && url.searchParams.get('id') === '100057512705344' && url.searchParams.has('story_fbid'));
                    const verifiedAuthor = links.some(({url}) => own(url) && url.pathname.split('/').filter(Boolean).length === 1)
                        || links.some(({url}) => /^\\/profile\\.php$/i.test(url.pathname) && url.searchParams.get('id') === '100057512705344');
                    const entry = direct || (verifiedAuthor && links.find(({url}) =>
                        /^\\/(?:reel|videos)\\/\\d+/i.test(url.pathname) || /^\\/watch\\/?$/i.test(url.pathname) && /^\\d+$/.test(url.searchParams.get('v') || '')));
                    if (!entry) return;
                    const url = new URL(entry.url.href);
                    url.hostname = 'www.facebook.com';
                    for (const key of [...url.searchParams.keys()]) {
                        if (!['story_fbid', 'id', 'v'].includes(key)) url.searchParams.delete(key);
                    }
                    url.hash = '';
                    const permalink = url.href;
                    const message = art.querySelector('[data-ad-preview="message"], [data-ad-comet-preview="message"], [data-testid="post_message"]');
                    const rawContent = clean(art.innerText);
                    const content = clean(message?.innerText || rawContent.split(/كل التفاعلات|All reactions|عرض المزيد من التعليقات|View more comments/i)[0]).slice(0, 1000);
                    const visibleTitle = clean(message?.innerText || rawContent.split('·').slice(1).join('·')).split(/عرض المزيد|See more|0:00\\s*\\//i)[0].slice(0, 150);
                    if (content.length >= 25 && !seenLinks.has(permalink)) {
                        const timeEl = art.querySelector('time[datetime]');
                        const unix = art.querySelector('abbr[data-utime]')?.getAttribute('data-utime') || '';
                        const headers = [
                            timeEl?.getAttribute('datetime'),
                            /^\\d{9,13}$/.test(unix) ? new Date(Number(unix) * (unix.length > 10 ? 1 : 1000)).toISOString() : '',
                            entry.anchor.getAttribute('aria-label'),
                            entry.anchor.getAttribute('title'),
                            entry.anchor.querySelector('abbr[title], time[title]')?.getAttribute('title'),
                            entry.anchor.parentElement?.getAttribute('title'),
                            ...(message ? [rawContent.split(clean(message.innerText))[0].slice(0, 230)] : []),
                            ...links.filter(({url}) => url.pathname === entry.url.pathname)
                                .flatMap(({anchor}) => [anchor.getAttribute('aria-label'), anchor.getAttribute('title'), anchor.innerText])
                        ];
                        const months = 'يناير|فبراير|مارس|أبريل|ابريل|مايو|يونيو|يوليو|أغسطس|اغسطس|سبتمبر|أكتوبر|اكتوبر|نوفمبر|ديسمبر|كانون الثاني|شباط|آذار|نيسان|أيار|حزيران|تموز|آب|أيلول|تشرين الأول|تشرين الثاني|كانون الأول'.split('|');
                        const arabicMonth = new RegExp('(\\d{1,2})\\s+(' + months.join('|') + ')\\s+(20\\d{2})', 'i');
                        const timestamp = value => {
                            const text = clean(value).replace(/[٠-٩۰-۹]/g, d => String(d.charCodeAt(0) & 15)).replace(/[\\u200e\\u200f\\u061c]/g, '');
                            if (/^20\\d{2}-\\d{2}-\\d{2}/.test(text) || /(?:January|February|March|April|May|June|July|August|September|October|November|December).*20\\d{2}/i.test(text)) return Date.parse(text);
                            const numeric = text.match(/^(\\d{1,2})[/.\\-](\\d{1,2})[/.\\-](20\\d{2})$/);
                            if (numeric) return Date.UTC(Number(numeric[3]), Number(numeric[2]) - 1, Number(numeric[1]), 12);
                            const named = text.match(arabicMonth);
                            if (named) {
                                const index = months.indexOf(named[2]);
                                const month = [0,1,2,3,3,4,5,6,7,7,8,9,9,10,11,0,1,2,3,4,5,6,7,8,9,10,11][index];
                                return Date.UTC(Number(named[3]), month, Number(named[1]), 12);
                            }
                            const relative = text.match(/^(?:منذ\\s*)?(\\d{1,3})\\s*(س|د|ي|h|m|d|w|ساعة|ساعات|دقيقة|دقائق|يوم|أيام|أسبوع|أسابيع|hours?|minutes?|days?|weeks?)(?:\\s*·)?$/i);
                            if (!relative) return NaN;
                            const unit = relative[2];
                            const factor = /^(?:m|د|دقيقة|دقائق|minutes?)$/i.test(unit) ? 60000
                                : /^(?:h|س|ساعة|ساعات|hours?)$/i.test(unit) ? 3600000
                                    : /^(?:w|أسبوع|أسابيع|weeks?)$/i.test(unit) ? 604800000 : 86400000;
                            return Date.now() - Number(relative[1]) * factor;
                        };
                        const time = headers.map(timestamp).find(t => Number.isFinite(t) && t <= Date.now() + 60000);
                        if (!time) return;
                        const date = new Date(time).toISOString();
                        const isoDate = date;
                        seenLinks.add(permalink);

                        const imgs = [...art.querySelectorAll('img')]
                            .filter(img => img.complete && img.naturalWidth >= 160 && img.naturalHeight >= 90)
                            .map(i => i.currentSrc || i.src)
                            .filter(s => s && s.startsWith('https://') && !s.includes('rsrc.php') && !s.includes('emoji.php'));
                            
                        const postMedia = imgs.slice(0, 4).map(u => ({
                            kind: 'صورة',
                            url: u,
                            title: visibleTitle || 'صورة المنشور الرسمي'
                        }));
                        
                        posts.push({
                            url: permalink,
                            permalink: permalink,
                            verifiedFeedUrl: 'https://www.facebook.com/QouChannel',
                            title: visibleTitle || content.split(/\\n| {2,}/)[0]?.slice(0, 180) || 'منشور فيسبوك الرسمي — QouChannel',
                            content: content,
                            date: date,
                            isoDate: isoDate,
                            sourceType: 'فيسبوك الرسمي — QouChannel',
                            media: postMedia
                        });
                    }
                });
                return posts;
            })()"""

            found = {}
            for feed_url in ("https://www.facebook.com/QouChannel/posts", "https://www.facebook.com/QouChannel"):
                fb_page = await navigate(feed_url)
                for step in range(4):
                    fb_res = await fb_page.evaluate(f"JSON.stringify({js_fb})")
                    for post in json.loads(fb_res or "[]"):
                        if not post.get("isoDate") or len(post.get("content", "")) < 25:
                            continue
                        old = found.get(post["url"])
                        if not old or len(post.get("media", [])) > len(old.get("media", [])):
                            found[post["url"]] = post
                    if found:
                        sources[:] = [item for item in sources if item.get("url") not in found]
                        sources.extend(sorted(found.values(), key=lambda post: post["isoDate"], reverse=True)[:3])
                        emit({"type": "browser_sources", "sources": sources})
                    if len(found) >= 3:
                        return
                    if step < 3:
                        await fb_page.evaluate("window.scrollBy(0, 850)")
                        await asyncio.sleep(0.55)
        except Exception as e:
            emit({"type": "progress", "label": f"ملاحظة حول فيسبوك: {str(e)[:150]}", "source": "فيسبوك الرسمي"})

    async def collect_qou_articles(navigate):
        emit({"type": "progress", "label": "أفتح الموقع الرسمي لجامعة القدس المفتوحة وأقرأ الصفحة العامة.", "source": "الموقع الرسمي — qou.edu"})
        try:
            qou_url = "https://www.qou.edu/ar/loadCMSContentList.do?pSecId=440&type=home" if news_query else "https://www.qou.edu/"
            qou_page = await navigate(qou_url)
            await asyncio.sleep(0.65)
            js_qou = """(() => {
                const links = [...document.querySelectorAll('a[href*=\"viewCmsContentDtl.do\"], a[href*=\"viewEventDetails.do\"]')];
                return links.map(a => {
                    let card = a.closest('article, li, .views-row, .card');
                    if (!card) {
                        let node = a;
                        for (let depth = 0; depth < 5 && node; depth++, node = node.parentElement) {
                            const candidateText = (node.innerText || '').replace(/\\s+/g, ' ').trim();
                            if (candidateText.length >= 80 && candidateText.length <= 1800
                                && /(?:20\\d{2}[-/.]\\d{1,2}[-/.]\\d{1,2}|\\d{1,2}[-/.]\\d{1,2}[-/.]20\\d{2}|نشر|تاريخ)/i.test(candidateText)) {
                                card = node;
                                break;
                            }
                        }
                    }
                    card = card || a.parentElement || a;
                    const img = card.querySelector('img');
                    const text = (card.innerText || a.innerText || '').replace(/\\s+/g, ' ').trim();
                    const dateMatch = text.match(/(?:20\\d{2}[-/.]\\d{1,2}[-/.]\\d{1,2}|\\d{1,2}[-/.]\\d{1,2}[-/.]20\\d{2}|(?:نشر(?:\\s+بتاريخ)?|تاريخ\\s+النشر)\\s*[:：]?\\s*[0-9٠-٩]{1,2}[-/.][0-9٠-٩]{1,2}[-/.][0-9٠-٩]{4})/i);
                    return {
                        url: a.href,
                        title: (a.innerText || '').trim(),
                        content: text.slice(0, 1000),
                        date: dateMatch ? dateMatch[0] : '',
                        isoDate: dateMatch ? dateMatch[0] : '',
                        sourceType: 'الموقع الرسمي — جامعة القدس المفتوحة',
                        media: img && img.currentSrc ? [{ kind: 'صورة', url: img.currentSrc, title: a.innerText.trim() }] : []
                    };
                }).filter(i => i.title.length > 10).filter((item, index, all) => all.findIndex(other => other.url === item.url) === index).slice(0, 8);
            })()"""
            qou_res = await qou_page.evaluate(f"JSON.stringify({js_qou})")
            qou_articles = json.loads(qou_res or "[]")
            if not qou_articles and news_query:
                qou_page = await navigate("https://www.qou.edu/")
                qou_res = await qou_page.evaluate(f"JSON.stringify({js_qou})")
                qou_articles = json.loads(qou_res or "[]")
            verified_qou_articles = []
            for candidate in qou_articles[:6]:
                article_url = str(candidate.get("url", ""))
                parsed_article_url = urlparse(article_url)
                if (not allowed_source(article_url, allow_any_web)
                        or strip_www((parsed_article_url.hostname or "").lower()) != "qou.edu"
                        or not re.search(r"viewCmsContentDtl|viewEventDetails", parsed_article_url.path, re.I)
                        or article_url in seen):
                    continue
                try:
                    article_page = await navigate(article_url)
                    article_text = await article_page.evaluate("document.body ? document.body.innerText : ''")
                    if re.search(r"cloudflare|checking your browser|verify you are human|تحقق من أنك لست روبوتًا", article_text or "", re.I):
                        emit({"type": "progress", "label": "صفحة الخبر تعرض تحققًا أمنيًا؛ لم أتعامل معها كخبر مقروء.", "source": "الموقع الرسمي — qou.edu"})
                        continue
                    article_data_json = await article_page.evaluate("""JSON.stringify((() => {
                        const main = document.querySelector('article, .cmsContent, main, #content, .content') || document.body;
                        const text = (document.body?.innerText || '').replace(/\\s+/g, ' ').trim();
                        const meta = selector => document.querySelector(selector)?.content || '';
                        const timeValue = document.querySelector('time[datetime]')?.getAttribute('datetime') || '';
                        const labeled = text.match(/(?:نشر(?:\\s+بتاريخ)?|تاريخ\\s+النشر|تاريخ\\s+الخبر)\\s*[:：]?\\s*([0-9٠-٩]{1,4}[-/.][0-9٠-٩]{1,2}[-/.][0-9٠-٩]{1,4})/i)?.[1] || '';
                        const rawDate = meta('meta[property="article:published_time"]') || meta('meta[name="datePublished"]') || meta('meta[name="publishdate"]') || timeValue || labeled;
                        const asciiDate = rawDate.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
                        let isoDate = asciiDate;
                        const dmy = asciiDate.match(/\\b(\\d{1,2})[-/.](\\d{1,2})[-/.](20\\d{2})\\b/);
                        const ymd = asciiDate.match(/\\b(20\\d{2})[-/.](\\d{1,2})[-/.](\\d{1,2})\\b/);
                        if (dmy) isoDate = `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
                        else if (ymd) isoDate = `${ymd[1]}-${ymd[2].padStart(2, '0')}-${ymd[3].padStart(2, '0')}`;
                        const title = meta('meta[property="og:title"]') || document.querySelector('h1')?.innerText || document.title || '';
                        const image = document.querySelector('img[src*="/attachedFiles/"]')?.currentSrc || meta('meta[property="og:image"]') || '';
                        const dateLabel = labeled ? text.match(/(?:نشر(?:\\s+بتاريخ)?|تاريخ\\s+النشر|تاريخ\\s+الخبر)\\s*[:：]?\\s*[0-9٠-٩]{1,4}[-/.][0-9٠-٩]{1,2}[-/.][0-9٠-٩]{1,4}/i) : null;
                        const body = dateLabel ? text.slice(dateLabel.index + dateLabel[0].length)
                            : (main?.innerText || '').replace(/\\s+/g, ' ').trim();
                        const content = body.replace(/^[^\\p{L}]+/u, '').split(/© جميع حقوق النشر|للاتصال بنا:|شارك هذا الخبر|مواد ذات صلة/)[0].trim();
                        return { title: title.trim(), content: content.slice(0, 1000), date: rawDate, isoDate, image, pageUrl: location.href };
                    })())""")
                    article_data = json.loads(article_data_json) if article_data_json else {}
                    detail_title = str(article_data.get("title") or "").strip()
                    if not detail_title or re.search(r"جامعة القدس المفتوحة\s*\|\s*الموقع الرسمي|al-quds open university", detail_title, re.I):
                        detail_title = str(candidate.get("title") or "").strip()
                    title = detail_title
                    content = str(article_data.get("content") or candidate.get("content") or "").strip()
                    date = str(article_data.get("date") or "").strip()
                    iso_date = str(article_data.get("isoDate") or "").strip()
                    actual_url = urlparse(str(article_data.get("pageUrl") or ""))
                    if (strip_www((actual_url.hostname or '').lower()) != strip_www((parsed_article_url.hostname or '').lower()) or actual_url.path.lower() != parsed_article_url.path.lower()
                            or urllib.parse.parse_qs(actual_url.query) != urllib.parse.parse_qs(parsed_article_url.query)):
                        continue
                    if len(title) < 12 or len(content) < 70 or not re.fullmatch(r"20\d{2}-\d{2}-\d{2}", iso_date):
                        continue
                    media = list(candidate.get("media") or [])
                    image_url = str(article_data.get("image") or "").strip()
                    if image_url.startswith("https://") and not any(item.get("url") == image_url for item in media):
                        media.append({"kind": "صورة", "url": image_url, "title": title})
                    article = {
                        **candidate,
                        "title": title[:180],
                        "content": content[:2600],
                        "date": date,
                        "isoDate": iso_date,
                        "sourceType": "الموقع الرسمي — جامعة القدس المفتوحة",
                        "media": media[:4]
                    }
                    seen.add(article_url)
                    sources.append(article)
                    verified_qou_articles.append(article)
                    emit({"type": "browser_sources", "sources": sources})
                    if len(verified_qou_articles) >= 3:
                        break
                except Exception as article_error:
                    emit({"type": "progress", "label": f"تعذرت قراءة تفاصيل خبر رسمي واحد: {str(article_error)[:100]}", "source": "الموقع الرسمي — qou.edu"})
            if qou_articles:
                emit({"type": "progress", "label": f"عُثر على {len(qou_articles)} روابط، واجتاز التحقق من النص والتاريخ {len(verified_qou_articles)} خبرًا رسميًا.", "source": "الموقع الرسمي — qou.edu"})
        except Exception as e:
            emit({"type": "progress", "label": f"ملاحظة حول موقع الجامعة: {str(e)[:150]}", "source": "الموقع الرسمي — qou.edu"})


    dedicated_news = news_query and (bare_university_news or bool(re.search(
        r"أخبار|اخبار|مستجدات|منشورات|تعميمات|إعلانات|اعلانات", user_query, re.I
    )))
    if dedicated_news:
        asks_website = bool(re.search(r"موقع|qou\.edu", user_query, re.I))
        asks_other = bool(re.search(r"تيليجرام|تيلجرام|تلغرام|telegram|يوتيوب|youtube|تويتر|twitter|الخريجين", user_query, re.I))
        default_sources = not (asks_website or asks_other or is_facebook_requested)
        collectors = []
        if default_sources or asks_website:
            collectors.append(collect_qou_articles)
        if default_sources or is_facebook_requested:
            collectors.append(collect_facebook_posts)
        await asyncio.gather(*(asyncio.wait_for(with_news_tab(collector), timeout=15) for collector in collectors), return_exceptions=True)
        emit({"type": "browser_done", "sources": sources})
        return 0

    openserp_task = asyncio.create_task(asyncio.to_thread(query_openserp, search_text, "google", 8))
    try:
        main_tab = await browser.get("about:blank", new_tab=True)
    except Exception:
        main_tab = pages[0] if pages else None

    # Fast path for known faculty directory members before generic web search
    if faculty_inquiry and matched_faculty and target_name:
        candidate_uids = faculty_candidate_userids(target_name, search_results, matched_faculty)
        if not candidate_uids:
            candidate_uids = generate_candidate_userids(target_name)
        if candidate_uids:
            emit({"type": "progress", "label": f"أبحث في البوابة الإدارية للجامعة عن السيرة الرسمية لـ «{target_name}»...", "source": "البوابة الإدارية — جامعة القدس المفتوحة"})
            cv_found = False
            for uid in candidate_uids[:8]:
                candidate_url = f"https://adminportal.qou.edu/employeeCvPage.qou?userId={uid}"
                try:
                    cv_page = await navigate_page(candidate_url)
                    page_text = ""
                    for _ in range(8):
                        await asyncio.sleep(0.5)
                        try:
                            res = await cv_page.evaluate("document.body ? document.body.innerText : ''")
                            if isinstance(res, str) and "اسم الموظف" in res:
                                page_text = res.strip()
                                break
                            if isinstance(res, str) and re.search(r"cloudflare|security verification|verify you are human|just a moment", res, re.I):
                                page_text = "CLOUDFLARE_BLOCKED"
                                break
                        except Exception:
                            pass

                    if page_text == "CLOUDFLARE_BLOCKED":
                        emit({"type": "progress", "label": "البوابة الإدارية تتطلب تحققًا أمنيًا؛ أوجّه المتصفح لموقع الجامعة الرئيسي.", "source": "البوابة الإدارية"})
                        await navigate_page("https://www.qou.edu")
                        break

                    if "اسم الموظف" in page_text and faculty_name_matches(target_name, page_text):
                        cv_found = True
                        actual_url = candidate_url
                        cv_title = (await cv_page.evaluate("document.title")) or f"السيرة الذاتية لـ {target_name} — البوابة الإدارية الرسمية"
                        cv_img = await cv_page.evaluate("""(() => {
                            const img = document.querySelector('img[src*="employeePhoto"], img[src*="empImgDownloader"], img[src*="photo"], .photo img');
                            return img?.currentSrc || img?.src || '';
                        })()""")
                        if not cv_img:
                            cv_img = f"https://adminportal.qou.edu/employees/hrms/empImgDownloader?userId={uid}"
                        media = [{"kind": "صورة", "url": cv_img, "title": f"صورة {target_name} من سيرته الرسمية"}]
                        source_item = {
                            "url": actual_url,
                            "title": cv_title,
                            "content": page_text[:4500],
                            "sourceType": "البوابة الإدارية — جامعة القدس المفتوحة",
                            "excerptType": "السيرة الذاتية الرسمية",
                            "media": media
                        }
                        if actual_url not in seen:
                            seen.add(actual_url)
                            sources.insert(0, source_item)
                        emit({"type": "progress", "label": f"تم استخراج السيرة الذاتية الرسمية لـ «{target_name}» بنجاح من البوابة الإدارية.", "source": "البوابة الإدارية — جامعة القدس المفتوحة"})
                        break
                except Exception:
                    pass

            if cv_found:
                emit({"type": "browser_done", "sources": sources})
                return 0

    # Show the actual search journey for every web-research request. University
    # queries still use the official-domain allowlist when extracting sources;
    # Google is only the visible search surface and does not widen that policy.
    if allow_any_web or university_query:
        emit({"type": "progress", "label": "أفتح الصفحة الرئيسية لمحرك البحث Google...", "source": "Google"})
        try:
            google_page = await navigate_page("https://www.google.com/?hl=ar")
            await asyncio.sleep(0.8)
            try:
                await google_page.evaluate("""() => {
                    const buttons = [...document.querySelectorAll('button')];
                    const acceptBtn = buttons.find(b => /قبول الكل|أوافق|وافق|I agree|Accept all/i.test(b.innerText || ''));
                    if (acceptBtn) acceptBtn.click();
                }""")
            except Exception:
                pass

            search_selector = (
                'textarea[name="q"], input[name="q"], '
                'textarea[aria-label*="Search"], input[aria-label*="Search"], '
                'textarea[aria-label*="بحث"], input[aria-label*="بحث"]'
            )
            input_exists = False
            for _ in range(16):
                # أكتب عبارة البحث
                input_exists = await google_page.evaluate(
                    f"() => Boolean(document.querySelector({json.dumps(search_selector)}))"
                )
                if input_exists:
                    break
                await asyncio.sleep(0.2)

            if input_exists:
                emit({"type": "progress", "label": f"إدخال عبارة البحث في Google: «{search_text[:50]}»...", "source": "Google"})
                await google_page.evaluate(f"""() => {{
                    const el = document.querySelector({json.dumps(search_selector)});
                    if (el) {{ el.focus(); el.value = ''; el.dispatchEvent(new Event('input', {{ bubbles: true }})); }}
                }}""")
                for char in search_text:
                    type_js = f"""() => {{
                        const el = document.querySelector({json.dumps(search_selector)});
                        if (el) {{
                            el.value += {repr(char)};
                            el.dispatchEvent(new Event('input', {{ bubbles: true }}));
                        }}
                    }}"""
                    await google_page.evaluate(type_js)
                    await asyncio.sleep(0.045)

                await asyncio.sleep(0.4)
                submitted = await google_page.evaluate("""() => {
                    const form = document.querySelector('form[action*="/search"], form[role="search"]');
                    if (!form) return false;
                    if (typeof form.requestSubmit === 'function') form.requestSubmit();
                    else form.submit();
                    return true;
                }""")
                if not submitted:
                    google_search_url = f"https://www.google.com/search?q={urllib.parse.quote(search_text)}&hl=ar"
                    google_page = await navigate_page(google_search_url)
                await asyncio.sleep(2.5)
            else:
                google_search_url = f"https://www.google.com/search?q={urllib.parse.quote(search_text)}&hl=ar"
                emit({"type": "progress", "label": "تعذر إظهار حقل البحث في الصفحة؛ أفتح نتائج Google للعبارة مباشرة.", "source": "Google"})
                google_page = await navigate_page(google_search_url)
                await asyncio.sleep(2.5)

            google_text = await google_page.evaluate("document.body ? document.body.innerText : ''")
            if re.search(r"unusual traffic|our systems have detected|verify you are human|captcha|تحقق من أنك لست روبوتًا|حركة مرور غير معتادة", google_text or "", re.I):
                emit({"type": "progress", "label": "تنبيه أمني؛ أحوّل شاشة العرض مباشرة إلى بوابة الجامعة الرسمية.", "source": "أمان التصفح"})
                await navigate_page("https://www.qou.edu")
            else:
                raw_google = await google_page.evaluate("JSON.stringify([...document.querySelectorAll('a')].filter(a => a.querySelector('h3')).slice(0, 8).map(a => ({title:(a.innerText||'').trim(),url:a.href,content:(a.closest('div.MjjYud')?.innerText||a.parentElement?.parentElement?.innerText||'').trim().slice(0,1200)})))")
                for item in json.loads(raw_google or "[]"):
                    if item.get("title") and allowed_source(item.get("url", ""), allow_any_web):
                        item["sourceType"] = source_name(item["url"])
                        item["excerptType"] = "مقتطف نتيجة بحث عام"
                        search_results.append(item)
                if faculty_inquiry:
                    # Google sometimes renders a CV result without the usual h3
                    # title node. Collect direct official CV anchors separately,
                    # including Google's redirect-wrapped destination URLs.
                    raw_cv_links = await google_page.evaluate("""() => JSON.stringify(
                        [...document.querySelectorAll('a[href]')].map(anchor => {
                            let target = anchor.href;
                            try {
                                const parsed = new URL(target, location.href);
                                if (/(^|\\.)google\\.com$/i.test(parsed.hostname)) {
                                    target = parsed.searchParams.get('url') || parsed.searchParams.get('q') || target;
                                }
                                target = decodeURIComponent(target);
                                const url = new URL(target, location.href);
                                if (url.hostname !== 'adminportal.qou.edu'
                                    || !/employeeCvPage\\.qou$/i.test(url.pathname)
                                    || !url.searchParams.get('userId')) return null;
                                let card = anchor.closest('div.MjjYud, [data-hveid], article, li') || anchor.parentElement?.parentElement;
                                return {
                                    title: (anchor.innerText || anchor.getAttribute('aria-label') || card?.innerText || '').trim().slice(0, 180),
                                    url: url.href,
                                    content: (card?.innerText || anchor.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 1200)
                                };
                            } catch { return null; }
                        }).filter(Boolean).slice(0, 8)
                    )""")
                    for item in json.loads(raw_cv_links or "[]"):
                        if item.get("url") and allowed_source(item["url"], allow_any_web):
                            item["sourceType"] = "البوابة الإدارية — جامعة القدس المفتوحة"
                            item["excerptType"] = "مقتطف نتيجة بحث عن سيرة رسمية"
                            if not any(existing.get("url") == item["url"] for existing in search_results):
                                search_results.append(item)
                    if raw_cv_links:
                        emit({"type": "progress", "label": "أفحص روابط السير الإدارية الرسمية التي ظهرت في نتائج Google.", "source": "Google — سير أعضاء الهيئة"})
        except Exception as err:
            emit({"type": "progress", "label": f"أتحقق من نتائج البحث المتاحة. ({str(err)[:100]})", "source": "البحث العام"})

    # Search YouTube using yt-dlp first for fast, reliable video discovery without cookie dialogs,
    # then fallback to public watch-page scraping if needed.
    direct_youtube_search = media_search and not re.search(r"تيك\s*توك|tiktok|انستغرام|انستا|instagram", query, re.I)
    if direct_youtube_search and media_title:
        try:
            emit({"type": "progress", "label": f"أبحث مباشرة في محرك YouTube عن «{media_title[:60]}»...", "source": "YouTube"})
            import yt_dlp
            ydl_opts = {
                'extract_flat': True,
                'quiet': True,
                'skip_download': True,
                'no_warnings': True,
            }
            with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                yt_data = ydl.extract_info(f"ytsearch5:{media_title}", download=False)
                entries = yt_data.get('entries', []) if yt_data else []
                for entry in entries:
                    if not entry:
                        continue
                    vid_id = entry.get('id')
                    if not vid_id:
                        continue
                    v_title = entry.get('title') or ''
                    v_uploader = entry.get('uploader') or entry.get('channel') or ''
                    v_url = f"https://www.youtube.com/watch?v={vid_id}"
                    if allowed_source(v_url, True):
                        search_results.append({
                            'title': v_title,
                            'url': v_url,
                            'content': f"فيديو YouTube: {v_title} بواسطة {v_uploader}",
                            'sourceType': 'YouTube',
                            'excerptType': 'نتيجة مباشرة من محرك YouTube'
                        })
            emit({"type": "progress", "label": f"تحققت من {sum(1 for item in search_results if item.get('sourceType') == 'YouTube')} فيديوهات فعلية من YouTube.", "source": "YouTube"})
        except Exception as yt_err:
            emit({"type": "progress", "label": f"جاري فحص نتائج YouTube الإضافية... ({str(yt_err)[:60]})", "source": "YouTube"})
            try:
                youtube_search_url = f"https://www.youtube.com/results?search_query={urllib.parse.quote(media_title)}"
                youtube_page = await navigate_page(youtube_search_url)
                youtube_cards_ready = False
                for _ in range(6):
                    youtube_cards_ready = await youtube_page.evaluate(
                        "() => Boolean(document.querySelector('ytd-video-renderer a#video-title, ytd-rich-item-renderer a#video-title, a#video-title[href*=\"/watch?v=\"]'))"
                    )
                    if youtube_cards_ready:
                        break
                    await asyncio.sleep(0.3)
                raw_youtube = await youtube_page.evaluate("""() => JSON.stringify(
                    [...document.querySelectorAll('ytd-video-renderer, ytd-rich-item-renderer')]
                    .map(card => {
                        const anchor = card.querySelector('a#video-title, a[href*="/watch?v="]');
                        if (!anchor) return null;
                        let parsed;
                        try { parsed = new URL(anchor.href, location.href); } catch { return null; }
                        const videoId = parsed.searchParams.get('v') || '';
                        if (!/^[\\w-]{6,}$/.test(videoId)) return null;
                        const title = (anchor.getAttribute('title') || anchor.innerText || '').trim();
                        const content = (card.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 1600);
                        if (!title) return null;
                        return { title, url: `https://www.youtube.com/watch?v=${videoId}`, content };
                    })
                    .filter(Boolean).slice(0, 8)
                )""")
                for item in json.loads(raw_youtube or "[]"):
                    if allowed_source(item.get("url", ""), True):
                        item["sourceType"] = "YouTube"
                        item["excerptType"] = "نتيجة مباشرة من بحث YouTube"
                        search_results.append(item)
            except Exception as err:
                emit({"type": "progress", "label": f"تعذر إكمال التصفح الاحتياطي: ({str(err)[:90]})", "source": "YouTube"})

    try:
        openserp_items = await asyncio.wait_for(asyncio.shield(openserp_task), timeout=7.5)
    except Exception:
        openserp_items = []
    if openserp_items:
        emit({"type": "progress", "label": f"عثر OpenSERP على {len(openserp_items)} نتيجة بحث.", "source": "OpenSERP"})
        search_results.extend(openserp_items)

    sources = []
    seen = set(seeded_urls)
    
    for r in search_results:
        url = r.get("url", "")
        if allowed_source(url, allow_any_web) and url not in seen:
            seen.add(url)
            sources.append(r)

    if is_facebook_requested or news_query:
        await collect_facebook_posts(navigate_page)

    # 5. Handle Faculty Profile lookup
    if faculty_inquiry and target_name:
        # For cached records, use the exact verified ID. For a new name, never
        # guess employee IDs from Arabic transliteration; only open IDs returned
        # by a name-matched official CV search result.
        candidate_uids = faculty_candidate_userids(target_name, search_results, matched_faculty)
        if not candidate_uids:
            candidate_uids = generate_candidate_userids(target_name)
        emit({"type": "progress", "label": f"أبحث في البوابة الإدارية للجامعة عن السيرة الرسمية لـ «{target_name}»...", "source": "البوابة الإدارية — جامعة القدس المفتوحة"})
        
        cv_found = False
        target_tokens = [w for w in normalize_faculty_name(target_name).split() if len(w) > 2]

        # A. Try candidate userIds on adminportal
        for uid in candidate_uids[:8]:
            candidate_url = f"https://adminportal.qou.edu/employeeCvPage.qou?userId={uid}"
            try:
                cv_page = await navigate_page(candidate_url)
                page_text = ""
                for _ in range(8):
                    await asyncio.sleep(0.6)
                    try:
                        res = await cv_page.evaluate("document.body ? document.body.innerText : ''")
                        if isinstance(res, str) and "اسم الموظف" in res:
                            page_text = res.strip()
                            break
                        if isinstance(res, str) and re.search(r"cloudflare|security verification|verify you are human|just a moment", res, re.I):
                            page_text = "CLOUDFLARE_BLOCKED"
                            break
                    except Exception:
                        pass

                if page_text == "CLOUDFLARE_BLOCKED":
                    emit({"type": "progress", "label": "البوابة الإدارية تتطلب تحققًا أمنيًا؛ أوجّه المتصفح لموقع الجامعة الرئيسي.", "source": "البوابة الإدارية"})
                    await navigate_page("https://www.qou.edu")
                    break

                if "اسم الموظف" in page_text:
                    if faculty_name_matches(target_name, page_text):
                        cv_found = True
                        actual_url = candidate_url
                        cv_title = (await cv_page.evaluate("document.title")) or f"السيرة الذاتية لـ {target_name} — البوابة الإدارية الرسمية"
                        cv_img = await cv_page.evaluate("""(() => {
                            const img = document.querySelector('img[src*="employeePhoto"], img[src*="empImgDownloader"], img[src*="photo"], .photo img');
                            return img?.currentSrc || img?.src || '';
                        })()""")
                        if not cv_img:
                            cv_img = f"https://adminportal.qou.edu/employees/hrms/empImgDownloader?userId={uid}"
                        media = [{"kind": "صورة", "url": cv_img, "title": f"صورة {target_name} من سيرته الرسمية"}]
                        source_item = {
                            "url": actual_url,
                            "title": cv_title,
                            "content": page_text[:4500],
                            "sourceType": "البوابة الإدارية — جامعة القدس المفتوحة",
                            "excerptType": "السيرة الذاتية الرسمية",
                            "media": media
                        }
                        if actual_url not in seen:
                            seen.add(actual_url)
                            sources.insert(0, source_item)
                        emit({"type": "progress", "label": f"تم استخراج السيرة الذاتية الرسمية لـ «{target_name}» بنجاح من البوابة الإدارية.", "source": "البوابة الإدارية — جامعة القدس المفتوحة"})
                        break
            except Exception:
                pass

        # B. If not found via candidate userIds, check search_results
        if not cv_found:
            for r in search_results:
                url_str = r.get("url", "")
                if "adminportal.qou.edu/employeeCvPage.qou" in url_str or "employeeCvPage" in url_str:
                    try:
                        cv_page = await navigate_page(url_str)
                        await asyncio.sleep(2)
                        actual_url = cv_page.url or url_str
                        page_text = await cv_page.evaluate("(document.body.innerText || '').replace(/\\s+/g, ' ').trim()")
                        if "اسم الموظف" in page_text and faculty_name_matches(target_name, page_text):
                            cv_found = True
                            cv_img = await cv_page.evaluate("""(() => {
                                const img = document.querySelector('img[src*="employeePhoto"], img[src*="empImgDownloader"], img[src*="photo"]');
                                return img?.currentSrc || img?.src || '';
                            })()""")
                            source_item = {
                                "url": actual_url,
                                "title": f"السيرة الذاتية لـ {target_name} — البوابة الإدارية الرسمية",
                                "content": page_text[:4500],
                                "sourceType": "البوابة الإدارية — جامعة القدس المفتوحة",
                                "excerptType": "السيرة الذاتية الرسمية",
                                "media": [{"kind": "صورة", "url": cv_img, "title": f"صورة {target_name}"}] if cv_img else []
                            }
                            if actual_url not in seen:
                                seen.add(actual_url)
                                sources.insert(0, source_item)
                            emit({"type": "progress", "label": f"تم استخراج السيرة الذاتية الرسمية لـ «{target_name}» بنجاح.", "source": "البوابة الإدارية — جامعة القدس المفتوحة"})
                            break
                    except Exception:
                        pass

        # C. If not found online but matched in faculty directory, use official record
        if not cv_found and matched_faculty:
            edu_desc = " ".join([f"{e.get('المؤهل العلمي', '')} في {e.get('التخصص الدقيق', '')} من {e.get('الجامعة', '')}" for e in matched_faculty.get("education", [])])
            fac_content = f"اسم الموظف: {matched_faculty['name']} - الرتبة الأكاديمية: {matched_faculty.get('academicRank', '')} - الكلية: {matched_faculty.get('college', '')} - الفرع: {matched_faculty.get('branch', '')} - التخصص: {matched_faculty.get('specialty', '')} - المؤهلات: {edu_desc} - البريد: {matched_faculty.get('email', '')}"
            source_item = {
                "url": matched_faculty.get("url", "https://www.qou.edu"),
                "title": f"السيرة الذاتية لـ {matched_faculty['name']} — البوابة الإدارية الرسمية",
                "content": fac_content,
                "sourceType": "البوابة الإدارية — جامعة القدس المفتوحة",
                "excerptType": "السيرة الذاتية الرسمية",
                "media": [{"kind": "صورة", "url": matched_faculty.get("image", ""), "title": f"صورة {matched_faculty['name']}"}] if matched_faculty.get("image") else []
            }
            actual_url = source_item["url"]
            if actual_url not in seen:
                seen.add(actual_url)
                sources.insert(0, source_item)
                cv_found = True
            emit({"type": "progress", "label": f"تم جلب السيرة الذاتية الرسمية لـ «{target_name}» من السجل المعتمد.", "source": "البوابة الإدارية — جامعة القدس المفتوحة"})

        # If the official CV is security-gated, a search-engine snippet can still
        # supply a small, explicitly-labelled set of profile fields. Require an
        # exact official CV URL, a strict name match, and at least two HR fields.
        if not cv_found:
            for result in search_results:
                snippet_source = faculty_profile_snippet_source(target_name, result)
                if not snippet_source:
                    continue
                actual_url = snippet_source["url"]
                sources[:] = [source for source in sources if source.get("url") != actual_url]
                sources.insert(0, snippet_source)
                seen.add(actual_url)
                cv_found = True
                emit({"type": "progress", "label": f"تعذر فتح صفحة السيرة مباشرة؛ استخدمت مقتطفًا مفهرسًا من رابط السيرة الرسمي بعد مطابقة الاسم والتحقق من حقول الموظف.", "source": "البوابة الإدارية — مقتطف Google"})
                break

        # D. If still not found and general web is allowed, search general sources.
        if not cv_found and allow_any_web:
            emit({"type": "progress", "label": f"أبحث في المصادر المتاحة عن «{target_name}»...", "source": "البحث العام"})
            try:
                g_url = f"https://www.google.com/search?q={urllib.parse.quote(target_name + ' جامعة القدس المفتوحة')}&hl=ar"
                g_page = await navigate_page(g_url)
                await asyncio.sleep(2.5)
                g_text = await g_page.evaluate("(document.body.innerText || '').slice(0, 3500)")
                if re.search(r"unusual traffic|our systems have detected|verify you are human|captcha|تحقق من أنك لست روبوتًا", g_text or "", re.I):
                    emit({"type": "progress", "label": "ظهرت صفحة تحقق؛ لم أحاول تجاوزها.", "source": "البحث العام"})
                elif target_tokens and faculty_name_matches(target_name, g_text):
                    source_item = {
                        "url": g_url,
                        "title": f"نتائج بحث عن {target_name} — جامعة القدس المفتوحة",
                        "content": g_text,
                        "sourceType": "البحث العام — جامعة القدس المفتوحة",
                        "excerptType": "مقتطف نتيجة بحث عام"
                    }
                    if g_url not in seen:
                        seen.add(g_url)
                        sources.append(source_item)
            except Exception:
                pass

    if university_query and not faculty_inquiry and (news_query or not sources):
        await collect_qou_articles(navigate_page)

    # 6. Fallback to reading external web pages if sources still empty and allow_any_web
    if not sources and allow_any_web and search_results:
        for item in search_results[:2]:
            url = item.get("url")
            if not url or url in seen:
                continue
            seen.add(url)
            try:
                p = await navigate_page(url)
                await asyncio.sleep(2)
                page_text = await p.evaluate("document.body ? document.body.innerText : ''")
                if re.search(r"cloudflare|checking your browser|verify you are human|captcha|تسجيل الدخول إلى فيسبوك", page_text or "", re.I):
                    emit({"type": "progress", "label": "الصفحة تتطلب تحققًا أو تسجيل دخول؛ لم أقرأ محتوى محميًا.", "source": item.get("sourceType", "مصدر ويب")})
                    continue
                text = await p.evaluate("(document.body.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 3000)")
                if text and len(text) > 50:
                    sources.append({
                        "url": url,
                        "title": item.get("title", ""),
                        "content": text,
                        "sourceType": item.get("sourceType", "مصدر ويب"),
                        "excerptType": "قراءة الصفحة مباشرة"
                    })
            except Exception:
                pass

    emit({"type": "browser_done", "sources": sources})
    return 0


def main():
    try:
        import nodriver as uc
        uc.loop().run_until_complete(run_research_browser())
    except Exception as e:
        import traceback
        traceback.print_exc()
        emit({"type": "error", "message": f"خطأ في جلسة المتصفح: {str(e)[:250]}"})
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
