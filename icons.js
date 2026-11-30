// Ícones em traço de 24px, coloridos por currentColor
const paths = {
  true:'<path d="m5 12 4 4L19 6"/>', false:'<path d="m6 6 12 12M18 6 6 18"/>',
  pause:'<path d="M8 5v14M16 5v14"/>',play:'<path d="m9 5 10 7-10 7Z"/>',
  // Bônus
  skip:'<path d="M4 12h12M12 6l6 6-6 6M20 5v14"/>',
  life:'<rect x="2" y="4" width="20" height="12" rx="3" fill="currentColor" stroke="none"/><path d="M6 8h2m3 0h2m3 0h2" stroke="#ffffff"/><circle cx="6" cy="19" r="2" fill="currentColor"/><circle cx="18" cy="19" r="2" fill="currentColor"/>',
  time:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  coal:'<path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6ZM17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 2v3M12 2v3"/>',
  route:'<path d="M12 2 20.7 7v10L12 22l-8.7-5V7Z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
  express:'<path d="m13 2-8 12h6l-1 8 9-13h-7Z" fill="currentColor" stroke="none"/>',
  shield:'<path d="m12 2 9 4v6q-1 7-9 10Q4 19 3 12V6Z" fill="currentColor"/><path d="m7 12 3 3 7-7" stroke="#ffffff"/>',
  turbo:'<path d="M2 9 12 4l10 5-10 5Z"/><path d="M6 11v5q6 4 12 0v-5M22 9v6"/>',
  both:'<path d="m3 12 4 4 7-8M10 16l1 1 10-11"/>',
  double:'<rect x="1" y="5" width="9" height="12" rx="2"/><rect x="14" y="5" width="9" height="12" rx="2"/><path d="M10 12h4M3 20h5m8 0h5"/>',
  clover:'<path d="M9 2h6v3h4v6h-3v4h3v6H5v-6h3v-4H5V5h4Z"/><path d="M12 9v6M9 12h6"/>',
  // Temas
  conceitos:'<path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4ZM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6Z"/>',
  direitos:'<circle cx="12" cy="7" r="4"/><path d="M4 21q0-7 8-7t8 7"/>',
  bases:'<path d="M12 3v18M7 21h10M4 7h16M7 7l-3 7a3 3 0 0 0 6 0Zm10 0-3 7a3 3 0 0 0 6 0Z"/>',
  seguranca:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
  golpes:'<path d="M2 12q6-7 13-2l6-4v12l-6-4q-7 5-13-2Z"/><circle cx="7" cy="11" r="1" fill="currentColor"/>',
  incidentes:'<path d="M12 3 2 20h20Z"/><path d="M12 10v4M12 17v.1"/>',
  anpd:'<path d="M3 21h18M5 18V10m5 8v-8m4 8v-8m5 8V10M2 8l10-5 10 5Z"/>',
  diaadia:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12h18"/>',
  dezembrovermelho:'<path d="M12 3c-2.5 0-4 2-4 4.5 0 3 2 6 4 8.5 2-2.5 4-5.5 4-8.5C16 5 14.5 3 12 3Z"/><path d="M9.5 12.5 5 21M14.5 12.5 19 21"/>',
  // Interface
  sound:'<path d="m3 9 4 0 5-5v16l-5-5H3ZM16 8q5 4 0 8M19 4q9 8 0 16"/>',
  mute:'<path d="m3 9 4 0 5-5v16l-5-5H3ZM17 8l6 8m0-8-6 8"/>',
  settings:'<path d="M20 10 22.5 10.3V13.7L20 14 19 16.2 20.6 18.2 18.2 20.6 16.2 19 14 20 13.7 22.5H10.3L10 20 7.8 19 5.8 20.6 3.4 18.2 5 16.2 4 14 1.5 13.7V10.3L4 10 5 7.8 3.4 5.8 5.8 3.4 7.8 5 10 4 10.3 1.5H13.7L14 4 16.2 5 18.2 3.4 20.6 5.8 19 7.8Z" stroke-width="2"/><circle cx="12" cy="12" r="3.3" stroke-width="2"/>',
  trophy:'<path d="M7 3h10v7q0 7-5 7t-5-7ZM7 5H3q0 8 5 8M17 5h4q0 8-5 8M12 17v4M7 22h10"/>',
  share:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  help:'<circle cx="12" cy="12" r="10"/><path d="M9 8c0-4 8-4 7 1 0 2-4 2-4 6M12 18v.1"/>',
  newsletter:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'
};
// Cores da marca DPOnet e tons de apoio
// Ícones de Natal para os power-ups (dezembro). Para voltar aos normais, troque XMAS_ICONS por false.
const XMAS_ICONS = true;
const XMAS = {
  life:'<rect x="3" y="9" width="18" height="12" rx="2" fill="currentColor" stroke="none"/><path d="M12 9v12M3 13h18" stroke="#ffffff"/><path d="M12 9c-2-4-6-4-6-1s4 1 6 1c2 0 6 2 6-1s-4-3-6 1Z"/>',
  double:'<rect x="1" y="11" width="10" height="10" rx="1.5" fill="currentColor" stroke="none"/><rect x="13" y="7" width="10" height="14" rx="1.5"/><path d="M6 11v10M18 7v14M6 11c-1-3-4-2-3 0M6 11c1-3 4-2 3 0" />',
  skip:'<path d="M5 22V9h8v13M3 9h12V6H3Z"/><path d="M17 4l4 4-4 4M21 8h-6"/>',
  time:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2"/><path d="M8 3c1 1 2 1 3 0M13 3c1 1 2 1 3 0"/><circle cx="12" cy="3.5" r="1.2" fill="currentColor"/>',
  coal:'<path d="M5 8h11v7a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5ZM16 10h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 2q2 2 0 4M12 2q2 2 0 4"/>',
  route:'<path d="m12 2 2.6 6.4L21 9l-5 4.3L17.5 20 12 16.6 6.5 20 8 13.3 3 9l6.4-.6Z" fill="currentColor" stroke="none"/>',
  express:'<path d="M3 15h14l4-5M5 15l-1 3h15M3 11h9l2-4"/><path d="M7 18v2M15 18v2"/>',
  shield:'<path d="M4 18c2-9 7-14 14-12l2 4c-6 0-9 3-10 8Z" fill="currentColor" stroke="none"/><rect x="2" y="17" width="12" height="4" rx="2"/><circle cx="20" cy="11" r="2"/>',
  turbo:'<path d="M8 21v-7a4 4 0 0 1 8 0v7"/><path d="M9 10 6 3M6 6 3 5M6 6l1-3M15 10l3-7M18 6l3-1M18 6l-1-3"/><circle cx="12" cy="13" r="1.5" fill="currentColor"/>',
  both:'<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12"/><path d="M10 4a2 2 0 1 1 3 1.7c-.7.4-1 .8-1 1.3"/>',
  clover:'<path d="M12 4v6"/><path d="M12 10c-3-1-7 0-8 3 3 1 6 0 8-3ZM12 10c3-1 7 0 8 3-3 1-6 0-8-3Z" fill="currentColor" stroke="none"/><circle cx="10.5" cy="13" r="1.6" fill="#d7263d" stroke="none"/><circle cx="13.5" cy="13" r="1.6" fill="#d7263d" stroke="none"/><circle cx="12" cy="15.4" r="1.6" fill="#d7263d" stroke="none"/>'
};
export const COLORS = {life:'#c8322a',skip:'#7a4a2c',time:'#b8860b',coal:'#7a4a2c',route:'#c99a1e',express:'#c8322a',shield:'#c8322a',turbo:'#8a5a3c',both:'#2f6b3a',double:'#c8322a',clover:'#2f6b3a',
  conceitos:'#0763a0',direitos:'#ba2980',bases:'#7a4fa0',seguranca:'#243155',golpes:'#c2571a',incidentes:'#b3261e',anpd:'#4a5a78',diaadia:'#5b8a1e',dezembrovermelho:'#b3261e'};
export function icon(id,cls='') {
  const drawing=id==='life'&&cls.includes('lost')?'<rect x="2" y="4" width="20" height="12" rx="3"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>':(XMAS_ICONS&&XMAS[id])||paths[id]||paths.conceitos;
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawing}</svg>`;
}
