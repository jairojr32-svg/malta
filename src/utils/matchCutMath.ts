// Matemática compartilhada pixel-a-pixel do Match-Cut Livro 3D -> Van Gogh -> Rotunda 3D
// Calibrada exatamente para vangogh.webp (956×1280), Livro nativo 1248×704px e MuseumFrame oficial (inset-x 9.2%, inset-y 6.9%)

export const VAN_GOGH_ASPECT = 956 / 1280; // 0.746875
export const NATIVE_BOOK_W = 1248;
export const NATIVE_BOOK_H = 704;

// Quadrante superior esquerdo da página direita (624px de largura, p-8=32px, border=2px, gap-6=24px)
export const BOOK_CELL_W = 264;
export const BOOK_CELL_H = 304;
export const BOOK_VG_DX = 168;  // distância X do centro do livro (624) até centro do Van Gogh (792)
export const BOOK_VG_DY = -164; // distância Y do centro do livro (352) até centro do Van Gogh (188)

// Janela interna da obra dentro do MuseumFrame oficial (aspect-[3/4], abertura 9.2% X / 6.9% Y)
export const FRAME_INNER_W_RATIO = 1 - 2 * 0.092;                  // 0.816
export const FRAME_INNER_H_RATIO = (4 / 3) * (1 - 2 * 0.069);      // 1.149333
// Como a janela interna (aspect 0.710) é mais estreita que vangogh.webp (0.747), object-cover ajusta pela ALTURA:
export const FRAME_IMG_W_RATIO = FRAME_INNER_H_RATIO * VAN_GOGH_ASPECT; // 0.858408

/**
 * Calcula a largura exata (em px) que vangogh.webp deve ter em tela cheia no instante exato do Match-Cut,
 * garantindo que tanto o livro quanto o Card #0 da Rotunda exibam a pintura na MESMA escala (zero salto!).
 */
export function computeSharedMatchCutImgW(vw: number, vh: number): number {
  const BLEED = vw < 640 ? 1.035 : 1.06;
  return Math.max(
    vw * BLEED,
    vh * (BOOK_CELL_W / BOOK_CELL_H) * BLEED,
    vw * (FRAME_IMG_W_RATIO / FRAME_INNER_W_RATIO) * BLEED,
    vh * VAN_GOGH_ASPECT * BLEED
  );
}
