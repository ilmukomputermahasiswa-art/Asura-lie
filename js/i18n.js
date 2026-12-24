'use strict';
/* Enam bahasa. Sumber teks ditulis (Indonesia, Inggris); bahasa lain dicari di LANG memakai teks Inggrisnya. */
const LANGS = [['en','English'], ['id','Bahasa Indonesia'], ['de','Deutsch'], ['zh','中文'], ['it','Italiano'], ['ru','Русский']];
const LANG_AT = { de:0, zh:1, it:2, ru:3 };
const I18N = {
  get lang() { return Store.data.lang; }, set lang(v) { Store.data.lang = v; Store.save(); document.documentElement.lang = v; },
  get name() { return (LANGS.find(l => l[0] === Store.data.lang) || LANGS[0])[1]; },
};
// {0}, {1}, ... diisi dengan argumen tambahan
const T = (id, en, ...args) => {
  const l = Store.data.lang;
  let s = l === 'id' ? id : l in LANG_AT && LANG[en] ? LANG[en][LANG_AT[l]] : en;
  args.forEach((v, i) => s = s.replace(`{${i}}`, v));
  return s;
};
const tr = pair => Array.isArray(pair) ? T(pair[0], pair[1]) : pair;
const NAMES_ID = { 'Captain Cole':'Kapten Cole', 'Command':'Komando', 'Narrator':'Narator', 'General Stone':'Jenderal Stone', 'Eagle-2 Pilot':'Pilot Eagle-2', 'Recording':'Rekaman', 'System':'Sistem', 'Nurse Wendy':'Suster Wendy', 'Corporal Jay':'Kopral Jay', 'Survivor':'Warga' };
const nameOf = who => T(NAMES_ID[who] || who, who);
