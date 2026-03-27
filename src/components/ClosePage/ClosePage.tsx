import { useRef, useState, useEffect } from 'react'
import './ClosePage.css'

interface ClosePageProps {
}

const MEDIA_ITEMS = [
  { id: 'c1', imgUrl: '/depo1.jpeg' },
  { id: 'c2', imgUrl: '/depo2.png' },
  { id: 'c3', imgUrl: '/depo3.jpeg' },
  { id: 'c4', imgUrl: '/depo4.jpeg' },
  { id: 'c5', imgUrl: '/depo5.jpeg' },
  { id: 'c6', imgUrl: '/depo6.jpeg' },
]

const TOAST_NAMES = [
  'Sandra', 'Mônica', 'Natalia', 'Vera', 'Vanessa',
  'Ana Paula', 'Márcia', 'Cláudia', 'Fernanda', 'Patrícia',
  'Luciana', 'Adriana', 'Rosana', 'Cristina', 'Denise',
  'Elaine', 'Renata', 'Valéria', 'Andréia', 'Cintia',
  'Sônia', 'Regina', 'Fátima', 'Sueli', 'Débora',
  'Carla', 'Juliana', 'Tatiana', 'Roberta', 'Priscila'
]

const FAQ_ITEMS = [
  {
    q: '🔒 O pagamento é seguro?',
    a: 'Sim! O pagamento é feito via PIX, direto pelo app do seu banco. Não pedimos senha, cartão ou dados pessoais. É rápido e totalmente seguro.'
  },
  {
    q: '⏳ Quando recebo o acesso?',
    a: 'O acesso é liberado automaticamente após a confirmação do PIX. Geralmente leva de 5 segundos a 2 minutos. Você já entra no grupo na hora.'
  },
  {
    q: '📱 Como funciona o grupo do WhatsApp?',
    a: 'Após o pagamento, você recebe o link do grupo VIP no WhatsApp. Lá você tem acesso às receitas, acompanhamento da Dra. Simone e pode tirar dúvidas diretamente com ela.'
  },
  {
    q: '🍽️ Preciso fazer dieta restritiva?',
    a: 'Não! O protocolo da Dra. Simone usa ingredientes naturais e baratos. Sem passar fome, sem cortar comida. Você vai comer melhor e emagrecer de verdade.'
  },
  {
    q: '💰 Tem mensalidade?',
    a: 'Não! É um pagamento único. Você paga uma vez e tem acesso a todo o conteúdo. No plano VIP, o acesso é vitalício.'
  },
  {
    q: '🤔 E se não funcionar pra mim?',
    a: 'Você tem 7 dias de garantia total. Se não gostar por qualquer motivo, devolvemos 100% do valor. Sem perguntas.'
  }
]

export default function ClosePage({}: ClosePageProps) {
  const [showPixPopup, setShowPixPopup] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<'simples' | 'vip' | null>(null)
  const [orderBump, setOrderBump] = useState(false)
  const [pixCopied, setPixCopied] = useState(false)
  const [pixTimer, setPixTimer] = useState(300)
  const pixTimerStarted = useRef(false)
  const [faqOpen, setFaqOpen] = useState<number | null>(null)
  const [toast, setToast] = useState<{ name: string; visible: boolean } | null>(null)
  const [vagasLeft, setVagasLeft] = useState(17)

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>
    let usedNames: string[] = []

    const showToast = () => {
      if (usedNames.length >= TOAST_NAMES.length) usedNames = []
      const available = TOAST_NAMES.filter(n => !usedNames.includes(n))
      const name = available[Math.floor(Math.random() * available.length)]
      usedNames.push(name)
      setToast({ name, visible: true })
      setTimeout(() => setToast(prev => prev ? { ...prev, visible: false } : null), 4000)
      setTimeout(() => {
        setToast(null)
        timeout = setTimeout(showToast, 8000 + Math.random() * 12000)
      }, 4500)
    }

    timeout = setTimeout(showToast, 60000)
    return () => clearTimeout(timeout)
  }, [])

  /* Vacancy counter - decreases slowly */
  useEffect(() => {
    const iv = setInterval(() => {
      setVagasLeft(prev => {
        if (prev <= 3) return 3
        if (Math.random() < 0.35) return prev - 1
        return prev
      })
    }, 25000 + Math.random() * 20000)
    return () => clearInterval(iv)
  }, [])

  useEffect(() => {
    // Meta Pixel: InitiateCheckout on ClosePage
    if (typeof window.fbq === 'function') window.fbq('track', 'InitiateCheckout')
  }, [])

  useEffect(() => {
    if (!showPixPopup || pixTimerStarted.current) return
    pixTimerStarted.current = true
    const iv = setInterval(() => {
      setPixTimer(prev => (prev <= 0 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(iv)
  }, [showPixPopup])

  const openPix = (plan: 'simples' | 'vip') => {
    setSelectedPlan(plan)
    setOrderBump(false)
    setShowPixPopup(true)
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'AddToCart', {
        content_name: plan === 'vip' ? 'Plano VIP' : 'Plano Simples',
        value: plan === 'vip' ? 24.90 : 14.90,
        currency: 'BRL',
      })
    }
  }

  const getTotal = () => {
    const base = selectedPlan === 'vip' ? 24.9 : 14.9
    const bump = orderBump ? 9.9 : 0
    return (base + bump).toFixed(2).replace('.', ',')
  }

  const getPixCode = () => {
    if (selectedPlan === 'vip') {
      return orderBump
        ? '00020126360014BR.GOV.BCB.PIX011440066967000190520400005303986540534.805802BR5901N6001C62240520acessovipcompletoof163042734'
        : '00020126360014BR.GOV.BCB.PIX011440066967000190520400005303986540524.905802BR5901N6001C62210517acessovipcompleto6304F564'
    }
    return orderBump
      ? '00020126360014BR.GOV.BCB.PIX011440066967000190520400005303986540524.805802BR5901N6001C62200516acessosimplesof16304633B'
      : '00020126360014BR.GOV.BCB.PIX011440066967000190520400005303986540514.905802BR5901N6001C62170513acessosimples6304F2EC'
  }

  const copyPixCode = async () => {
    try {
      await navigator.clipboard.writeText(getPixCode())
    } catch {
      const ta = document.createElement('textarea')
      ta.value = getPixCode()
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    if (typeof window.fbq === 'function') {
      const base = selectedPlan === 'vip' ? 24.90 : 14.90
      const bump = orderBump ? 9.90 : 0
      window.fbq('track', 'Purchase', {
        content_name: selectedPlan === 'vip' ? 'Plano VIP' : 'Plano Simples',
        value: base + bump,
        currency: 'BRL',
      })
    }
    setPixCopied(true)
    setTimeout(() => setPixCopied(false), 2500)
    setTimeout(() => {
      window.location.href = 'https://wa.me/5521969617986?text=Oi%20Dra%20Simone!%20Acabei%20de%20fazer%20o%20pagamento%20e%20quero%20receber%20meu%20acesso%20%F0%9F%92%9A'
    }, 180000)
  }

  return (
    <div className="close-page">
      {/* ── Header ── */}
      <div className="close-page__header">
        <div style={{ width: 20 }} />
        <span className="close-page__title">Desafio Mounjaro de Pobre</span>
        <div style={{ width: 20 }} />
      </div>

      {/* ── Headline — continuação da live ── */}
      <div className="close-page__headline">
        <p className="close-page__headline-eyebrow">Você acabou de assistir a live da Dra. Simone</p>
        <h1 className="close-page__headline-title">
          Agora é a <strong>sua vez</strong> de emagrecer.
        </h1>
        <p className="close-page__headline-sub">
          A receita completa + acompanhamento + grupo VIP.<br />
          Tudo o que você precisa pra começar <strong>hoje</strong>.
        </p>
      </div>

      {/* ── Perfil — Dra. Simone ── */}
      <div className="close-page__profile">
        <div className="close-page__avatar-ring">
          <img src="/imageprofile.jpg" alt="Dra. Simone" className="close-page__avatar" />
        </div>
        <h2 className="close-page__name">Dra. Simone 👩‍⚕️</h2>
        <p className="close-page__subtitle">Expert · Especialista em Emagrecimento Natural</p>
        <div className="close-page__stats">
          <div className="close-page__stat">
            <span className="close-page__stat-value">5.200+</span>
            <span className="close-page__stat-label">Mulheres</span>
          </div>
          <div className="close-page__stat">
            <span className="close-page__stat-value">30 dias</span>
            <span className="close-page__stat-label">Protocolo</span>
          </div>
          <div className="close-page__stat">
            <span className="close-page__stat-value">⭐ 4.9</span>
            <span className="close-page__stat-label">Avaliação</span>
          </div>
        </div>
        <p className="close-page__bio">
          Eu sei como é se olhar no espelho e não se reconhecer. Eu já passei por isso. Por isso criei esse protocolo — <strong>pra mulheres reais, com vida corrida, pouco tempo e pouco dinheiro.</strong> Se você chegou até aqui, é porque algo dentro de você já decidiu. Agora só falta dar o primeiro passo. 💚
        </p>
      </div>

      {/* ── CTA principal ── */}
      <div className="close-page__cta-section">
        <button className="close-page__cta-btn" onClick={() => document.getElementById('planos')?.scrollIntoView({ behavior: 'smooth' })}>
          Quero começar a emagrecer hoje 🔥
        </button>
        <p className="close-page__cta-sub">Acesso imediato · Pagamento único · Garantia de 7 dias</p>
      </div>

      {/* ── Depoimentos visuais ── */}
      <div className="close-page__grid-section">
        <h2 className="close-page__grid-title">
          <span>💬</span> Mulheres que já transformaram seus corpos
        </h2>
        <div className="close-page__grid">
          {MEDIA_ITEMS.map((item, i) => (
            <div
              key={item.id}
              className="close-page__grid-item"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <img
                className="close-page__grid-img"
                src={item.imgUrl}
                alt={`Depoimento ${i + 1}`}
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>

      {/* ── Contador de vagas ── */}
      <div className="close-page__vagas">
        <div className="close-page__vagas-inner">
          <span className="close-page__vagas-pulse"></span>
          <p className="close-page__vagas-text">
            🚨 Restam apenas <strong>{vagasLeft} vagas</strong> para o Desafio Mounjaro de Pobre
          </p>
        </div>
      </div>

      {/* ── Seção: "O maior erro" ── */}
      <div className="close-page__mistake-section">
        <h2 className="close-page__mistake-title">🚨 O maior erro é tentar emagrecer sozinha</h2>
        <p className="close-page__mistake-text">
          Você já tentou dieta sozinha. Já baixou PDF. Já começou segunda-feira.<br />
          E sabe o que aconteceu? <strong>Desistiu.</strong>
        </p>
        <p className="close-page__mistake-text">
          Não porque você é fraca. Mas porque <strong>ninguém aguenta sozinha.</strong>
        </p>
        <div className="close-page__mistake-list">
          <div className="close-page__mistake-item">
            <span>👩‍⚕️</span>
            <span>A Dra. Simone vai te acompanhar</span>
          </div>
          <div className="close-page__mistake-item">
            <span>👯‍♀️</span>
            <span>Outras mulheres vão estar com você</span>
          </div>
          <div className="close-page__mistake-item">
            <span>📋</span>
            <span>Você vai ter direção clara do que fazer</span>
          </div>
          <div className="close-page__mistake-item">
            <span>💬</span>
            <span>Grupo no WhatsApp pra não se sentir sozinha</span>
          </div>
        </div>
        <p className="close-page__mistake-cta">
          Dessa vez vai ser diferente. Porque <strong>dessa vez você não vai estar sozinha.</strong>
        </p>
      </div>

      {/* ── Planos ── */}
      <div className="close-page__offer" id="planos">
        <h2 className="close-page__offer-title">Escolha como você quer começar 👇</h2>
        <div className="close-page__plans">
          {/* Acesso Simples */}
          <div className="close-page__plan">
            <div className="close-page__plan-header">
              <span className="close-page__plan-icon">🔓</span>
              <h3 className="close-page__plan-name">Acesso Simples</h3>
            </div>
            <ul className="close-page__plan-list">
              <li>✅ Acesso a 1 receita simples e exclusiva</li>
              <li>✅ Vídeos novos toda semana</li>
              <li>✅ Conteúdos práticos e diretos</li>
              <li className="close-page__plan-list--disabled">❌ Sem acompanhamento</li>
              <li className="close-page__plan-list--disabled">❌ Sem grupo no WhatsApp</li>
              <li className="close-page__plan-list--disabled">❌ Sem suporte da Dra</li>
              <li className="close-page__plan-list--disabled">❌ Sem acesso vitalício</li>
            </ul>
            <p className="close-page__plan-note">Ideal pra quem quer começar sozinha</p>
            <div className="close-page__plan-price">
              <div className="close-page__price-old">De <s>R$ 49,90</s></div>
              <div className="close-page__price-new">
                <span className="close-page__price-currency">R$</span>
                <span className="close-page__price-value">14</span>
                <span className="close-page__price-cents">,90</span>
              </div>
              <div className="close-page__price-info">Pagamento único</div>
            </div>
            <button className="close-page__plan-btn close-page__plan-btn--simple" onClick={() => openPix('simples')}>
              Quero começar sozinha 🔓
            </button>
          </div>

          {/* Acesso VIP Completo */}
          <div className="close-page__plan close-page__plan--vip">
            <div className="close-page__plan-badge">⭐ MAIS POPULAR</div>
            <div className="close-page__plan-header">
              <span className="close-page__plan-icon">👑</span>
              <h3 className="close-page__plan-name">Acesso VIP Completo</h3>
            </div>
            <ul className="close-page__plan-list">
              <li>✅ Acesso completo à todas as receitas e cardápios</li>
              <li>✅ Vídeos novos toda semana</li>
              <li>✅ Conteúdos completos (passo a passo)</li>
              <li>✅ Lives privadas com a Dra</li>
              <li>✅ Grupo VIP no WhatsApp</li>
              <li>✅ Acompanhamento durante 30 dias</li>
              <li>✅ Suporte direto da Dra. Simone</li>
              <li>✅ Acesso vitalício</li>
            </ul>
            <p className="close-page__plan-note close-page__plan-note--vip">
              💚 Você não vai fazer isso sozinha
            </p>
            <div className="close-page__plan-price">
              <div className="close-page__price-old">De <s>R$ 97,00</s></div>
              <div className="close-page__price-new close-page__price-new--vip">
                <span className="close-page__price-currency">R$</span>
                <span className="close-page__price-value">24</span>
                <span className="close-page__price-cents">,90</span>
              </div>
              <div className="close-page__price-info">Pagamento único · Acesso imediato</div>
            </div>
            <button className="close-page__plan-btn close-page__plan-btn--vip" onClick={() => openPix('vip')}>
              Quero entrar no VIP agora 🔥
            </button>
          </div>
        </div>
        <p className="close-page__offer-guarantee">🔒 Pagamento seguro · Garantia de 7 dias · Sem mensalidade</p>
      </div>

      {/* ── Depoimentos texto ── */}
      <div className="close-page__testimonials">
        <h2 className="close-page__testimonials-title">Quem entrou, não se arrepende 💚</h2>
        <div className="close-page__testimonials-list">
          <div className="close-page__testimonial">
            <div className="close-page__testimonial-stars">⭐⭐⭐⭐⭐</div>
            <p className="close-page__testimonial-text">"Perdi 7kg em 3 semanas. Meu marido falou que eu tô parecendo outra pessoa. Chorei de alegria quando entrei naquele vestido que tava guardado faz 2 anos."</p>
            <span className="close-page__testimonial-name">Cláudia R. · 42 anos</span>
          </div>
          <div className="close-page__testimonial">
            <div className="close-page__testimonial-stars">⭐⭐⭐⭐⭐</div>
            <p className="close-page__testimonial-text">"Eu achei que era mais uma enganação. Mas o grupo no WhatsApp me fez continuar. Ter a Dra ali todo dia respondendo faz TODA diferença. Já eliminei 5kg e tô me sentindo linda."</p>
            <span className="close-page__testimonial-name">Fernanda M. · 38 anos</span>
          </div>
          <div className="close-page__testimonial">
            <div className="close-page__testimonial-stars">⭐⭐⭐⭐⭐</div>
            <p className="close-page__testimonial-text">"Tenho 51 anos e achava que pra mim não tinha mais jeito. Em 30 dias perdi 9kg. Voltei a usar biquíni. Minhas filhas não acreditam. Obrigada Dra Simone!"</p>
            <span className="close-page__testimonial-name">Sandra L. · 51 anos</span>
          </div>
          <div className="close-page__testimonial">
            <div className="close-page__testimonial-stars">⭐⭐⭐⭐⭐</div>
            <p className="close-page__testimonial-text">"O melhor foi que não passei fome. Continuei comendo normal, só troquei umas coisas. A receita é muito simples e barata. Por R$24,90 virou minha vida do avesso."</p>
            <span className="close-page__testimonial-name">Ana Paula S. · 45 anos</span>
          </div>
        </div>
      </div>

      {/* ── Garantia ── */}
      <div className="close-page__guarantee">
        <div className="close-page__guarantee-inner">
          <span className="close-page__guarantee-icon">🛡️</span>
          <h3 className="close-page__guarantee-title">Garantia incondicional de 7 dias</h3>
          <p className="close-page__guarantee-text">
            Se em 7 dias você sentir que não é pra você, devolvemos <strong>100% do seu dinheiro</strong>. Sem perguntas, sem burocracia, sem enrolação. O risco é todo nosso.
          </p>
        </div>
      </div>

      {/* ── CTA final ── */}
      <div className="close-page__cta-section close-page__cta-final">
        <p className="close-page__cta-final-text">
          Você chegou até aqui por um motivo.<br />
          <strong>Não deixe essa oportunidade passar.</strong>
        </p>
        <button className="close-page__cta-btn" onClick={() => document.getElementById('planos')?.scrollIntoView({ behavior: 'smooth' })}>
          Quero mudar minha vida agora 💚
        </button>
      </div>

      {/* ── FAQ ── */}
      <div className="close-page__faq">
        <h2 className="close-page__faq-title">Perguntas Frequentes</h2>
        {FAQ_ITEMS.map((item, i) => (
          <div key={i} className={`close-page__faq-item${faqOpen === i ? ' close-page__faq-item--open' : ''}`}>
            <button className="close-page__faq-question" onClick={() => setFaqOpen(faqOpen === i ? null : i)}>
              <span>{item.q}</span>
              <span className="close-page__faq-arrow">{faqOpen === i ? '▲' : '▼'}</span>
            </button>
            {faqOpen === i && (
              <div className="close-page__faq-answer">
                <p>{item.a}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ── PIX Payment Popup ── */}
      {showPixPopup && (
        <div className="pix-popup__overlay" onClick={() => setShowPixPopup(false)}>
          <div className="pix-popup" onClick={(e) => e.stopPropagation()}>
            <button className="pix-popup__close" onClick={() => setShowPixPopup(false)}>
              ×
            </button>
            <div className="pix-popup__header">
              <span className="pix-popup__icon">💳</span>
              <h2 className="pix-popup__title">Pagamento via PIX</h2>
              <p className="pix-popup__plan-name">
                {selectedPlan === 'vip' ? '👑 Acesso VIP Completo' : '🔓 Acesso Simples'}
              </p>
              <p className="pix-popup__amount">
                R$ {getTotal()}
              </p>
            </div>

            {/* Order Bump */}
            <div className={`pix-bump${orderBump ? ' pix-bump--active' : ''}`} onClick={() => setOrderBump(!orderBump)}>
              <div className="pix-bump__ribbon">🎁 OFERTA ESPECIAL — SÓ AGORA</div>
              <div className="pix-bump__inner">
                <div className="pix-bump__check-row">
                  <div className={`pix-bump__toggle${orderBump ? ' pix-bump__toggle--on' : ''}`}>
                    {orderBump && <span>✓</span>}
                  </div>
                  <div>
                    <h4 className="pix-bump__title">📋 Plano Alimentar de 30 Dias Personalizado</h4>
                    <p className="pix-bump__subtitle">Adicione ao seu pedido!</p>
                  </div>
                </div>
                <p className="pix-bump__desc">
                  Receba um plano alimentar completo de 30 dias montado pela Dra. Simone, com café da manhã, almoço, jantar e lanches — usando ingredientes baratos que você já tem em casa.
                </p>
                <div className="pix-bump__pricing">
                  <span className="pix-bump__old"><s>R$ 39,90</s></span>
                  <span className="pix-bump__arrow">→</span>
                  <span className="pix-bump__new">R$ 9,90</span>
                  <span className="pix-bump__save">-75%</span>
                </div>
              </div>
            </div>

            <div className="pix-popup__body">
              <p className="pix-popup__instructions">Copie o código PIX abaixo e cole no app do seu banco:</p>
              <div className="pix-popup__code-box">
                <code className="pix-popup__code">{getPixCode()}</code>
              </div>
              <button className={`pix-popup__copy-btn${pixCopied ? ' pix-popup__copy-btn--copied' : ''}`} onClick={copyPixCode}>
                {pixCopied ? '✅ Chave PIX copiada!' : 'Copiar código PIX 📋'}
              </button>
              <p className="pix-popup__note">⏳ Após o pagamento, você entra no grupo em minutos</p>
              <div className="pix-popup__timer">
                <span className="pix-popup__timer-text">O código expira em</span>
                <span className="pix-popup__timer-clock">
                  <svg className="pix-popup__timer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                  </svg>
                  {Math.floor(pixTimer / 60)}:{String(pixTimer % 60).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Social proof toast */}
      {toast && (
        <div className={`close-page__toast${toast.visible ? ' close-page__toast--show' : ''}`}>
          <span className="close-page__toast-icon">✅</span>
          <div>
            <p className="close-page__toast-name">{toast.name} já entrou no desafio Mounjaro de Pobre</p>
            <p className="close-page__toast-sub">E já está no grupo do WhatsApp</p>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="close-page__footer">
        <p>Este conteúdo é informativo e não substitui acompanhamento médico.</p>
        <p>Ao adquirir, você concorda com os termos de uso e política de privacidade.</p>
        <p>© 2026 · Dra. Simone · Todos os direitos reservados</p>
      </footer>
    </div>
  )
}
