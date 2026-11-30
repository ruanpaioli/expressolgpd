// Hall da Fama e campeões da Competição. Os e-mails ficam como código (fnv1a em base 36), para não aparecerem no repositório.
// Para gerar o código de um e-mail: abra o jogo, aperte F12 > Console e rode  xlCode('fulano@dponet.com.br')
import {fnv1a} from './engine.js';
const code = email => fnv1a(String(email||'').trim().toLowerCase()).toString(36);
if (typeof window !== 'undefined') window.xlCode = code;

// Hall da Fama: top 3 da Competição de novembro/2026. Jogam entre si, com ranking próprio, fora do prêmio e do sorteio.
// Renata Mercadante, Leonardo Iatecola Silveira, Henrique Luis
export const HALL = ['1uqwu4z','1ktkus7','vf1s2i'];

// Campeões: código do e-mail → número de vitórias. 1 vitória: 12 s por afirmação. 2 ou mais: 12 s e 2 vagões.
// Renata Mercadante venceu novembro/2026.
export const CHAMPIONS = {'1uqwu4z':1};

export const inHall = email => !!email && HALL.includes(code(email));
export const levelOf = email => Math.min(2,CHAMPIONS[code(email)]||0);
