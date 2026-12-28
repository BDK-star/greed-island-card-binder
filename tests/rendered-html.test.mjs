import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import { cards, CARDS_PER_PAGE, firstSpellPage, firstGeneralPage, pageCount, lookup, searchCards, spellTags } from "../app/catalog.mjs";

const root = new URL("../", import.meta.url);

test("contains a complete multilingual card index", async () => {
  const data = JSON.parse(await readFile(new URL("app/card-data.json", root), "utf8"));
  assert.equal(data.length, 100);
  assert.equal(data[0].number, "000");
  assert.equal(data[99].number, "099");
  for (const card of data) {
    assert.match(card.number, /^\d{3}$/);
    for (const language of ["zh", "ja", "en"]) {
      assert.ok(card[language].name.length > 0, `${card.number} missing ${language} name`);
      assert.ok(card[language].effect.length > 0, `${card.number} missing ${language} effect`);
    }
  }
});

test("covers all scan panels and avoids English fallbacks on Japanese cards", async () => {
  const panels = JSON.parse(await readFile(new URL("app/scan-insets.json", root), "utf8"));
  for (const card of cards.slice(0, 100)) {
    for (const lang of ["zh", "ja"]) {
      const edges = panels[lang][card.number].split(" ").map(parseFloat);
      assert.equal(edges.length, 4);
      assert.ok(edges[0] >= 57 && edges[0] <= 61);
      assert.ok(edges.slice(1).every(edge => edge >= 6 && edge <= 13));
    }
    assert.notEqual(card.ja.effect, card.en.effect);
    assert.doesNotMatch(card.zh.effect, /FOR|亻|閥OT/);
  }
});

test("keeps reviewed Chinese OCR corrections", async () => {
  const data = JSON.parse(await readFile(new URL("app/card-data.json", root), "utf8"));
  const expectedNames = {
    "010": "黄金指南",
    "011": "黄金天平",
    "012": "黄金辞典",
    "022": "机老虎",
    "023": "即兴故事书",
    "026": "七个小矮人",
    "037": "初出茅庐的运动员",
    "038": "初出茅庐的艺术家",
    "039": "初出茅庐的政治家",
    "040": "初出茅庐的音乐家",
    "041": "初出茅庐的飞行员",
    "043": "初出茅庐的赌徒",
    "046": "金粉少女",
    "049": "掌心人鱼",
    "053": "白色甲虫王",
    "059": "即时外语学校",
    "060": "久违的交货",
    "061": "投币检查舱",
    "066": "女巫的瘦身药",
    "070": "疯狂科学家的增肌药",
    "071": "疯狂科学家的费洛蒙",
    "072": "疯狂科学家的整形面具",
    "076": "流浪的红宝石",
    "080": "悬浮石",
    "086": "挫折之弓",
    "091": "模型王",
  };

  for (const [number, expectedName] of Object.entries(expectedNames)) {
    const card = data.find((item) => item.number === number);
    assert.equal(card?.zh.name, expectedName, `${number} has an incorrect Chinese name`);
    assert.doesNotMatch(card?.zh.effect ?? "", /^[A-Za-z]/, `${number} has an English Chinese-description`);
  }
  assert.doesNotMatch(data.find((item) => item.number === "066").zh.name, /^66/);
  assert.equal(data.find((item) => item.number === "080").zh.name, "悬浮石");
  for (const number of ["010", "011", "012", "046"]) {
    const text = JSON.stringify(data.find((item) => item.number === number).zh);
    assert.doesNotMatch(text, /黄全|全粉|全光/, `${number} still contains OCR substitutions for 金`);
  }
});

test("contains 100 full images and 100 thumbnails for each language", async () => {
  for (const language of ["zh", "ja", "en"]) {
    const full = await readdir(new URL(`public/cards/${language}/`, root));
    const thumbs = await readdir(new URL(`public/thumbs/${language}/`, root));
    assert.equal(full.length, 100);
    assert.equal(thumbs.length, 100);
    assert.equal(full[0], "000.webp");
    assert.equal(full[99], "099.webp");
  }
});

test("inserts the 40 consecutive spells between specified and general cards", async () => {
  assert.equal(firstSpellPage, 10);
  assert.equal(firstGeneralPage, 14);
  assert.deepEqual(cards.slice(99, 101).map(c => c.number), ["099", "1001"]);
  assert.deepEqual(cards.slice(139, 141).map(c => c.number), ["1040", "100"]);
  const files = [];
  for (let i = 0; i < 40; i++) {
    const card = cards[100 + i];
    assert.equal(card.number, String(1001 + i));
    assert.match(card.rank, /^[A-GS]$/);
    assert.ok(Number(card.limit) > 0);
    for (const lang of ["zh", "ja", "en"]) {
      assert.ok(card[lang].name && card[lang].effect);
      const tags = spellTags(card, lang);
      assert.ok(tags.length >= 2 && tags.every(Boolean));
    }
    files.push(card.number + ".webp");
  }
  for (const kind of ["cards", "thumbs"]) {
    assert.deepEqual((await readdir(new URL("public/" + kind + "/spells/", root))).sort(), files);
  }
  for (const term of ["通信", "交信", "Contact", "结束通话"]) {
    assert.ok(searchCards(term).some(card => card.number === "1040"));
  }
  assert.equal(searchCards("同行")[0].number, "1039");
  assert.ok(searchCards("防御咒语").some(card => card.number === "1003"));
});

test("keeps five general pages and looks up sparse card numbers", async () => {
  assert.equal(CARDS_PER_PAGE, 10);
  assert.equal(pageCount, 19);
  assert.equal(cards.length, 184);
  assert.equal(lookup("7"), 7);
  assert.equal(lookup("099"), 99);
  assert.equal(lookup("100"), 140);
  assert.equal(lookup("110"), 143);
  assert.equal(lookup("103"), -1);
  assert.equal(lookup("1001"), 100);
  assert.equal(lookup("1041"), -1);
  assert.equal(lookup("25008"), 183);
  assert.equal(lookup("10338"), lookup("10388"));
  const files = [];
  for (const [index, card] of cards.entries()) {
    assert.equal(lookup(card.number), index);
    if (index < 140) continue;
    if (index > 140) assert.ok(Number(card.number) > Number(cards[index - 1].number));
    for (const lang of ["zh", "ja", "en"]) {
      assert.ok(card[lang].name && card[lang].effect);
    }
    files.push(card.number + ".webp");
  }
  for (const kind of ["cards", "thumbs"]) {
    assert.deepEqual((await readdir(new URL("public/" + kind + "/general/", root))).sort(), files.sort());
  }
});

test("searches across pocket types and languages, ranking exact ids first", () => {
  for (const term of ["泡泡马", "バブルホース", "bubble horse", "白泡"]) {
    assert.equal(searchCards(term)[0].number, "585");
  }
  assert.equal(searchCards("100")[0].number, "100");
  assert.equal(searchCards("10338")[0].number, "10388");
  assert.equal(searchCards("黄金指南")[0].number, "010");
});

test("ships the requested binder interactions", async () => {
  const page = await readFile(new URL("app/page.tsx", root), "utf8");
  assert.match(page, /pocket-tabs/);
  assert.match(page, /finishBookSwipe/);
  assert.match(page, /finishCardSwipe/);
  assert.match(page, /jumpToCard/);
  assert.match(page, /searchResults/);
  assert.match(page, /language-switch/);
  assert.doesNotMatch(page, /shareSite|navigator\.share|share-button/);
  assert.doesNotMatch(page, /SkeletonPreview|codex-preview/);
});
