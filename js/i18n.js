'use strict';
const I18N = { get lang() { return Store.data.lang; }, set lang(v) { Store.data.lang = v; Store.save(); document.documentElement.lang = v; } };
const T = (id, en) => Store.data.lang === 'en' ? en : id;
const tr = pair => Array.isArray(pair) ? T(pair[0], pair[1]) : pair;
const NAMES_EN = { 'Kapten Arya':'Captain Arya', 'Komando':'Command', 'Narator':'Narrator', 'Jenderal Surya':'General Surya', 'Pilot Garuda-2':'Garuda-2 Pilot', 'Rekaman':'Recording', 'Berkas':'File', 'Sistem':'System', 'Suster Wulan':'Nurse Wulan', 'Kopral Jaya':'Corporal Jaya', 'Pak Darto':'Darto', 'Warga':'Survivor' };
const nameOf = who => Store.data.lang === 'en' && NAMES_EN[who] || who;
