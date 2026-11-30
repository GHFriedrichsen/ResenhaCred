import { navigate } from 'astro:transitions/client';

/*
 * Comportamentos do site. Tudo roda de novo a cada troca de página
 * (evento astro:page-load), por causa das transições do Astro.
 *
 * Site fictício: os formulários NÃO enviam dados para lugar nenhum.
 * Só guardamos o primeiro nome e o objetivo na sessão do navegador
 * para personalizar a página de agradecimento.
 */

const CHAVE_NOME = 'rc-nome';
const CHAVE_OBJETIVO = 'rc-objetivo';

let timerAbertura: number | undefined;

/* ---------- Elementos que aparecem ao rolar ---------- */
const reduzirMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function contar(el: HTMLElement) {
  const alvo = Number(el.dataset.contar ?? 0);
  const prefixo = el.dataset.prefixo ?? '';
  const sufixo = el.dataset.sufixo ?? '';
  const escrever = (n: number) => {
    el.textContent = `${prefixo}${Math.round(n).toLocaleString('pt-BR')}${sufixo}`;
  };
  if (reduzirMovimento()) return escrever(alvo);
  const duracao = 1400;
  const inicio = performance.now();
  const passo = (agora: number) => {
    const t = Math.min((agora - inicio) / duracao, 1);
    escrever(alvo * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

function iniciarRevelar() {
  const elementos = document.querySelectorAll<HTMLElement>('.revelar:not(.visivel)');
  const contadores = document.querySelectorAll<HTMLElement>('[data-contar]');
  if (!('IntersectionObserver' in window)) {
    elementos.forEach((el) => el.classList.add('visivel'));
    return;
  }
  const observador = new IntersectionObserver(
    (entradas) => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue;
        const el = entrada.target as HTMLElement;
        if (el.dataset.contar) contar(el);
        else el.classList.add('visivel');
        observador.unobserve(el);
      }
    },
    { threshold: 0.2, rootMargin: '0px 0px -40px 0px' },
  );
  elementos.forEach((el) => observador.observe(el));
  contadores.forEach((el) => {
    if (!reduzirMovimento()) el.textContent = `${el.dataset.prefixo ?? ''}0${el.dataset.sufixo ?? ''}`;
    observador.observe(el);
  });
}

/* ---------- Máscaras de CPF, CEP e telefone ---------- */
const mascaras: Record<string, (v: string) => string> = {
  cpf: (v) =>
    v
      .replace(/\D/g, '')
      .slice(0, 11)
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2'),
  cep: (v) =>
    v
      .replace(/\D/g, '')
      .slice(0, 8)
      .replace(/(\d{5})(\d)/, '$1-$2'),
  telefone: (v) => {
    const d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length === 0) return '';
    if (d.length <= 2) return `(${d}`;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
  },
};

function iniciarMascaras() {
  document.querySelectorAll<HTMLInputElement>('input[data-mascara]').forEach((campo) => {
    const aplicar = mascaras[campo.dataset.mascara ?? ''];
    if (!aplicar) return;
    campo.addEventListener('input', () => {
      campo.value = aplicar(campo.value);
    });
  });
}

/* ---------- Mostrar / esconder senha ---------- */
function iniciarSenhas() {
  document.querySelectorAll<HTMLButtonElement>('[data-ver-senha]').forEach((botao) => {
    const campo = document.getElementById(botao.dataset.verSenha ?? '') as HTMLInputElement | null;
    if (!campo) return;
    botao.addEventListener('click', () => {
      const mostrar = campo.type === 'password';
      campo.type = mostrar ? 'text' : 'password';
      botao.textContent = mostrar ? 'Esconder' : 'Mostrar';
      botao.setAttribute('aria-pressed', String(mostrar));
    });
  });
}

/* ---------- Formulários do fluxo ---------- */
function iniciarFormularios() {
  document.querySelectorAll<HTMLFormElement>('form[data-proximo]').forEach((form) => {
    form.addEventListener('submit', (evento) => {
      evento.preventDefault();
      const dados = new FormData(form);

      const nome = String(dados.get('nome') ?? dados.get('login') ?? '').trim().split(/\s+/)[0];
      if (nome) sessionStorage.setItem(CHAVE_NOME, nome);

      const objetivo = dados.get('objetivo');
      if (objetivo) sessionStorage.setItem(CHAVE_OBJETIVO, String(objetivo));

      const botao = form.querySelector<HTMLButtonElement>('button[type="submit"]');
      if (botao) {
        botao.setAttribute('aria-busy', 'true');
        botao.dataset.textoOriginal = botao.innerHTML;
        botao.textContent = 'Só um instante...';
      }

      window.setTimeout(() => navigate(form.dataset.proximo!), 650);
    });
  });
}

/* ---------- Personalização (nome e objetivo) ---------- */
function iniciarPersonalizacao() {
  const nome = sessionStorage.getItem(CHAVE_NOME);
  const objetivo = sessionStorage.getItem(CHAVE_OBJETIVO);
  document.querySelectorAll<HTMLElement>('[data-nome]').forEach((el) => {
    if (nome) el.textContent = `, ${nome.charAt(0).toUpperCase()}${nome.slice(1)}`;
  });
  document.querySelectorAll<HTMLElement>('[data-objetivo]').forEach((el) => {
    if (objetivo) {
      el.textContent = objetivo;
      el.closest<HTMLElement>('[data-objetivo-bloco]')?.removeAttribute('hidden');
    }
  });
}

/* ---------- Tela de boas-vindas que passa sozinha ---------- */
function iniciarAbertura() {
  const abertura = document.querySelector<HTMLElement>('[data-abertura]');
  if (!abertura) return;
  const espera = Number(abertura.dataset.espera ?? 4000);
  timerAbertura = window.setTimeout(() => navigate(abertura.dataset.abertura!), espera);
}

/* ---------- Cabeçalho muda ao rolar ---------- */
function atualizarCabecalho() {
  document.querySelector('[data-cabecalho]')?.classList.toggle('rolou', window.scrollY > 24);
}

window.addEventListener('scroll', atualizarCabecalho, { passive: true });

document.addEventListener('astro:before-preparation', () => {
  window.clearTimeout(timerAbertura);
});

document.addEventListener('astro:page-load', () => {
  iniciarRevelar();
  iniciarMascaras();
  iniciarSenhas();
  iniciarFormularios();
  iniciarPersonalizacao();
  iniciarAbertura();
  atualizarCabecalho();
});
