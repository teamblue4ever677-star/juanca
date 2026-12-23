// freno de emergencia: manija roja en T. (cx, y) = centro y borde de arriba; k = escala; pull = cuánto se estiró la cadena
const Brake = (() => {
  const img = new Image();
  img.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAkCAYAAACAGLraAAADbUlEQVR4nJWWT4iVVRjGf8853713KpwgSkOwwCIaJIogiDYFSUQbt7kYsCEoFxVtkoI2IUHQro3SyjYJURa0CCRISoNCk9ApGGYKFXX+hTqj6Hi/92nxfXe8d+Z+gu/HgfOd8/553uc9/8SglH19C4QEGHtAL/c66nWSVL60fQfbxrapMhDhAIwQ7VYLYx899jPHfjuC7T3Ap+rzWrbbbe4dHeWpJ57FNhLCPTji+MmjdpRcvrKMHK8FfJH6cY2MdLh+fYWwSZIcFXDbOMIrKzdpdzpIYHgcoOh3sPXhMTY+sImLs+drK4FsEGWUPPfM88wtzLEwvwgwss5BpRicmjxBHRyBDC5y4sFNm5UkI2RzFSANmgM27qPcYEDdMgCICNm2pLvXOhASkuTKl/Z9tp+PP/qkqiMQDoOcELYX1qZgOwSQhQNx9uw80/9MW9JqOiklu6rOlnUcTM1MevpfUboGjyUHtp2U+PPU705ZNVhdsn0rBQF2UBQFL2/fUQ95lYMXX3iFbpRERD3MPYMIBGOPPcnKyg3OnTtTQ5AcFaEXZ8/roc2PuAyzuHgCw+UBBzb5+Mlfyx6aTiszO3fBthH41OSJismKjtW9MFDGeiIbmNj1NlNTU8zOz7FrfLfcm/ct43Uk9mXjbrerI0cPk4BHt+72ai3XyFoE1MmjelkFpLKMoca3Q6BwkFMSUrQ7nSYAzZJSKj/cszfGX329BKJRr2kiIgLJjuB20Rsd5JwTiHanTW8pD5OmmZtvTLyTZmamKYrMxvs3cuDg58BgCW+LwDaHf/qeH378Tq1OuxFBkwPlnCvoxo7olXWdDC+jxPLVK7z/3l5ySvz91+l6/9yZdL86eKh8960PQlLZpNTIgaQMptUqbPuO10G2Ha12QaqIbw7UMN6dGH9TS8tLOEyraPHl1wfMEM6GkpgE7UPf8vSGUTokfvnvAjlJZawncii0MEv7li9yV04UWXxz4zJl+NrQYA0p3Nc7h/vY2zBMsRBcbyu16v912zYJOkpi9eo31Hf+DXxTGcr9W8ZYQagMWXaRM12bbnWyMCIoDWGUbIdEzondZ05TBHANsBEp2Ziuq8M8qoeFrhpLCQmb+isrncLAH0uXJOScqsUf1b1cH23V40Tq3R3VTxWqYnFnnV/UrexrsaYN6CXY+T8/gbXHn/+ZEQAAAABJRU5ErkJggg==';
  const H = 36, CUT = 25;   // hasta CUT: caja y primer tramo; desde CUT: cadena y manija
  function draw(c, cx, y, k = 1, pull = 0) {
    const x = Math.round(cx - 8 * k);
    c.drawImage(img, 0, 0, 16, CUT, x, y, 16 * k, CUT * k);
    for (let d = 0; d < pull; d += 2 * k) c.drawImage(img, 0, CUT - 2, 16, 2, x, y + CUT * k + d, 16 * k, 2 * k);
    c.drawImage(img, 0, CUT, 16, H - CUT, x, y + CUT * k + pull, 16 * k, (H - CUT) * k);
  }
  return { draw };
})();
