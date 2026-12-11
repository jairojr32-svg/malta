export interface MasterArtist {
  id: string;
  name: string;
  shortName: string;
  era: string;
  technique: string;
  shortTag: string;
  tagline: string;
  description: string;
  image: string;
  thumb: string;
  demoFilter: string;
  canvasFilter: string;
}

export interface FrameSize {
  id: string;
  label: string;
  dimensions: string;
  widthCm: number;
  heightCm: number;
  price: number;
  recommended?: boolean;
  usage: string;
}

export interface FrameStyle {
  id: 'gold' | 'white' | 'black' | 'ivory';
  name: string;
  shortLabel: string;
  subtitle: string;
  swatch: string;
  cssClass: string;
}

export interface FinishOption {
  id: 'paper' | 'glass' | 'canvas';
  name: string;
  shortLabel: string;
  subtitle: string;
  extraPrice: number;
}

export interface DemoPhoto {
  id: string;
  label: string;
  context: string;
  original: string;
  variants: Record<string, string>;
}

export interface NavChapter {
  id: string;
  roman: string;
  label: string;
  theme: 'dark' | 'light';
}

export const NAV_CHAPTERS: NavChapter[] = [
  { id: 'mestres', roman: 'I', label: 'A Coleção', theme: 'light' },
  { id: 'atelier', roman: 'II', label: 'O Ateliê', theme: 'light' },
  { id: 'historias', roman: 'III', label: 'Histórias', theme: 'light' },
  { id: 'duvidas', roman: 'IV', label: 'Perguntas', theme: 'dark' },
];

export const MASTER_ARTISTS: MasterArtist[] = [
  {
    id: 'vangogh',
    name: 'Vincent van Gogh',
    shortName: 'Van Gogh',
    era: 'Pós-Impressionismo · 1889',
    technique: 'Impasto Espesso & Céu Estrelado',
    shortTag: 'Impasto',
    tagline: 'Pinceladas em espiral, azul cobalto e luz dourada vibrante.',
    description:
      'Relevo denso de tinta a óleo, espirais luminosas e cores profundas que transformam qualquer retrato em emoção pura.',
    image: '/assets/masters/vangogh.webp',
    thumb: '/assets/masters/vangogh_thumb.webp',
    demoFilter: 'none',
    canvasFilter: 'contrast(1.18) saturate(1.38) sepia(0.16)',
  },
  {
    id: 'rembrandt',
    name: 'Rembrandt van Rijn',
    shortName: 'Rembrandt',
    era: 'Século de Ouro · 1642',
    technique: 'Chiaroscuro Barroco & Luz Dourada',
    shortTag: 'Chiaroscuro',
    tagline: 'Dramaticidade de museu, sombra aveludada e luz que esculpe o rosto.',
    description:
      'O clássico absoluto dos retratos de galeria: um feixe dourado ilumina os traços contra um fundo escuro profundo.',
    image: '/assets/masters/rembrandt.webp',
    thumb: '/assets/masters/rembrandt_thumb.webp',
    demoFilter: 'none',
    canvasFilter: 'contrast(1.2) sepia(0.34) brightness(0.92) saturate(1.12)',
  },
  {
    id: 'davinci',
    name: 'Leonardo da Vinci',
    shortName: 'Da Vinci',
    era: 'Alta Renascença · 1503',
    technique: 'Sfumato & Proporção Áurea',
    shortTag: 'Sfumato',
    tagline: 'Transições suaves de luz, serenidade enigmática e aura renascentista.',
    description:
      'A técnica do sfumato dissolve contornos duros em veladuras âmbar sutis, dignas das salas centrais do Louvre.',
    image: '/assets/masters/davinci.webp',
    thumb: '/assets/masters/davinci_thumb.webp',
    demoFilter: 'sepia(0.22) contrast(0.96) brightness(1.03)',
    canvasFilter: 'sepia(0.36) contrast(1.06) brightness(0.95)',
  },
  {
    id: 'klimt',
    name: 'Gustav Klimt',
    shortName: 'Klimt',
    era: 'Art Nouveau Vienense · 1907',
    technique: 'Folha de Ouro & Mosaico',
    shortTag: 'Ouro',
    tagline: 'Mosaicos em folha de ouro, espirais bizantinas e intimidade luminosa.',
    description:
      'Rostos suaves envoltos por ornamentos metálicos dourados inspirados na fase áurea de Viena.',
    image: '/assets/masters/klimt.webp',
    thumb: '/assets/masters/klimt_thumb.webp',
    demoFilter: 'none',
    canvasFilter: 'sepia(0.42) saturate(1.5) contrast(1.12)',
  },
  {
    id: 'monet',
    name: 'Claude Monet',
    shortName: 'Monet',
    era: 'Impressionismo · 1899',
    technique: 'Luz Natural & Jardim de Giverny',
    shortTag: 'Impressionista',
    tagline: 'Toques leves de cor, luz solar filtrada e atmosfera poética.',
    description:
      'Pinceladas delicadas que capturam o calor do instante em tons pastéis luminosos e cheios de vida.',
    image: '/assets/masters/monet.webp',
    thumb: '/assets/masters/monet_thumb.webp',
    demoFilter: 'saturate(0.92) brightness(1.08) hue-rotate(-14deg)',
    canvasFilter: 'saturate(1.22) brightness(1.06) contrast(0.96) sepia(0.1)',
  },
  {
    id: 'vermeer',
    name: 'Johannes Vermeer',
    shortName: 'Vermeer',
    era: 'Barroco Holandês · 1665',
    technique: 'Luz de Janela & Azul Ultramar',
    shortTag: 'Ultramar',
    tagline: 'Claridade silenciosa, brilho perolado e equilíbrio íntimo.',
    description:
      'Luz lateral suave revelando texturas nobres em azul lápis-lazúli e ocre quente — um retrato contemplativo.',
    image: '/assets/masters/vermeer.webp',
    thumb: '/assets/masters/vermeer_thumb.webp',
    demoFilter: 'hue-rotate(-16deg) saturate(1.12) brightness(1.04)',
    canvasFilter: 'contrast(1.1) saturate(1.16) hue-rotate(-8deg)',
  },
  {
    id: 'caravaggio',
    name: 'Caravaggio',
    shortName: 'Caravaggio',
    era: 'Barroco Italiano · 1600',
    technique: 'Tenebrismo & Contraste Teatral',
    shortTag: 'Tenebrismo',
    tagline: 'Profundidade cinematográfica e força escultórica de luz e sombra.',
    description:
      'Um feixe diagonal de luz dramática corta a escuridão absoluta, conferindo presença imponente na sala.',
    image: '/assets/masters/caravaggio.webp',
    thumb: '/assets/masters/caravaggio_thumb.webp',
    demoFilter: 'contrast(1.24) brightness(0.86) saturate(1.1)',
    canvasFilter: 'contrast(1.3) brightness(0.86) sepia(0.24)',
  },
  {
    id: 'renoir',
    name: 'Pierre-Auguste Renoir',
    shortName: 'Renoir',
    era: 'Impressionismo · 1876',
    technique: 'Pincelada Aveludada & Calor',
    shortTag: 'Luminoso',
    tagline: 'Luz quente de fim de tarde, pele luminosa e ternura atemporal.',
    description:
      'Feito para eternizar a infância, abraços e memórias felizes com brilho rosado e suavidade.',
    image: '/assets/masters/renoir.webp',
    thumb: '/assets/masters/renoir_thumb.webp',
    demoFilter: 'sepia(0.14) saturate(1.18) brightness(1.06) hue-rotate(-8deg)',
    canvasFilter: 'sepia(0.22) saturate(1.24) brightness(1.04)',
  },
];

export const DEMO_PHOTOS: DemoPhoto[] = [
  {
    id: 'couple',
    label: 'Casal',
    context: 'Foto espontânea de celular ao pôr do sol',
    original: '/assets/demos/couple_photo.webp',
    variants: {
      rembrandt: '/assets/demos/couple_rembrandt.webp',
      vangogh: '/assets/demos/couple_vangogh.webp',
      klimt: '/assets/demos/couple_klimt.webp',
      davinci: '/assets/demos/couple_rembrandt.webp',
      monet: '/assets/demos/couple_vangogh.webp',
      vermeer: '/assets/demos/couple_rembrandt.webp',
      caravaggio: '/assets/demos/couple_rembrandt.webp',
      renoir: '/assets/demos/couple_klimt.webp',
    },
  },
  {
    id: 'pet',
    label: 'Pet',
    context: 'Golden retriever no tapete da sala',
    original: '/assets/demos/pet_photo.webp',
    variants: {
      rembrandt: '/assets/demos/pet_oil.webp',
      vangogh: '/assets/demos/pet_oil.webp',
      klimt: '/assets/demos/pet_oil.webp',
      davinci: '/assets/demos/pet_oil.webp',
      monet: '/assets/demos/pet_oil.webp',
      vermeer: '/assets/demos/pet_oil.webp',
      caravaggio: '/assets/demos/pet_oil.webp',
      renoir: '/assets/demos/pet_oil.webp',
    },
  },
];

export const FRAME_SIZES: FrameSize[] = [
  {
    id: '16x21',
    label: 'Pequeno',
    dimensions: '16 × 21 cm',
    widthCm: 16,
    heightCm: 21,
    price: 147,
    usage: 'Mesa, estante, nicho ou cantinho afetivo.',
  },
  {
    id: '27x36',
    label: 'Médio',
    dimensions: '27 × 36 cm',
    widthCm: 27,
    heightCm: 36,
    price: 247,
    recommended: true,
    usage: 'O mais escolhido: presença equilibrada no quarto, hall ou escritório.',
  },
  {
    id: '36x48',
    label: 'Grande',
    dimensions: '36 × 48 cm',
    widthCm: 36,
    heightCm: 48,
    price: 347,
    usage: 'Destaque central na sala de estar ou acima da cabeceira.',
  },
  {
    id: '46x64',
    label: 'Extra grande',
    dimensions: '46 × 64 cm',
    widthCm: 46,
    heightCm: 64,
    price: 518.9,
    usage: 'Proporção de galeria para paredes amplas acima do sofá.',
  },
  {
    id: '64x94',
    label: 'Gigante',
    dimensions: '64 × 94 cm',
    widthCm: 64,
    heightCm: 94,
    price: 1082.9,
    usage: 'Obra monumental de museu que transforma o ambiente inteiro.',
  },
];

export const FRAME_STYLES: FrameStyle[] = [
  {
    id: 'gold',
    name: 'Arabesco Dourada',
    shortLabel: 'Dourada',
    subtitle: 'Entalhe clássico · 4 cm',
    swatch: 'linear-gradient(135deg, #edd184 0%, #9b7325 55%, #d3ae5c 100%)',
    cssClass: 'frame-gold',
  },
  {
    id: 'white',
    name: 'Branca',
    shortLabel: 'Branca',
    subtitle: 'Neutra de galeria',
    swatch: '#f5f4ef',
    cssClass: 'frame-white',
  },
  {
    id: 'black',
    name: 'Preta',
    shortLabel: 'Preta',
    subtitle: 'Contraste contemporâneo',
    swatch: '#181714',
    cssClass: 'frame-black',
  },
  {
    id: 'ivory',
    name: 'Marfim',
    shortLabel: 'Marfim',
    subtitle: 'Madeira clara suave',
    swatch: 'linear-gradient(135deg, #ead8b8 0%, #bca177 100%)',
    cssClass: 'frame-ivory',
  },
];

export const FINISH_OPTIONS: FinishOption[] = [
  {
    id: 'paper',
    name: 'Papel Fine Art',
    shortLabel: 'Fine Art',
    subtitle: 'Fosco aveludado · sem reflexo',
    extraPrice: 0,
  },
  {
    id: 'glass',
    name: 'Papel com Vidro',
    shortLabel: 'Com Vidro',
    subtitle: 'Clássico protegido por vidro',
    extraPrice: 30,
  },
  {
    id: 'canvas',
    name: 'Canvas de Galeria',
    shortLabel: 'Canvas',
    subtitle: 'Textura real de tela a óleo',
    extraPrice: 45,
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'Eu chorei quando abri a caixa, juro. O Léo é daquele tipo que nunca pede nada, e quando ele tirou o quadro do papel pardo ficou uns trinta segundos em silêncio. Hoje tá na sala.',
    author: 'Mariana Aragão',
    meta: 'São Paulo, SP',
    master: 'Rembrandt · 36 × 48 cm',
  },
  {
    quote:
      'Mandei uma foto velha da minha vó com meu vô, dos anos 60. Ela perdeu ele faz tempo. Quando ela viu o quadro pronto, sentou e ficou olhando uns dez minutos sem falar nada.',
    author: 'Rafael Souza',
    meta: 'Florianópolis, SC',
    master: 'Da Vinci · 46 × 64 cm',
  },
  {
    quote:
      'Foram 25 anos casada e eu queria algo que não fosse jantar caro nem joia. Mandei uma foto de quando a gente namorava, em 99. Voltou a gente jovem, igual quadro de museu.',
    author: 'Cláudia Leite',
    meta: 'Belo Horizonte, MG',
    master: 'Van Gogh · 27 × 36 cm',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Preciso pagar para ver como ficou a minha obra?',
    a: 'Não. A prévia é gratuita e fica pronta em cerca de 60 segundos, sem cadastro e sem cartão. Você escolhe o mestre, vê o resultado e só paga se amar.',
  },
  {
    q: 'Posso enviar foto de casal, família, pet ou de quem eu quiser?',
    a: 'Sim. Transformamos qualquer memória afetiva: casal, família, pais, filhos, avós ou pets. O importante é o rosto estar visível e com boa iluminação.',
  },
  {
    q: 'O quadro é pintado à mão ou impressão fine art?',
    a: 'Fazemos questão de transparência: é impressão fine art em alta definição de uma obra criada a partir da sua foto, no estilo do mestre escolhido. O acabamento é de galeria — moldura Arabesco 4 cm, papel museológico, vidro ou canvas — e o arquivo em alta definição vai junto por e-mail.',
  },
  {
    q: 'Vai ficar parecido com a gente de verdade?',
    a: 'Sim. Nossa curadoria preserva os traços, expressões e identidade de quem está na foto, aplicando a pincelada, a luz e a paleta do artista escolhido. Como a prévia é gratuita, você aprova tudo antes de comprar.',
  },
  {
    q: 'Quanto tempo demora para chegar em casa?',
    a: 'A prévia fica pronta em cerca de 1 minuto. O arquivo digital chega no seu e-mail em minutos após o pedido, e o quadro emoldurado leva de 2 a 8 dias úteis com frete grátis e rastreio para todo o Brasil.',
  },
  {
    q: 'Que tipo de foto funciona melhor?',
    a: 'Rosto bem visível, de frente ou três quartos, com boa luz. Foto do celular serve perfeitamente — evite apenas contraluz forte, sombra cobrindo o rosto ou imagem muito borrada.',
  },
];
