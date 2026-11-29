// Vocabulaire du club, écriture des clubs français (à faire valider par un professeur).
const v = (mot, hangul, fr) => ({ mot, hangul, fr });

export const VOCABULAIRE = [
  { id: 'chiffres', titre: 'Compter', question: fr => `Comment dit-on\u00a0«\u00a0${fr}\u00a0»\u00a0?`, mots: [
    v('HANA', '하나', '1'), v('DOUL', '둘', '2'), v('SET', '셋', '3'), v('NET', '넷', '4'), v('TASSOT', '다섯', '5'),
    v('YOSSOT', '여섯', '6'), v('ILGOP', '일곱', '7'), v('YODOL', '여덟', '8'), v('AHOP', '아홉', '9'), v('YOL', '열', '10'),
  ] },
  { id: 'commandes', titre: 'Commandes', question: fr => `Quelle commande veut dire\u00a0«\u00a0${fr}\u00a0»\u00a0?`, mots: [
    v('TCHARYEOT', '차렷', 'garde-à-vous'), v('KYONGNYE', '경례', 'saluez'), v('JOUNBI', '준비', 'prêt'),
    v('SIJAK', '시작', 'commencez'), v('KEUMAN', '그만', 'arrêtez'), v('BARO', '바로', 'revenez en position'),
    v('DWIRO DORA', '뒤로 돌아', 'demi-tour'), v('KIHAP', '기합', 'cri'), v('CHIEO', '쉬어', 'repos'),
    v('KALYEO', '갈려', 'séparez'), v('KYESOK', '계속', 'continuez'),
  ] },
  { id: 'corps', titre: 'Le corps', question: fr => `Comment dit-on\u00a0«\u00a0${fr}\u00a0»\u00a0?`, mots: [
    v('EULGOUL', '얼굴', 'visage'), v('MOMTONG', '몸통', 'tronc'), v('ARAE', '아래', 'bas du corps'),
    v('JOUMEOK', '주먹', 'poing'), v('SONNAL', '손날', 'tranchant de la main'), v('PALKOUP', '팔굽', 'coude'),
    v('MOUREUP', '무릎', 'genou'), v('BAL', '발', 'pied'), v('BALNAL', '발날', 'tranchant du pied'),
    v('DWITCHOUK', '뒤축', 'talon'), v('APCHOUK', '앞축', 'bol du pied'),
  ] },
];
export const categorieParId = id => VOCABULAIRE.find(c => c.id === id);
