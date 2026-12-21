// Celular y llave. Generado con tools/build_items.py, no editar a mano.
const Items = (() => {
  const img = new Image(), o = { ready: false };
  img.onload = () => { o.ready = true; };
  img.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAQCAYAAAB3AH1ZAAACo0lEQVR4nO2UTUhUURiGn+udM/fOXOfOjNqoaToq9kOLCo3UTSspKigQ+l+2ipYSBC3ctG3hLoKwTQSBUYm1qEWLaFERRVCRNpbl/Ik5v85478xpEQ5N/jRG7Xp355yX9/3e7zt88B9rQAhBW2ubNNxuqf8jj6rVHlRVpXPzNnns/BDNTS3UbmySqqr+sZGmabicLvnrvWMlshCCYLBDnrx4ifYdXWTSKV4+vI/PMyVD0yGy2axSqbGqqtRvCEjhEJimSSKZkOFoRLEsC1ihA9VAXU2tPHJukPYdXaDA0dOnGBy+gndDPYbbqDw20BholA2BRpxNOnErjgLoml7qxLICNH+t3Dtwip39B3BUKQTcGtHUAjeHL/MlNMHct7mK0wtVlX6fHyEERb/EOGJQXe3Fa3pLnLIReAxDbu/uYf+Zs/h0gVcThNM5nozf5dWjB4QjYQqFQsXp24Id6JqGlJKaqA8lpmBrhTKNUgecqkqwYwsnLgxR6zVxCZVYNs/05Acej1zl8/QnrIJVcXqATCaL2+3GU+2hSqlCSkkqlSIaj5Z0SgU0NbfIrn2H2LipBZ/uIJrOky9IXozfZWoqRGYhsy7zH7D5lpgnHAljGG5yuTxfZz5TLBZLjNIIYvEYz+6NMj/zld6B4zRv3U7k4wRPx0ZJJSuf+xKEEOzu7qZvTw+jd+7w9v070tk02VyuTKvs4HQ4pWmaeAyTzl1dJOIx3rx+TiazvvR+v5+GQEAePniIcCTM7bExksnkihpln3DRXlRm52aZT84SnY1IWZQs5BfWnV4WCnJ/fz9+n5dr10dWNV9WwBJsG2y78mXzM3Rdp6+3F5/p5catW8wlEmvqrLqK/xSWZdHWGmTi4ySToZBi2/bftvg9AnV10nC5KuJ+Byrt9/xFEx/UAAAAAElFTkSuQmCC';
  o.draw = (c, i, x, y) => c.drawImage(img, i * 16, 0, 16, 16, x, y, 16, 16);
  return o;
})();
