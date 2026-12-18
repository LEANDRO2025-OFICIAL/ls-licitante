/* LS Licitante. Navegação e fase atual funcionam também sem movimento. */
(function () {
  'use strict';

  const raiz = document.documentElement;
  const barra = document.querySelector('.barra');
  const links = Array.from(barra.querySelectorAll('a[href^="#"]'));
  const secoes = Array.from(document.querySelectorAll('main > section, .contato'));
  const grade = document.querySelector('.fases-grade');
  const fases = Array.from(grade.querySelectorAll('.etapa'));
  const numero = grade.querySelector('.fa-num');
  const nome = grade.querySelector('.fa-nome');
  let faseAtual;
  let linkAtual;
  let agendado = false;

  function atualizar() {
    agendado = false;
    const topo = Math.max(0, barra.getBoundingClientRect().bottom);
    const linha = topo + (innerHeight - topo) * .22;
    const fim = Math.ceil(scrollY + innerHeight) >= raiz.scrollHeight;
    const secao = fim ? secoes[secoes.length - 1] : secoes.find(el => {
      const area = el.getBoundingClientRect();
      return area.top <= linha && area.bottom > linha;
    });
    const id = secao && (secao.dataset.secao || secao.id);
    const link = links.find(a => a.hash === '#' + id);

    // Manter a primeira/última fase nas extremidades da coluna sticky.
    const fase = fases.find(el => el.getBoundingClientRect().bottom > linha) || fases[fases.length - 1];
    rolar();
    if (link !== linkAtual) {
      if (linkAtual) linkAtual.removeAttribute('aria-current');
      if (link) link.setAttribute('aria-current', 'location');
      linkAtual = link;
    }
    if (fase !== faseAtual) {
      if (faseAtual) faseAtual.classList.remove('atual');
      faseAtual = fase;
      fase.classList.add('atual');
      const titulo = fase.querySelector('h3').textContent;
      const ponto = titulo.indexOf('.');
      numero.textContent = titulo.slice(0, ponto);
      nome.textContent = titulo.slice(ponto + 1).trim();
    }
  }

  function agendar() {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(atualizar);
  }

  grade.classList.add('viva');
  window.addEventListener('scroll', agendar, { passive: true });
  window.addEventListener('resize', agendar);
  if (document.fonts) document.fonts.ready.then(agendar);

  const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
  const video = document.querySelector('.abertura-video');
  const vias = Array.from(document.querySelectorAll('.via'));
  const guias = document.querySelector('.guias');
  const gravura = document.querySelector('.filigrana use');
  let observador;
  let capa;
  let proposta;

  // O GSAP interpola objetos simples. Só os atributos do SVG mudam.
  function abrir() {
    const desenho = { deslocamento: 1 };
    capa = gsap.timeline({ defaults: { ease: 'power3.out' } });
    capa.to(desenho, {
      deslocamento: 0, duration: 1.4,
      onUpdate() { guias.setAttribute('stroke-dashoffset', desenho.deslocamento); }
    }, 0);
    vias.forEach((via, i) => {
      const folha = { x: -i * 28, y: i * 30 };
      capa.to(folha, {
        x: 0, y: 0, duration: 1.05,
        onUpdate() { via.setAttribute('transform', 'translate(' + folha.x + ' ' + folha.y + ')'); },
        onComplete() { via.removeAttribute('transform'); }
      }, i * .065);
    });
  }

  const mostruario = document.querySelector('.mostruario');
  const folha = mostruario.querySelector('.folha-proposta');
  const tabela = folha.querySelector('.folha-itens');
  const perfil = document.querySelector('.fundador-grade');
  const pautas = document.querySelector('.pautas');
  const efeitos = [];
  const contagens = new Map();
  let montagem;
  let retrato;

  // As animações nativas ficam pausadas. O GSAP move apenas o relógio
  // de cada efeito, sem escrever no atributo style dos elementos.
  function efeito(el, quadroInicial, quadroFinal) {
    const animacao = el.animate([quadroInicial, quadroFinal], { duration: 1000, fill: 'both' });
    animacao.pause();
    animacao.currentTime = 0;
    efeitos.push(animacao);
    return animacao;
  }

  function prepararRolagem() {
    if (!folha.animate) return;
    const papel = efeito(folha,
      { transform: 'perspective(1100px) rotateX(14deg) rotate(-3deg) scale(.87)' },
      { transform: 'none' }
    );
    const linhas = Array.from(tabela.tBodies[0].rows);
    const entrada = linhas.map(linha => efeito(linha,
      { transform: 'translateX(-.7rem)', backgroundColor: '#deede6' },
      { transform: 'translateX(0)', backgroundColor: 'transparent' }
    ));
    const total = efeito(tabela.nextElementSibling,
      { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%' }
    );
    montagem = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
    montagem.to(papel, { currentTime: 1000, duration: .95 })
      .to(entrada, { currentTime: 1000, duration: .38, stagger: .17 }, .86)
      .to(total, { currentTime: 1000, duration: .36 }, '-=.08');

    if (pautas) {
      pautas.setAttribute('stroke-dashoffset', 1);
      const traco = { falta: 1 };
      montagem.to(traco, {
        falta: 0, duration: 1.65, ease: 'power1.inOut',
        onUpdate() { pautas.setAttribute('stroke-dashoffset', traco.falta); }
      }, 0);
    }

    if (perfil) {
      const foto = efeito(perfil.querySelector('img'),
        { transform: 'translateY(-2%) scale(1.05)' },
        { transform: 'translateY(2%) scale(1.05)' }
      );
      retrato = gsap.to(foto, { paused: true, currentTime: 1000, ease: 'none' });
    }
  }

  function rolar() {
    if (!montagem) return;
    // Medir o contêiner fixo, pois o papel muda de perspectiva.
    const topo = mostruario.getBoundingClientRect().top + folha.offsetTop;
    const biografia = perfil && perfil.getBoundingClientRect();
    const progresso = (innerHeight - topo) / folha.offsetHeight;
    montagem.progress(gsap.utils.clamp(0, 1, progresso));
    if (retrato) {
      const percurso = (innerHeight - biografia.top) / (innerHeight + biografia.height);
      retrato.progress(gsap.utils.clamp(0, 1, percurso));
    }
  }

  function contar(el) {
    const valor = Number(el.textContent);
    const estado = { n: 0 };
    // O valor no HTML continua disponível para leitores de tela.
    const visor = document.createElement('span');
    visor.setAttribute('aria-hidden', 'true');
    visor.className = 'visor';
    visor.dataset.valor = '0';
    el.append(visor);
    const tween = gsap.to(estado, {
      n: valor, duration: .85, ease: 'power2.out', snap: 'n',
      onUpdate() { visor.dataset.valor = estado.n; },
      onComplete() {
        visor.remove();
        contagens.delete(visor);
      }
    });
    contagens.set(visor, tween);
  }

  function imprimir() {
    const tinta = { giro: -34, escala: .55 };
    proposta = gsap.to(tinta, {
      giro: 0, escala: 1, duration: 1.2, ease: 'power3.out',
      onUpdate() { gravura.setAttribute('transform', 'rotate(' + tinta.giro + ') scale(' + tinta.escala + ')'); },
      onComplete() { gravura.removeAttribute('transform'); }
    });
  }

  function desligar() {
    raiz.classList.remove('mov');
    if (observador) observador.disconnect();
    if (capa) capa.kill();
    if (proposta) proposta.kill();
    if (montagem) montagem.kill();
    if (retrato) retrato.kill();
    montagem = retrato = null;
    efeitos.forEach(animacao => animacao.cancel());
    efeitos.length = 0;
    contagens.forEach((tween, visor) => {
      tween.kill();
      visor.remove();
    });
    contagens.clear();
    document.querySelectorAll('.entrou').forEach(el => el.classList.remove('entrou'));
    video.pause();
    if (pautas) pautas.removeAttribute('stroke-dashoffset');
    guias.removeAttribute('stroke-dashoffset');
    vias.concat(gravura).forEach(el => el.removeAttribute('transform'));
  }

  function iniciar() {
    if (reduzir.matches || !window.gsap || !window.IntersectionObserver) return;
    raiz.classList.add('mov');
    abrir();
    prepararRolagem();
    agendar();
    observador = new IntersectionObserver(entradas => {
      if (reduzir.matches) return;
      entradas.forEach(entrada => {
        if (entrada.target === video) {
          // Se a reprodução automática for negada, o pôster permanece.
          if (entrada.isIntersecting) video.play().catch(() => {});
          else video.pause();
        } else if (entrada.isIntersecting) {
          observador.unobserve(entrada.target);
          const el = entrada.target;
          if (el === gravura.ownerSVGElement) imprimir();
          else if (el.hasAttribute('data-conta')) contar(el);
          else el.classList.add('entrou');
        }
      });
    });
    document.querySelectorAll(
      '[data-conta], .intro h2, .depois-tela h2, .etapa h3, .regua, .fundador-foto, .fundador-bio h3, .fundador-trajetoria dt'
    ).forEach(el => observador.observe(el));
    observador.observe(video);
    observador.observe(gravura.ownerSVGElement);
  }

  video.addEventListener('error', () => video.parentElement.classList.remove('tem-video'));
  iniciar();
  atualizar();
  reduzir.addEventListener('change', () => reduzir.matches ? desligar() : iniciar());
})();
