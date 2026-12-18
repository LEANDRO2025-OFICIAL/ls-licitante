/* LS Licitante, montador de plano. Só soma os valores da tabela; funciona sem ele (a tabela mostra tudo). */
(function () {
  'use strict';
  var form = document.getElementById('montador');
  if (!form) return;
  var nf = new Intl.NumberFormat(document.documentElement.lang.indexOf('en') === 0 ? 'en-US' : 'pt-BR', { maximumFractionDigits: 0 });
  var fmt = { format: function (v) { return 'R$ ' + nf.format(v); } };
  var out = {
    lanc: document.getElementById('t-lanc'),
    cheio: document.getElementById('t-cheio'),
    eco: document.getElementById('t-eco'),
    ecoBox: document.getElementById('t-eco-box'),
    combo: document.getElementById('t-combo')
  };
  var caixas = Array.prototype.slice.call(form.querySelectorAll('input[data-lanc]'));
  var ultimo = null;
  function calcular() {
    var l = 0, c = 0, n = 0;
    caixas.forEach(function (i) {
      if (i.checked) { l += +i.dataset.lanc; c += +i.dataset.cheio; n++; }
    });
    var texto = fmt.format(l);
    if (texto !== ultimo) {
      out.lanc.textContent = texto;
      out.lanc.classList.add('muda');
      setTimeout(function () { out.lanc.classList.remove('muda'); }, 300);
      ultimo = texto;
    }
    out.cheio.textContent = fmt.format(c);
    var e = c - l;
    out.eco.textContent = fmt.format(e);
    out.ecoBox.hidden = e <= 0;
    out.combo.hidden = n < 3;
  }
  form.addEventListener('change', calcular);
  calcular();
})();
