/**
 * Open Centurion — Entry Point
 *
 * Renders into a 320x200 software framebuffer matching classic MS-DOS Mode 13h / EGA
 * dimensions, integer-scaled via CSS image-rendering: pixelated.
 */

const WIDTH = 320;
const HEIGHT = 200;

const canvas = document.getElementById('screen');
const ctx = canvas.getContext('2d', { alpha: false });
const imageData = ctx.createImageData(WIDTH, HEIGHT);

function renderBootstrapPattern() {
  const { data } = imageData;
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const i = (y * WIDTH + x) * 4;
      const border = x < 4 || x >= WIDTH - 4 || y < 4 || y >= HEIGHT - 4;
      if (border) {
        data[i] = 170;
        data[i + 1] = 40;
        data[i + 2] = 40;
      } else {
        data[i] = 20;
        data[i + 1] = 16;
        data[i + 2] = 28;
      }
      data[i + 3] = 255;
    }
  }
  ctx.putImageData(imageData, 0, 0);
}

renderBootstrapPattern();
