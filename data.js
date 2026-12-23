/* =====================================================================
   data.js — 여기에 실제 게임 데이터(캐릭터, 장비, 몬스터링 옵션)를 채워 넣으세요.
   이 파일만 수정하면 화면에 자동으로 반영됩니다. (index.html, app.js는 건드릴 필요 없음)

   이미지 경로는 이 파일(=사이트 루트) 기준 상대경로입니다.
   예) assets/characters/warrior.png 처럼 폴더를 만들어 넣고 경로만 맞춰주면 됩니다.
   image를 비워두거나 잘못된 경로를 넣으면 "이미지 없음" 플레이스홀더가 대신 표시됩니다.

   CHARACTERS(25명)와 MONSTERS(165마리), EQUIPMENT(장비 세트 21종), RING_OPTIONS(특성 27종)
   전부 이미지 + 이름까지 채워져 있습니다. 그대로 쓰거나, 원하는 값으로 자유롭게 바꿔도 됩니다.
   ===================================================================== */

/* -----------------------------------------------------------
   1) 캐릭터 목록 (25명, 실제 이름 + 이미지로 채워둠)
   각 항목: { id: 고유값(영문/숫자 추천), name: 표시될 이름, image: 이미지 경로 }
   이름을 더 다듬고 싶으면 name 값만 바꾸면 됩니다.
----------------------------------------------------------- */
// User-excluded provisional characters: also reject legacy PNG selections.
const EXCLUDED_CHARACTER_IDS = new Set([]);
const EXCLUDED_CHARACTER_NAMES = new Set([]);
const CHARACTERS = [
  { id: "char_francissummer", name: "프란시스: 서머 다이브!", image: "assets/characters/francissummer.jpg" },
  { id: "char_vernasummer", name: "베르나: 서머 다이브!", image: "assets/characters/vernasummer.jpg" },
  { id: "char_maybell", name: "메이벨", image: "assets/characters/maybell.jpg" },
  { id: "char_nagi", name: "나기", image: "assets/characters/nagi.jpg" },
  { id: "char_angel", name: "엔젤", image: "assets/characters/angel.jpg" },
  { id: "char_bonney", name: "보니", image: "assets/characters/bonney.jpg" },
  { id: "char_esde", name: "에스데", image: "assets/characters/esde.jpg" },
  { id: "char_reina", name: "레이나", image: "assets/characters/reina.jpg" },
  { id: "char_ophelia", name: "오필리아", image: "assets/characters/ophelia.jpg" },
  { id: "char_ellie", name: "엘리", image: "assets/characters/ellie.jpg" },
  { id: "char_sera", name: "세라", image: "assets/characters/sera.jpg" },
  { id: "char_flare", name: "플레아", image: "assets/characters/flare.jpg" },
  { id: "char_benjamin", name: "벤자민", image: "assets/characters/benjamin.jpg" },
  { id: "char_gabi", name: "가비", image: "assets/characters/gabi.jpg" },
  { id: "char_jiwon", name: "지원", image: "assets/characters/jiwon.jpg" },
  { id: "char_leeho", name: "이호", image: "assets/characters/leeho.jpg" },
  { id: "char_sangun", name: "산군", image: "assets/characters/sangun.jpg" },
  { id: "char_narae", name: "나래", image: "assets/characters/narae.jpg" },
  { id: "char_daisy", name: "데이지", image: "assets/characters/daisy.jpg" },
  { id: "char_yeonhwa", name: "연화", image: "assets/characters/yeonhwa.jpg" },
  { id: "char_penny", name: "페니", image: "assets/characters/penny.jpg" },
  { id: "char_mina", name: "미나", image: "assets/characters/mina.jpg" },
  { id: "char_francis", name: "프란시스", image: "assets/characters/francis.jpg" },
  { id: "char_cloud", name: "클라우드", image: "assets/characters/cloud.jpg" },
  { id: "char_verna", name: "베르나", image: "assets/characters/verna.jpg" },
  { id: "char_vivian", name: "비비안", image: "assets/characters/vivian.jpg" },
  { id: "char_bristol1", name: "브리셸", image: "assets/characters/Bristol.jpg" },
   { id: "char_isabella", name: "이자벨라", image: "assets/characters/isabella.jpg" },
];

/* -----------------------------------------------------------
   1-0) 속성 아이콘 (몬길속성리스트.xlsx 기준)
   캐릭터 카드 우측 하단에 표시되는 작은 배지 아이콘입니다.
   새 속성이 추가되면 여기에 항목을 추가하고, 아이콘 파일을
   assets/attributes/ 폴더에 넣은 뒤 icon 경로만 맞춰주면 됩니다.
----------------------------------------------------------- */
const ATTRIBUTES = {
  earth: { label: "땅", icon: "assets/attributes/earth.png" },
  wind: { label: "바람", icon: "assets/attributes/wind.png" },
  lightning: { label: "번개", icon: "assets/attributes/lightning.png" },
  fire: { label: "불", icon: "assets/attributes/fire.png" },
  ice: { label: "얼음", icon: "assets/attributes/ice.png" },
};

/* 캐릭터 이름 -> 속성 키. "프란시스: 서머 다이브!"처럼 스킨이 붙은 이름은
   app.js에서 ":" 앞부분(기본 캐릭터 이름)만 잘라내 이 표를 찾아봅니다.
   그러니 여기에는 기본 이름만 한 번씩 적으면 됩니다. */
const CHARACTER_ATTRIBUTES = {
  "가비": "earth",
  "나기": "wind",
  "나래": "ice",
  "데이지": "earth",
  "레이나": "lightning",
  "메이벨": "lightning",
  "미나": "fire",
  "베르나": "fire",
  "벤자민": "lightning",
  "보니": "wind",
  "브리셸": "earth",
  "산군": "wind",
  "세라": "ice",
  "수르나": "fire",
  "수프란": "earth",
  "에스데": "wind",
  "엔젤": "fire",
  "엘리": "earth",
  "연화": "lightning",
  "오필리아": "ice",
  "이호": "fire",
  "지원": "wind",
  "클라우드": "ice",
  "페니": "lightning",
  "프란시스": "earth",
  "플레아": "fire",
  "비비안": "fire",
   "이자벨라": "ice",
};

/* -----------------------------------------------------------
   1-0-1) 컨텐츠(토벌 / 전설토벌) 목록
   파티 제목 옆 "컨텐츠 설정"에서 고를 수 있는 목록입니다.
   탭을 늘리고 싶으면 CONTENT_TABS에 { key, label }을 추가하고,
   CONTENTS에 같은 key로 배열을 채우면 됩니다.
----------------------------------------------------------- */
const CONTENT_TABS = [
  { key: "raid", label: "토벌" },
  { key: "legend", label: "전설토벌" },
  { key: "elementSanctuary", label: "속성의 성소" },
];

const CONTENTS = {
  raid: [
    { id: "content_raid", name: "토벌", image: null },
    { id: "content_custos", name: "쿠스토스", image: "assets/contents/custos.png" },
    { id: "content_amon", name: "아몬", image: "assets/contents/amon.png" },
    { id: "content_abadan", name: "아바단", image: "assets/contents/abadan.png" },
    { id: "content_dooeoksini", name: "두억시니", image: "assets/contents/dooeoksini.png" },
    { id: "content_hanul", name: "한울", image: "assets/contents/hanul.png" },
    { id: "content_jeokyoung", name: "적영", image: "assets/contents/jeokyoung.png" },
     { id: "content_unknown", name: "언노운", image: "assets/contents/unknown.png" },
  ],
  legend: [
    { id: "content_legend", name: "전설 토벌", image: null },
    { id: "content_reginula", name: "레기눌라", image: "assets/contents/reginula.png" },
    { id: "content_sorin", name: "소린", image: "assets/contents/sorin.png" },
  ],
  elementSanctuary: [
     { id: "content_ele_fire", name: "적염의 제단", image: "assets/contents/ele_fire.png" },
     { id: "content_ele_ice", name: "혹한의 빙원", image: "assets/contents/ele_ice.png" },
     { id: "content_ele_lightn", name: "뇌전의 봉우리", image: "assets/contents/ele_lightn.png" },
     { id: "content_ele_wind", name: "질풍의 회랑", image: "assets/contents/ele_wind.png" },
     { id: "content_ele_earth", name: "대지의 성역", image: "assets/contents/ele_earth.png" },
  ],
};

/* -----------------------------------------------------------
   1-1) 몬스터 목록 (165마리, 실제 이름 + 이미지로 채워둠)
   몬스터링1/2/3 라벨칸을 클릭하면 여기서 몬스터 자체를 고를 수 있습니다.
   (옵션 4칸과는 별개로, "이 링에 어떤 몬스터를 넣을지"를 고르는 용도입니다)
----------------------------------------------------------- */
const MONSTERS = [
  { id: "mons_chopy", name: "쵸피", image: "assets/monsters/chopy.png" },
  { id: "mons_slime", name: "슬라군", image: "assets/monsters/slime.png" },
  { id: "mons_goblin", name: "고블린 훈련병", image: "assets/monsters/goblin.png" },
  { id: "mons_goblinbow", name: "고블린 일병", image: "assets/monsters/goblinbow.png" },
  { id: "mons_goblinshield", name: "고블린 상병", image: "assets/monsters/goblinshield.png" },
  { id: "mons_werewolf", name: "하얀 늑대", image: "assets/monsters/werewolf.png" },
  { id: "mons_chopyking", name: "쵸피맘", image: "assets/monsters/chopyking.png" },
  { id: "mons_slimeking", name: "슬라킹", image: "assets/monsters/slimeking.png" },
  { id: "mons_spoonmuggerfork", name: "포크머거", image: "assets/monsters/spoonmuggerfork.png" },
  { id: "mons_goblinchief", name: "타그락", image: "assets/monsters/goblinchief.png" },
  { id: "mons_werewolfmagic", name: "하얀 서리", image: "assets/monsters/werewolfmagic.png" },
  { id: "mons_haka", name: "하카", image: "assets/monsters/haka.png" },
  { id: "mons_golemblack", name: "쿠스토스", image: "assets/monsters/golemblack.png" },
  { id: "mons_sylphi_mountain", name: "실피", image: "assets/monsters/sylphi_mountain.png" },
  { id: "mons_sylphi_grassland", name: "반피", image: "assets/monsters/sylphi_grassland.png" },
  { id: "mons_sylphispear", name: "풀피", image: "assets/monsters/sylphispear.png" },
  { id: "mons_blackknightagesoldier", name: "수확자", image: "assets/monsters/blackknightagesoldier.png" },
  { id: "mons_blackknightagepriest", name: "벡투스", image: "assets/monsters/blackknightagepriest.png" },
  { id: "mons_orc", name: "오크 전사", image: "assets/monsters/orc.png" },
  { id: "mons_orcaxe", name: "오크 돌격병", image: "assets/monsters/orcaxe.png" },
  { id: "mons_troll", name: "트롤", image: "assets/monsters/troll.png" },
  { id: "mons_wolf", name: "이리", image: "assets/monsters/wolf.png" },
  { id: "mons_chopythrow", name: "쵸푸", image: "assets/monsters/chopythrow.png" },
  { id: "mons_chopypoison", name: "쵸파", image: "assets/monsters/chopypoison.png" },
  { id: "mons_wolfhuge", name: "이리도커", image: "assets/monsters/wolfhuge.png" },
  { id: "mons_minotagrassland", name: "평원 미노타", image: "assets/monsters/minotagrassland.png" },
  { id: "mons_stoneguycrystal", name: "얼음주먹 가이", image: "assets/monsters/stoneguycrystal.png" },
  { id: "mons_gargoyle", name: "가고일", image: "assets/monsters/gargoyle.png" },
  { id: "mons_gargoylegrassland", name: "가고이", image: "assets/monsters/gargoylegrassland.png" },
  { id: "mons_spidergrassland", name: "스파더", image: "assets/monsters/spidergrassland.png" },
  { id: "mons_spiderforest", name: "스포더", image: "assets/monsters/spiderforest.png" },
  { id: "mons_spidermountain", name: "스푸더", image: "assets/monsters/spidermountain.png" },
  { id: "mons_slimeling", name: "슬라링", image: "assets/monsters/slimeling.png" },
  { id: "mons_spadupa", name: "스파두파", image: "assets/monsters/spadupa.png" },
  { id: "mons_minotamountain", name: "산악 미노타", image: "assets/monsters/minotamountain.png" },
  { id: "mons_spoonmugger", name: "스푼머거", image: "assets/monsters/spoonmugger.png" },
  { id: "mons_stoneguy", name: "돌주먹 가이", image: "assets/monsters/stoneguy.png" },
  { id: "mons_avadanblack", name: "아바단", image: "assets/monsters/avadanblack.png" },
  { id: "mons_soranyong", name: "소라뇽", image: "assets/monsters/soranyong.png" },
  { id: "mons_odongseed", name: "오동씨", image: "assets/monsters/odongseed.png" },
  { id: "mons_geuseunsaesmall", name: "꼬마 그슨새", image: "assets/monsters/geuseunsaesmall.png" },
  { id: "mons_geuseunsae", name: "그슨새", image: "assets/monsters/geuseunsae.png" },
  { id: "mons_kkebi", name: "퍽깨비", image: "assets/monsters/kkebi.png" },
  { id: "mons_kkebigreen", name: "팡깨비", image: "assets/monsters/kkebigreen.png" },
  { id: "mons_kimodong", name: "김오동", image: "assets/monsters/kimodong.png" },
  { id: "mons_goblinshieldkkebi", name: "깨비대장", image: "assets/monsters/goblinshieldkkebi.png" },
  { id: "mons_duoxini", name: "두억시니", image: "assets/monsters/duoxini.png" },
  { id: "mons_chopythrowuncle", name: "쵸푸엉클", image: "assets/monsters/chopythrowuncle.png" },
  { id: "mons_hanul", name: "한울", image: "assets/monsters/hanul.png" },
  { id: "mons_slimethunder", name: "슬라릿", image: "assets/monsters/slimethunder.png" },
  { id: "mons_dugi", name: "두지", image: "assets/monsters/dugi.png" },
  { id: "mons_dugi_slingshot", name: "더지", image: "assets/monsters/dugi_slingshot.png" },
  { id: "mons_molly", name: "몰리", image: "assets/monsters/molly.png" },
  { id: "mons_werewolf_magicianlightning", name: "하얀 번개", image: "assets/monsters/werewolf_magicianlightning.png" },
  { id: "mons_chopadaddy", name: "쵸파대디", image: "assets/monsters/chopadaddy.png" },
  { id: "mons_doranyong", name: "도라뇽", image: "assets/monsters/doranyong.png" },
  { id: "mons_doranyongking", name: "왕도라뇽", image: "assets/monsters/doranyongking.png" },
  { id: "mons_trollking", name: "우르가쉬", image: "assets/monsters/trollking.png" },
  { id: "mons_wolfhugescar", name: "스카", image: "assets/monsters/wolfhugescar.png" },
  { id: "mons_soranyongking", name: "왕소라뇽", image: "assets/monsters/soranyongking.png" },
  { id: "mons_amon", name: "아몬", image: "assets/monsters/amon.png" },
  { id: "mons_chopypurple", name: "쵸베리", image: "assets/monsters/chopypurple.png" },
  { id: "mons_chopykingslimeling", name: "리피맘", image: "assets/monsters/chopykingslimeling.png" },
  { id: "mons_slimeblack", name: "까막군", image: "assets/monsters/slimeblack.png" },
  { id: "mons_chopathrowuncle1", name: "쵸파 브로", image: "assets/monsters/chopathrowuncle1.png" },
  { id: "mons_slimered", name: "스칼렛퀸", image: "assets/monsters/slimered.png" },
  { id: "mons_goblinpink", name: "고블린 소위", image: "assets/monsters/goblinpink.png" },
  { id: "mons_goblinchiefwhite", name: "고블린 큰형님", image: "assets/monsters/goblinchiefwhite.png" },
  { id: "mons_hakapurple", name: "달의 그림자에 물든 하카", image: "assets/monsters/hakapurple.png" },
  { id: "mons_moleygold", name: "돈이 너무 좋은 몰리", image: "assets/monsters/moleygold.png" },
  { id: "mons_golemgold", name: "황금향의 파수꾼", image: "assets/monsters/golemgold.png" },
  { id: "mons_chopythrowblue", name: "쵸푸르다", image: "assets/monsters/chopythrowblue.png" },
  { id: "mons_chopypoisonorange", name: "쵸렌지", image: "assets/monsters/chopypoisonorange.png" },
  { id: "mons_whitewolf_hostileblack", name: "검은 늑대", image: "assets/monsters/whitewolf_hostileblack.png" },
  { id: "mons_werewolfmagicianred", name: "붉은 서리", image: "assets/monsters/werewolfmagicianred.png" },
  { id: "mons_slimethunderyellow", name: "골든 슬라릿", image: "assets/monsters/slimethunderyellow.png" },
  { id: "mons_dugigold", name: "금두지", image: "assets/monsters/dugigold.png" },
  { id: "mons_slimeice", name: "슬라꽁", image: "assets/monsters/slimeice.png" },
  { id: "mons_slimefire", name: "슬라불", image: "assets/monsters/slimefire.png" },
  { id: "mons_blackknightagesoldierspear", name: "집행자", image: "assets/monsters/blackknightagesoldierspear.png" },
  { id: "mons_blackknightagemonk", name: "공허 수도사", image: "assets/monsters/blackknightagemonk.png" },
  { id: "mons_soranyongmutation01", name: "소라뿅", image: "assets/monsters/soranyongmutation01.png" },
  { id: "mons_doranyongmutation01", name: "도라뿅", image: "assets/monsters/doranyongmutation01.png" },
  { id: "mons_wolfwhite", name: "알비노울프", image: "assets/monsters/wolfwhite.png" },
  { id: "mons_orcaxepink", name: "핑킹 오크 가이", image: "assets/monsters/orcaxepink.png" },
  { id: "mons_trollblue", name: "나이트롤", image: "assets/monsters/trollblue.png" },
  { id: "mons_blackknightagemonkwhite", name: "수도사의 그림자", image: "assets/monsters/blackknightagemonkwhite.png" },
  { id: "mons_stoneguygold", name: "황금주먹 가이", image: "assets/monsters/stoneguygold.png" },
  { id: "mons_minotaforestwind", name: "미녹타", image: "assets/monsters/minotaforestwind.png" },
  { id: "mons_wolfhugescarwhite", name: "프로스트바이트", image: "assets/monsters/wolfhugescarwhite.png" },
  { id: "mons_goblinenforcer", name: "고리크", image: "assets/monsters/goblinenforcer.png" },
  { id: "mons_slimequeen", name: "슬라퀸", image: "assets/monsters/slimequeen.png" },
  { id: "mons_sylphispearcaptin", name: "풀피대장", image: "assets/monsters/sylphispearcaptin.png" },
  { id: "mons_avadan", name: "아바단의 마나", image: "assets/monsters/avadan.png" },
  { id: "mons_spoonmuggerqueen", name: "챱스틱머거", image: "assets/monsters/spoonmuggerqueen.png" },
  { id: "mons_rabbitbackah", name: "낭인 토낑", image: "assets/monsters/rabbitbackah.png" },
  { id: "mons_hermanturtlebackah", name: "낭인 거북", image: "assets/monsters/hermanturtlebackah.png" },
  { id: "mons_treebackah", name: "나무 요괴", image: "assets/monsters/treebackah.png" },
  { id: "mons_duoxinimiddle", name: "투귀", image: "assets/monsters/duoxinimiddle.png" },
  { id: "mons_duoxinimiddleboss", name: "그늘탈", image: "assets/monsters/duoxinimiddleboss.png" },
  { id: "mons_hermanturtlepojol", name: "거북", image: "assets/monsters/hermanturtlepojol.png" },
  { id: "mons_raccoonpojol", name: "너굴", image: "assets/monsters/raccoonpojol.png" },
  { id: "mons_raccoonbackah", name: "낭인 너굴", image: "assets/monsters/raccoonbackah.png" },
  { id: "mons_amonwhite", name: "아몬의 그림자", image: "assets/monsters/amonwhite.png" },
  { id: "mons_doranyongkinghat", name: "바이쿙", image: "assets/monsters/doranyongkinghat.png" },
  { id: "mons_slimeicegreen", name: "슬라끙", image: "assets/monsters/slimeicegreen.png" },
  { id: "mons_slimequeenred", name: "슬라로열퀸", image: "assets/monsters/slimequeenred.png" },
  { id: "mons_spiderhat", name: "스파디그", image: "assets/monsters/spiderhat.png" },
  { id: "mons_spadupagreen", name: "그파두파", image: "assets/monsters/spadupagreen.png" },
  { id: "mons_gargoylemountain", name: "가고삼", image: "assets/monsters/gargoylemountain.png" },
  { id: "mons_sylphiblack", name: "뱀피", image: "assets/monsters/sylphiblack.png" },
  { id: "mons_sylphispearcaptinblack", name: "뱀피 더 풀문", image: "assets/monsters/sylphispearcaptinblack.png" },
  { id: "mons_rabbitpojol", name: "토낑", image: "assets/monsters/rabbitpojol.png" },
  { id: "mons_meoguri", name: "머구리", image: "assets/monsters/meoguri.png" },
  { id: "mons_meogurired", name: "대구리", image: "assets/monsters/meogurired.png" },
  { id: "mons_nachuchu", name: "나추추", image: "assets/monsters/nachuchu.png" },
  { id: "mons_nasusu", name: "나수수", image: "assets/monsters/nasusu.png" },
  { id: "mons_kimodongswamp", name: "이오동", image: "assets/monsters/kimodongswamp.png" },
  { id: "mons_kimodongmaple", name: "박오동", image: "assets/monsters/kimodongmaple.png" },
  { id: "mons_duoxinimiddlewhite", name: "백귀", image: "assets/monsters/duoxinimiddlewhite.png" },
  { id: "mons_duoxinimiddlebosswhite", name: "잿더미탈", image: "assets/monsters/duoxinimiddlebosswhite.png" },
  { id: "mons_duoxinired", name: "이매망량", image: "assets/monsters/duoxinired.png" },
  { id: "mons_raccoonmask", name: "너굴탈", image: "assets/monsters/raccoonmask.png" },
  { id: "mons_rabbitkkebigreen", name: "가면토낑", image: "assets/monsters/rabbitkkebigreen.png" },
  { id: "mons_hermanturtlesilver", name: "은동", image: "assets/monsters/hermanturtlesilver.png" },
  { id: "mons_geuseunsaesky", name: "성불그슨새", image: "assets/monsters/geuseunsaesky.png" },
  { id: "mons_geuseunsaegreen", name: "덤불그슨새", image: "assets/monsters/geuseunsaegreen.png" },
  { id: "mons_treebackahaxe", name: "패대기", image: "assets/monsters/treebackahaxe.png" },
  { id: "mons_meogurishieldboss", name: "보르보그", image: "assets/monsters/meogurishieldboss.png" },
  { id: "mons_flowerbackah", name: "뒤틀린 뼈오름 꽃", image: "assets/monsters/flowerbackah.png" },
  { id: "mons_flowerbackahmiddle", name: "뒤틀린 피오름 꽃", image: "assets/monsters/flowerbackahmiddle.png" },
  { id: "mons_geuseunsaeblack", name: "검은 그슨새", image: "assets/monsters/geuseunsaeblack.png" },
  { id: "mons_manwollok", name: "만월록", image: "assets/monsters/manwollok.png" },
  { id: "mons_hakabackah", name: "온새", image: "assets/monsters/hakabackah.png" },
  { id: "mons_nachuchukimchi", name: "김추추", image: "assets/monsters/nachuchukimchi.png" },
  { id: "mons_nasusubutter", name: "군수수", image: "assets/monsters/nasusubutter.png" },
  { id: "mons_meogurishieldbossgold", name: "금동", image: "assets/monsters/meogurishieldbossgold.png" },
  { id: "mons_meoguriblue", name: "딱구리", image: "assets/monsters/meoguriblue.png" },
  { id: "mons_hanulwhite", name: "굴각", image: "assets/monsters/hanulwhite.png" },
  { id: "mons_hakabackahblack", name: "잉걸불", image: "assets/monsters/hakabackahblack.png" },
  { id: "mons_manwollokblack", name: "녹정", image: "assets/monsters/manwollokblack.png" },
  { id: "mons_rabbitbackahwhite", name: "표백단 토낑", image: "assets/monsters/rabbitbackahwhite.png" },
  { id: "mons_raccoonbackahwhite", name: "표백단 너굴", image: "assets/monsters/raccoonbackahwhite.png" },
  { id: "mons_flowerbackahmiddleblue", name: "멍든 피오름 꽃", image: "assets/monsters/flowerbackahmiddleblue.png" },
  { id: "mons_hermanlizardbow", name: "도마궁", image: "assets/monsters/hermanlizardbow.png" },
  { id: "mons_hermanlizard", name: "도마린", image: "assets/monsters/hermanlizard.png" },
  { id: "mons_hermanlizardhat", name: "도마경", image: "assets/monsters/hermanlizardhat.png" },
  { id: "mons_hermancrocodile", name: "아고", image: "assets/monsters/hermancrocodile.png" },
  { id: "mons_hermancrocodiledora", name: "아고뇽", image: "assets/monsters/hermancrocodiledora.png" },
  { id: "mons_hermanturtle", name: "철갑부기", image: "assets/monsters/hermanturtle.png" },
  { id: "mons_hermanturtlebrown", name: "거목부기", image: "assets/monsters/hermanturtlebrown.png" },
  { id: "mons_meogurishield", name: "두껍구리", image: "assets/monsters/meogurishield.png" },
  { id: "mons_childghost", name: "소아령", image: "assets/monsters/childghost.png" },
  { id: "mons_childghostsquirrel", name: "다람령", image: "assets/monsters/childghostsquirrel.png" },
  { id: "mons_ghostwind", name: "질풍령", image: "assets/monsters/ghostwind.png" },
  { id: "mons_ghostwindmiddle", name: "천시령", image: "assets/monsters/ghostwindmiddle.png" },
  { id: "mons_ghostwindmiddlered", name: "천시원령", image: "assets/monsters/ghostwindmiddlered.png" },
  { id: "mons_hermanlizardbowred", name: "황멸궁", image: "assets/monsters/hermanlizardbowred.png" },
  { id: "mons_nagimiddle", name: "비아미", image: "assets/monsters/nagimiddle.png" },
  { id: "mons_nagimiddlepink", name: "비화", image: "assets/monsters/nagimiddlepink.png" },
  { id: "mons_snowybeast", name: "설귀호", image: "assets/monsters/snowybeast.png" },
  { id: "mons_snowybeastblack", name: "석괴호", image: "assets/monsters/snowybeastblack.png" },
  { id: "mons_wetlandmaster", name: "적영", image: "assets/monsters/wetlandmaster.png" },
  { id: "mons_wetlandmasterblue", name: "청영", image: "assets/monsters/wetlandmasterblue.png" },
  { id: "mons_knightrabbit_evil", name: "무사 토낑", image: "assets/monsters/knightrabbit_evil.png" },
   { id: "mons_epi7_01", name: "가비지", image: "assets/monsters/epi7_01.png" },
   { id: "mons_epi7_02", name: "그리피", image: "assets/monsters/epi7_02.png" },
   { id: "mons_epi7_03", name: "라그나돈", image: "assets/monsters/epi7_03.png" },
   { id: "mons_epi7_04", name: "레드비", image: "assets/monsters/epi7_04.png" },
{ id: "mons_epi7_05", name: "메크로돈", image: "assets/monsters/epi7_05.png" },
{ id: "mons_epi7_06", name: "비스포모", image: "assets/monsters/epi7_06.png" },
{ id: "mons_epi7_07", name: "비프모", image: "assets/monsters/epi7_07.png" },
{ id: "mons_epi7_08", name: "스크랩 호더", image: "assets/monsters/epi7_08.png" },
{ id: "mons_epi7_09", name: "슬러지", image: "assets/monsters/epi7_09.png" },
{ id: "mons_epi7_10", name: "실비지", image: "assets/monsters/epi7_10.png" },
{ id: "mons_epi7_11", name: "알투스 랩터", image: "assets/monsters/epi7_11.png" },
{ id: "mons_epi7_12", name: "언노운", image: "assets/monsters/epi7_12.png" },
{ id: "mons_epi7_13", name: "에잇비", image: "assets/monsters/epi7_13.png" },
{ id: "mons_epi7_14", name: "오블리비언", image: "assets/monsters/epi7_14.png" },
{ id: "mons_epi7_15", name: "캡큐", image: "assets/monsters/epi7_15.png" },
{ id: "mons_epi7_16", name: "콜로서스", image: "assets/monsters/epi7_16.png" },
{ id: "mons_epi7_17", name: "콜로서스 얼터", image: "assets/monsters/epi7_17.png" },
{ id: "mons_epi7_18", name: "크러셔", image: "assets/monsters/epi7_18.png" },
{ id: "mons_epi7_19", name: "클린 호더", image: "assets/monsters/epi7_19.png" },
{ id: "mons_epi7_20", name: "타이터스", image: "assets/monsters/epi7_20.png" },
{ id: "mons_epi7_21", name: "프로모", image: "assets/monsters/epi7_21.png" },
{ id: "mons_epi7_22", name: "피델리스 랩터", image: "assets/monsters/epi7_22.png" },
{ id: "mons_epi7_23", name: "피어기버", image: "assets/monsters/epi7_23.png" },
{ id: "mons_epi7_24", name: "피어리스", image: "assets/monsters/epi7_24.png" },
{ id: "mons_epi7_25", name: "하큐", image: "assets/monsters/epi7_25.png" },
{ id: "mons_epi7_26", name: "헌터피", image: "assets/monsters/epi7_26.png" },
{ id: "mons_epi7_27", name: "화이트론", image: "assets/monsters/epi7_27.png" },
{ id: "MonNagi", name: "나기", image: "assets/monsters/MonNagi.png" },
];

/* -----------------------------------------------------------
   2) 장비 목록 (부위별로 나뉘어 있음: hat/top/gloves/shoes)
   부위별 목록은 서로 다른 팝업에 뜹니다.
   실제 게임 "세트" 화면 아이콘에서 가져온 장비 세트 21종이 들어있습니다.
   name에는 개별 부위 이름이 아니라 "세트 이름"이 들어있어서, 화면에는
   세트 이름만 표시됩니다 (옵션/능력치 같은 텍스트는 넣지 않았습니다).
   세트마다 실제로 존재하는 부위만 들어있어서 세트별로 개수가 다를 수 있습니다
   (모자+장갑만 있는 세트, 4부위가 다 있는 세트 등).
----------------------------------------------------------- */
const EQUIPMENT = {
  hat: [
    { id: "hat_eternal_frost_heart", name: "영원한 서리의 심장", image: "assets/equipment/EQUIP_HAT_012.webp", grade: 5 },
    { id: "hat_gourmand_realm", name: "식신의 경지", image: "assets/equipment/EQUIP_HAT_013.webp", grade: 5 },
    { id: "hat_ancient_bedrock", name: "태고의 반석", image: "assets/equipment/EQUIP_HAT_010.webp", grade: 5 },
    { id: "hat_towering_might", name: "군림하는 태산의 위엄", image: "assets/equipment/EQUIP_HAT_009.webp", grade: 5 },
    { id: "hat_spirit_king", name: "정령왕", image: "assets/equipment/EQUIP_SET_101_H.webp", grade: 5 },
    { id: "hat_forest_tyrant", name: "숲의 폭군", image: "assets/equipment/EQUIP_SET_009_H.webp", grade: 5 },
    { id: "hat_wolf_star", name: "천랑성", image: "assets/equipment/EQUIP_SET_010_H.webp", grade: 5 },
    { id: "hat_abyss", name: "심연", image: "assets/equipment/EQUIP_SET_103_H.webp", grade: 5 },
    { id: "hat_judge", name: "심판자", image: "assets/equipment/EQUIP_SET_102_H.webp", grade: 5 },
    { id: "hat_gourmet_feast", name: "미식가의 성대한 만찬", image: "assets/equipment/EQUIP_HAT_005.webp", grade: 5 },
    { id: "hat_hanul_roar", name: "한울의 포효", image: "assets/equipment/EQUIP_SET_105_H.webp", grade: 5 },
    { id: "hat_full_moon_night", name: "만월의 밤", image: "assets/equipment/EQUIP_HAT_017.webp", grade: 5 },
    { id: "hat_haneuibaram", name: "하늬바람", image: "assets/equipment/EQUIP_SET_104_H.webp", grade: 5 },
    { id: "hat_ancient_tree", name: "천 년 묵은 고목", image: "assets/equipment/EQUIP_HAT_015.webp", grade: 5 },
    { id: "hat_swamp_lord", name: "습지의 주인", image: "assets/equipment/EQUIP_SET_WETLANDMASTER_H_001.webp", grade: 5 },
     { id: "hats_unknown", name: "이름 없는 자", image: "assets/equipment/EQUIP_SET_UNKNOWN_H_001.webp", grade: 5 },
     { id: "hats_icedes", name: "무자비한 파괴자", image: "assets/equipment/EQUIP_SET_FIDELIS_H_001.webp", grade: 5 },
     { id: "hats_blooming_peach", name: "만개한 도화", image: "assets/equipment/EQUIP_SET_CHEAH_H_001.webp", grade: 5 },
  ],
  top: [
    { id: "top_silent_dismantler", name: "말 없는 해체자", image: "assets/equipment/EQUIP_SET_GARBAGE_C_001.webp", grade: 4 },
    { id: "top_gourmand_realm", name: "식신의 경지", image: "assets/equipment/EQUIP_COAT_011.webp", grade: 5 },
    { id: "top_vanguard_commander", name: "개전의 선봉대장", image: "assets/equipment/EQUIP_COAT_012.webp", grade: 5 },
    { id: "top_towering_might", name: "군림하는 태산의 위엄", image: "assets/equipment/EQUIP_COAT_008.webp", grade: 5 },
    { id: "top_spirit_king", name: "정령왕", image: "assets/equipment/EQUIP_SET_101_C.webp", grade: 5 },
    { id: "top_forest_tyrant", name: "숲의 폭군", image: "assets/equipment/EQUIP_SET_009_C.webp", grade: 5 },
    { id: "top_wolf_star", name: "천랑성", image: "assets/equipment/EQUIP_COAT_04.webp", grade: 5 },
    { id: "top_abyss", name: "심연", image: "assets/equipment/EQUIP_SET_103_C.webp", grade: 5 },
    { id: "top_judge", name: "심판자", image: "assets/equipment/EQUIP_SET_102_C.webp", grade: 5 },
    { id: "top_gourmet_feast", name: "미식가의 성대한 만찬", image: "assets/equipment/EQUIP_COAT_004.webp", grade: 5 },
    { id: "top_hanul_roar", name: "한울의 포효", image: "assets/equipment/EQUIP_SET_105_C.webp", grade: 5 },
    { id: "top_full_moon_night", name: "만월의 밤", image: "assets/equipment/EQUIP_COAT_017.webp", grade: 5 },
    { id: "top_haneuibaram", name: "하늬바람", image: "assets/equipment/EQUIP_SET_104_C.webp", grade: 5 },
    { id: "top_ancient_tree", name: "천 년 묵은 고목", image: "assets/equipment/EQUIP_COAT_015.webp", grade: 5 },
    { id: "top_swamp_lord", name: "습지의 주인", image: "assets/equipment/EQUIP_SET_WETLANDMASTER_C_001.webp", grade: 5 },
     { id: "top_unknown", name: "이름 없는 자", image: "assets/equipment/EQUIP_SET_UNKNOWN_C_001.webp", grade: 5 },
     { id: "top_icedes", name: "무자비한 파괴자", image: "assets/equipment/EQUIP_SET_FIDELIS_C_001.webp", grade: 5 },
  ],
  gloves: [
    { id: "gloves_silent_dismantler", name: "말 없는 해체자", image: "assets/equipment/EQUIP_SET_GARBAGE_G_001.webp", grade: 4 },
    { id: "gloves_eternal_frost_heart", name: "영원한 서리의 심장", image: "assets/equipment/EQUIP_GLOVES_012.webp", grade: 5 },
    { id: "gloves_gourmand_realm", name: "식신의 경지", image: "assets/equipment/EQUIP_GLOVES_013.webp", grade: 5 },
    { id: "gloves_towering_might", name: "군림하는 태산의 위엄", image: "assets/equipment/EQUIP_GLOVES_009.webp", grade: 5 },
    { id: "gloves_spirit_king", name: "정령왕", image: "assets/equipment/EQUIP_SET_101_G.webp", grade: 5 },
    { id: "gloves_forest_tyrant", name: "숲의 폭군", image: "assets/equipment/EQUIP_SET_009_G.webp", grade: 5 },
    { id: "gloves_wolf_star", name: "천랑성", image: "assets/equipment/EQUIP_SET_010_G.webp", grade: 5 },
    { id: "gloves_abyss", name: "심연", image: "assets/equipment/EQUIP_SET_103_G.webp", grade: 5 },
    { id: "gloves_judge", name: "심판자", image: "assets/equipment/EQUIP_SET_102_G.webp", grade: 5 },
    { id: "gloves_abyss_predator", name: "심연의 포식자", image: "assets/equipment/EQUIP_SET_002_G.webp", grade: 5 },
    { id: "gloves_hanul_roar", name: "한울의 포효", image: "assets/equipment/EQUIP_SET_105_G.webp", grade: 5 },
    { id: "gloves_full_moon_night", name: "만월의 밤", image: "assets/equipment/EQUIP_GLOVES_017.webp", grade: 5 },
    { id: "gloves_yeoho_spirit", name: "요호의 투지", image: "assets/equipment/EQUIP_GLOVES_014.webp", grade: 5 },
    { id: "gloves_haneuibaram", name: "하늬바람", image: "assets/equipment/EQUIP_SET_104_G.webp", grade: 5 },
    { id: "gloves_victory_general", name: "개선장군의 예장", image: "assets/equipment/EQUIP_GLOVES_015.webp", grade: 5 },
    { id: "gloves_swamp_lord", name: "습지의 주인", image: "assets/equipment/EQUIP_SET_WETLANDMASTER_G_001.webp", grade: 5 },
     { id: "gloves_unknown", name: "이름 없는 자", image: "assets/equipment/EQUIP_SET_UNKNOWN_G_001.webp", grade: 5 },
     { id: "gloves_icedes", name: "무자비한 파괴자", image: "assets/equipment/EQUIP_SET_FIDELIS_G_001.webp", grade: 5 },
  ],
  shoes: [
    { id: "shoes_vanguard_commander", name: "개전의 선봉대장", image: "assets/equipment/EQUIP_SHOES_011.webp", grade: 5 },
    { id: "shoes_ancient_bedrock", name: "태고의 반석", image: "assets/equipment/EQUIP_SHOES_009.webp", grade: 5 },
    { id: "shoes_gourmand_realm", name: "식신의 경지", image: "assets/equipment/EQUIP_SHOES_010.webp", grade: 5 },
    { id: "shoes_towering_might", name: "군림하는 태산의 위엄", image: "assets/equipment/EQUIP_SHOES_008.webp", grade: 5 },
    { id: "shoes_spirit_king", name: "정령왕", image: "assets/equipment/EQUIP_SET_101_S.webp", grade: 5 },
    { id: "shoes_forest_tyrant", name: "숲의 폭군", image: "assets/equipment/EQUIP_SET_009_S.webp", grade: 5 },
    { id: "shoes_wolf_star", name: "천랑성", image: "assets/equipment/EQUIP_SET_010_S.webp", grade: 5 },
    { id: "shoes_abyss", name: "심연", image: "assets/equipment/EQUIP_SET_103_S.webp", grade: 5 },
    { id: "shoes_judge", name: "심판자", image: "assets/equipment/EQUIP_SET_102_S.webp", grade: 5 },
    { id: "shoes_abyss_predator", name: "심연의 포식자", image: "assets/equipment/EQUIP_SET_002_S.webp", grade: 5 },
    { id: "shoes_hanul_roar", name: "한울의 포효", image: "assets/equipment/EQUIP_SET_105_S.webp", grade: 5 },
    { id: "shoes_full_moon_night", name: "만월의 밤", image: "assets/equipment/EQUIP_SHOES_017.webp", grade: 5 },
    { id: "shoes_yeoho_spirit", name: "요호의 투지", image: "assets/equipment/EQUIP_SHOES_03.webp", grade: 5 },
    { id: "shoes_haneuibaram", name: "하늬바람", image: "assets/equipment/EQUIP_SET_104_S.webp", grade: 5 },
    { id: "shoes_victory_general", name: "개선장군의 예장", image: "assets/equipment/EQUIP_SHOES_013.webp", grade: 5 },
    { id: "shoes_swamp_lord", name: "습지의 주인", image: "assets/equipment/EQUIP_SET_WETLANDMASTER_S_001.webp", grade: 5 },
    { id: "shoes_blooming_peach", name: "만개한 도화", image: "assets/equipment/EQUIP_SET_CHEAH_S_001.webp", grade: 5 },
     { id: "shoes_unknown", name: "이름 없는 자", image: "assets/equipment/EQUIP_SET_UNKNOWN_S_001.webp", grade: 5 },
     { id: "shoes_icedes", name: "무자비한 파괴자", image: "assets/equipment/EQUIP_SET_FIDELIS_S_001.webp", grade: 5 },
  ],
};

/* -----------------------------------------------------------
   장비 부위 이름표(라벨)입니다. 화면에 그대로 표시됩니다.
----------------------------------------------------------- */
const EQUIPMENT_LABELS = {
  hat: "장비 모자",
  top: "장비 상의",
  gloves: "장비 장갑",
  shoes: "장비 신발",
};

/* -----------------------------------------------------------
   3) 몬스터링 옵션 목록 (게임 내 "필터 > 특성" 목록 기준)
   몬스터링1 / 몬스터링2 / 몬스터링3 이 전부 같은 옵션 풀(TRAIT_OPTIONS)을
   공유하도록 되어 있습니다. 옵션 목록 자체를 바꾸고 싶으면
   TRAIT_OPTIONS 배열만 수정하면 세 링 전부에 반영됩니다.
   (링마다 다른 옵션 풀을 쓰고 싶으면 ring1/ring2/ring3 각각에
   별도 배열을 넣으면 됩니다.)
----------------------------------------------------------- */
const TRAIT_OPTIONS = [
  { id: "trait_atk", name: "공격력" },
  { id: "trait_def", name: "방어력" },
  { id: "trait_hp", name: "체력" },
  { id: "trait_crit_rate", name: "치명타 확률" },
  { id: "trait_crit_dmg", name: "치명타 피해" },
  { id: "trait_support_dmg", name: "지원 피해 증가" },
  { id: "trait_suppress_dmg", name: "제압 피해 증가" },
  { id: "trait_brawl_dmg", name: "난전 피해 증가" },
  { id: "trait_incap_dmg", name: "무력화 피해 증가" },
  { id: "trait_normal_monster_dmg", name: "일반 몬스터 피해 증가" },
  { id: "trait_boss_monster_dmg", name: "보스 몬스터 피해 증가" },
  { id: "trait_skill_cd", name: "특수 스킬 재사용 대기시간 감소" },
  { id: "trait_weak_dmg", name: "약점 속성 피해 증가" },
  { id: "trait_physical_dmg", name: "물리 속성 피해 증가" },
  { id: "trait_fire_dmg", name: "불 속성 피해 증가" },
  { id: "trait_ice_dmg", name: "얼음 속성 피해 증가" },
  { id: "trait_wind_dmg", name: "바람 속성 피해 증가" },
  { id: "trait_lightning_dmg", name: "번개 속성 피해 증가" },
  { id: "trait_earth_dmg", name: "땅 속성 피해 증가" },
  { id: "trait_physical_res", name: "물리 속성 저항" },
  { id: "trait_fire_res", name: "불 속성 저항" },
  { id: "trait_ice_res", name: "얼음 속성 저항" },
  { id: "trait_wind_res", name: "바람 속성 저항" },
  { id: "trait_lightning_res", name: "번개 속성 저항" },
  { id: "trait_earth_res", name: "땅 속성 저항" },
  { id: "trait_water_res", name: "물 속성 저항" },
  { id: "trait_dark_res", name: "암흑 속성 저항" },
];

const RING_OPTIONS = {
  ring1: TRAIT_OPTIONS,
  ring2: TRAIT_OPTIONS,
  ring3: TRAIT_OPTIONS,
};

/* 몬스터링 라벨(화면에 표시되는 이름) */
const RING_LABELS = {
  ring1: "몬스터링1",
  ring2: "몬스터링2",
  ring3: "몬스터링3",
};

/* -----------------------------------------------------------
   "링크체인" 배지를 표시할 링(ring key)입니다.
   여기 적힌 링에는 라벨 옆에 작은 "링크체인" 배지가 붙습니다.
----------------------------------------------------------- */
const LINK_CHAIN_RING = "ring1";

/* -----------------------------------------------------------
   3-1) 아티팩트 목록 (몬링 공식 아티팩트 도감 기준, 40종)
   캐릭터 카드 우측 하단의 동그란 "아티팩트" 버튼을 누르면 여기 목록이
   팝업으로 뜨고, 고르면 그 캐릭터의 아티팩트로 저장됩니다.
   새 아티팩트가 추가되면 이미지 파일을 assets/artifacts/ 폴더에 넣고
   여기에 항목만 추가하면 됩니다(다른 코드는 안 건드려도 됩니다).
----------------------------------------------------------- */
const ARTIFACTS = [
  { id: "artifact_1100001", name: "파도치는 신념", image: "assets/artifacts/ArtifactBrawler3A.png" },
  { id: "artifact_1100002", name: "광기 어린 투쟁", image: "assets/artifacts/ArtifactBrawler5A.png" },
  { id: "artifact_1100004", name: "심장을 꿰뚫는 칼날", image: "assets/artifacts/ArtifactSlayer3A.png" },
  { id: "artifact_1100005", name: "살의를 머금은 어둠", image: "assets/artifacts/ArtifactSlayer4A.png" },
  { id: "artifact_1100007", name: "잠식하는 균열", image: "assets/artifacts/ArtifactDestroyer3A.png" },
  { id: "artifact_1100008", name: "지축을 흔드는 격진", image: "assets/artifacts/ArtifactDestroyer4A.png" },
  { id: "artifact_1100010", name: "온빛을 품은 날개", image: "assets/artifacts/ArtifactSupport3A.png" },
  { id: "artifact_1100011", name: "생명의 두리별", image: "assets/artifacts/ArtifactSupport5A.png" },
  { id: "artifact_1100013", name: "피 흘리는 투쟁", image: "assets/artifacts/ArtifactBrawler4A.png" },
  { id: "artifact_1100014", name: "지혜의 두리별", image: "assets/artifacts/ArtifactSupport4A.png" },
  { id: "artifact_1100015", name: "수호의 두리별", image: "assets/artifacts/ArtifactSupport4A.png" },
  { id: "artifact_1100020", name: "심판을 내리는 서릿발", image: "assets/artifacts/ArtifactOphelia.png" },
  { id: "artifact_1100022", name: "바람이 서린 빗자루", image: "assets/artifacts/ArtifactEsde.png" },
  { id: "artifact_1100023", name: "화염의 구미호", image: "assets/artifacts/ArtifactMina.png" },
  { id: "artifact_1100024", name: "넘쳐 흐르는 사랑", image: "assets/artifacts/ArtifactFrancis.png" },
  { id: "artifact_1100025", name: "올곧은 불의 검", image: "assets/artifacts/ArtifactVerna.png" },
  { id: "artifact_1100026", name: "굴복하지 않는 기사도", image: "assets/artifacts/ArtifactReina.png" },
  { id: "artifact_1100027", name: "계산된 손익", image: "assets/artifacts/ArtifactPenny.png" },
  { id: "artifact_1100028", name: "숲을 가득 품은 꽃 향기", image: "assets/artifacts/ArtifactDaisy.png" },
  { id: "artifact_1100029", name: "대자연의 벗", image: "assets/artifacts/ArtifactSangun.png" },
  { id: "artifact_1100030", name: "꿈을 꾸는 모험가", image: "assets/artifacts/ArtifactCloud.png" },
  { id: "artifact_1100031", name: "타오르는 용의 숨결", image: "assets/artifacts/ArtifactFlare.png" },
  { id: "artifact_1100032", name: "마음을 움직이는 선율", image: "assets/artifacts/ArtifactJiwon.png" },
  { id: "artifact_1100033", name: "범사냥꾼의 마음가짐", image: "assets/artifacts/ArtifactLeeho.png" },
  { id: "artifact_1100034", name: "그림자 연꽃", image: "assets/artifacts/ArtifactYeonhwa.png" },
  { id: "artifact_1100035", name: "도깨비를 이끄는 자", image: "assets/artifacts/ArtifactGabi.png" },
  { id: "artifact_1100036", name: "초원을 수놓은 이슬", image: "assets/artifacts/ArtifactNarae.png" },
  { id: "artifact_1100037", name: "혈당 스파이크", image: "assets/artifacts/ArtifactEllie.png" },
  { id: "artifact_1100038", name: "군악대의 이레귤러", image: "assets/artifacts/ArtifactBonney.png" },
  { id: "artifact_1100039", name: "미래를 여는 열쇠", image: "assets/artifacts/ArtifactSera.png" },
  { id: "artifact_1100040", name: "교룡의 백린", image: "assets/artifacts/ArtifactNagi.png" },
  { id: "artifact_1100041", name: "매의 비상", image: "assets/artifacts/ArtifactBenjamin.png" },
  { id: "artifact_1100042", name: "타락한 고귀", image: "assets/artifacts/ArtifactAngel.png" },
  { id: "artifact_1100043", name: "숨결을 삼키는 어둠", image: "assets/artifacts/ArtifactSlayer5A.png" },
  { id: "artifact_1100044", name: "천둥을 부르는 격진", image: "assets/artifacts/ArtifactDestroyer5A.png" },
  { id: "artifact_1100046", name: "권선멸악", image: "assets/artifacts/ArtifactMaybell.png" },
  { id: "artifact_1100049", name: "정의를 꿈꾸는 불꽃", image: "assets/artifacts/ArtifactVernaSummer.png" },
  { id: "artifact_1100050", name: "사랑으로 물드는 여름날", image: "assets/artifacts/ArtifactFrancisSummer.png" },
  { id: "artifact_1100051", name: "영원의 피날레", image: "assets/artifacts/ArtifactVivian.png" },
  { id: "artifact_1199001", name: "갈구하는 괴물", image: "assets/artifacts/ArtifactBrisshell.png" },
  { id: "artifact_isabella", name: "안정된 초전도체", image: "assets/artifacts/ArtifactIsabella.png" },
];

/* -----------------------------------------------------------
   3-2) 전설 몬스터링 목록
   캐릭터 카드의 "전설 몬스터링" 버튼을 누르면 여기 목록이 팝업으로 뜨고,
   고르면 그 캐릭터의 전설 몬스터링으로 저장됩니다. 몬스터링1~3과 달리
   옵션 4칸 없이 몬스터만 고르는 단순한 슬롯입니다.
   새 전설 몬스터가 추가되면 이미지 파일을 assets/legend_monsters/
   폴더에 넣고 여기에 항목만 추가하면 됩니다(다른 코드는 안 건드려도 됩니다).
----------------------------------------------------------- */
const LEGEND_MONSTERS = [
  { id: "legendmons_001", name: "레기눌라", image: "assets/legend_monsters/legendmonster_001.png" },
  { id: "legendmons_002", name: "소린", image: "assets/legend_monsters/legendmonster_002sorin.png" },
];

/* -----------------------------------------------------------
   4) 슬롯 개수 (기본 3개). 늘리고 싶으면 이 숫자만 바꾸면 됩니다.
----------------------------------------------------------- */
const SLOT_COUNT = 3;

const LEGEND_ONLY_MONSTER_IDS = new Set(['monster_game_1201725','monster_game_1202035',...LEGEND_MONSTERS.map(x=>x.id)]);
// Shared catalog additions for PNG interoperability.
for(const [key,list] of Object.entries({characters:CHARACTERS,monsters:MONSTERS,artifacts:ARTIFACTS,legends:LEGEND_MONSTERS}))for(const item of {"characters": [{"id": "char_game_102501", "name": "클로에", "image": "assets/characters/chloe.webp"}, {"id": "char_game_104201", "name": "매드", "image": "assets/characters/mad.webp"}, {"id": "char_game_104301", "name": "루", "image": "assets/characters/roo.webp"}], "artifacts": [{"id": "artifact_1100047", "name": "격돌하는 폭주 열차", "image": "assets/artifacts/ArtifactChloe.png"}], "monsters": [{"id": "monster_game_1201725", "name": "레기눌라", "image": "assets/extracted/MonsterlingReginula2.png"}, {"id": "monster_game_1201735", "name": "쵸피: 서머 다이브!", "image": "assets/extracted/MonsterlingChopySummer.png"}, {"id": "monster_game_1201745", "name": "슬라군: 서머 다이브!", "image": "assets/extracted/MonsterlingSlimeSummer.png"}, {"id": "monster_game_1201755", "name": "소라뇽: 서머 다이브!", "image": "assets/extracted/MonsterlingSoranyongSummer.png"}, {"id": "monster_game_1202035", "name": "소린", "image": "assets/extracted/MonsterlingSorin.png"}], "legends": []}[key]||[])if(!(key==='characters'&&(EXCLUDED_CHARACTER_IDS.has(item.id)||EXCLUDED_CHARACTER_NAMES.has(item.name)))&&!(key==='monsters'&&(LEGEND_ONLY_MONSTER_IDS.has(item.id)||LEGEND_MONSTERS.some(x=>x.name===item.name)))&&!list.some(x=>x.id===item.id))list.push(item);

// Verified against ITEM_CUBE.ITEM_TYPE_VALUE; only existing public selections are linked.
const ARTIFACT_RECOMMENDATIONS = Object.freeze({"char_game_104401":["artifact_1100054"],"char_game_104301":["artifact_1100053"],"char_game_104201":["artifact_1100052"],"char_game_102501":["artifact_1100047"],"char_ophelia":["artifact_1100020"],"char_esde":["artifact_1100022"],"char_mina":["artifact_1100023"],"char_francis":["artifact_1100024"],"char_verna":["artifact_1100025"],"char_reina":["artifact_1100026"],"char_penny":["artifact_1100027"],"char_daisy":["artifact_1100028"],"char_sangun":["artifact_1100029"],"char_cloud":["artifact_1100030"],"char_flare":["artifact_1100031"],"char_jiwon":["artifact_1100032"],"char_leeho":["artifact_1100033"],"char_yeonhwa":["artifact_1100034"],"char_gabi":["artifact_1100035"],"char_narae":["artifact_1100036"],"char_ellie":["artifact_1100037"],"char_bonney":["artifact_1100038"],"char_sera":["artifact_1100039"],"char_nagi":["artifact_1100040"],"char_benjamin":["artifact_1100041"],"char_angel":["artifact_1100042"],"char_maybell":["artifact_1100046"],"char_vernasummer":["artifact_1100049"],"char_francissummer":["artifact_1100050"],"char_vivian":["artifact_1100051"],"char_bristol1":["artifact_1199001"],"char_isabella":["artifact_isabella"]});
const SUPPORT_ARTIFACT_CHARACTERS = new Set(["char_francissummer","char_bonney","char_jiwon","char_narae","char_daisy","char_francis","char_vivian"]);
function artifactPickerItems(characterId){const ids=[...(ARTIFACT_RECOMMENDATIONS[characterId]||[])];if(SUPPORT_ARTIFACT_CHARACTERS.has(characterId)&&!ids.includes('artifact_1100032'))ids.push('artifact_1100032');const rank=id=>{const i=ids.indexOf(id);return i<0?Infinity:i;};return ARTIFACTS.map(item=>({...item,recommended:ids.includes(item.id)})).sort((a,b)=>rank(a.id)-rank(b.id));}

/* User-authorized 2026-11-11 MAD signature and equipment. */
ARTIFACTS.push({"id":"artifact_1100052","name":"통제 불능의 폭파광","image":"assets/artifacts/ArtifactMAD.png"});
EQUIPMENT.hat.push({"id":"hat_scrap_lord","name":"고철 군주","image":"assets/equipment/EQUIP_SET_SCRAPHOARDER_H_001-20261111.webp","grade":5});
EQUIPMENT.shoes.push({"id":"shoes_scrap_lord","name":"고철 군주","image":"assets/equipment/EQUIP_SET_SCRAPHOARDER_S_001-20261111.webp","grade":5});
EQUIPMENT.top.push({"id":"top_iron_executor","name":"철혈 집행자","image":"assets/equipment/EQUIP_SET_GARBAGE_C_001-20261111.webp","grade":5});
EQUIPMENT.gloves.push({"id":"gloves_iron_executor","name":"철혈 집행자","image":"assets/equipment/EQUIP_SET_GARBAGE_G_001-20261111.webp","grade":5});

// Local release candidate: Roo deployment awaits server-open confirmation.
ARTIFACTS.push({id:"artifact_1100053",name:"글리치 블레이드",image:"assets/artifacts/ArtifactRoo.png"});

CHARACTERS.push({id:"char_game_104401",name:"데이지: 블루밍 윈터",image:"assets/characters/daisyholiday.webp"});
ARTIFACTS.push({id:"artifact_1100054",name:"겨울나기",image:"assets/artifacts/ArtifactDaisyHoliday.png"});

ARTIFACTS.push({"id":"artifact_1100056","name":"작열하는 선봉","image":"assets/extracted/ArtifactBrawler5B.png"});
ARTIFACTS.push({"id":"artifact_1100057","name":"성벽 분쇄자","image":"assets/extracted/ArtifactDestroyer5B.png"});
ARTIFACTS.push({"id":"artifact_1100058","name":"숨결을 끊는 비수","image":"assets/extracted/ArtifactSlayer5B.png"});
ARTIFACTS.push({"id":"artifact_1100059","name":"동트는 샛별","image":"assets/extracted/ArtifactSupport5B.png"});
MONSTERS.push({"id":"monster_game_1202055","name":"홀리 빅 브로","image":"assets/extracted/MonsterlingGoblinChiefHoliday.png"});
MONSTERS.push({"id":"monster_game_1202065","name":"홀리 몰리","image":"assets/extracted/MonsterlingMoleyHoliday.png"});
