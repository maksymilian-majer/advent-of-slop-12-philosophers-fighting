export let pl = navigator.language.toLowerCase().startsWith('pl')
export const t = (polish: string, english: string) => pl ? polish : english

export function language(polish: boolean) {
  pl = polish
  document.documentElement.lang = t('pl', 'en')
  document.title = t('Filozofia stosowana', 'Applied Philosophy')
}

export const moves = ['↓→↓→ZX', '←↓X↑→Z', '↓↓Z→↑X', '→←↓X←Z', '↑→↓←XZ', '←→Z↓↑X']
export const names = () => ['Witkacy', 'Łukasiewicz', 'Kotarbiński', t('Platon', 'Plato'), 'Nietzsche', t('Kartezjusz', 'Descartes')]
export const fullNames = ['Stanisław Ignacy Witkiewicz', 'Jan Łukasiewicz', 'Tadeusz Kotarbiński', '', 'Friedrich Nietzsche', 'René Descartes']
export const finishers = () => pl
  ? ['Czysta Forma', 'Trzecia wartość', 'Reizm', 'Jaskinia', 'Wieczny powrót', 'Cogito']
  : ['Pure Form', 'Third Truth Value', 'Reism', 'The Cave', 'Eternal Return', 'Cogito']
