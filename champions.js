// Chefona, campeões e Hall da Fama. Os e-mails ficam como código (fnv1a em base 36), para não aparecerem no repositório.
// Para gerar o código de um e-mail: abra o jogo, aperte F12 > Console e rode  xlCode('fulano@dponet.com.br')
import {fnv1a} from './engine.js';
const code = email => fnv1a(String(email||'').trim().toLowerCase()).toString(36);
if (typeof window !== 'undefined') window.xlCode = code;

// Chefona (boss): aparece no ranking com coroa, joga normalmente, mas não concorre ao voucher.
// Quem terminar acima dela "derrota a chefona". Renata Mercadante (campeã de novembro/2026).
export const BOSS = ['1uqwu4z'];

// Campeões: código do e-mail → número de vitórias. 1 vitória: 12 s por afirmação. 2 ou mais: 12 s e 2 vagões.
export const CHAMPIONS = {'1uqwu4z':1};

// Hall da Fama: pódio de cada mês (aparece na aba do Ranking). Acrescente um mês novo no topo da lista.
export const HALL_OF_FAME = [
  {month:'Novembro de 2026',people:[
    {name:'Rê (Renata Mercadante)',score:'279.246 m'},
    {name:'Leonardo Iatecola Silveira',score:'127.711 m'},
    {name:'Henrique Luis',score:'21.827 m'}]}
];

export const isBoss = email => !!email && BOSS.includes(code(email));
export const levelOf = email => Math.min(2,CHAMPIONS[code(email)]||0);
