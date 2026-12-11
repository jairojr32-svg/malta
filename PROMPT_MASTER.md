# PROMPT MASTER — Atelier by Malta · Edição Renascença
> **Clone 100% Fiel da Arquitetura Visual, Tipográfica e Interativa de `https://www.shopify.com/editions/winter2026` (The Renaissance Edition — Awwwards Site of the Month Fev/2026)**
> **Adaptado integralmente para a oferta de Produto Único, Copy e Funcionalidade de `https://atelier.usemalta.com/`**

---

## 1. VISÃO GERAL & OBJETIVO

Construir a experiência web definitiva do **Atelier by Malta — Edição Renascença**, combinando:
1. **Fidelidade arquitetônica 100% à referência `Shopify Editions | Winter '26`:**
   - Layout editorial **20% Sidebar Fixa Esquerda + 80% Coluna de Conteúdo Direita** (`max-w-[1680px]`, grid de 12 colunas com `column-gap: clamp(12px, 1vw, 16px)`).
   - **Header Global Fixo (`50px` desktop / `60px` mobile)** com transição automática `navDark ↔ navLight` e `solid` backdrop conforme a seção ativa no scroll.
   - **Diagrama Geométrico de Leonardo Da Vinci (`davinci-lines`)**: SVG Vitruviano exato de proporção áurea (horizontais, verticais, diagonais, espiral de Fibonacci, arcos e círculos concêntricos) que se desenha na entrada (`stroke-dashoffset`) e acompanha a abertura monumental.
   - **Sidebar Fixa com Algarismos Romanos (`I` a `VIII`)** conectados por **linha pontilhada animada (`clip-path: inset(0 100% 0 0)` → `inset(0)`)** e **troca dinâmica de tema `dark ↔ light` em `0.6s ease-in-out`** (`#000000` / `#292919` ↔ `#dcdcd0` / `#f7f7ee`).
   - **Tipografia Renascentista + Suíça Oficial:**
     - `NeueMontreal` (Bold 700, tracking `-0.03em`, line-height `0.9`) nos títulos monumentais `.headline-1..5` e `.bodycopy-1..2`.
     - `HWCigars` / `Cormorant Garamond` (Regular 400, tracking `-0.05em`, line-height `0.96`) nas narrativas `.narrative-1..4` e nos algarismos romanos.
     - `ImperialScript` (Regular 400) nas **capitulares gigantes `.drop-cap:first-letter`** (`clamp(5rem, 6vw, 7.5rem)`) e nos destaques caligráficos do título hero (`O Renascimento da sua História`).
   - **Lenis Smooth Scroll** + **Duas Sequências Reais de 240 Frames WebP conectadas ao Scroll em `<canvas>`** (geradas a partir de vídeos autorais criados com **Gemini Omni Flash `gemini-omni-1.2-flash`** sobre keyframes do **Nano Banana Pro `gemini-3-pro-image`**).
   - **Componente `Hidden Layer` (Raio-X Interativo)** herdado do Winter '26: lente circular controlada pelo cursor/toque que revela em tempo real a transformação **Foto de Celular → Pintura a Óleo Clássica**.

2. **Produto Único & Proposta de Valor (Atelier by Malta):**
   - **Produto Único:** Quadro Fine Art Personalizado — o cliente envia **qualquer foto** (casal, família, pai, filhos, pet ou quem amar), escolhe entre os **8 Maiores Mestres da História da Arte**, vê a **prévia grátis em cerca de 60 segundos (sem cadastro, sem cartão)**, e só paga se amar o resultado.
   - **8 Grandes Mestres Disponíveis:**
     1. **Vincent van Gogh** — Pincelada Impasto & Céu Estrelado
     2. **Rembrandt van Rijn** — Chiaroscuro Barroco & Luz Dourada
     3. **Leonardo da Vinci** — Sfumato Renascentista & Proporção Áurea
     4. **Claude Monet** — Luz Impressionista & Jardim de Cores
     5. **Johannes Vermeer** — Luz Holandesa & Azul Ultramar
     6. **Gustav Klimt** — Folha de Ouro & Ornamento Vienense
     7. **Michelangelo Caravaggio** — Tenebrismo Sacro & Contraste Dramático
     8. **Pierre-Auguste Renoir** — Calor Poético & Retrato Luminoso

---

## 2. DESIGN TOKENS EXATOS (EXTRAÍDOS DO WINTER '26)

| Token | Valor | Uso |
|---|---|---|
| `--bg-black` | `#000000` | Fundo inicial, Hero e seções cinematográficas escuras |
| `--bg-dark` | `#292919` | Oliva-carvão profundo (textos no modo claro, superfícies escuras) |
| `--bg-grey-dark` | `#5c5c4e` | Subtítulos, bordas e metadados secundários |
| `--bg-grey-mid` | `#909083` | Linhas geométricas de Da Vinci em repouso e rótulos |
| `--bg-grey-light` | `#dcdcd0` | Fundo pergaminho das seções claras (`data-nav-theme="light"`) |
| `--bg-light` | `#f7f7ee` | Creme marfim (textos no modo escuro e cards luminosos) |
| `--gold-atelier` | `#c8a45d` | Acento dourado de moldura arabesco e destaques de luxo |
| `--accent-indigo` | `#5433eb` | Badge/contador interativo estilo Winter '26 |

---

## 3. ARQUITETURA COMPLETA DOS 8 CAPÍTULOS (SIDEBAR `I` A `VIII`)

### Capítulo I — `Renascimento` (`#renascimento`, Tema: `dark`)
- **Abertura com `davinci-lines__container`:** Linhas tracejadas de proporção áurea, espiral e círculos vitruvianos se desenham sobre o palco escuro.
- **Título Monumental:** `O Renascimento da sua História` misturando `NeueMontreal Bold` com a cursiva `ImperialScript` (fiel ao `The Ren-ai-ssance Edition`), acompanhado pelo subtítulo *"Atelier digital brasileiro · Envie uma foto, escolha um Grande Mestre e veja a prévia grátis em 60 segundos."*
- **Sequência de Scroll #1 — `240 Frames WebP` (`public/frames/hero/frame_0001.webp`..`frame_0240.webp`):**
  - Container sticky de `260svh` com `<canvas>` 60fps sincronizado ao scroll via `Lenis`.
  - **Vídeo Autoral (Gemini Omni Flash):** Dolly-in cinematográfico contínuo entrando em um salão clássico de museu banhado por luz dourada rasante até revelar, em plano fechado, um retrato a óleo de casal em moldura arabesco dourada sobre parede verde-oliva escura.
  - Indicador sutil de progresso de frames (`FRAME 001 / 240`) e CTAs imediatos (*Criar minha obra grátis* e *Explorar os Mestres*).

### Capítulo II — `O Ateliê` (`#atelier`, Tema: `light` — Pergaminho `#dcdcd0` / `#f7f7ee`)
- **Drop-Cap Monumental (`ImperialScript`):** *"Sua história merece moldura de museu. Envie qualquer foto — casal, família, pai, filhos ou pet — escolha o artista e veja a obra nascer em 60 segundos."*
- **Configurador Interativo de Produto Único (funcionalidade completa de `atelier.usemalta.com/casal/` elevada ao nível Awwwards):**
  1. **Envio de Foto Real (`<input type="file">`) + 3 Fotos-Demo Interativas** (Casal ao Pôr do Sol, Pet Nobreza, Família) com selo de privacidade (*apagada automaticamente após a entrega*).
  2. **Seletor dos 8 Grandes Mestres** (Van Gogh, Rembrandt, Da Vinci, Monet, Vermeer, Klimt, Caravaggio, Renoir): ao escolher o artista e clicar em **"Revelar prévia grátis"**, roda uma animação cinematográfica de revelação de pinceladas (0% → 100%) e exibe a obra transformada (para as fotos-demo, exibe a transformação real gerada via `--edit` no Nano Banana Pro; para fotos enviadas pelo usuário, aplica filtro pictórico de tela/impasto em `<canvas>` ao vivo + simulação fiel de moldura!).
  3. **Monte o seu Quadro (Em Tempo Real):**
     - **5 Tamanhos com Desconto:** `16×21 cm` (R$ 147), `27×36 cm` (R$ 247 — *Mais escolhido*), `36×48 cm` (R$ 347), `46×64 cm` (R$ 518,90), `64×94 cm` (R$ 1.082,90).
     - **4 Molduras:** `Arabesco Dourada 4 cm`, `Branca Neutra`, `Preta Contraste`, `Marfim Madeira Clara` (atualiza visualmente a moldura ao redor da obra na hora!).
     - **3 Acabamentos:** `Papel Fine Art (sem vidro)`, `Papel com Vidro de Galeria` (adiciona reflexo especular reativo ao mouse!), `Canvas Textura de Tela` (aplica overlay de trama de tela).
     - **Simulador em Escala Real na Parede:** Modal / toggle que coloca o quadro exatamente proporcional sobre uma sala real com sofá de 1,80 m e pessoa de 1,70 m, incluindo **Switch `Luz do Dia (14h) ↔ Luz Quente Noturna (22h)`**.
     - **Resumo & Checkout:** Preço com 10% OFF da prévia, 3% OFF no Pix ou até 12x no cartão, frete grátis para todo o Brasil e modal de finalização / WhatsApp com resumo completo da obra configurada.

### Capítulo III — `Os Mestres` (`#mestres`, Tema: `dark` — `#000000` / `#292919`)
- **Título `.headline-1`:** `Os Mestres` + Drop-Cap narrativo.
- **Galeria Editorial de 12 Colunas (layout assimétrico fiel aos cards do Winter '26):**
  - Apresenta os **8 Grandes Mestres** com **8 obras autorais exclusivas geradas no Nano Banana Pro (`gemini-3-pro-image`)**, cada card exibindo nome do artista, escola/século, técnica de pincelada, ficha técnica e botão **"Transformar minha foto em [Artista] →"** (que seleciona aquele artista no Configurador e faz scroll suave direto até o Capítulo II).

### Capítulo IV — `A Alquimia` (`#alquimia`, Tema: `dark`)
- **Sequência de Scroll #2 — `240 Frames WebP` (`public/frames/alchemy/frame_0001.webp`..`frame_0240.webp`):**
  - Container sticky de `260svh` com `<canvas>` 60fps conectado ao scroll.
  - **Vídeo Autoral (Gemini Omni Flash):** Macro cinematográfico sob luz rasante de 85° revelando pinceladas espessas em impasto a óleo dourado e azul ultramar + talha da moldura arabesco se expandindo lentamente até revelar a obra completa.
- **Componente `Hidden Layer` (Raio-X Interativo do Winter '26):**
  - Quadro monumental onde a **foto real do celular** fica na camada base e, ao mover o cursor (ou arrastar no celular), uma lente circular com anel dourado de proporção áurea revela a **obra pintada a óleo por baixo** em tempo real — com seletor rápido entre *Rembrandt*, *Van Gogh* e *Klimt*!

### Capítulo V — `O Processo` (`#processo`, Tema: `light` — Pergaminho `#dcdcd0`)
- **Título `.headline-1`:** `Três Passos` + Drop-Cap *"Do celular para a parede em três passos simples — sem risco, sem cadastro, só paga se amar."*
- **Grid Editorial de 3 Capítulos Numerados (`01`, `02`, `03`):**
  - `01` **Envie uma foto:** Aquela do rolo da câmera serve. Sem cadastro, sem cartão — só a foto.
  - `02` **Escolha o Mestre e veja a prévia grátis:** Em cerca de 60 segundos o atelier revela o seu retrato. Não amou? Não paga.
  - `03` **Receba emoldurado em casa:** Arquivo digital em 4K por e-mail + quadro fine art emoldurado na sua porta com frete grátis para todo o Brasil.

### Capítulo VI — `Casos Reais` (`#casos`, Tema: `dark`)
- **Título `.headline-1`:** `Histórias` + Drop-Cap *"Mais de 2.800 pessoas já se viram nos quadros dos grandes mestres."*
- **Comparador Interativo Antes & Depois (Slider Arrastável)** com fotos reais/demos mostrando a foto de celular ao lado do quadro emoldurado entregue.
- **3 Depoimentos Autênticos do Atelier by Malta** em layout tipográfico editorial `HWCigars` + 5 estrelas:
  - Mariana Aragão (Mês dos Namorados · São Paulo, SP)
  - Rafael Souza (Presente pra avó · Florianópolis, SC)
  - Cláudia Leite (Bodas de prata · Belo Horizonte, MG)

### Capítulo VII — `Savoir-Faire` (`#acabamento`, Tema: `light` — Pergaminho `#f7f7ee`)
- **Título `.headline-1`:** `Acabamento` + Drop-Cap *"Impressão fine art de galeria, moldura Arabesco 4 cm e transparência total em cada camada."*
- **Lupa Interativa de Micro-Textura (Zoom 3× ao passar o mouse):** Inspecione em close-up extremo as pinceladas em impasto, a trama do canvas e o entalhe dourado da moldura.
- **Especificações Transparentes:** Impressão fine art museológica (não pintado à mão), arquivo 4K incluso, prazo de 2 a 8 dias úteis, frete grátis nacional.

### Capítulo VIII — `Dúvidas` (`#duvidas`, Tema: `dark` — `#292919` / `#000000`)
- **Título `.headline-1`:** `Dúvidas` + Drop-Cap *"Antes de enviar a sua foto."*
- **Acordeão Editorial Completo** com todas as perguntas reais do Atelier by Malta (prévia grátis, pintura vs. impressão fine art, IA, prazo, tipo de foto ideal, garantia de não pagar se não amar, cupom 10% OFF).
- **Encerramento Monumental & Footer Renascença:** CTA final *"Sua história merece moldura de museu."* + WhatsApp direto + créditos `Atelier by Malta · Edição Renascença`.

---

## 4. PIPELINE DE MÍDIA 100% AUTORAL (ZERO ASSETS DA SHOPIFY)

### A. Imagens Geradas com Nano Banana Pro (`gemini-3-pro-image`)
1. `public/assets/hero_start.png` (16:9) — Salão de museu clássico europeu sob luz dourada rasante, quadro emoldurado ao fundo.
2. `public/assets/hero_end.png` (16:9) — Close-up cinematográfico do mesmo quadro a óleo de casal em moldura arabesco dourada sobre parede verde-oliva escura.
3. `public/assets/alchemy_start.png` (16:9) — Macro extremo de pinceladas espessas em impasto (ouro, ultramar, ocre) sob luz rasante de 85°.
4. `public/assets/alchemy_end.png` (16:9) — Visão aberta da moldura arabesco dourada e pintura a óleo finalizada com textura museológica.
5. `public/assets/masters/vangogh.png` (3:4) — Casal em impasto vibrante sob céu estrelado estilo Van Gogh.
6. `public/assets/masters/rembrandt.png` (3:4) — Retrato de pai em chiaroscuro dourado barroco estilo Rembrandt.
7. `public/assets/masters/davinci.png` (3:4) — Retrato sereno com sfumato renascentista estilo Leonardo da Vinci.
8. `public/assets/masters/monet.png` (3:4) — Família em jardim florido impressionista estilo Claude Monet.
9. `public/assets/masters/vermeer.png` (3:4) — Retrato iluminado por janela lateral com azul ultramar e ocre estilo Vermeer.
10. `public/assets/masters/klimt.png` (3:4) — Casal abraçado em folha de ouro e mosaico ornamental estilo Gustav Klimt.
11. `public/assets/masters/caravaggio.png` (3:4) — Retrato dramático tenebrista com feixe de luz dourada estilo Caravaggio.
12. `public/assets/masters/renoir.png` (3:4) — Criança em jardim ensolarado com pinceladas quentes estilo Renoir.
13. `public/assets/demos/couple_photo.png` (3:4) — Foto natural espontânea de casal sorrindo ao pôr do sol (base Antes).
14. `public/assets/demos/couple_rembrandt.png` (3:4, via `--edit couple_photo.png`) — O mesmo casal transformado em óleo chiaroscuro Rembrandt.
15. `public/assets/demos/couple_vangogh.png` (3:4, via `--edit couple_photo.png`) — O mesmo casal transformado em impasto Van Gogh.
16. `public/assets/demos/couple_klimt.png` (3:4, via `--edit couple_photo.png`) — O mesmo casal transformado em folha de ouro Klimt.
17. `public/assets/demos/pet_photo.png` (3:4) — Foto natural de golden retriever em casa (base Antes).
18. `public/assets/demos/pet_oil.png` (3:4, via `--edit pet_photo.png`) — O mesmo golden retriever coroado como nobreza renascentista a óleo.
19. `public/assets/room_wall_day.png` (16:9) — Sala brasileira elegante iluminada à luz natural do dia com sofá minimalista e parede livre para escala de quadro.
20. `public/assets/room_wall_night.png` (16:9, via `--edit room_wall_day.png`) — A mesma sala à noite sob abajur quente âmbar para o switch `14h ↔ 22h`.

### B. Vídeos Autorais (Gemini Omni Flash `gemini-omni-1.2-flash`) + Extração de 240 Frames WebP cada
1. `media_raw/hero_scroll.mp4` (`10s`, `1080p`, `16:9`, `--image hero_start.png --last-image hero_end.png`) → FFmpeg extrai exatamente **240 frames WebP** (`1280×720`, q=78) em `public/frames/hero/frame_0001.webp`..`frame_0240.webp`.
2. `media_raw/alchemy_scroll.mp4` (`10s`, `1080p`, `16:9`, `--image alchemy_start.png --last-image alchemy_end.png`) → FFmpeg extrai exatamente **240 frames WebP** (`1280×720`, q=78) em `public/frames/alchemy/frame_0001.webp`..`frame_0240.webp`.

---

## 5. VERIFICAÇÃO & QUALIDADE FINAL
- Build de produção (`npm run build`) passando com **zero erros TypeScript/Vite**.
- Servidor local testado e inspecionado visualmente (desktop e mobile) confirmando:
  - Todas as imagens Nano Banana Pro carregando sem quebra (`naturalWidth > 0`).
  - Ambas as sequências de **240 frames WebP** conectadas ao scroll em `<canvas>` fluindo sem engasgo.
  - Transição automática `dark ↔ light` na sidebar e no header durante o scroll.
  - Configurador de produto único 100% funcional (upload de foto, 8 mestres, prévia grátis, 5 tamanhos, 4 molduras, 3 acabamentos, simulador na parede Dia/Noite, checkout/WhatsApp).
  - Hidden Layer (Raio-X), Lupa de Micro-Textura e FAQ funcionando em desktop e mobile.
